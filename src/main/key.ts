import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import type { Account } from '../shared/types.ts'
import { t } from '../shared/i18n.ts'
import { Friendly } from './github.ts'

/** Szyfrowanie Windows: plik odczyta tylko to samo konto na tym samym komputerze. */
interface Vault {
  isEncryptionAvailable(): boolean
  encryptString(text: string): Buffer
  decryptString(data: Buffer): string
}

/** Zwykły klucz API. Tokenów logowania z planu (sk-ant-oat) i kluczy administratora nie przyjmujemy. */
const SHAPE = /^sk-ant-api\d\d-[\w-]{20,200}$/

/** Własny klucz API użytkownika. Nie trafia do okien aplikacji, dziennika ani komend agentów. */
export class ApiKey {
  private known: string | null | undefined
  private readonly file: string
  private readonly vault: Vault
  private readonly get: typeof fetch

  constructor(file: string, vault: Vault, get: typeof fetch = fetch) {
    this.file = file
    this.vault = vault
    this.get = get
  }

  /** Odczyt dopiero przy pierwszym użyciu, bo szyfrowanie działa po starcie aplikacji. */
  get value(): string | null {
    if (this.known !== undefined) return this.known
    try {
      const key = this.vault.decryptString(readFileSync(this.file))
      this.known = SHAPE.test(key) ? key : null
    } catch {
      this.known = null
    }
    return this.known
  }

  account(): Account {
    const key = this.value
    return key ? { connected: true, name: t`klucz …${key.slice(-4)}`, detail: '' } : { connected: false, name: '', detail: '' }
  }

  /** Lista modeli jest darmowa, więc nią sprawdzamy, czy klucz działa. */
  async save(input: string): Promise<void> {
    const key = input.trim()
    if (!SHAPE.test(key)) throw new Friendly(t`To nie wygląda na klucz API. Zaczyna się od sk-ant-api.`)
    if (!this.vault.isEncryptionAvailable()) throw new Friendly(t`Windows nie pozwala teraz zaszyfrować klucza, więc go nie zapisuję.`)
    const answer = await this.get('https://api.anthropic.com/v1/models?limit=1', {
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01' }, redirect: 'error', signal: AbortSignal.timeout(20_000)
    }).catch(() => null)
    if (!answer) throw new Friendly(t`Nie udało się sprawdzić klucza. Sprawdź internet i spróbuj jeszcze raz.`)
    if (answer.status === 401 || answer.status === 403) throw new Friendly(t`Anthropic odrzucił ten klucz. Skopiuj go jeszcze raz albo utwórz nowy.`)
    if (!answer.ok) throw new Friendly(t`Nie udało się sprawdzić klucza (${answer.status}). Spróbuj za chwilę.`)
    mkdirSync(dirname(this.file), { recursive: true })
    writeFileSync(this.file, this.vault.encryptString(key))
    this.known = key
  }

  clear(): void {
    rmSync(this.file, { force: true })
    this.known = null
  }
}
