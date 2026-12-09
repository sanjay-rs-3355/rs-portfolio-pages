(() => {
 const root = document.documentElement;
 const duel = document.querySelector('.duel');
 const portfolio = [document.querySelector('.top'), document.querySelector('main'), document.querySelector('.footer')];
 const view = new URLSearchParams(location.search).get('view');
 const interview = view === 'interview';
 const status = document.querySelector('.duel-status');
 const finishNow = document.getElementById('finish-now');
 const mainHeading = document.getElementById('hero-title');
 const select = document.getElementById('edition');
 const stamp = document.querySelector('.edition-stamp');
 const applyEdition = (fighter, save = true) => {
   const edition = ['iron','doom'].includes(fighter) ? fighter : '';
   if (edition) root.dataset.victor = edition;
   else delete root.dataset.victor;
   select.value = edition;
   stamp.hidden = !edition;
   stamp.textContent = edition === 'iron' ? 'STARK EDITION · SUPERIOR ARMOR' : edition === 'doom' ? 'DOOM EDITION · GOD EMPEROR' : '';
   if (save) try { localStorage.setItem('rs-portfolio-edition', edition); } catch {}
 };
 const picks = [...document.querySelectorAll('.duel-pick')];
 const motionBtn = document.querySelector('.motion');
 const reduce = matchMedia('(prefers-reduced-motion: reduce)');
 const victories = {
   iron: ['Superior Iron Man', 'Superior Iron Man wins.', 'Repulsor burst.'],
   doom: ['God Emperor Doom', 'God Emperor Doom wins.', 'Latverian seal.']
 };
 let paused = false, chosen = '', timer = 0;
 try { paused = localStorage.getItem('rs-portfolio-motion') === 'paused'; } catch {}
 const instant = () => reduce.matches || paused;
 const markMotion = () => {
   const label = paused ? 'Resume motion' : 'Pause motion';
   root.classList.toggle('motion-paused', instant());
   motionBtn.hidden = interview || reduce.matches;
   motionBtn.setAttribute('aria-label', label);
   motionBtn.title = label;
   motionBtn.querySelector('.motion-label').textContent = label;
 };
 const setGate = open => {
   duel.hidden = !open;
   duel.inert = !open;
   portfolio.forEach(el => { el.inert = open; el.hidden = open; });
   root.classList.toggle('duel-gated', open);
 };
 const show = (fighter, focus = true) => {
   clearTimeout(timer);
   chosen = '';
   if (fighter) applyEdition(fighter);
   finishNow.hidden = true;
   setGate(false);
   if (view === 'clash') history.replaceState(null, '', location.pathname);
   window.scrollTo(0,0);
   if (focus) mainHeading.focus({preventScroll:true});
 };
 const openGate = focus => {
   clearTimeout(timer);
   chosen = '';
   delete duel.dataset.fighter;
   delete duel.dataset.phase;
   status.textContent = '';
   picks.forEach(b => { b.removeAttribute('aria-disabled'); b.removeAttribute('aria-pressed'); });
   setGate(true);
   window.scrollTo(0,0);
   if (focus) picks[0].focus({preventScroll:true});
 };
 const phase = (name, text) => { duel.dataset.phase = name; status.textContent = text; };
 const choose = fighter => {
   if (chosen) return;
   chosen = fighter;
   duel.dataset.fighter = fighter;
   picks.forEach(b => { b.setAttribute('aria-disabled','true'); b.setAttribute('aria-pressed', String(b.dataset.fighter === fighter)); });
   const [name, win, strike] = victories[fighter];
   if (instant()) { show(fighter); return; }
   finishNow.hidden = false;
   phase('clash', 'The clash begins.');
   timer = setTimeout(() => {
     phase('transform', name + ' rises.');
     timer = setTimeout(() => {
       phase('strike', strike);
       timer = setTimeout(() => {
         phase('impact', win);
         timer = setTimeout(() => show(fighter), 850);
       }, 610);
     }, 1000);
   }, 740);
 };
 markMotion();
 if (interview) root.classList.add('interview-view');
 else {
   document.querySelector('.edition-control').hidden = false;
   try { applyEdition(localStorage.getItem('rs-portfolio-edition'), false); } catch {}
   if (view === 'clash') openGate(false);
 }
 select.addEventListener('change', () => applyEdition(select.value));
 picks.forEach(b => b.addEventListener('click', () => choose(b.dataset.fighter)));
 finishNow.addEventListener('click', () => { if (chosen) show(chosen); });
 document.getElementById('duel-skip').addEventListener('click', () => show());
 document.addEventListener('keydown', event => {
   if (event.key === 'Escape' && root.classList.contains('duel-gated')) show();
 });
 motionBtn.addEventListener('click', () => {
   paused = !paused;
   markMotion();
   try { localStorage.setItem('rs-portfolio-motion', paused ? 'paused' : 'playing'); } catch {}
 });
 reduce.addEventListener('change', () => {
   markMotion();
   if (chosen && reduce.matches) show(chosen);
 });
})();
