/* ========= Globals ========= */
document.addEventListener('DOMContentLoaded', () => {
  // Update footer year
  document.getElementById('year').textContent = new Date().getFullYear();

  // Mobile menu toggle
  const menuBtn = document.getElementById('menu-toggle');
  const nav = document.querySelector('.navbar');
  menuBtn.addEventListener('click', () => {
    const open = nav.style.display === 'flex';
    if (!open) {
      nav.style.display = 'flex';
      nav.style.flexDirection = 'column';
      nav.style.position = 'fixed';
      nav.style.right = '18px';
      nav.style.top = '68px';
      nav.style.background = 'rgba(3,3,6,0.95)';
      nav.style.padding = '1rem';
      menuBtn.setAttribute('aria-expanded', 'true');
    } else {
      nav.style.display = '';
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  });

  // Smooth scroll + active link highlight
  const links = document.querySelectorAll('.nav-link');
  links.forEach(a => a.addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelectorAll('.nav-link').forEach(n => n.classList.remove('active'));
    a.classList.add('active');
    const id = a.getAttribute('href');
    document.querySelector(id).scrollIntoView({behavior:'smooth',block:'start'});
    // close mobile nav if open
    if(window.innerWidth < 769) {
      document.querySelector('.navbar').style.display = '';
      menuBtn.setAttribute('aria-expanded','false');
    }
  }));

  // Intersection observer for reveal animations
  const reveals = document.querySelectorAll('[data-section], .card, .section');
  const io = new IntersectionObserver(entries => {
    entries.forEach(ent => {
      if (ent.isIntersecting) ent.target.classList.add('active');
    });
  }, {threshold: 0.12});
  reveals.forEach(r => io.observe(r));

  // Typing effect (optimized)
  const typingEl = document.querySelector('.typing');
  const words = ["Fullstack Developer", "Web Enthusiast", "Problem Solver", "Cloud & DevOps"];
  let w = 0, ch = 0, deleting = false;
  (function typer(){
    if (!typingEl) return;
    const word = words[w % words.length];
    if (!deleting) {
      ch++;
      typingEl.textContent = word.slice(0,ch);
      if (ch === word.length) { deleting = true; setTimeout(typer, 900); return; }
    } else {
      ch--;
      typingEl.textContent = word.slice(0,ch);
      if (ch === 0) { deleting = false; w++; setTimeout(typer, 400); return; }
    }
    setTimeout(typer, deleting ? 45 : 110);
  })();

  // Tilt effect for cards
  const tiltEls = document.querySelectorAll('[data-tilt]');
  tiltEls.forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const rotateY = (px - 0.5) * 12; // [-6..6]*2
      const rotateX = (0.5 - py) * 10;
      el.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(6px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
    });
  });

  // Contact form: EmailJS
window.sendEmail = function(ev){
  ev.preventDefault();
  const statusEl = document.getElementById('form-status');
  statusEl.textContent = 'Sending...';

  try {
    if (window.emailjs) {

      // ====== INIT EmailJS ======
      emailjs.init("Xj9dL8IHseKtfVxP1"); // <-- Public Key

      // ====== SEND Email ======
      emailjs.send(
        "service_sk36tz3",         // <-- Service ID
        "template_zp46nw3",        // <-- Template ID
        {
          from_name: document.getElementById("name").value,
          from_email: document.getElementById("email").value,
          message: document.getElementById("message").value
        }
      )
      .then(() => {
        statusEl.textContent = "Message sent — merci ! 🚀";
        document.getElementById("contact-form").reset();
      })
      .catch(err => {
        console.error(err);
        statusEl.textContent = "Erreur à l'envoi. Réessaye.";
      });

    } else {
      statusEl.textContent = "EmailJS non configuré — formulaire simulé.";
      document.getElementById("contact-form").reset();
    }

  } catch (err) {
    console.error(err);
    statusEl.textContent = "Erreur inattendue.";
  }
};


  // Initialize background canvas particles
  initCanvasBackground();
});

/* ========= Canvas background (particles + subtle lines) ========= */
function initCanvasBackground(){
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = canvas.width = innerWidth;
  let h = canvas.height = innerHeight;
  const particles = [];
  const count = Math.round((w*h) / 70000); // scale with screen
  for(let i=0;i<count;i++){
    particles.push({
      x: Math.random()*w,
      y: Math.random()*h,
      vx: (Math.random()-0.5)*0.3,
      vy: (Math.random()-0.5)*0.3,
      r: 0.6 + Math.random()*1.8,
      alpha: 0.08 + Math.random()*0.18
    });
  }

  function draw(){
    ctx.clearRect(0,0,w,h);
    // subtle gradient overlay
    const g = ctx.createLinearGradient(0,0,w,h);
    g.addColorStop(0, 'rgba(0,12,15,0.25)');
    g.addColorStop(1, 'rgba(2,6,10,0.35)');
    ctx.fillStyle = g;
    ctx.fillRect(0,0,w,h);

    // draw lines between close particles
    for (let i=0;i<particles.length;i++){
      const a = particles[i];
      for (let j=i+1;j<particles.length;j++){
        const b = particles[j];
        const dx = a.x-b.x, dy = a.y-b.y;
        const dist = Math.sqrt(dx*dx+dy*dy);
        if (dist < 120) {
          const alpha = (1 - dist/120) * 0.06;
          ctx.strokeStyle = `rgba(0,212,255,${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(a.x,a.y);
          ctx.lineTo(b.x,b.y);
          ctx.stroke();
        }
      }
    }

    // draw particles
    for (let p of particles){
      ctx.beginPath();
      ctx.fillStyle = `rgba(0,255,138,${p.alpha})`;
      ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fill();
    }
  }

  function update(){
    for (let p of particles){
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < -10) p.x = w + 10;
      if (p.x > w + 10) p.x = -10;
      if (p.y < -10) p.y = h + 10;
      if (p.y > h + 10) p.y = -10;
    }
  }

  let raf;
  function loop(){
    update();
    draw();
    raf = requestAnimationFrame(loop);
  }
  loop();

  // Resize handling (throttle)
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    cancelAnimationFrame(raf);
    resizeTimer = setTimeout(() => {
      w = canvas.width = innerWidth;
      h = canvas.height = innerHeight;
      particles.length = 0;
      const count = Math.round((w*h) / 70000);
      for(let i=0;i<count;i++){
        particles.push({
          x: Math.random()*w,
          y: Math.random()*h,
          vx: (Math.random()-0.5)*0.3,
          vy: (Math.random()-0.5)*0.3,
          r: 0.6 + Math.random()*1.8,
          alpha: 0.06 + Math.random()*0.2
        });
      }
      loop();
    }, 220);
  });
}
