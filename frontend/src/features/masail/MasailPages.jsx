import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import FilterBox from '../../components/FilterBox'
import { arabicNumber } from '../../lib/api'
import { highlightParts, makeMatcher } from '../../lib/filter'
import { findSection, findSubsection, sectionPath, subsectionPath } from '../../data/sections'
import Icon from '../../components/Icon'
import NotFound from '../../pages/NotFound'
import { ListGroup, ListRow, SectionBanner } from '../../components/ui'

// المسائل الشرعية على فتاوى المرجع الذي اختاره صاحب البرنامج. النص يُنقل حرفياً من الرسالة العملية
// المنشورة في موقع مكتبه مع رقم كل مسألة، ولا يُصاغ ولا يُختصر، لأن أي تغيير في عبارة الفتوى قد يغيّر حكمها.
export const MARJA = {
  name: 'السيد علي الحسيني السيستاني (دام ظله)',
  book: 'المسائل المنتخبة',
  site: 'https://www.sistani.org/arabic/',
}

function MarjaNote() {
  return (
    <aside className="mt-6 rounded-2xl border border-line bg-surface p-4 text-sm leading-7">
      <p className="font-semibold">على فتاوى {MARJA.name}</p>
      <p className="text-muted">
        تُنقل المسائل بنصّها من رسالته العملية «{MARJA.book}» مع رقم كل مسألة، دون اختصار أو إعادة صياغة. وللاستفتاء في مسألة لا تجدها،
        راجع الموقع الرسمي لمكتبه.
      </p>
      <a href={MARJA.site} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 font-medium text-accent hover:underline">
        الموقع الرسمي لمكتب سماحته <Icon name="chevron" size={16} />
      </a>
    </aside>
  )
}

export function MasailHome() {
  const section = findSection('masail')
  return (
    <div>
      <SectionBanner art="masail" title={section.title} description={section.description} />
      <ListGroup>
        {section.subsections.map((sub, i) => (
          <ListRow key={sub.id} to={subsectionPath(section, sub)} title={sub.title} desc={sub.description} index={i + 1} />
        ))}
      </ListGroup>
      <MarjaNote />
    </div>
  )
}

const LOADERS = {
  taqlid: () => import('./data/taqlid.json'),
  tahara: () => import('./data/tahara.json'),
  salat: () => import('./data/salat.json'),
  sawm: () => import('./data/sawm.json'),
  hajj: () => import('./data/hajj.json'),
  zakat: () => import('./data/zakat.json'),
  khums: () => import('./data/khums.json'),
  muamalat: () => import('./data/muamalat.json'),
  atima: () => import('./data/atima.json'),
}

function useBab(bab) {
  const [state, setState] = useState({ data: null, error: null })
  useEffect(() => {
    let live = true
    setState({ data: null, error: null })
    const load = LOADERS[bab]
    if (!load) return
    load().then(
      (m) => live && setState({ data: m.default ?? m, error: null }),
      (error) => live && setState({ data: null, error }),
    )
    return () => {
      live = false
    }
  }, [bab])
  return state
}

/** سطر من نص الموقع: «**1-**» علامة الترقيم الغامقة في الأصل، والبقية نص كما هو، مع تظليل كلمات البحث */
function Line({ text, q }) {
  return text.split(/(\*\*[^*]*\*\*)/).map((part, i) =>
    part.startsWith('**') ? (
      <b key={i} className="text-gold">
        {part.slice(2, -2)}
      </b>
    ) : (
      <Highlight key={i} text={part} q={q} />
    ),
  )
}

function Highlight({ text, q }) {
  if (!q) return text
  return highlightParts(text, q).map((p, i) =>
    p.hit ? (
      <mark key={i} className="rounded bg-gold/30 px-0.5 text-ink">
        {p.text}
      </mark>
    ) : (
      p.text
    ),
  )
}

function Mas({ m, q }) {
  return (
    <li id={`m-${m.n}`} className="masala scroll-mt-4">
      <a href={`#m-${m.n}`} className="masala-num" aria-label={`المسألة ${m.n}`}>
        {arabicNumber(m.n)}
      </a>
      <div className="min-w-0 flex-1 space-y-1.5">
        {m.lines.map((l, i) => (
          <p key={i}>
            <Line text={l} q={q} />
          </p>
        ))}
        {m.printed && <p className="text-xs text-muted">رقمها في الموقع ({arabicNumber(m.printed)})، والصحيح بحسب التسلسل {arabicNumber(m.n)}.</p>}
      </div>
    </li>
  )
}

function Chapter({ c, q, showTitle }) {
  return (
    <section id={`ch-${c.id}`} aria-labelledby={`ch-${c.id}-h`} className="scroll-mt-4">
      <h2 id={`ch-${c.id}-h`} className={showTitle ? 'mb-3 mt-8 flex items-baseline gap-2 text-xl font-bold first:mt-0' : 'sr-only'}>
        {c.title}
        <a href={c.url} target="_blank" rel="noreferrer" className="text-xs font-normal text-muted hover:text-accent">
          المصدر
        </a>
      </h2>
      {c.intro.length > 0 && !q && (
        <div className="mb-3 space-y-1.5 rounded-2xl bg-surface-2/60 px-4 py-3 leading-8">
          {c.intro.map((l, i) => (
            <p key={i}>
              <Line text={l} />
            </p>
          ))}
        </div>
      )}
      <ol className="masail-list">
        {c.masail.map((m) => (
          <Mas key={m.n} m={m} q={q} />
        ))}
      </ol>
    </section>
  )
}

export function MasailBab() {
  const { bab } = useParams()
  const section = findSection('masail')
  const sub = findSubsection('masail', bab)
  const { data, error } = useBab(bab)
  const [q, setQ] = useState('')
  const { hash } = useLocation()

  const shown = useMemo(() => {
    if (!data) return []
    if (!q.trim()) return data.chapters
    const match = makeMatcher(q)
    return data.chapters
      .map((c) => ({ ...c, masail: c.masail.filter((m) => match(String(m.n), ...m.lines)) }))
      .filter((c) => c.masail.length)
  }, [data, q])

  // رابط مباشر لمسألة (#m-35) أو فصل: يُمرَّر إليه بعد تحميل النص
  useEffect(() => {
    if (!data || !hash) return
    document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView()
  }, [data, hash])

  if (!sub) return <NotFound />
  const total = data?.chapters.reduce((n, c) => n + c.masail.length, 0) ?? 0
  const found = shown.reduce((n, c) => n + c.masail.length, 0)
  const many = (data?.chapters.length ?? 0) > 1

  return (
    <article>
      <h1 className="text-2xl font-bold">{sub.title}</h1>
      <p className="mt-1 text-muted">
        {sub.description ? `${sub.description}. ` : ''}
        {data && `${arabicNumber(total)} مسألة من «${MARJA.book}».`}
      </p>

      {error && <p className="mt-6 rounded-2xl border border-line bg-surface p-5 text-muted">تعذّر تحميل المسائل. أعد المحاولة.</p>}
      {!data && !error && <p className="py-10 text-center text-muted">جارٍ تحميل المسائل…</p>}

      {data && (
        <>
          <FilterBox
            className="mb-4 mt-5"
            value={q}
            onChange={setQ}
            placeholder="ابحث في مسائل الباب: كلمة أو رقم مسألة"
            label="ابحث في مسائل الباب"
            count={found}
            total={total}
          />
          {many && !q && (
            <details className="mb-6 rounded-2xl border border-line bg-surface shadow-[var(--shadow-1)]">
              <summary className="cursor-pointer select-none px-4 py-3 font-semibold">فصول الباب ({arabicNumber(data.chapters.length)})</summary>
              <ol className="grid gap-x-4 border-t border-line px-4 py-3 text-sm sm:grid-cols-2">
                {data.chapters.map((c) => (
                  <li key={c.id}>
                    <a href={`#ch-${c.id}`} className="flex justify-between gap-2 py-1.5 hover:text-accent">
                      <span>{c.title}</span>
                      <span className="tabular-nums text-muted">{arabicNumber(c.masail.length)}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </details>
          )}
          {q && found === 0 && <p className="rounded-xl border border-dashed border-line p-6 text-center text-muted">لا مسألة مطابقة في هذا الباب.</p>}
          {shown.map((c) => (
            <Chapter key={c.id} c={c} q={q.trim()} showTitle={many} />
          ))}
        </>
      )}

      <MarjaNote />
      <p className="mt-6 text-sm">
        <Link to={sectionPath(section)} className="text-accent hover:underline">
          → كل أبواب المسائل
        </Link>
      </p>
    </article>
  )
}
