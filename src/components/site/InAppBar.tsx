import { useState } from 'react';
import { chromeLink, inAppName, isAndroid } from '../../lib/inAppBrowser';

/**
 * 🔒 Dec 14 2026 21:31 (owner OK, mockup start_page_open_in_chrome_mockup): shown on /start ONLY inside the Facebook /
 * Messenger / Instagram / TikTok app browser, where Google login is blocked. Android: OPEN IN CHROME (same page, same
 * design). iPhone: how to open it in the browser + COPY LINK. Nothing shows in a normal browser. Own file.
 */
export default function InAppBar({ design }: { design?: string }) {
  const app = inAppName();
  const [copied, setCopied] = useState(false);
  if (!app) return null;
  const u = new URL(window.location.href);
  if (design) u.searchParams.set('d', design);
  const url = u.toString();
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); } catch { window.prompt('Copy this link', url); }
  };
  return (
    <div id="inapp-bar" className="mb-4 border-[1.5px] border-[#f472a8] bg-[#fde3ed] p-3">
      <p className="mb-2 text-[13.5px] font-semibold leading-snug text-[#6d0f3f]">{app}-এর ভেতরে Google লগইন কাজ করে না। দোকান খুলতে Chrome-এ খুলুন।</p>
      {isAndroid() ? (
        <a href={chromeLink(url)} data-testid="open-in-chrome" className="block bg-[#e5337f] py-3 text-center text-[15px] font-extrabold tracking-wide text-white">OPEN IN CHROME</a>
      ) : (
        <>
          <p className="mb-2 text-[12.5px] text-[#6b5160]">উপরে ডানে ••• চাপুন › Open in browser (Safari)</p>
          <button type="button" onClick={() => void copy()} className="block w-full bg-[#e5337f] py-3 text-center text-[15px] font-extrabold tracking-wide text-white">{copied ? 'COPIED ✓' : 'COPY LINK'}</button>
        </>
      )}
    </div>
  );
}
