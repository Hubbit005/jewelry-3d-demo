/**
 * Metal and stone presets for the configurator, kept free of Three.js so the
 * page can show the options before the 3D code loads. Colours are the metals'
 * reflectance (what a polished surface tints its reflections with), and the
 * stones' attenuation colour (what light turns into as it travels inside).
 */

export type MetalId = 'yellow' | 'white' | 'rose' | 'two-tone';
export type StoneId = 'ruby' | 'sapphire' | 'emerald' | 'padparadscha' | 'champagne' | 'diamond';

type MetalTone = {color: string; roughness: number};
export const METAL_TONES: Record<'yellow' | 'white' | 'rose', MetalTone> = {
  yellow: {color: '#f2c879', roughness: 0.13},
  white: {color: '#e4e2df', roughness: 0.1},
  rose: {color: '#efb59f', roughness: 0.13},
};

/** Which tone the band and the head (claws, gallery) take in each option. */
export const METALS: Record<MetalId, {label: string; band: keyof typeof METAL_TONES; head: keyof typeof METAL_TONES}> = {
  yellow: {label: '18k yellow gold', band: 'yellow', head: 'yellow'},
  white: {label: '18k white gold', band: 'white', head: 'white'},
  rose: {label: '18k rose gold', band: 'rose', head: 'rose'},
  'two-tone': {label: 'Yellow gold, white-gold claws', band: 'yellow', head: 'white'},
};

export type StonePreset = {label: string; swatch: string; attenuation: string; distance: number};
/** `distance` (mm): how far light travels before it is tinted to `attenuation`. */
export const STONES: Record<StoneId, StonePreset> = {
  ruby: {label: 'Ruby', swatch: '#b5102f', attenuation: '#ea1a34', distance: 2.8},
  sapphire: {label: 'Sapphire', swatch: '#1f3fae', attenuation: '#2c56f2', distance: 4.5},
  emerald: {label: 'Emerald', swatch: '#11804f', attenuation: '#16c26f', distance: 5},
  padparadscha: {label: 'Padparadscha', swatch: '#f08a6c', attenuation: '#ff8a62', distance: 7},
  champagne: {label: 'Champagne diamond', swatch: '#d9b77e', attenuation: '#f5cf8c', distance: 12},
  diamond: {label: 'White diamond', swatch: '#eef1f4', attenuation: '#ffffff', distance: 1000},
};
