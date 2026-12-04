import { Link } from 'react-router-dom';
import { photos } from '../data/imagery.js';
import { CategoryArt } from './GlassArt.jsx';
import { Arrow, Photo } from './ui.jsx';

const tones = {
  deep:   { bg: 'bg-deep text-white', art: 'dark', sub: 'text-mint', idx: 'text-mint' },
  brand:  { bg: 'bg-brand text-white', art: 'dark', sub: 'text-mint', idx: 'text-mint' },
  mint:   { bg: 'bg-mint text-brand', art: 'light', sub: 'text-brand/80', idx: 'text-brand' },
  accent: { bg: 'bg-accent text-deep', art: 'onAccent', sub: 'text-deep/80', idx: 'text-deep' },
};

/** Editorial category tile. Size and tone are set by the grid; art zooms slowly on hover. */
export default function CategoryTile({ category, index, tone = 'deep', className = '', wide = false }) {
  const t = tones[tone];
  const photo = category.image || photos.category[category.id];
  return (
    <Link to={`/products?category=${category.id}`} aria-label={`${category.label}: explore category`}
      className={`group relative isolate flex flex-col justify-between overflow-hidden ${t.bg} ${className}`}>
      <div className={`absolute inset-0 -z-10 flex items-center justify-center px-6 pb-[12.5rem] pt-10 lg:pb-[9.5rem] transition-transform duration-[1100ms] ease-out group-hover:scale-[1.05] ${wide ? 'lg:left-auto lg:w-[55%] lg:pb-8 lg:pt-8' : ''}`}>
        <Photo src={photo} alt={category.label}><CategoryArt id={category.id} tone={t.art} className="h-full w-full max-w-[36rem]" /></Photo>
      </div>
      <span className={`p-6 font-display text-lg ${t.idx}`} aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
      <div className={`p-6 pt-0 ${wide ? 'lg:max-w-[45%] lg:pb-8' : ''}`}>
        <h3 className="font-display text-3xl leading-tight text-current">{category.label}</h3>
        <p className={`mt-1 max-w-sm text-sm ${t.sub}`}>{category.blurb}</p>
        <span className="mt-4 inline-flex items-center gap-2 border-b border-current pb-0.5 text-sm font-semibold">Explore category<Arrow size={16} /></span>
      </div>
    </Link>
  );
}
