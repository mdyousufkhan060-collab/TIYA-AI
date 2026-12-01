import React from 'react';

/**
 * BOLD TEXT (Dec 1 2026 12:31 PM, owner's chat screenshot showed "**…**") — own file. LOCKED.
 * ROSE's typed reply: **words** show as bold, and "# heading" lines as a bold line — the stars and hashes are never shown.
 * Only the chat bubble uses it; what ROSE speaks is unchanged.
 */
export const BoldText: React.FC<{ text: string }> = ({ text }) => {
  const clean = text.replace(/^#{1,6}\s+(.+)$/gm, '**$1**');
  const parts = clean.split(/(\*\*[^*\n]+?\*\*)/g);
  return (
    <>
      {parts.map((p, i) =>
        /^\*\*[^*\n]+\*\*$/.test(p) ? (
          <strong key={i} className="font-bold text-white">{p.slice(2, -2)}</strong>
        ) : (
          <React.Fragment key={i}>{p.replace(/\*\*/g, '')}</React.Fragment>
        ),
      )}
    </>
  );
};
