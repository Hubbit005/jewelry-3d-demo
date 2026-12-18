import {useRef, useState} from 'react';
import {collection, type Product} from '../content';
import {bag, formatPrice} from '../lib/bag';
import {scrollToHash} from '../lib/scroll';
import {useReveal} from '../hooks/useReveal';
import {Picture} from './Picture';

const BASE = import.meta.env.BASE_URL;

function AddButton({onAdd, label = 'Add to bag', className = ''}: {onAdd: () => void; label?: string; className?: string}) {
  const [added, setAdded] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        onAdd();
        setAdded(true);
        window.setTimeout(() => setAdded(false), 1600);
      }}
      className={`glint rounded-full border border-fg/30 t-small px-4 py-2 transition-colors duration-300 hover:border-fg hover:bg-fg hover:text-bg ${className}`}
    >
      <span aria-live="polite">{added ? 'Added' : label}</span>
    </button>
  );
}

function ProductCard({p, i}: {p: Product; i: number}) {
  const add = () =>
    bag.add({
      key: p.id === 'solitaire' ? 'solitaire|ruby|yellow|' : p.id,
      name: p.name,
      detail: p.id === 'solitaire' ? 'Ruby, 18k yellow gold' : p.detail,
      price: p.price,
      image: `${p.image}-720`,
    });
  return (
    <article data-reveal style={{'--d': `${(i % 4) * 90}ms`} as React.CSSProperties} className={`group col-span-full md:col-span-4 xl:col-span-3 ${i % 2 === 1 ? 'xl:mt-24' : ''}`}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[2px] bg-greige">
        <Picture
          name={p.image}
          alt={p.alt}
          width={1200}
          height={1500}
          small={720}
          sizes="(min-width: 1280px) 22vw, (min-width: 640px) 44vw, 88vw"
          className="h-full w-full object-cover transition-transform duration-[1.4s] ease-[var(--ease-silk)] group-hover:scale-[1.04]"
        />
      </div>
      <h3 className="t-h3 display mt-6">{p.name}</h3>
      <p className="t-small mt-2 min-h-[3em] text-muted">{p.detail}</p>
      <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4">
        <span className="t-small font-mono tracking-wide">{formatPrice(p.price)}</span>
        <div className="flex items-center gap-2">
          {p.link && (
            <a
              href={p.link}
              onClick={(e) => {
                e.preventDefault();
                scrollToHash(p.link!);
              }}
              className="t-small px-2 py-2 text-muted underline-offset-4 transition-colors hover:text-fg hover:underline"
            >
              Configure
            </a>
          )}
          <AddButton onAdd={add} />
        </div>
      </div>
    </article>
  );
}

/** Four packshots on linen, prices, and the three-piece set. */
export function Collection() {
  const ref = useRef<HTMLElement>(null);
  useReveal(ref);
  const [t1, t2] = collection.title;
  const s = collection.set;

  return (
    <section ref={ref} id="collection" aria-labelledby="collection-title" className="relative z-10 bg-bg text-fg">
      <div className="section-y">
        <div className="page-grid">
          <p data-reveal className="label col-span-full text-accent-soft">
            {collection.eyebrow}
          </p>
          <h2 id="collection-title" data-reveal style={{'--d': '80ms'} as React.CSSProperties} className="t-h2 display col-span-full mt-6 md:col-span-5 xl:col-span-8">
            {t1}{' '}
            <em className="block pl-[0.8em] text-accent-soft max-md:pl-[0.4em]">{t2}</em>
          </h2>
          <p data-reveal style={{'--d': '160ms'} as React.CSSProperties} className="t-body col-span-full mt-12 self-end text-muted md:col-span-3 md:mt-0 md:pb-4 xl:col-span-4">
            {collection.lede}
          </p>
        </div>

        <div className="page-grid mt-24 gap-y-16">
          {collection.products.map((p, i) => (
            <ProductCard key={p.id} p={p} i={i} />
          ))}
        </div>

        {/* The set */}
        <div className="page-grid mt-[var(--sy)]">
        <div data-reveal className="col-span-full grid grid-cols-subgrid items-center gap-y-12 border border-line px-6 py-12 md:px-0 xl:py-16">
          <div className="col-span-full md:col-span-6 md:col-start-2 xl:col-span-4 xl:col-start-2">
            <p className="label text-accent-soft">{s.eyebrow}</p>
            <h3 className="t-h3 display mt-6">
              {s.title.split(', ')[0]}, <em className="text-accent-soft">{s.title.split(', ').slice(1).join(', ')}</em>
            </h3>
            <p className="t-body mt-6 text-muted">{s.body}</p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <span className="t-body font-mono tracking-wide">{formatPrice(s.price)}</span>
              <AddButton
                label="Add the set"
                onAdd={() =>
                  bag.add({key: s.id, name: s.eyebrow, detail: s.title, price: s.price, image: `${s.pieces[0]}-720`})
                }
                className="px-6 py-3"
              />
            </div>
          </div>
          <div className="col-span-full grid grid-cols-3 gap-3 md:col-span-6 md:col-start-2 xl:col-span-5 xl:col-start-7">
            {s.pieces.map((img, i) => (
              <div key={img} className={`aspect-[4/5] overflow-hidden rounded-[2px] bg-greige ${i === 1 ? 'translate-y-6' : ''}`}>
                <img src={`${BASE}img/${img}-720.webp`} alt="" width={720} height={900} loading="lazy" decoding="async" className="h-full w-full object-cover" />
              </div>
            ))}
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
