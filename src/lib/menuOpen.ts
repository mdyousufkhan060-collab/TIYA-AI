/**
 * 🔒 Dec 17 2026 23:20 (owner MD YOUSUF KHAN, screenshots of Settings › 02 ROSE: "রোজে চাপ দিলে ভিতরের সব বাটন একসাথে
 * খুলে যাবে, ডাবল চাপতে হবে না — সব জায়গায়"): a bar that sits INSIDE an opened bar (2.1 Settings inside 02 ROSE…)
 * is open by itself — its own bars show at once. A tap on that inner bar folds it ("-key" mark in the path) and a
 * second tap opens it again. The top bars still open one at a time as before. One small helper for RoseNav, PcMenu and
 * PinkMenu so all menus behave the same. Own file.
 */
export const innerOpen = (path: string[], key: string): boolean => !path.includes('-' + key);
export const innerToggle = (path: string[], key: string): string[] =>
  path.includes('-' + key) ? path.filter((x) => x !== '-' + key) : [...path, '-' + key];
