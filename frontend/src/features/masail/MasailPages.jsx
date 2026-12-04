import { Link, useParams } from 'react-router'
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

export function MasailBab() {
  const { bab } = useParams()
  const section = findSection('masail')
  const sub = findSubsection('masail', bab)
  if (!sub) return <NotFound />
  return (
    <article>
      <h1 className="text-2xl font-bold">{sub.title}</h1>
      {sub.description && <p className="mt-1 text-muted">{sub.description}</p>}
      <div className="mt-6 rounded-2xl border border-dashed border-line bg-surface p-6 text-center">
        <p className="font-medium">مسائل هذا الباب قيد الإضافة</p>
        <p className="mt-1 text-sm text-muted">تُضاف بنصّها من «{MARJA.book}» بعد مراجعتها مسألةً مسألة.</p>
      </div>
      <MarjaNote />
      <p className="mt-6 text-sm">
        <Link to={sectionPath(section)} className="text-accent hover:underline">
          → كل أبواب المسائل
        </Link>
      </p>
    </article>
  )
}
