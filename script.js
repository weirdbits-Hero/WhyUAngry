/* ============================================================
   SCRIPT.JS — Hello Bubu 💖
   Handles: loading, typewriter, scroll reveals, cursor trail,
            heart burst, music toggle, theme toggle, parallax
   ============================================================ */

/* ── Wait for DOM ── */
document.addEventListener('DOMContentLoaded', () => {

  /* ================================================================
     1. LOADING SCREEN
  ================================================================ */
  const loadingScreen = document.getElementById('loading-screen');
  // Give it ~1.8s dramatic loading moment
  setTimeout(() => {
    loadingScreen.classList.add('hidden');
    // After loading hidden, start hero typewriter
    setTimeout(startTypewriter, 900);
  }, 1800);


  /* ================================================================
     2. CUSTOM CURSOR (CSS-driven emoji, JS tracks position)
  ================================================================ */
  document.addEventListener('mousemove', (e) => {
    document.documentElement.style.setProperty('--cx', e.clientX + 'px');
    document.documentElement.style.setProperty('--cy', e.clientY + 'px');
  });


  /* ================================================================
     3. CURSOR TRAIL HEARTS
  ================================================================ */
  const trailContainer = document.getElementById('cursor-trail');
  const trailEmojis = ['💗','💕','💖','✨','🌸','💞','⭐'];
  let lastTrailTime = 0;

  document.addEventListener('mousemove', (e) => {
    const now = Date.now();
    if (now - lastTrailTime < 80) return; // throttle
    lastTrailTime = now;

    const trail = document.createElement('div');
    trail.className = 'trail-heart';
    trail.textContent = trailEmojis[Math.floor(Math.random() * trailEmojis.length)];
    trail.style.left = e.clientX + 'px';
    trail.style.top  = e.clientY + 'px';
    trail.style.fontSize = (10 + Math.random() * 10) + 'px';
    trailContainer.appendChild(trail);

    // Remove after animation ends
    setTimeout(() => trail.remove(), 900);
  });


  /* ================================================================
     4. TYPEWRITER — HERO HEADING & SUBTEXT
  ================================================================ */
  function startTypewriter() {
    typeText(
      document.getElementById('hero-heading'),
      'Hello Bubu… why are you mad at me? 🥺',
      60,
      () => {
        // After heading done, type subtext
        setTimeout(() => {
          typeText(
            document.getElementById('hero-sub'),
            '48 hours without your calls feels illegal honestly…',
            45
          );
        }, 400);
      }
    );
  }

  function typeText(el, text, speed, callback) {
    let i = 0;
    el.textContent = '';
    const interval = setInterval(() => {
      if (i < text.length) {
        el.textContent += text[i];
        i++;
      } else {
        clearInterval(interval);
        if (callback) callback();
      }
    }, speed);
  }


  /* ================================================================
     5. HERO CTA BUTTON — HEART BURST + SMOOTH SCROLL
  ================================================================ */
  const heroCta   = document.getElementById('hero-cta');
  const heartBurst = document.getElementById('heart-burst');

  heroCta.addEventListener('click', () => {
    // Explode hearts
    const burstEmojis = ['💖','💗','💕','💞','🌸','✨','💫','⭐'];
    for (let i = 0; i < 22; i++) {
      const h = document.createElement('div');
      h.className = 'burst-heart';
      h.textContent = burstEmojis[Math.floor(Math.random() * burstEmojis.length)];

      // Position relative to button within hero-center
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;

      h.style.left = centerX + 'px';
      h.style.top  = centerY + 'px';

      const angle  = Math.random() * 360;
      const dist   = 80 + Math.random() * 200;
      const bx = Math.cos(angle * Math.PI / 180) * dist + 'px';
      const by = Math.sin(angle * Math.PI / 180) * dist + 'px';
      h.style.setProperty('--bx', bx);
      h.style.setProperty('--by', by);
      h.style.fontSize = (14 + Math.random() * 18) + 'px';
      h.style.animationDuration = (0.8 + Math.random() * 0.6) + 's';

      heartBurst.appendChild(h);
      setTimeout(() => h.remove(), 1400);
    }

    // Optional: play a tiny beep via Web Audio API
    playHeartSound();

    // Smooth scroll to next section
    setTimeout(() => {
      document.getElementById('message-section').scrollIntoView({ behavior: 'smooth' });
    }, 500);
  });


  /* ================================================================
     6. WEB AUDIO — HEART SOUND & LOFI MUSIC
  ================================================================ */
  let audioCtx = null;
  let musicOn  = false;
  let oscillators = [];

  function getAudioCtx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    return audioCtx;
  }

  function playHeartSound() {
    try {
      const ctx = getAudioCtx();
      // Soft bell-like tone
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.15); // G5
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
      osc.start();
      osc.stop(ctx.currentTime + 0.8);
    } catch(e) { /* silently fail if audio blocked */ }
  }

  // Lo-fi ambient music — generated with Web Audio (gentle pads)
  function startLofi() {
    try {
      const ctx = getAudioCtx();
      // Pad chord: C major warm
      const notes = [261.63, 329.63, 392.00, 523.25]; // C4 E4 G4 C5
      oscillators = notes.map((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.value = 0.04;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        return { osc, gain };
      });
      musicOn = true;
    } catch(e) {}
  }

  function stopLofi() {
    oscillators.forEach(({ osc, gain }) => {
      try {
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
        osc.stop(audioCtx.currentTime + 0.5);
      } catch(e) {}
    });
    oscillators = [];
    musicOn = false;
  }

  const musicBtn = document.getElementById('music-toggle');
  musicBtn.addEventListener('click', () => {
    if (musicOn) {
      stopLofi();
      musicBtn.textContent = '🎵';
      musicBtn.title = 'Play music';
    } else {
      startLofi();
      musicBtn.textContent = '🔇';
      musicBtn.title = 'Stop music';
    }
  });


  /* ================================================================
     7. DARK / LIGHT THEME TOGGLE
  ================================================================ */
  const themeBtn = document.getElementById('theme-toggle');
  themeBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    if (document.body.classList.contains('dark-mode')) {
      themeBtn.textContent = '☀️';
      themeBtn.title = 'Light mode';
    } else {
      themeBtn.textContent = '🌙';
      themeBtn.title = 'Dark mode';
    }
  });


  /* ================================================================
     8. INTERSECTION OBSERVER — SCROLL REVEAL ANIMATIONS
  ================================================================ */

  // Message lines (section 2)
  const msgObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const lines = entry.target.querySelectorAll('.msg-line');
        lines.forEach((line, i) => {
          const delay = parseInt(line.dataset.delay || 0);
          setTimeout(() => line.classList.add('visible'), delay);
        });
        msgObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.25 });

  const messageCard = document.querySelector('.message-card');
  if (messageCard) msgObserver.observe(messageCard);


  // Memory cards (section 3)
  const memObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        memObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  document.querySelectorAll('.mem-card').forEach(card => memObserver.observe(card));


  // Reason cards (section 4) — staggered
  const reasonObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const cards = document.querySelectorAll('.reason-card');
        cards.forEach((card, i) => {
          setTimeout(() => card.classList.add('visible'), i * 120);
        });
        reasonObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  const reasonsGrid = document.querySelector('.reasons-grid');
  if (reasonsGrid) reasonObserver.observe(reasonsGrid);


  /* ================================================================
     9. PARALLAX — subtle on scroll for hero bg elements
  ================================================================ */
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        // Parallax clouds
        document.querySelectorAll('.cloud').forEach((cloud, i) => {
          cloud.style.transform = `translateY(${scrollY * (0.08 + i * 0.02)}px)`;
        });
        // Parallax bg hearts
        document.querySelectorAll('.bg-heart').forEach((h, i) => {
          h.style.transform = `translateY(${scrollY * (0.05 + i * 0.015)}px)`;
        });
        ticking = false;
      });
      ticking = true;
    }
  });


  /* ================================================================
     10. MEMORY CARD HEARTS — sparkle on hover
  ================================================================ */
  document.querySelectorAll('.mem-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      spawnCardSparkles(card);
    });
  });

  function spawnCardSparkles(card) {
    const sparkEmojis = ['✨','💗','🌸','💕','⭐'];
    for (let i = 0; i < 5; i++) {
      const sp = document.createElement('span');
      sp.style.cssText = `
        position:absolute;
        font-size:${10 + Math.random() * 10}px;
        pointer-events:none;
        top:${10 + Math.random() * 60}%;
        left:${10 + Math.random() * 80}%;
        animation: trailFade 1s ease forwards;
        z-index:10;
      `;
      sp.textContent = sparkEmojis[Math.floor(Math.random() * sparkEmojis.length)];
      card.appendChild(sp);
      setTimeout(() => sp.remove(), 1000);
    }
  }


  /* ================================================================
     11. REASON CARDS — bounce sparkle
  ================================================================ */
  document.querySelectorAll('.reason-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      // brief emoji pop
      const pop = document.createElement('span');
      pop.style.cssText = `
        position:absolute;
        top:-10px; right:10px;
        font-size:1.4rem;
        animation: trailFade 0.9s ease forwards;
        pointer-events:none;
        z-index:10;
      `;
      pop.textContent = '💗';
      card.appendChild(pop);
      setTimeout(() => pop.remove(), 900);
    });
  });


  /* ================================================================
     12. FINAL SECTION — FLOATING HEARTS INTENSIFY ON ENTER
  ================================================================ */
  const finalObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        document.querySelectorAll('.f-heart').forEach((h, i) => {
          h.style.opacity = '0.5';
          h.style.animationDuration = (4 + Math.random() * 3) + 's';
        });
      }
    });
  }, { threshold: 0.3 });

  const finalSec = document.getElementById('final-section');
  if (finalSec) finalObserver.observe(finalSec);


  /* ================================================================
     13. SMOOTH SECTION TRANSITION — add entrance class
  ================================================================ */
  const allSections = document.querySelectorAll('section');
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'none';
      }
    });
  }, { threshold: 0.05 });

  allSections.forEach(sec => {
    if (sec.id !== 'hero') {
      sec.style.opacity    = '0';
      sec.style.transform  = 'translateY(30px)';
      sec.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
    }
    sectionObserver.observe(sec);
  });


  /* ================================================================
     14. CALLME SECTION — heartbeat glow pulse on enter
  ================================================================ */
  const callmeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Add extra pulse glow to the heading
        const h = entry.target.querySelector('.callme-heading');
        if (h) h.style.textShadow = '0 0 24px rgba(255,143,171,0.6)';
      }
    });
  }, { threshold: 0.3 });

  const callmeSec = document.getElementById('callme-section');
  if (callmeSec) callmeObserver.observe(callmeSec);


  /* ================================================================
     15. TOUCH SUPPORT — mobile tap spawns heart trail
  ================================================================ */
  document.addEventListener('touchmove', (e) => {
    const touch = e.touches[0];
    const trail = document.createElement('div');
    trail.className = 'trail-heart';
    trail.textContent = ['💗','💕','✨'][Math.floor(Math.random() * 3)];
    trail.style.left = touch.clientX + 'px';
    trail.style.top  = touch.clientY + 'px';
    trail.style.fontSize = '14px';
    trailContainer.appendChild(trail);
    setTimeout(() => trail.remove(), 900);
  }, { passive: true });


  /* ================================================================
     16. HERO BUTTON — micro hover sound
  ================================================================ */
  heroCta.addEventListener('mouseenter', () => {
    try {
      const ctx = getAudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.value = 440;
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch(e) {}
  });


  /* ================================================================
     17. CONSOLE EASTER EGG 🥺
  ================================================================ */
  console.log('%c💖 Hey! Stop snooping in the code and just call him. 🥺', 
    'color: #FF8FAB; font-family: cursive; font-size: 16px; background: #FFF0F8; padding: 8px 16px; border-radius: 8px;');

}); // end DOMContentLoaded
