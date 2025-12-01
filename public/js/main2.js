// Canvas matrix rain (réutilise la logique du niveau 1)
const canvas2 = document.getElementById('matrix');
const ctx2 = canvas2.getContext('2d');
let w2,h2,letters2,drops2;
function resize2(){
  w2 = canvas2.width = window.innerWidth;
  h2 = canvas2.height = window.innerHeight;
  letters2 = 'ｱｶｻﾀﾅﾊﾏﾔﾗﾜ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ$#+=-*/<>_'.split('');
  const cols = Math.floor(w2/16);
  drops2 = new Array(cols).fill(1);
}
window.addEventListener('resize', resize2);
resize2();
function draw2(){
  ctx2.fillStyle = 'rgba(0, 20, 12, 0.08)';
  ctx2.fillRect(0,0,w2,h2);
  ctx2.fillStyle = '#00ff9c';
  ctx2.font = '16px monospace';
  for(let i=0;i<drops2.length;i++){
    const t = letters2[Math.floor(Math.random()*letters2.length)];
    ctx2.fillText(t, i*16, drops2[i]*16);
    if(drops2[i]*16>h2 && Math.random()>0.975){ drops2[i]=0; }
    drops2[i]++;
  }
  requestAnimationFrame(draw2);
}
draw2();

// Effet machine à écrire en haut à gauche
function typeLines(lines, speed=28, onDone){
  const container = document.querySelector('.content');
  if(!container) return;
  let lineIdx = 0;
  function typeNext(){
    if(lineIdx >= lines.length) return;
    const p = document.createElement('p');
    p.className = 'line';
    container.appendChild(p);
    let i = 0; const txt = lines[lineIdx];
    const iv = setInterval(()=>{
      p.textContent = txt.slice(0, ++i);
      if(i >= txt.length){
        clearInterval(iv);
        lineIdx++;
        if(lineIdx >= lines.length){ if(typeof onDone === 'function'){ try{ onDone(); }catch(_){} } return; }
        typeNext();
      }
    }, speed);
  }
  typeNext();
}

window.addEventListener('load', ()=>{
  // Hint timer
  const hintBtn = document.getElementById('hintFab');
  const hintTimer = document.getElementById('hintTimer');
  let remaining = 60; // secondes de verrouillage
  const update = ()=>{
    if(hintTimer) hintTimer.textContent = String(remaining).padStart(2,'0');
    hintBtn?.setAttribute('aria-label', remaining>0 ? `Indice verrouillé – ${remaining}s` : 'Afficher un indice');
  };
  update();
  const iv = setInterval(()=>{
    remaining--; update();
    if(remaining<=0){ clearInterval(iv); hintBtn?.removeAttribute('disabled'); hintBtn?.classList.add('ready'); }
  }, 1000);

  let hintUsed2 = false;
  hintBtn?.addEventListener('click', ()=>{
    if(hintBtn.hasAttribute('disabled') || hintUsed2) return;
    hintUsed2 = true;
    hintBtn.classList.remove('ready');
    hintBtn.setAttribute('disabled','');
    hintBtn.setAttribute('aria-label','Indice affiché');
    try{ hintTimer.textContent = '⛔'; }catch(e){}
    // Insère l'indice juste au-dessus de la ligne contenant le prompt (IP/MDP)
    const promptEl = document.getElementById('ghostPrompt');
    const lineEl = promptEl?.parentElement?.classList.contains('line') ? promptEl.parentElement : null;
    const container = document.querySelector('.content');
    const targetParent = lineEl?.parentElement || container;
    if(targetParent){
      const hintP = document.createElement('p');
      hintP.className = 'line';
      const text = 'INDICE: Là où le code prend forme, l\’indice sommeille à l\’abri des yeux, mais pas de l\’esprit curieux.';
      let i = 0;
      // insérer juste avant la ligne du prompt si possible, sinon à la fin
      try{ lineEl ? targetParent.insertBefore(hintP, lineEl) : targetParent.appendChild(hintP); }catch(_){ targetParent.appendChild(hintP); }
      const iv = setInterval(()=>{
        hintP.textContent = text.slice(0, ++i);
        if(i >= text.length) clearInterval(iv);
      }, 36);
    }
  });
  typeLines([
    'Réveille toi ...',
    'Trouve l\'IP et le mots de passe pour sortir de la matrice',
    "Entrer l'IP :"
  ], 90, ()=>{
    // Afficher le prompt caret et activer la saisie IP après l'animation
    const prompt = document.getElementById('ghostPrompt');
    // Insérer le prompt dans la dernière ligne tapée
    const lines = document.querySelectorAll('.content .line');
    const last = lines[lines.length-1];
    if(prompt){
      prompt.classList.remove('is-hidden');
      try{ prompt.firstElementChild.textContent = ''; }catch(_){ }
      if(last){ try{ last.appendChild(prompt); }catch(_){ } }
    }
    const ipFieldAct = document.getElementById('ipField');
    try{ ipFieldAct.focus(); }catch(_){ }}
  );
});



// Saisie cachée IP -> Mot de passe -> Déblocage bouton téléchargement
window.addEventListener('load', ()=>{
  // Secrets reconstruits (obfuscation légère, évite l'exposition brute dans le DOM)
  const decodeFromShift = (arr, delta)=> String.fromCharCode(...arr.map((c)=> c - delta));
  // '127.0.0.1' encodé par +7 sur chaque code
  const expectedIp = decodeFromShift([56,57,62,53,55,53,55,53,56], 7);
  // 'Zi0nNet' encodé par +7
  const expectedPwd = decodeFromShift([97,112,55,117,85,108,123], 7);

  // Dessiner le texte en image (Canvas -> data URL) pour ne pas l'exposer en clair dans le DOM
  const textAsDataUrl = (text, options={})=>{
    const fontSize = options.fontSize || 16;
    const fontFamily = options.fontFamily || 'monospace';
    const color = options.color || '#00ff9c';
    const paddingX = options.paddingX || 6;
    const paddingY = options.paddingY || 4;
    const scale = window.devicePixelRatio && window.devicePixelRatio>1 ? 2 : 1;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    ctx.font = `${fontSize*scale}px ${fontFamily}`;
    const metrics = ctx.measureText(text);
    const w = Math.ceil(metrics.width) + paddingX*2*scale;
    const h = Math.ceil(fontSize*scale) + paddingY*2*scale;
    canvas.width = w; canvas.height = h;
    ctx.font = `${fontSize*scale}px ${fontFamily}`;
    ctx.fillStyle = color;
    ctx.textBaseline = 'top';
    ctx.fillText(text, paddingX*scale, paddingY*scale);
    return { url: canvas.toDataURL('image/png'), cssW: Math.ceil(w/scale), cssH: Math.ceil(h/scale) };
  };

  // Injecter sous forme d'image de fond
  try{
    const ipHiddenEl = document.querySelector('.hidden-ip');
    const passHiddenEl = document.querySelector('.stealth.anchor-bottom');
    if(ipHiddenEl){
      const img = textAsDataUrl(expectedIp, { fontSize:16, color:'#00ff9c' });
      ipHiddenEl.textContent = '';
      ipHiddenEl.style.display = ipHiddenEl.style.display || '';
      ipHiddenEl.style.backgroundImage = `url('${img.url}')`;
      ipHiddenEl.style.backgroundRepeat = 'no-repeat';
      ipHiddenEl.style.backgroundSize = 'contain';
      ipHiddenEl.style.width = img.cssW + 'px';
      ipHiddenEl.style.height = img.cssH + 'px';
      ipHiddenEl.style.imageRendering = 'pixelated';
    }
    if(passHiddenEl){
      // mot de passe en noir comme le fond => invisible visuellement mais présent
      const img = textAsDataUrl(expectedPwd, { fontSize:16, color:'#000000' });
      passHiddenEl.textContent = '';
      passHiddenEl.style.backgroundImage = `url('${img.url}')`;
      passHiddenEl.style.backgroundRepeat = 'no-repeat';
      passHiddenEl.style.backgroundSize = 'contain';
      passHiddenEl.style.width = img.cssW + 'px';
      passHiddenEl.style.height = img.cssH + 'px';
      passHiddenEl.style.imageRendering = 'pixelated';
    }
  }catch(_){}

  const ipField = document.getElementById('ipField');
  const passField = document.getElementById('passField');
  const dlBtn = document.getElementById('dlBtn');
  const errBox = document.getElementById('authError');
  const promptEl = document.getElementById('ghostPrompt');

  if(!ipField || !passField || !dlBtn) return;

  const show = (el)=> el?.classList.remove('is-hidden');
  const hide = (el)=> el?.classList.add('is-hidden');
  const showError = (msg)=>{ if(errBox){ errBox.textContent = msg; show(errBox); setTimeout(()=> hide(errBox), 2000); } };

  // Helpers prompt affichage saisi
  const promptLabelEl = promptEl ? promptEl.firstElementChild : null;
  const updatePrompt = ()=>{
    if(!promptLabelEl) return;
    const targetIsPwd = !passField.classList.contains('is-hidden');
    const value = targetIsPwd ? String(passField.value || '') : String(ipField.value || '');
    const masked = targetIsPwd ? '*'.repeat(value.length) : value;
    // IP: seulement la saisie; PWD: seulement les *
    promptLabelEl.textContent = targetIsPwd ? `${masked}` : `${value}`;
  };

  // Focus immédiat sur la zone IP (invisible mais utilisable)
  setTimeout(()=>{ try{ ipField.focus(); }catch(e){} updatePrompt(); }, 0);
  if(promptEl){
    promptEl.addEventListener('click', ()=>{ try{ (passField.classList.contains('is-hidden') ? ipField : passField).focus(); }catch(_){} });
  }

  ipField.addEventListener('keydown', (e)=>{
    if(e.key === 'Enter'){
      const ipVal = String(ipField.value || '').trim();
      if(ipVal === expectedIp){
        // IP ok -> Remplacer la ligne par le libellé mot de passe et garder le prompt en ligne
        show(passField);
        try{ passField.focus(); }catch(_){}
        const lines = document.querySelectorAll('.content .line');
        const last = lines[lines.length-1];
        if(last){ last.textContent = 'Entrer le mot de passe :'; try{ last.appendChild(promptEl); }catch(_){} }
        if(promptEl){ promptEl.classList.remove('ip'); promptEl.classList.add('pwd'); promptEl.firstElementChild.textContent = ''; }
      }else{
        // IP incorrecte -> erreur, vider et rester sur IP
        showError('Mauvaise IP. Réessayez.');
        ipField.value = '';
        try{ ipField.focus(); }catch(_){}
        updatePrompt();
      }
      updatePrompt();
    }
  });
  ipField.addEventListener('input', updatePrompt);

  passField.addEventListener('keydown', (e)=>{
    if(e.key === 'Enter'){
      const ipVal = String(ipField.value || '').trim();
      const pwdVal = String(passField.value || '').trim();
      if(ipVal === expectedIp && pwdVal === expectedPwd){
        // Débloque le bouton de téléchargement
        dlBtn.classList.remove('is-hidden');
        dlBtn.classList.add('show');
        if(promptEl){ promptEl.style.display = 'none'; }
      }else{
        showError("Mauvais mot de passe. Réessayez.");
        // Revenir à l'étape IP: tout vider et réinitialiser
        passField.value = '';
        ipField.value = '';
        hide(passField);
        // Réinitialiser le prompt vers IP
        if(promptEl){
          promptEl.style.display = '';
          promptEl.classList.remove('pwd');
          promptEl.classList.add('ip');
          promptEl.firstElementChild.textContent = '';
          // Remettre le libellé de ligne IP et ré-attacher le prompt à cette ligne
          const lines = document.querySelectorAll('.content .line');
          const last = lines[lines.length-1];
          if(last){ last.textContent = "Entrer l'IP :"; try{ last.appendChild(promptEl); }catch(_){} }
        }
        // Cacher le bouton téléchargement au cas où
        dlBtn.classList.add('is-hidden');
        dlBtn.classList.remove('show');
        try{ ipField.focus(); }catch(_){}
        updatePrompt();
      }
    }
  });
  passField.addEventListener('input', updatePrompt);

  // Redirige toute frappe vers le champ actif si rien n'est focus
  document.addEventListener('keydown', (e)=>{
    const isTypingKey = (e.key && (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Delete'));
    if(isTypingKey){
      const active = document.activeElement;
      if(active !== ipField && active !== passField){
        try{ (passField.classList.contains('is-hidden') ? ipField : passField).focus(); }catch(_){}
      }
    }
    // Met à jour le prompt à chaque touche
    updatePrompt();
  }, true);

  dlBtn.addEventListener('click', ()=>{
    // Redirige vers la page de choix de pilule
    window.location.href = 'lechoix.html';
  });
});