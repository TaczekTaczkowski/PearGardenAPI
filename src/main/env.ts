// Zmienne, które podstawiłyby inne konto albo skierowały zapytania gdzie indziej. Liczy się tylko klucz wpisany w aplikacji.
const PAID_OR_REDIRECTED = /^(ANTHROPIC_|CLAUDE_CODE_USE_)/i

// Ślady po terminalu z `claude`, z którego ktoś mógł uruchomić aplikację.
const PARENT_SESSION = /^(CLAUDECODE$|CLAUDE_PID$|CLAUDE_EFFORT$|CLAUDE_CODE_)/i
const KEEP = /^(CLAUDE_CODE_GIT_BASH_PATH|CLAUDE_CODE_USE_POWERSHELL_TOOL)$/i

/** Kopia środowiska bez kluczy API. Resztę (np. PATH) trzeba przekazać, bo SDK zastępuje całość. */
export function cleanEnv(source: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  return Object.fromEntries(
    Object.entries(source).filter(
      ([name]) => KEEP.test(name) || !(PAID_OR_REDIRECTED.test(name) || PARENT_SESSION.test(name))
    )
  )
}

/** Środowisko agentów z kluczem użytkownika. Same komendy agentów klucza nie dostają. */
export function keyEnv(env: NodeJS.ProcessEnv, key: string | null): NodeJS.ProcessEnv {
  return { ...env, CLAUDE_CODE_SUBPROCESS_ENV_SCRUB: '1', ...(key && { ANTHROPIC_API_KEY: key }) }
}

/** Bez klucza nie wolno zacząć, bo program agenta sięgnąłby po inne logowanie z tego komputera. */
export const lacksKey = (env: NodeJS.ProcessEnv): boolean => !env['ANTHROPIC_API_KEY']
