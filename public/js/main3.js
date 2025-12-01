// Animation Matrix activée si le canvas est présent
const canvas = document.getElementById('matrix');
let ctx, W, H, letters, drops;
if (canvas) {
  ctx = canvas.getContext('2d');
  function resize(){
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    letters = 'ｱｶｻﾀﾅﾊﾏﾔﾗﾜ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ$#+=-*/<>_'.split('');
    const cols = Math.floor(W/16);
    drops = new Array(cols).fill(1);
  }
  window.addEventListener('resize', resize);
  resize();
  function draw(){
    ctx.fillStyle = 'rgba(0, 20, 12, 0.08)';
    ctx.fillRect(0,0,W,H);
    ctx.fillStyle = '#00ff9c';
    ctx.font = '16px monospace';
    for(let i=0;i<drops.length;i++){
      const t = letters[Math.floor(Math.random()*letters.length)];
      ctx.fillText(t, i*16, drops[i]*16);
      if(drops[i]*16>H && Math.random()>0.975){ drops[i]=0; }
      drops[i]++;
    }
    requestAnimationFrame(draw);
  }
  draw();
}

// Hotspots responsives: caler la couche sur l'image rendue
window.addEventListener('load', ()=>{
  const image = document.getElementById('choiceImage');
  const layer = document.getElementById('hotspotLayer');
  if(!image || !layer) return;

  function syncLayerSize(){
    const rect = image.getBoundingClientRect();
    layer.style.width = rect.width + 'px';
    layer.style.height = rect.height + 'px';
    layer.style.left = rect.left + 'px';
    layer.style.top = rect.top + 'px';
    layer.style.position = 'fixed';
  }

  const ro = window.ResizeObserver ? new ResizeObserver(syncLayerSize) : null;
  if(ro) ro.observe(image);
  window.addEventListener('resize', syncLayerSize);
  syncLayerSize();
});

// Téléchargement .bat sur la pilule bleue
window.addEventListener('DOMContentLoaded', ()=>{
  const blue = document.querySelector('.pill-link-blue');
  const blueMsg = document.getElementById('blueMsg');
  if(!blue) return;
  blue.addEventListener('click', (e)=>{
    e.preventDefault();
    const content = `ssh user@127.0.0.1 -p 2222`;
    const blob = new Blob([content], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'connexion_vm.bat';
    document.body.appendChild(a);
    a.click();
    setTimeout(()=>{ URL.revokeObjectURL(url); a.remove(); }, 0);

    // Affiche le message/mot de passe sous la pilule bleue
    if(blueMsg){
      blueMsg.textContent = "Voici le mot de passe pour rester dans l'illusion : ZION.matrix";
      blueMsg.setAttribute('aria-hidden','false');
      blueMsg.classList.add('show');
    }
  });
});

