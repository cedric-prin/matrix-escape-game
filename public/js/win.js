// Confettis simples en canvas
const canvas = document.getElementById('confetti');
const ctx = canvas.getContext('2d');
let W,H,parts;
function resize(){ W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight }
window.addEventListener('resize', resize); resize();

function init(){
  const colors = ['#00ff9c', '#7CFC00', '#22ffaa', '#99ffdd'];
  parts = Array.from({length: 140}, ()=>({
    x: Math.random()*W,
    y: Math.random()*-H,
    r: Math.random()*6+2,
    c: colors[Math.floor(Math.random()*colors.length)],
    vy: Math.random()*2+1.2,
    vx: Math.random()*1-0.5,
    rot: Math.random()*360,
    vr: Math.random()*4-2
  }));
}
init();

function draw(){
  ctx.clearRect(0,0,W,H);
  parts.forEach(p=>{
    p.y += p.vy; p.x += p.vx; p.rot += p.vr;
    if(p.y>H+20){ p.y = -20; p.x = Math.random()*W }
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot*Math.PI/180);
    ctx.fillStyle = p.c;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(-p.r, -p.r*0.4, p.r*2, p.r*0.8);
    ctx.restore();
  });
  requestAnimationFrame(draw);
}
draw();

// Petite pulsation du titre
document.addEventListener('DOMContentLoaded', ()=>{
  const title = document.querySelector('.title');
  if(!title) return;
  let t=0; function pulse(){ t+=0.02; title.style.transform = `scale(${1+Math.sin(t)*0.02})`; requestAnimationFrame(pulse) }
  pulse();
});


