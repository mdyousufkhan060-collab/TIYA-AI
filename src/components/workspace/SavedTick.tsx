/** 🔒 Dec 28 2026 23:58 (owner): a green tick inside every box of SHOP DETAILS whose words are the saved ones (it goes away while he writes and comes back after SAVE),
 *  and the news that the shop was saved, so the name on top changes at once. Own file. */
import React, { useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';

export const SavedTick: React.FC<{ on: boolean; right?: number }> = ({ on, right = 8 }) => (on
  ? <span aria-label="Saved" role="img" data-testid="saved-tick" className="pointer-events-none absolute bottom-0 grid h-10 w-5 place-items-center text-emerald-500" style={{ right }}><CheckCircle2 className="h-[18px] w-[18px]" /></span> : null);

const EV = 'rose-store-saved';
export const tellSaved = (id: string, patch: Record<string, unknown>) => window.dispatchEvent(new CustomEvent(EV, { detail: { id, patch } }));
export function useSavedStore(onSaved: (id: string, patch: Record<string, unknown>) => void): void {
  useEffect(() => {
    const h = (e: Event) => { const d = (e as CustomEvent).detail as { id: string; patch: Record<string, unknown> }; onSaved(d.id, d.patch); };
    window.addEventListener(EV, h); return () => window.removeEventListener(EV, h);
  }, [onSaved]);
}
