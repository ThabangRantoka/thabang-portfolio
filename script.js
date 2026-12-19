
const toggle=document.querySelector('.menu-toggle');const links=document.querySelector('.nav-links');toggle?.addEventListener('click',()=>{const open=links.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'✕':'☰'});links?.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{links.classList.remove('open');toggle?.setAttribute('aria-expanded','false');if(toggle)toggle.textContent='☰'}));document.getElementById('year').textContent=new Date().getFullYear();


/* ---------- 3D photo interaction + smile ---------- */
(function () {
  const stage = document.getElementById('photo3d');
  if (!stage) return;
  const card = stage.querySelector('.photo-card');
  if (!card) return;

  const smileImg = stage.querySelector('.photo-smile');
  if (smileImg) {
    const probe = new Image();
    probe.onload = () => { smileImg.hidden = false; stage.classList.add('has-smile'); };
    probe.src = 'profile-smile.png';
  }

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches) return;

  const MAX_TILT = 16;
  const EASE = 0.12;
  const EPSILON = 0.05;
  let hovering = false;
  let px = 0, py = 0;
  let ry = 0, rx = 0;
  let spin = 0, spinTarget = 0;
  let raf = null;

  function schedule() {
    if (raf === null) raf = requestAnimationFrame(frame);
  }

  function frame() {
    raf = null;
    const targetY = hovering ? px * MAX_TILT : 0;
    const targetX = hovering ? -py * MAX_TILT : 0;

    rx += (targetX - rx) * EASE;
    ry += (targetY - ry) * EASE;
    spin += (spinTarget - spin) * 0.1;

    if (Math.abs(targetX - rx) < EPSILON) rx = targetX;
    if (Math.abs(targetY - ry) < EPSILON) ry = targetY;
    if (Math.abs(spinTarget - spin) < EPSILON) spin = spinTarget;

    const moving = rx !== targetX || ry !== targetY || spin !== spinTarget;
    const active = hovering || moving || rx !== 0 || ry !== 0;

    if (!active) {
      // Restore the native, untransformed rendering when the interaction ends.
      stage.classList.remove('is-tilting');
      card.style.removeProperty('--rx');
      card.style.removeProperty('--ry');
      spin = spinTarget = 0;
      return;
    }

    stage.classList.add('is-tilting');
    card.style.setProperty('--rx', rx.toFixed(2) + 'deg');
    card.style.setProperty('--ry', (ry + spin).toFixed(2) + 'deg');
    if (moving) schedule();
  }

  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const r = stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    px = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    py = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    hovering = true;
    schedule();
  });

  stage.addEventListener('pointerleave', () => {
    hovering = false;
    stage.classList.remove('is-active');
    schedule();
  });

  stage.addEventListener('pointerdown', () => stage.classList.add('is-active'));
  stage.addEventListener('pointerup', () => stage.classList.remove('is-active'));
  stage.addEventListener('pointercancel', () => {
    hovering = false;
    stage.classList.remove('is-active');
    schedule();
  });

  const doSpin = () => {
    spinTarget += 360;
    stage.classList.add('is-smiling');
    setTimeout(() => stage.classList.remove('is-smiling'), 1800);
    schedule();
  };

  stage.addEventListener('click', doSpin);
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      doSpin();
    }
  });
})();
