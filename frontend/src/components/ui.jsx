import { Link } from 'react-router'
import Icon from './Icon'
import TileArt from './TileArt'
import { arabicNumber } from '../lib/api'

// عناصر الواجهة المشتركة: لغة بصرية واحدة لكل صفحات الأقسام، مأخوذة من الشاشة الرئيسية
// (الأخضر العميق بنقش النجمة الثمانية، والرسوم المجسّمة، والذهبي للتمييز).

/** نقش هندسي (نجمة ثمانية من مربعين متقاطعين) يتكرر خلفيةً للبطاقات الخضراء */
export function StarPattern({ id = 'star-pattern', className = 'opacity-[0.09]' }) {
  return (
    <svg className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden="true">
      <defs>
        <pattern id={id} width="56" height="56" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="#fff" strokeWidth="1.2" transform="translate(28 28)">
            <rect x="-13" y="-13" width="26" height="26" />
            <rect x="-13" y="-13" width="26" height="26" transform="rotate(45)" />
            <circle r="5" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}

/**
 * رأس صفحة القسم: لوحة خضراء بالنقش، عنوان القسم ووصفه، ورسم القسم المجسّم.
 * children: ما يُعرض داخل اللوحة تحت العنوان (شريط تقدّم، أرقام موجزة…).
 */
export function SectionBanner({ art, title, description, children }) {
  return (
    <header className="banner relative mb-5 overflow-hidden rounded-3xl px-5 pb-5 pt-5 text-white sm:px-7 sm:pt-6">
      <StarPattern id={`banner-${art}`} />
      <div className="relative flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-[1.65rem] font-bold leading-tight sm:text-3xl">{title}</h1>
          {description && <p className="mt-1.5 text-[0.92rem] leading-6 text-white/78">{description}</p>}
        </div>
        <TileArt name={art} className="-my-2 size-[5.5rem] shrink-0 drop-shadow-[0_6px_10px_rgb(0_0_0/0.35)] sm:size-28" />
      </div>
      {children && <div className="relative mt-4">{children}</div>}
    </header>
  )
}

/** شريط تقدّم على اللوحة الخضراء */
export function BannerProgress({ done, total, label }) {
  const pct = total ? Math.round((done / total) * 100) : 0
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-black/15 px-4 py-2.5 ring-1 ring-white/10">
      <span className="text-sm text-white/80">{label}</span>
      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/15">
        <span className="block h-full rounded-full bg-[#e2bd6c]" style={{ width: `${pct}%` }} />
      </span>
      <span className="text-sm font-semibold tabular-nums">
        {arabicNumber(done)} / {arabicNumber(total)}
      </span>
    </div>
  )
}

/** رقم داخل نجمة ثمانية (شكل ربع الحزب): للقوائم المرتّبة فقط (الأبواب والمستويات والمخارج) */
export function StarNumber({ n, done = false }) {
  return (
    <span className={`star-num ${done ? 'is-done' : ''}`} aria-hidden={done ? undefined : 'true'}>
      <svg viewBox="0 0 40 40" className="absolute inset-0 size-full">
        <g transform="translate(20 20)">
          <rect x="-13" y="-13" width="26" height="26" rx="2.5" />
          <rect x="-13" y="-13" width="26" height="26" rx="2.5" transform="rotate(45)" />
        </g>
      </svg>
      <span className="relative">{done ? <Icon name="check" size={16} /> : arabicNumber(n)}</span>
      {done && <span className="sr-only">مكتمل</span>}
    </span>
  )
}

/** مجموعة قائمة: سطح واحد بفواصل رفيعة، بدل بطاقات منفصلة متشابهة */
export function ListGroup({ title, children, className = '' }) {
  return (
    <section className={className}>
      {title && <h2 className="mb-2 px-1 text-sm font-semibold text-muted">{title}</h2>}
      <ul className="list-group">{children}</ul>
    </section>
  )
}

/**
 * سطر في القائمة. index: رقم الترتيب (يظهر في نجمة)، icon: أيقونة بدل الرقم للقوائم غير المرتّبة.
 * children: ما يُعرض تحت العنوان (شريط تقدّم مثلاً).
 */
export function ListRow({ to, title, desc, index, icon, done = false, children }) {
  return (
    <li>
      <Link to={to} className="list-row group">
        {index != null ? (
          <StarNumber n={index} done={done} />
        ) : icon ? (
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
            <Icon name={icon} size={20} />
          </span>
        ) : null}
        <span className="min-w-0 flex-1">
          <span className="block font-semibold leading-snug">{title}</span>
          {desc && <span className="mt-0.5 block text-sm leading-6 text-muted">{desc}</span>}
          {children}
        </span>
        <Icon name="chevron" size={18} className="shrink-0 text-muted/70 transition group-hover:-translate-x-0.5 group-hover:text-accent" />
      </Link>
    </li>
  )
}

/** زر «أكمل» البارز: آخر درس أو آخر قراءة */
export function ResumeCard({ to, title, subtitle }) {
  return (
    <Link to={to} className="resume-card group">
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#e2bd6c] text-[#3d2a08] shadow-sm">
        <Icon name="resume" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        <span className="block truncate text-sm text-muted">{subtitle}</span>
      </span>
      <Icon name="chevron" size={18} className="shrink-0 text-muted/70 transition group-hover:text-accent" />
    </Link>
  )
}
