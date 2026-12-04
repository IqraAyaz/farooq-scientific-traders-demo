import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, FlaskConical, MessageCircle, Plus } from 'lucide-react';
import { siteConfig } from '../config/siteConfig.js';
import { getCategory, listCategories, listProducts, getProduct, useCatalog } from '../services/products.js';
import { useAsync } from '../hooks/useAsync.js';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { useQuote } from '../context/QuoteContext.jsx';
import { buildQuoteMessage, openQuoteOnWhatsApp, whatsappReady } from '../lib/quote.js';
import { Button, Field, Icon, Loading, Photo, ProductImage, QtyStepper, Todo, buttonClass, categoryIcons } from '../components/ui.jsx';
import { ProductArt } from '../components/GlassArt.jsx';
import { MaskReveal, Reveal } from '../components/motion.jsx';
import ProductCard from '../components/ProductCard.jsx';
import NotFound from './NotFound.jsx';

function Gallery({ product }) {
  const images = product.images?.length ? product.images : product.image ? [product.image] : [];
  const [active, setActive] = useState(0);
  return (
    <div>
      <MaskReveal eager from="bottom" duration={1} className="group">
        {images.length > 0
          ? <div className="aspect-square overflow-hidden bg-mint"><Photo eager src={images[active]} alt={`${product.name}, view ${active + 1}`}><ProductArt product={product} tone="light" className="h-full w-full p-[14%]" /></Photo></div>
          : <ProductImage product={product} ratio="aspect-square" />}
      </MaskReveal>
      {images.length > 1 && (
        <ul className="mt-3 flex gap-3" aria-label="Product images">
          {images.map((src, i) => (
            <li key={src}><button type="button" aria-label={`Show image ${i + 1}`} aria-pressed={active === i} onClick={() => setActive(i)} className={`h-20 w-20 overflow-hidden border-2 ${active === i ? 'border-brand' : 'border-transparent'}`}><img src={src} alt="" loading="lazy" className="h-full w-full object-cover" /></button></li>
          ))}
        </ul>
      )}
      {!product.image && !product.images?.length && <p className="mt-3 text-xs text-muted">Illustration. Product photograph to be added.</p>}
    </div>
  );
}

function ProductView({ product }) {
  const { add } = useQuote();
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState('');
  const [added, setAdded] = useState(false);
  const waReady = whatsappReady();
  useCatalog();
  const cat = getCategory(product.category);
  const { data: all } = useAsync(listProducts, []);
  usePageMeta(`${product.name} | ${siteConfig.name}`, `${product.summary} Request a quotation on WhatsApp from ${siteConfig.name}, ${siteConfig.location}.`);
  const others = (all || []).filter((p) => p.id !== product.id);
  const related = [...others.filter((p) => p.category === product.category), ...others.filter((p) => p.category !== product.category)].slice(0, 3);

  return (
    <>
      <section className="on-dark bg-gradient-to-br from-brand to-deep text-white">
        <div className="wrap pb-8 pt-[calc(72px+2rem)]">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-mint">
            <Link to="/products" className="underline-offset-4 hover:text-white hover:underline">Products</Link>
            <Icon as={ChevronRight} size={16} />
            <Link to={`/products?category=${product.category}`} className="underline-offset-4 hover:text-white hover:underline">{cat?.label}</Link>
          </nav>
        </div>
        <div className="ticks" aria-hidden="true" />
      </section>

      <div className="wrap py-12 md:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
          <Gallery product={product} />
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow">{cat?.label}</p>
            <h1 className="mt-4 text-[clamp(2rem,3.6vw,3rem)] leading-[1.08]">{product.name}</h1>
            <p className="mt-4 text-lg text-muted">{product.summary}</p>
            {product.code && <p className="mt-2 text-sm text-muted">Product code <span className="font-medium text-ink">{product.code}</span></p>}
            <p className="mt-3 text-sm">Prices and availability on request. {product.isSample && <Todo>sample product, not real inventory</Todo>}</p>
            <div className="mt-8 space-y-5 border-t border-line pt-8">
              {product.sizes.length > 0 && (
                <Field as="select" id="size" label="Size" optional hint="Leave unset to confirm the size in your message." value={size} onChange={(e) => setSize(e.target.value)}>
                  <option value="">Not selected</option>
                  {product.sizes.map((s) => <option key={s} value={s}>{s}</option>)}
                </Field>
              )}
              <div>
                <p className="mb-1.5 text-sm font-medium">Quantity</p>
                <QtyStepper value={qty} onChange={setQty} label="Quantity" />
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <button type="button" disabled={!waReady} className={buttonClass('dark')}
                  onClick={() => openQuoteOnWhatsApp(buildQuoteMessage({ items: [{ name: product.name, code: product.code, sizes: product.sizes, size, qty }] }))}>
                  <Icon as={MessageCircle} />Request Quotation via WhatsApp
                </button>
                <Button onClick={() => { add(product, { qty, size }); setAdded(true); }}><Icon as={Plus} />Add to Quote Cart</Button>
              </div>
              <p className="text-sm text-muted">WhatsApp opens with this product and quantity already written. Need several products? Add them to your Quote Cart and send one request.</p>
              {!waReady && <p className="text-sm"><Todo>WhatsApp number in siteConfig.js</Todo></p>}
              {added && <p role="status" className="text-sm">Added to your Quote Cart. <Link to="/quote" className="font-medium text-brand underline underline-offset-2">View Quote Cart</Link></p>}
            </div>
          </div>
        </div>

        <section className="mt-20 grid gap-8 border-t border-line pt-14 lg:grid-cols-[1fr_1.6fr] lg:gap-20" aria-labelledby="specs-title">
          <div><p className="eyebrow">Product information</p><h2 id="specs-title" className="mt-4 text-3xl">Specifications</h2>{product.description ? <p className="mt-4 whitespace-pre-line text-muted">{product.description}</p> : product.isSample && <p className="mt-3 text-sm text-muted">Values marked TODO are still to be confirmed by the business. Nothing here is guessed.</p>}</div>
          <div>
            <dl className="divide-y divide-line border-y border-line">
              {product.specs.map(([k, v]) => (
                <div key={k} className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr]">
                  <dt className="text-sm text-muted">{k}</dt>
                  <dd>{v.startsWith('TODO') ? <Todo>{v.replace(/^TODO:?\s*/, '')}</Todo> : v}</dd>
                </div>
              ))}
            </dl>
            {product.sizes.length > 0 && (
              <div className="mt-6"><p className="text-sm text-muted">Available sizes</p>
                <ul className="mt-2 flex flex-wrap gap-2">{product.sizes.map((s) => <li key={s} className="rounded-full bg-mint px-4 py-1.5 text-sm text-brand">{s}</li>)}</ul></div>
            )}
          </div>
        </section>
      </div>

      {related.length > 0 && (
        <section className="border-t border-line bg-mint/40 py-16 md:py-20" aria-labelledby="rel-title">
          <div className="wrap">
            <p className="eyebrow">Keep browsing</p>
            <h2 id="rel-title" className="mt-4 text-3xl">Related products</h2>
            <div className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p, i) => <Reveal key={p.id} className="h-full" delay={i * 0.06}><ProductCard product={p} index={i} /></Reveal>)}
            </div>
            <ul className="mt-14 flex flex-wrap gap-2 border-t border-brand/15 pt-8" aria-label="Other categories">
              {listCategories().filter((c) => c.id !== product.category).map((c) => (
                <li key={c.id}><Link to={`/products?category=${c.id}`} className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-brand/30 bg-white px-5 text-sm font-medium text-brand transition-colors hover:bg-brand hover:text-white"><Icon as={categoryIcons[c.id] || FlaskConical} size={18} />{c.label}</Link></li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}

export default function ProductDetails() {
  const { id } = useParams();
  const { data, loading, error, retry } = useAsync(() => getProduct(id), [id]);
  if (loading) return <div className="on-dark bg-brand pt-[calc(72px+2rem)] text-white"><div className="wrap pb-16"><Loading label="Loading product…" /></div></div>;
  if (error) return <div className="wrap py-16 pt-[calc(72px+4rem)]" role="alert"><p className="text-danger">We could not load this product.</p><Button className="mt-4" onClick={retry}>Try again</Button></div>;
  if (!data) return <NotFound message="We could not find that product." />;
  return <ProductView key={data.id} product={data} />;
}
