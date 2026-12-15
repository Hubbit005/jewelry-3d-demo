/**
 * One quality profile per device class, chosen once at load. Phones get the
 * same scene with the expensive parts switched off (CLAUDE.md: DPR ≤ 1.25,
 * no glass transmission, no bloom, lighter model).
 */
export type Quality = {
  tier: 'desktop' | 'mobile';
  maxDpr: number;
  antialias: boolean;
  transmission: boolean;
  bloom: boolean;
  segments: number;
  tube: number;
  pave: boolean;
};

export function detectQuality(): Quality {
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const narrow = window.innerWidth < 768;
  const mobile = coarse || narrow;
  if (mobile) {
    return {tier: 'mobile', maxDpr: 1.25, antialias: true, transmission: false, bloom: false, segments: 96, tube: 6, pave: false};
  }
  return {tier: 'desktop', maxDpr: 2, antialias: true, transmission: true, bloom: true, segments: 200, tube: 10, pave: true};
}
