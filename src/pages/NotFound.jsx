import { Link } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { Arrow, PageHeader, buttonClass } from '../components/ui.jsx';
import { ProductArt } from '../components/GlassArt.jsx';

export default function NotFound({ message = 'That page does not exist.' }) {
  usePageMeta('Page not found | Farooq Scientific Traders', 'The page you were looking for could not be found.');
  return (
    <PageHeader eyebrow="Error 404" title="Page not found" emphasis="found" lede={message}
      aside={<div className="hidden h-64 lg:block"><ProductArt product={{ id: 'volumetric-flask' }} tone="dark" className="h-full w-full" /></div>}>
      <div className="flex flex-wrap gap-3">
        <Link to="/products" className={buttonClass('primary')}>Browse products<Arrow /></Link>
        <Link to="/" className={buttonClass('light')}>Back to home</Link>
      </div>
    </PageHeader>
  );
}
