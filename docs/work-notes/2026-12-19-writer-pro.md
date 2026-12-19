# 4.4 Writer & documents — WriterPro (Dec 19 2026)
Owner OK on writer_mockup.png.
- New `src/components/desktop/WriterPro.tsx`: many documents (localStorage `rose_writer_docs_v2`, old single draft
  `rose_writer_draft_v1` moved in once), types (Application, CV, Letter, Report, Notice, Caption), rich page
  (contentEditable + execCommand: B I U H1 H2 T lists align), select text → Shorter/Longer/Formal/Translate/Fix spelling,
  Quick change for the whole page, word count + auto-save time, Copy · Word · PDF · Email · WhatsApp · Delete (confirm).
- `WriterPanel.tsx`: `export const WriterPanel = WriterPro` (old component kept as WriterPanelOld). Used by PC Writer and Workspace › Writer.
AI: same /api/gemini/chat with the user's own key. Security: documents only on this device. Undo: point WriterPanel back to WriterPanelOld.
