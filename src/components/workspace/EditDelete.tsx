import React from 'react';
import { Pencil, Trash2 } from 'lucide-react';

/**
 * EDIT · DELETE (owner, Dec 1 2026 11:53 AM: "এডিট চাপতে গিয়ে ডিলেট চাপ লেগে যায়") — own file. LOCKED.
 * One pair for every list in the website admin (products, categories…), the same on phone, computer and demos:
 * EDIT is a wide button on the LEFT, DELETE a small red one far to the RIGHT, with a clear gap and 36 px tap areas.
 */
export const EditDelete: React.FC<{ onEdit?: () => void; onDelete?: () => void }> = ({ onEdit, onDelete }) => (
  <div className="flex items-center gap-6" data-testid="edit-delete">
    {onEdit && (
      <button type="button" aria-label="Edit" onClick={onEdit} className="flex h-9 items-center gap-1.5 rounded-lg bg-teal-600/15 px-3 text-[11.5px] font-extrabold tracking-wide text-teal-300 ring-1 ring-teal-500/40">
        <Pencil className="h-3.5 w-3.5" /> EDIT
      </button>
    )}
    {onDelete && (
      <button type="button" aria-label="Delete" onClick={onDelete} className="grid h-9 w-9 place-items-center rounded-lg bg-rose-600/10 text-rose-300 ring-1 ring-rose-500/40">
        <Trash2 className="h-4 w-4" />
      </button>
    )}
  </div>
);
