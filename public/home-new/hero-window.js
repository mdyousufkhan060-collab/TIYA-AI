/* Home top window (Dec 16 2026): rotates demo shops in a phone + desktop frame. Own file. */
(function(){
  var box=document.getElementById('hw');if(!box)return;
  var S=['fashionhub','foodbazaar','glowbeauty','gadgetzone','cakehouse','sotadari'],k=0;
  box.innerHTML='<div class="hw-in"><div class="hw-side"><div class="hw-ic"><span>🛒</span><span>📦</span><span>🚚</span><span>🤖</span></div>'+
   '<div class="hw-phone"><div class="hw-notch"></div><div class="hw-scr"><iframe id="hwph" title="Shop on a phone" tabindex="-1" loading="lazy"></iframe></div></div></div>'+
   '<div class="hw-main"><div class="hw-bar">← → ⟳ <div class="hw-url">🔒&nbsp;<em id="hwdom">fashionhub</em>.myrosebd.com</div> ☆ ⋮</div>'+
   '<a class="hw-view" id="hwview" href="/demos/store.html?s=fashionhub" aria-label="Open this demo shop"><iframe id="hwpc" title="Shop on a computer" tabindex="-1" loading="lazy"></iframe></a></div></div>';
  var ph=document.getElementById('hwph'),pc=document.getElementById('hwpc'),v=document.getElementById('hwview'),sc=box.querySelector('.hw-scr');
  function fit(){var q=sc.clientWidth/390;if(q>0){ph.style.width='390px';ph.style.height=(sc.clientHeight/q)+'px';ph.style.transform='scale('+q+')';}
    var z=v.clientWidth/1280;if(z>0){pc.style.width='1280px';pc.style.height=(v.clientHeight/z)+'px';pc.style.transform='scale('+z+')';}}
  function show(i){k=i;var u='/demos/store.html?s='+S[i];ph.src=u;if(v.offsetWidth)pc.src=u;v.href=u;document.getElementById('hwdom').textContent=S[i];}
  addEventListener('resize',fit);fit();show(0);
  setInterval(function(){if(!document.hidden)show((k+1)%S.length);},7000);
})();
