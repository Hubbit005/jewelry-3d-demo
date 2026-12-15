import {useEffect, useRef} from 'react';

const BASE = import.meta.env.BASE_URL;

/**
 * A silent macro loop that plays only while on screen. With reduced motion
 * it is a still: the poster, no autoplay.
 */
export function LoopVideo({name, reduced, className}: {name: string; reduced: boolean; className?: string}) {
  const ref = useRef<HTMLVideoElement>(null);
  const poster = `${BASE}video/${name}-poster.webp`;

  useEffect(() => {
    const v = ref.current;
    if (!v || reduced) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (v.preload !== 'auto') v.preload = 'auto';
          v.play().catch(() => {});
        } else v.pause();
      },
      {rootMargin: '10% 0px'},
    );
    io.observe(v);
    return () => io.disconnect();
  }, [reduced]);

  if (reduced) {
    return <img src={poster} alt="" width={1280} height={724} loading="lazy" decoding="async" className={className} />;
  }
  return (
    <video ref={ref} className={className} poster={poster} muted loop playsInline preload="none" aria-hidden tabIndex={-1} width={1280} height={724}>
      <source src={`${BASE}video/${name}.webm`} type="video/webm" />
      <source src={`${BASE}video/${name}.mp4`} type="video/mp4" />
    </video>
  );
}
