// ======= CONFIG ZONE (à personnaliser) =======
const CONFIG = {
  password: 'FICHIER',     // ← mot de passe de l'énigme
  nextURL: 'enigme2.html', // ← URL de la page suivante (ou ancre)
  welcome: 'Accès au noeud TRINITY_GATE',
  wrongMsg: 'Mot de passe invalide. Trace effacée.',
  successMsg: 'Clé validée. Ouverture du tunnel…',
  hint: {
    text: "Indice: Et si la réponse était pas dans le FICHIER mais sous vos yeux",
    delay: 60// secondes avant déblocage du bouton indice
  }
};

// ======= TERMINAL LOGIC =======
const term = document.getElementById('term');
const cmd = document.getElementById('cmd');
const run = document.getElementById('run');

function print(text, cls=''){
  const p = document.createElement('p');
  p.className = `line ${cls}`.trim();
  p.textContent = text;
  term.appendChild(p);
  term.scrollTop = term.scrollHeight;
}

function typeOut(text, cls='muted', speed=18){
  return new Promise(resolve=>{
    const p = document.createElement('p');
    p.className = `line ${cls}`.trim();
    term.appendChild(p);
    let i=0; const t = setInterval(()=>{
      p.textContent = text.slice(0, ++i);
      term.scrollTop = term.scrollHeight;
      if(i >= text.length){ clearInterval(t); resolve(); }
    }, speed);
  });
}

async function handleCommand(raw){
  const input = (raw||'').trim();
  if(!input) return;
  print(`> ${input}`, 'accent');

  // PASSWORD direct or via command "pass <value>"
  if(input === CONFIG.password || input.startsWith('pass ')){
    const value = input.startsWith('pass ') ? input.slice(5).trim() : input;
    if(value === CONFIG.password){
      await typeOut('[AUTH] Hash vérifié… ok', 'ok');
      await typeOut(`[AUTH] ${CONFIG.successMsg}`, 'ok');
      // Show access link as part of the game
      const link = document.createElement('a');
      link.href = CONFIG.nextURL; link.textContent = '>> Continuer vers le Niveau 2';
      link.className = 'line accent';
      link.setAttribute('role','link');
      term.appendChild(link);
      term.scrollTop = term.scrollHeight;
    } else {
      print(`[AUTH] ${CONFIG.wrongMsg}`, 'error');
    }
    return;
  }

  // Built-in simple commands
  switch(input.toLowerCase()){
    case 'help':
      print('Petit chenapan si tu veux un indice, attend le décompte !');
      break;
    case 'scan':
      await typeOut('[SCAN] Balayage des noeuds voisins…', 'muted');
      await typeOut('[SCAN] 3 hôtes détectés: ORACLE, NEB, TRINITY', 'muted');
      await typeOut('[HINT] Les initiales forment un mot… (O N T) → cherche dans le décor.', 'accent');
      break;
    case 'clear':
      term.innerHTML = '';
      break;
    default:
      if(input.startsWith('echo ')){
        print(input.slice(5));
      } else {
        print('Commande inconnue. help pour la liste.', 'error');
      }
  }
}

run.addEventListener('click', ()=>{ handleCommand(cmd.value); cmd.value=''; cmd.focus(); });
cmd.addEventListener('keydown', (e)=>{
  if(e.key === 'Enter'){ handleCommand(cmd.value); cmd.value=''; }
});

// ======= KONAMI HINT =======
(function konami(){
  const code = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
  const buf=[]; window.addEventListener('keydown', e=>{
    buf.push(e.key); if(buf.length>code.length) buf.shift();
    if(code.every((k,i)=>buf[i]===k)){
      print('[EGG] Accès au sous-système ORACLE en lecture seule…', 'accent');
      typeOut('[EGG] Indice: La cité des hommes libres. (4 lettres)', 'accent');
    }
  });
})();

// ======= MATRIX RAIN (Canvas) =======
const canvas = document.getElementById('matrix');
const ctx = canvas.getContext('2d');
let w, h, letters, drops;

function resize(){
  w = canvas.width = window.innerWidth;
  h = canvas.height = window.innerHeight;
  letters = 'アカサタナハマヤラワ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ$#+=-*/<>_'.split('');
  const columns = Math.floor(w / 16);
  drops = new Array(columns).fill(1);
}
window.addEventListener('resize', resize);
resize();

function draw(){
  // fade the canvas to create trail
  ctx.fillStyle = 'rgba(0, 20, 12, 0.08)';
  ctx.fillRect(0,0,w,h);
  ctx.fillStyle = '#00ff9c';
  ctx.font = '16px monospace';
  for(let i=0; i<drops.length; i++){
    const text = letters[Math.floor(Math.random()*letters.length)];
    ctx.fillText(text, i*16, drops[i]*16);
    if(drops[i]*16 > h && Math.random() > 0.975){ drops[i] = 0; }
    drops[i]++;
  }
  requestAnimationFrame(draw);
}
draw();

// ======= HINT TIMER =======
const hintBtn = document.getElementById('hintFab');
const hintTimer = document.getElementById('hintTimer');

function startHintTimer(){
  let remaining = Math.max(0, Number(CONFIG.hint?.delay ?? 720));
  const update = ()=>{
    hintTimer.textContent = String(remaining).padStart(2,'0');
    hintBtn.setAttribute('aria-label', remaining>0 ? `Indice verrouillé – ${remaining}s` : 'Afficher un indice');
  };
  update();
  const iv = setInterval(()=>{
    remaining--; update();
    if(remaining <= 0){
      clearInterval(iv);
      hintBtn.removeAttribute('disabled');
      hintBtn.classList.add('ready');
    }
  }, 1000);
}

let hintUsed = false;
hintBtn.addEventListener('click', ()=>{
  if(hintBtn.hasAttribute('disabled') || hintUsed) return;
  hintUsed = true;
  hintBtn.classList.remove('ready');
  hintBtn.setAttribute('disabled','');
  hintBtn.setAttribute('aria-label','Indice affiché');
  try{ hintTimer.textContent = '⛔'; }catch(e){}
  typeOut(`[HINT] ${CONFIG.hint.text}`, 'accent');
});

// Accessibility: focus on input at start
window.addEventListener('load', ()=>{
  cmd.focus();
  print(`[INFO] ${CONFIG.welcome}`, 'muted');
  startHintTimer();
});

// ======= DOWNLOAD BUTTON =======
function generatePuzzleFile(){
  const columns = 96;     // largeur de base (multiple de 4 pour le groupement)
  const rows = 120;       // nombre de lignes → ~11k caractères
  const groupSize = 4;    // groupement visuel
  const charset = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789$#+=-*/<>_|~^%&@';

  // Mot caché vertical dans une colonne fixe
  const secret = 'FICHIER';
  const secretColumn = 44;          // colonne où apparaît le mot
  const secretRowStart = 18;        // ligne de départ

  const lines = [];
  // Calcule la largeur visible après groupement et le décalage gauche
  const groupedWidth = groupString(' '.repeat(columns), groupSize).length;
  const rulerLeftPad = '      ';
  const headerLeftPad = '';
  // En-tête esthétique dimensionné dynamiquement
  lines.push(headerLeftPad + '┌' + '─'.repeat(groupedWidth + 2) + '┐');
  const headerLine = (txt)=> headerLeftPad + '│ ' + txt.padEnd(groupedWidth, ' ') + ' │';
  lines.push(headerLine('MATRIX STREAM DUMP'));
  lines.push(headerLine('channel: mono   encoding: text/entropy   width: ' + String(columns).padStart(3,' ') + '   height: ' + String(rows).padStart(3,' ')));
  lines.push(headerLine('hint: certains symboles s’alignent…'));
  lines.push(headerLeftPad + '└' + '─'.repeat(groupedWidth + 2) + '┘');

  // Règle de colonnes (tous les 4 caractères) pour plus de lisibilité
  const ruler = Array.from({length: columns}, (_,i)=> (i%10).toString()).join('');
  // Décalage de 2 caractères vers la droite pour aligner sous les colonnes
  lines.push(rulerLeftPad + groupString(ruler, groupSize));
  lines.push(rulerLeftPad + groupString('-'.repeat(columns), groupSize));

  for(let r=0; r<rows; r++){
    const buffer = new Array(columns);
    for(let c=0; c<columns; c++){
      const ch = charset[Math.floor(Math.random()*charset.length)];
      buffer[c] = ch;
    }
    // Injecte le mot secret verticalement
    if(r >= secretRowStart && r < secretRowStart + secret.length){
      buffer[secretColumn] = secret[r - secretRowStart];
    } else {
      // Motif subtil dans la colonne pour attirer l'œil
      if(r % 7 === 0) buffer[secretColumn] = '|';
    }
    const lineNo = String(r+1).padStart(3,'0') + ' │ ';
    lines.push(lineNo + groupString(buffer.join(''), groupSize));
  }

  lines.push('');
  lines.push('[END] stream closed');
  // Espace de camouflage: nombreuses lignes vides avant la réponse cachée
  for(let i=0; i<240; i++){
    lines.push('');
  }
  // Bloc commandes Linux placé juste au-dessus de la ligne echo
  lines.push('Commande Linux :');
  lines.push('Trouver le fichier exécutable : sudo find /opt -type f -executable 2>/dev/null');
  lines.push('Exécuter le script python : python3 /opt/zion-escape/secret_unlock_b64guard.py');
  lines.push('Modifier le script python : nano /opt/zion-escape/secret_unlock_b64guard.py');
  // Réponse cachée (prochaine énigme) — doit être la 5e ligne
  lines.push("echo -n 'ZmFpc3RvbmNob2l4' | base64 --decode; echo");
  return lines.join('\n');

  function groupString(source, size){
    const out = [];
    for(let i=0; i<source.length; i+=size){
      out.push(source.slice(i, i+size));
    }
    return out.join(' ');
  }
}

function generatePuzzleHTML(){
  const columns = 96;
  const rows = 120;
  const groupSize = 4;

  // Reutilise la logique du .txt pour produire les lignes de données et la règle
  const ruler = Array.from({length: columns}, (_,i)=> (i%10).toString()).join('');
  const dataTxt = generatePuzzleFile();
  // Extrait uniquement la section lignes (après la règle des tirets)
  const split = dataTxt.split('\n');
  const rulerIndex = split.findIndex(l=>/\d\s\|\s/.test(l));
  const headerTxt = split.slice(0, 5).join('\n');
  const rulerBlock = split.slice(5, rulerIndex).join('\n');
  const dataLines = split.slice(rulerIndex).join('\n');

  const css = `
    :root{ --bg:#0b0f0d; --fg:#d1ffe0; --accent:#00ff9c; --muted:#89c9ab; }
    html,body{margin:0; padding:0; background:var(--bg); color:var(--fg); font:14px/1.5 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;}
    .page{ padding:18px 20px; }
    h1{ margin:0 0 10px 0; font-size:16px; letter-spacing:.08em; color:var(--accent) }
    .meta{ display:grid; grid-template-columns:auto 1fr auto 1fr; gap:8px 12px; margin-bottom:12px }
    .meta dt{ color:var(--muted) }
    .meta dd{ margin:0 }
    .box{ border:1px solid rgba(0,255,160,.35); border-radius:10px; padding:12px 14px; background:rgba(0,255,160,.03) }
    .ruler, pre{ margin:10px 0 0 0 }
    .ruler code{ color:var(--muted) }
    pre{ white-space:pre; overflow:auto }
    .hint{ color:var(--accent) }
    .badge{ display:inline-block; padding:2px 8px; border:1px solid rgba(0,255,160,.35); border-radius:999px; color:var(--muted) }
  `;

  const html = `<!doctype html>
  <html lang="fr"><meta charset="utf-8" />
  <title>Indice</title>
  <style>${css}</style>
  <body><div class="page">
    <div class="box">
      <h1>MATRIX STREAM DUMP</h1>
      <dl class="meta">
        <dt><strong>channel</strong>:</dt><dd>mono</dd>
        <dt><strong>encoding</strong>:</dt><dd>text/entropy</dd>
        <dt><strong>width</strong>:</dt><dd>96</dd>
        <dt><strong>height</strong>:</dt><dd>120</dd>
      </dl>
      <div class="hint">hint: certains symboles s’alignent…</div>
      <div class="badge" style="margin-top:10px">Fichier généré côté client</div>
    </div>
    <div class="ruler"><code>${rulerBlock.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</code></div>
    <pre>${dataLines.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</pre>
  </div></body></html>`;
  return html;
}

const downloadBtn = document.getElementById('downloadFab');
if(downloadBtn){
  downloadBtn.addEventListener('click', ()=>{
    const content = generatePuzzleFile();
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'indice.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });
}


