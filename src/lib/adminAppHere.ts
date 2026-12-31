/**
 * 🔒 Dec 31 2026 21:43 (owner: "যাদের মোবাইলে অ্যাপ নামানো আছে তাদের যেন না দেখায়"): is this shop's admin app already on THIS phone?
 * The app writes the time each time it opens (index.html, from=adminapp) and the install page writes it at the install.
 * Kept only in the phone's own browser, per shop. Not opened for 30 days = maybe deleted, so 00 INSTALL ADMIN APP shows again.
 */
const DAYS = 30;
export function adminAppHere(storeId: string): boolean {
  try {
    const k = `rose_adminapp_open_${storeId}`;
    let t = Number(localStorage.getItem(k)) || 0;
    if (!t && localStorage.getItem(`rose_adminapp_${storeId}`) !== null) { t = Date.now(); localStorage.setItem(k, String(t)); } // installed before today
    return t > 0 && Date.now() - t < DAYS * 86400000;
  } catch { return false; }
}
