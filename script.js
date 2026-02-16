/* =========================================
   PORTFOLIO — INTERACTIONS & SCROLLYTELLING
========================================= */

(() => {
  'use strict';

  // ── Page Loader ──
  const loader = document.getElementById('loader');
  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('done'), 1100);
  });


  // ── Custom Cursor (Dot + Ring + Glow) ──
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');
  const cursorGlow = document.getElementById('cursorGlow');

  let mouseX = 0, mouseY = 0;
  let ringX = 0, ringY = 0;
  let glowX = 0, glowY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    cursorDot.style.left = mouseX + 'px';
    cursorDot.style.top = mouseY + 'px';

    if (!cursorGlow.classList.contains('active')) {
      cursorGlow.classList.add('active');
    }
  });

  document.addEventListener('mouseleave', () => {
    cursorGlow.classList.remove('active');
  });

  function animateCursor() {
    const speed = 0.15;

    ringX += (mouseX - ringX) * speed;
    ringY += (mouseY - ringY) * speed;

    glowX += (mouseX - glowX) * 0.08;
    glowY += (mouseY - glowY) * 0.08;

    cursorRing.style.left = ringX + 'px';
    cursorRing.style.top = ringY + 'px';

    cursorGlow.style.left = glowX + 'px';
    cursorGlow.style.top = glowY + 'px';

    requestAnimationFrame(animateCursor);
  }

  animateCursor();

  const hoverElements = document.querySelectorAll('a, button, .filter-btn, .project-card, .link-card');

  hoverElements.forEach((el) => {
    el.addEventListener('mouseenter', () => {
      cursorDot.classList.add('hovering');
      cursorRing.classList.add('hovering');
    });

    el.addEventListener('mouseleave', () => {
      cursorDot.classList.remove('hovering');
      cursorRing.classList.remove('hovering');
    });
  });


  // ══════════════════════════════════════════
  //  SCROLLYTELLING ENGINE
  // ══════════════════════════════════════════

  // ── 1. Scroll Progress Bar ──
  const scrollProgress = document.getElementById('scrollProgress');

  // ── 2. Hero Parallax + Dissolve ──
  const heroContent = document.getElementById('heroContent');
  const heroSection = document.getElementById('hero');

  // ── 3. Chapter Labels ──
  const chapterLabels = document.querySelectorAll('.chapter-label');

  // ── 4. Horizontal Scroll Showcase ──
  const hscroll = document.getElementById('hscroll');
  const hscrollTrack = document.getElementById('hscrollTrack');
  const showcaseGrid = hscroll ? hscroll.querySelector('.showcase__grid') : null;

  // ── 5. Scrolly Fade Elements ──
  const scrollyFades = document.querySelectorAll('.scrolly-fade');

  // Check if mobile (disable horizontal scroll on narrow viewports)
  function isMobile() {
    return window.innerWidth <= 768;
  }


  // ── MASTER SCROLL HANDLER ──
  // We use a single rAF-throttled scroll handler for performance
  let ticking = false;

  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;

        // ─── Progress Bar ───
        const progress = (scrollY / docHeight) * 100;
        scrollProgress.style.width = progress + '%';

        // ─── Hero Parallax Dissolve ───
        if (heroContent && heroSection) {
          const heroH = heroSection.offsetHeight;
          const heroProgress = Math.min(scrollY / heroH, 1);
          const translateY = heroProgress * -80; // moves up 80px
          const opacity = 1 - heroProgress * 1.5; // fades out faster
          const scale = 1 - heroProgress * 0.08; // subtle shrink
          heroContent.style.transform = `translateY(${translateY}px) scale(${scale})`;
          heroContent.style.opacity = Math.max(opacity, 0);
        }

        // ─── Horizontal Scroll (desktop only) ───
        if (hscroll && showcaseGrid && !isMobile()) {
          const rect = hscroll.getBoundingClientRect();
          const hscrollHeight = hscroll.offsetHeight;
          const viewH = window.innerHeight;

          // How far we've scrolled into the hscroll section (0 → 1)
          const start = -rect.top;
          const scrollRange = hscrollHeight - viewH;
          const hProgress = Math.max(0, Math.min(start / scrollRange, 1));

          // Calculate how far to shift the cards
          const totalWidth = showcaseGrid.scrollWidth;
          const visibleWidth = hscrollTrack.offsetWidth;
          const maxShift = totalWidth - visibleWidth;

          showcaseGrid.style.transform = `translateX(${-hProgress * maxShift}px)`;
        }

        // ─── Chapter Labels ───
        chapterLabels.forEach((label) => {
          const section = label.parentElement;
          const rect = section.getBoundingClientRect();
          const viewH = window.innerHeight;

          // visible when section is in viewport
          if (rect.top < viewH * 0.8 && rect.bottom > viewH * 0.2) {
            label.classList.add('visible');

            // Subtle parallax on the label itself
            const sectionProgress = (viewH - rect.top) / (viewH + rect.height);
            const labelShift = (sectionProgress - 0.5) * 40;
            label.style.transform = `translate(-50%, calc(-50% + ${labelShift}px))`;
          } else {
            label.classList.remove('visible');
          }
        });

        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  // Initial call
  onScroll();


  // ── Scrolly Fade Observer ──
  const scrollyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          scrollyObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
  );
  scrollyFades.forEach((el) => scrollyObserver.observe(el));


  // ── Scroll Reveal (existing, enhanced with blur) ──
  const revealElements = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            entry.target.classList.add('visible');
          }, i * 80);
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );
  revealElements.forEach((el) => revealObserver.observe(el));

  // ── Nav scroll effect ──
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  });

  // ── Mobile menu toggle ──
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });

  // ── Active nav link scroll spy ──
  const sections = document.querySelectorAll('section[id]');
  const navLinkEls = document.querySelectorAll('.nav-link');

  function updateActiveNav() {
    const scrollYPos = window.scrollY + 120;
    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      const link = document.querySelector(`.nav-link[href="#${id}"]`);
      if (link) {
        if (scrollYPos >= top && scrollYPos < top + height) {
          navLinkEls.forEach((l) => l.classList.remove('active'));
          link.classList.add('active');
        }
      }
    });
  }

  window.addEventListener('scroll', updateActiveNav);
  updateActiveNav();

  // ── Showcase filter ──
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      projectCards.forEach((card) => {
        if (filter === 'all' || card.dataset.category === filter) {
          card.classList.remove('hidden');
          card.style.animation = 'fadeUp 0.4s ease forwards';
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  // ── Number counter animation ──
  const statNumbers = document.querySelectorAll('.stat__number');
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.dataset.count, 10);
          animateCounter(el, target);
          counterObserver.unobserve(el);
        }
      });
    },
    { threshold: 0.5 }
  );
  statNumbers.forEach((el) => counterObserver.observe(el));

  function animateCounter(el, target) {
    const duration = 1600;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = current >= 1000 ? Math.round(current / 100) * 100 + '+' : current + '+';
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // ── Contact form (basic UX, no backend) ──
  const contactForm = document.getElementById('contactForm');
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = contactForm.querySelector('.contact__submit');
    const originalHTML = btn.innerHTML;
    btn.innerHTML = 'Sent! ✓';
    btn.style.pointerEvents = 'none';
    setTimeout(() => {
      btn.innerHTML = originalHTML;
      btn.style.pointerEvents = '';
      contactForm.reset();
    }, 2500);
  });

  // ── Hero canvas — subtle floating particles ──
  const canvas = document.getElementById('heroCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let animationId;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  class Particle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 1.5 + 0.3;
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.speedY = (Math.random() - 0.5) * 0.3;
      this.opacity = Math.random() * 0.4 + 0.1;
      this.hue = Math.random() > 0.5 ? 254 : 174;
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;

      if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
      if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle =
        this.hue === 254
          ? `rgba(124, 92, 252, ${this.opacity})`
          : `rgba(0, 212, 200, ${this.opacity})`;
      ctx.fill();
    }
  }

  const particleCount = Math.min(Math.floor((canvas.width * canvas.height) / 12000), 100);
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(124, 92, 252, ${0.06 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const gradient = ctx.createRadialGradient(
      canvas.width / 2, canvas.height / 2, 0,
      canvas.width / 2, canvas.height / 2, canvas.width * 0.5
    );
    gradient.addColorStop(0, 'rgba(124, 92, 252, 0.03)');
    gradient.addColorStop(1, 'transparent');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    particles.forEach((p) => {
      p.update();
      p.draw();
    });

    drawConnections();
    animationId = requestAnimationFrame(animateParticles);
  }

  animateParticles();

  const heroObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          cancelAnimationFrame(animationId);
        } else {
          animateParticles();
        }
      });
    },
    { threshold: 0 }
  );
  heroObserver.observe(heroSection);

  // ── Smooth scroll for anchor links ──
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ── 3D Card Tilt on hover ──
  const tiltCards = document.querySelectorAll('.project-card, .link-card');

  tiltCards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -4;
      const rotateY = ((x - centerX) / centerX) * 4;
      card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  // ── Restore cursor on interactive elements ──
  const interactiveEls = document.querySelectorAll('a, button, input, textarea, .filter-btn');
  interactiveEls.forEach((el) => {
    el.style.cursor = 'pointer';
  });
  document.querySelectorAll('input, textarea').forEach((el) => {
    el.style.cursor = 'text';
  });

})();
