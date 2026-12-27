import type { AccountInfo } from '@anthropic-ai/claude-agent-sdk'
import type { AccountProblem } from '../shared/types'

/** Zapytania mogą iść tylko z klucza użytkownika, nigdy z logowania do claude.ai. */
export function accountProblem(info: AccountInfo): AccountProblem | null {
  return info.apiKeySource === 'ANTHROPIC_API_KEY' && (info.apiProvider ?? 'firstParty') === 'firstParty' ? null : 'key'
}
