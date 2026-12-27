import { DAY_LIMITS, PAUSE_LEVELS, TASK_BUDGET, TASK_SIZES, type TaskSize, type UsageRules } from '../../shared/types'
import { t } from '../../shared/i18n'


const SIZES: Record<TaskSize, { name: string; about: string }> = {
  small: { name: t`Małe`, about: t`Częste przerwy, najmniejsze zużycie.` },
  normal: { name: t`Zwykłe`, about: t`Przerwa tylko przy dużych zadaniach.` },
  big: { name: t`Duże`, about: t`Rzadkie przerwy. Jedno zadanie może zużyć naprawdę dużo.` }
}

/** Kiedy postacie mają przerwać pracę i zapytać, czy kontynuować. */
export function UsagePanel({ usage, byKey }: { usage: UsageRules; byKey: boolean }) {
  return (
    <>
      <h3 id="usage-size">{t`Zadania bez przerwy`}</h3>
      <div className="modes" role="radiogroup" aria-labelledby="usage-size">
        {TASK_SIZES.map((size) => (
          <button key={size} className="pb" role="radio" aria-checked={usage.size === size} onClick={() => void window.garden.setUsage({ size })}>
            {SIZES[size].name}
          </button>
        ))}
        <p className="hint">{SIZES[usage.size].about} {byKey && t`Przerwa co około ${TASK_BUDGET[usage.size]} $.`}</p>
      </div>
      {byKey ? (
        <>
          <h3 id="usage-day">{t`Dzienny limit kosztu`}</h3>
          <div className="modes" role="radiogroup" aria-labelledby="usage-day">
            {[...DAY_LIMITS, null].map((dayUsd) => (
              <button key={dayUsd ?? 'none'} className="pb" role="radio" aria-checked={usage.dayUsd === dayUsd} onClick={() => void window.garden.setUsage({ dayUsd })}>
                {dayUsd === null ? t`Brak` : `${dayUsd} $`}
              </button>
            ))}
            <p className="hint">{usage.dayUsd === null ? t`Nic nie zatrzyma wydatków. Ustaw limit na stronie Anthropic.` : t`Potem zapytam, czy pracować dalej. To szacunek i zaczęte zadania mogą go przekroczyć, więc ustaw też limit na stronie Anthropic.`}</p>
          </div>
        </>
      ) : (
        <>
      <h3 id="usage-pause">{t`Przerwa przy limicie planu`}</h3>
      <div className="modes" role="radiogroup" aria-labelledby="usage-pause">
        {[...PAUSE_LEVELS, null].map((pauseAt) => (
          <button key={pauseAt ?? 'none'} className="pb" role="radio" aria-checked={usage.pauseAt === pauseAt} onClick={() => void window.garden.setUsage({ pauseAt })}>
            {pauseAt === null ? t`Brak` : `${pauseAt}%`}
          </button>
        ))}
        <p className="hint">{usage.pauseAt === null ? t`Postacie pracują, aż limit się skończy.` : t`Potem zapytam, czy pracować dalej.`}</p>
      </div>
        </>
      )}
    </>
  )
}
