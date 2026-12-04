import { useParams } from 'react-router'
import { findSection, subsectionPath } from '../data/sections'
import { ListGroup, ListRow, SectionBanner } from '../components/ui'
import NotFound from './NotFound'

// الأقسام التي أقسامها الفرعية مراحل متتالية تُرقَّم؛ البقية أدوات مستقلة تظهر بأيقونة القسم
const ORDERED = new Set(['makharij', 'sifat', 'quiz', 'ahkam', 'masail'])

// أيقونة لكل أداة في الأقسام غير المرتّبة
const SUB_ICONS = {
  'mushaf/surahs': 'list',
  'mushaf/juz': 'layers',
  'mushaf/pages': 'grid',
  'mushaf/search': 'search',
  'mushaf/bookmarks': 'star',
  'listen/reciters': 'listen',
  'listen/offline': 'download',
  'teacher/share': 'share',
  'teacher/card': 'qr',
  'teacher/students': 'teacher',
  'teacher/attendance': 'check',
  'teacher/cards': 'print',
  'settings/guide': 'guide',
  'settings/display': 'type',
  'settings/colors': 'palette',
  'settings/audio': 'listen',
  'settings/progress': 'chart',
  'settings/notebook': 'notebook',
  'settings/feedback': 'mail',
  'settings/about': 'info',
}
export const subIcon = (sectionId, subId) => SUB_ICONS[`${sectionId}/${subId}`]

export default function SectionPage({ sectionId }) {
  const params = useParams()
  const section = findSection(sectionId ?? params.sectionId)
  if (!section) return <NotFound />
  const ordered = ORDERED.has(section.id)

  return (
    <div>
      <SectionBanner art={section.icon} title={section.title} description={section.description} />
      <ListGroup>
        {section.subsections.map((sub, i) => (
          <ListRow
            key={sub.id}
            to={subsectionPath(section, sub)}
            title={sub.title}
            desc={sub.description}
            index={ordered ? i + 1 : undefined}
            icon={ordered ? undefined : subIcon(section.id, sub.id) ?? section.icon}
          />
        ))}
      </ListGroup>
    </div>
  )
}
