# Photography slots
Drop real photographs here (WebP or AVIF, max 1600px wide), then reference them in
`src/data/imagery.js` (hero, glass blowing, about, categories) or as `image: '/images/products/<id>.webp'`
on a product in `src/data/products.js`. Until a slot is filled the site shows its built-in illustration.
Only use photographs of the business's own stock or clearly licensed images.
Products without a photo show their own illustration (src/components/GlassArt.jsx).
