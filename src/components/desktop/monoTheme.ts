/**
 * 🔒 Dec 19 2026 22:26 (owner: "সাদা দিলে সাদা, কালো থাকলে কালো", mockup home_mockup.png): one palette for the PC home,
 * the team office canvas and an agent's page. Light = white with white, dark = black with black, no navy blue.
 * Follows the one ☀ / 🌙 switch (usePanelLight). Own file.
 */
export type Mono = {
  bg: string; panel: string; sub: string; line: string; ink: string; mute: string;
  floor: string; strip: string; wall: string; frame: string; inner: string; part: string; tagBg: string; tagInk: string;
  screen: string; glass: string; glassLine: string; grid: string; overlay: string; bubble: string;
};
export const MONO_LIGHT: Mono = {
  bg: '#FFFFFF', panel: '#FFFFFF', sub: '#F5F5F7', line: '#E3E3E8', ink: '#111114', mute: '#6B6B75',
  floor: '#F2F2F4', strip: '#E6E6EA', wall: '#FFFFFF', frame: '#D4D4DA', inner: '#F7F7F9', part: '#C9C9D0', tagBg: '#ECECEF', tagInk: '#3F3F46',
  screen: '#E8E8EC', glass: 'rgba(17,17,20,.05)', glassLine: 'rgba(17,17,20,.25)', grid: 'rgba(17,17,20,.04)', overlay: '#FFFFFF', bubble: '#F2F2F5',
};
export const MONO_DARK: Mono = {
  bg: '#000000', panel: '#0E0E10', sub: '#161619', line: '#26262B', ink: '#F2F2F4', mute: '#8E8E98',
  floor: '#0B0B0D', strip: '#141417', wall: '#000000', frame: '#2A2A30', inner: '#111114', part: '#3A3A42', tagBg: '#1A1A1E', tagInk: '#E4E4E7',
  screen: '#16161A', glass: 'rgba(255,255,255,.05)', glassLine: 'rgba(255,255,255,.28)', grid: 'rgba(255,255,255,.03)', overlay: '#000000', bubble: '#1A1A1E',
};
export const mono = (light: boolean): Mono => (light ? MONO_LIGHT : MONO_DARK);
