# RAFI stage, globe, caption pace (Dec 21 2026 22:20, owner)
- RafiGlobe.tsx: the 👁 eye removed; front stars joined by thin data lines with small pulses running (faster while he talks).
- IrisStage.tsx: once RAFI's info cards show, the globe is not shown any more (cards only).
- AgentUpgrades.tsx: on the phone it no longer opens by itself over the globe (side tab only, tap opens); navy colours → black/grey.
- captionPacer.ts + useTiyaLiveVoice.ts: ROSE's text keeps up with her voice — after ~1 s of queued voice the pace = letters ÷ seconds of voice (min 15/s, max 45/s) instead of a fixed 15 letters/s.
- Undo: git revert. Store: web only.
