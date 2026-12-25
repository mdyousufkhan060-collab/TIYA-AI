// 🔒 Dec 25 2026 11:55 (owner: "প্লাস আইকনে চাপ দিলে গ্যালারি থেকে প্রোডাক্ট সিলেক্ট করলে ওইখানে আসতেছে না"). Own file.
// 1) ROSE Android apps before 64 lose the answer when a page asks the gallery for SEVERAL photos: nothing comes back at all.
//    In those apps every "several files" button asks for ONE photo at a time, which they do hand over. 64 and newer: several, as before.
// 2) While a product form is open the page must never load itself again (autoUpdate.ts): coming back from the gallery
//    right after a new release would throw the form and its photos away. ProductPhotos marks itself with data-keep-page.
import { appVersion, isAndroidApp } from '../components/beta/BetaShared';

export const onePhotoApp = (): boolean => isAndroidApp() && (parseInt(appVersion(), 10) || 0) < 64;
export const formOpen = (): boolean => Boolean(document.querySelector('[data-keep-page]'));

export function startPhotoPick(): void {
  if (!onePhotoApp()) return;
  document.addEventListener('click', (e) => {
    const t = e.target as HTMLInputElement | null;
    if (t && t.tagName === 'INPUT' && t.type === 'file' && t.multiple) t.multiple = false;
  }, true);
}
