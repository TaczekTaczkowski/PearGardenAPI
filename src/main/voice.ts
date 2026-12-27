import { execFile } from 'node:child_process'
import { createHash, randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, renameSync, rmSync } from 'node:fs'
import { open, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { VoiceStatus } from '../shared/types.ts'
import { Friendly } from './github.ts'
import { currentLanguage, t } from '../shared/i18n.ts'

/** Zamiana mowy na tekst programem whisper.cpp. Działa na tym komputerze, więc nagranie nigdzie nie wychodzi. */

interface Part {
  url: string
  size: number
  sha256: string
}
/** Stałe wersje z sumami kontrolnymi: podmieniony plik nie przejdzie. */
const PROGRAM: Part = {
  url: 'https://github.com/ggml-org/whisper.cpp/releases/download/v1.9.2/whisper-bin-x64.zip',
  size: 8_200_000,
  sha256: '49dcc16de826f20bd53d44f947a1ae49dfa81f86cad67a64d80820cb192d674a'
}
const MODEL: Part = {
  url: 'https://huggingface.co/ggerganov/whisper.cpp/resolve/5359861c739e955e79d9a303bcbc70fb988958b1/ggml-small-q5_1.bin',
  size: 190_085_487,
  sha256: 'ae85e4a935d7a567bd102fe55afc16bb595bdb618e11b2fc7591bc08120411bb'
}

const RATE = 16_000
/** Minuta mowy, po 2 bajty na próbkę, i odrobina zapasu. */
const LONGEST = 65 * RATE * 2
/** Bez tej podpowiedzi model przekręca imiona i nazwy programów. */
const NAMES = 'Jesion, Marian, Gruszlock, Gruszkasso, Gruszkiewicz, Egon, Gruszko BÓG, Bożek. Roblox Studio, Blockbench, GitHub, Vercel, commit, skrypt.'
/** Opisy dźwięków, które model wtrąca do tekstu. */
const NOISE = /\[[^\]]*\]|\*[^*]*\*|♪/g
/** W ciszy model zmyśla podpisy z filmów. Odrzucamy je tylko wtedy, gdy nie ma nic poza nimi. */
const PHANTOM = /^\W*(napisy (stworzone |wykonane )?przez.*|dzięki za (uwagę|oglądanie)|dziękuję( bardzo)? za (uwagę|oglądanie)|subskrybuj.*kanał|thanks? (you )?for watching|\(.*\))\W*$/i

/** Czy w nagraniu jest coś głośniejszego od szumu. Sprawdzamy kawałki po 50 ms. */
function silent(pcm: Buffer): boolean {
  const step = RATE / 20
  let loud = 0
  for (let start = 0; start + step * 2 <= pcm.length; start += step * 2) {
    let sum = 0
    for (let i = 0; i < step; i++) sum += pcm.readInt16LE(start + i * 2) ** 2
    if (Math.sqrt(sum / step) > 200) loud++
  }
  return loud < 4
}

function header(bytes: number): Buffer {
  const head = Buffer.alloc(44)
  head.write('RIFF', 0)
  head.writeUInt32LE(36 + bytes, 4)
  head.write('WAVEfmt ', 8)
  head.writeUInt32LE(16, 16)
  head.writeUInt16LE(1, 20)
  head.writeUInt16LE(1, 22)
  head.writeUInt32LE(RATE, 24)
  head.writeUInt32LE(RATE * 2, 28)
  head.writeUInt16LE(2, 32)
  head.writeUInt16LE(16, 34)
  head.write('data', 36)
  head.writeUInt32LE(bytes, 40)
  return head
}

const run = (file: string, args: string[], timeout: number): Promise<string> =>
  new Promise((resolve, reject) => execFile(file, args, { windowsHide: true, timeout, encoding: 'utf8' }, (error, out) => (error ? reject(error) : resolve(out))))

export class Voice {
  private readonly folder: string
  private installing: Promise<void> | null = null
  private loaded = 0
  private busy = false

  constructor(folder: string) {
    this.folder = folder
  }

  private get program(): string {
    return join(this.folder, 'program', 'Release', 'whisper-cli.exe')
  }

  private get model(): string {
    return join(this.folder, 'model.bin')
  }

  status(): VoiceStatus {
    if (this.installing) return { state: 'loading', percent: Math.min(99, Math.floor((this.loaded / (PROGRAM.size + MODEL.size)) * 100)) }
    return { state: existsSync(this.program) && existsSync(this.model) ? 'ready' : 'missing', percent: 0 }
  }

  /** Drugie okno, które też o to poprosi, czeka na to samo pobieranie. */
  install(): Promise<void> {
    return (this.installing ??= this.download().finally(() => (this.installing = null)))
  }

  private async download(): Promise<void> {
    this.loaded = 0
    const [zip, fresh, model] = ['program.zip', 'program-nowy', 'model-nowy.bin'].map((name) => join(this.folder, name))
    try {
      mkdirSync(this.folder, { recursive: true })
      if (!existsSync(this.program)) {
        await this.fetch(PROGRAM, zip)
        rmSync(fresh, { recursive: true, force: true })
        mkdirSync(fresh)
        // tar z Windows 10 i 11 otwiera też pliki zip. Bierzemy tylko to, co potrzebne.
        await run(join(process.env['SystemRoot'] ?? 'C:\\Windows', 'System32', 'tar.exe'), ['-xf', zip, '-C', fresh, 'Release/whisper-cli.exe', 'Release/whisper.dll', 'Release/ggml*.dll'], 60_000)
        rmSync(join(this.folder, 'program'), { recursive: true, force: true })
        renameSync(fresh, join(this.folder, 'program'))
      } else this.loaded = PROGRAM.size
      if (!existsSync(this.model)) {
        await this.fetch(MODEL, model)
        renameSync(model, this.model)
      }
    } catch (error) {
      console.error('Głos:', error)
      throw new Friendly(t`Nie udało się pobrać rozpoznawania mowy. Sprawdź internet i miejsce na dysku, a potem spróbuj jeszcze raz.`)
    } finally {
      for (const path of [zip, fresh, model]) rmSync(path, { recursive: true, force: true })
    }
  }

  private async fetch(part: Part, path: string): Promise<void> {
    const answer = await fetch(part.url, { signal: AbortSignal.timeout(30 * 60_000) })
    if (!answer.ok || !answer.body) throw new Error(`${answer.status} ${part.url}`)
    const hash = createHash('sha256')
    const file = await open(path, 'w')
    try {
      for await (const chunk of answer.body) {
        hash.update(chunk)
        await file.write(chunk)
        this.loaded += chunk.length
      }
    } finally {
      await file.close()
    }
    if (hash.digest('hex') !== part.sha256) throw new Error(`Zła suma kontrolna: ${part.url}`)
  }

  /** pcm: 16 kHz, jeden kanał, 16 bitów. Pusty tekst: nie było słów. */
  async hear(pcm: Buffer): Promise<string> {
    if (this.status().state !== 'ready') throw new Friendly(t`Najpierw pobierz rozpoznawanie mowy.`)
    if (!pcm.length || pcm.length % 2 || pcm.length > LONGEST) throw new Friendly(t`To nagranie jest puste albo za długie.`)
    if (this.busy) throw new Friendly(t`Jeszcze słucham poprzedniego nagrania. Spróbuj za chwilę.`)
    if (silent(pcm)) return ''
    this.busy = true
    const path = join(this.folder, `nagranie-${randomUUID()}.wav`)
    try {
      await writeFile(path, Buffer.concat([header(pcm.length), pcm]))
      const words = await run(this.program, ['-m', this.model, '-f', path, '-l', currentLanguage(), '-nt', '-np', '-t', '6', '--prompt', NAMES], 90_000)
      const said = words.replace(NOISE, ' ').replace(/\s+/g, ' ').trim()
      return PHANTOM.test(said) ? '' : said
    } catch (error) {
      console.error('Głos:', error)
      throw new Friendly(t`Nie udało się rozpoznać mowy. Spróbuj jeszcze raz.`)
    } finally {
      this.busy = false
      rmSync(path, { force: true })
    }
  }
}
