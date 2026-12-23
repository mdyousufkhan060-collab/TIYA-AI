# PC power 3 — ROSE · THINKING (LIVE) on the PC home (Dec 23 2026)
- NEW src/components/desktop/PcThinking.tsx; NeonPcHome.tsx: root div gets `relative` + one <PcThinking light={light} /> line.
- Shows only while a PC job ran in the last 2 min: up to 6 steps (✓/⏳/✕, Bangla) + ■ STOP (existing 'rose-pc-stop').
- Reads own pc_commands (RLS) every 3 s while visible. Web only → live at once, no Windows update needed.
- Test: ask ROSE on PC "Notepad খোলো" → panel top-right of home with steps. Undo: remove the line + file.
