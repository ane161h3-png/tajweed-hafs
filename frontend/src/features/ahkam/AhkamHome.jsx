import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { findSection } from '../../data/sections'
import { arabicNumber, useApi } from '../../lib/api'
import { makeMatcher } from '../../lib/filter'
import { openGlobalSearch } from '../search/GlobalSearch'
import Icon from '../../components/Icon'
import { completedLessons, lastVisit } from '../progress/progress'
import { BannerProgress, ListGroup, ListRow, ResumeCard, SectionBanner } from '../../components/ui'

/** الصفحة الرئيسية لقسم الأحكام: الأبواب بتقدّمها، والبحث في كل الدروس، وأكمل من آخر درس. */
export default function AhkamHome() {
  const section = findSection('ahkam')
  const navigate = useNavigate()
  const { data } = useApi('/lessons')
  const [q, setQ] = useState('')
  const done = completedLessons()
  const lessons = data?.lessons ?? []
  const last = lastVisit()
  const lastLesson = last?.path?.startsWith('/ahkam/') && last.path.split('/').length === 4 ? last : null

  const results = useMemo(() => {
    if (!q.trim()) return []
    const match = makeMatcher(q)
    const bab = (l) => section.subsections.find((s) => s.id === l.section)?.title
    return lessons.filter((l) => match(l.title, bab(l))).slice(0, 20)
  }, [q, lessons, section])

  const total = lessons.length
  const doneCount = lessons.filter((l) => done[l.id]).length

  return (
    <div>
      <SectionBanner art="ahkam" title={section.title} description={`برواية حفص عن عاصم من طريق الشاطبية: ${arabicNumber(total)} درساً في ${arabicNumber(section.subsections.length)} باباً`}>
        <BannerProgress done={doneCount} total={total} label="أنهيت" />
      </SectionBanner>

      <div className="mb-5">
        <div className="relative">
          <label htmlFor="ahkam-search" className="sr-only">
            ابحث في الدروس
          </label>
          <input
            id="ahkam-search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setQ('')
              if (e.key === 'Enter' && results[0]) navigate(`/ahkam/${results[0].section}/${results[0].id}`)
            }}
            autoComplete="off"
            placeholder="ابحث عن درس: الإخفاء، المد اللازم، القلقلة…"
            className="w-full rounded-2xl border border-line bg-surface py-3 pe-4 ps-11 shadow-[var(--shadow-1)] outline-none focus:border-accent"
          />
          <Icon name="search" size={19} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-muted" />
          {q.trim() && results.length === 0 && (
            <div className="absolute inset-x-0 top-full z-20 mt-1 rounded-xl border border-line bg-surface p-3 text-sm text-muted shadow-xl">
              لا درس بهذا الاسم.{' '}
              <button type="button" onClick={openGlobalSearch} className="font-medium text-accent underline-offset-4 hover:underline">
                ابحث في نصوص الدروس وكل البرنامج
              </button>
            </div>
          )}
          {results.length > 0 && (
            <ul className="absolute inset-x-0 top-full z-20 mt-1 max-h-[60vh] overflow-y-auto rounded-xl border border-line bg-surface shadow-xl">
              {results.map((l) => (
                <li key={l.id}>
                  <Link to={`/ahkam/${l.section}/${l.id}`} className="block border-b border-line/60 px-4 py-2 last:border-0 hover:bg-accent-soft">
                    <span className="font-medium">{l.title}</span>
                    <span className="ms-2 text-xs text-muted">{section.subsections.find((s) => s.id === l.section)?.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {lastLesson && (
        <div className="mb-5">
          <ResumeCard to={lastLesson.path} title="أكمل الدرس" subtitle={lastLesson.title} />
        </div>
      )}

      <ListGroup title="الأبواب">
        {section.subsections.map((sub, i) => {
          const list = lessons.filter((l) => l.section === sub.id)
          const d = list.filter((l) => done[l.id]).length
          const complete = list.length > 0 && d === list.length
          return (
            <ListRow key={sub.id} to={`/ahkam/${sub.id}`} title={sub.title} index={i + 1} done={complete}>
              <span className="mt-1.5 flex max-w-sm items-center gap-2">
                <span className="h-1 flex-1 overflow-hidden rounded-full bg-surface-2">
                  <span className="block h-full rounded-full bg-accent" style={{ width: `${list.length ? (d / list.length) * 100 : 0}%` }} />
                </span>
                <span className="text-xs tabular-nums text-muted">
                  {arabicNumber(d)}/{arabicNumber(list.length)}
                </span>
              </span>
            </ListRow>
          )
        })}
      </ListGroup>
    </div>
  )
}
