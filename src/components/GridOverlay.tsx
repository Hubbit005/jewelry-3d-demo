import {useEffect, useState} from 'react';

/** Dev only: G shows and hides the page grid over everything, for checking alignment. */
export function GridOverlay() {
  const [on, setOn] = useState(() => new URLSearchParams(location.search).has('grid'));
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'g' && e.key !== 'G') return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if ((e.target as HTMLElement | null)?.closest('input, textarea, select, [contenteditable="true"]')) return;
      setOn((v) => !v);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  if (!on) return null;
  return (
    <div aria-hidden className="page-grid pointer-events-none fixed inset-0 z-[90]">
      {Array.from({length: 12}, (_, i) => (
        <span key={i} className="h-full bg-[rgb(255_0_90/0.09)] shadow-[inset_1px_0_rgb(255_0_90/0.35),inset_-1px_0_rgb(255_0_90/0.35)] [&:nth-child(n+5)]:max-md:hidden [&:nth-child(n+9)]:max-xl:hidden" />
      ))}
    </div>
  );
}
