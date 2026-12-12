/** 🔒 Dec 12 2026: the signed-in user's mode (personal / student / business), set by App when the profile loads. Own file. */
let mode = '';
export const setUserMode = (m: string | null | undefined) => { mode = String(m || ''); };
export const userMode = () => mode;
