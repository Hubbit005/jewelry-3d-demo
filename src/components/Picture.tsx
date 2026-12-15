const BASE = import.meta.env.BASE_URL;

type Props = {
  /** Base name under public/img, e.g. `campaign-earring`. */
  name: string;
  alt: string;
  width: number;
  height: number;
  /** Width of the small variant (`name-<small>.webp`). */
  small: number;
  sizes: string;
  className?: string;
  eager?: boolean;
  parallax?: number;
  zoom?: boolean;
};

/** AVIF with WebP fallback, two widths each, lazy by default. */
export function Picture({name, alt, width, height, small, sizes, className, eager, parallax, zoom}: Props) {
  const set = (ext: string) => `${BASE}img/${name}-${small}.${ext} ${small}w, ${BASE}img/${name}.${ext} ${width}w`;
  return (
    <picture>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <img
        src={`${BASE}img/${name}.webp`}
        srcSet={set('webp')}
        sizes={sizes}
        width={width}
        height={height}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        data-parallax={parallax}
        data-zoom={zoom ? '' : undefined}
        className={className}
      />
    </picture>
  );
}
