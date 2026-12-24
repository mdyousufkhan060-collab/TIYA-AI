// MY ROSE BD Editing — on a phone the text / captions panel covers the lower part of the screen, where captions sit.
// While such a panel is open the preview gets smaller, so every change can be seen at once (like CapCut). Dec 24 2026.
import * as player from './player.js';
const panel = document.getElementById('panel');
let was = false;
function check() {
  const on = panel.classList.contains('on') && !!panel.querySelector('.pb.tp') && !window.matchMedia('(min-width:900px)').matches;
  if (on === was) return; was = on;
  document.body.classList.toggle('tp-open', on); player.fit();
}
if (panel) new MutationObserver(check).observe(panel, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true });
window.addEventListener('resize', () => setTimeout(check, 50));
