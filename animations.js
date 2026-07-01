/* ============================================================
   HARSH RAJ PORTFOLIO — GOD MODE animations.js
   Three.js WebGL + GSAP ScrollTrigger + Magnetic + Fluid Cursor
   ============================================================ */
'use strict';

/* ── Load GSAP + Three.js dynamically ── */
function loadScript(src, cb) {
  const s = document.createElement('script');
  s.src = src; s.onload = cb;
  document.head.appendChild(s);
}

const CDN = {
  gsap:    'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js',
  st:      'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js',
  three:   'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
};

const lerp = (a, b, t) => a + (b - a) * t;
const isMobile = () => window.matchMedia('(pointer:coarse)').matches;
const qs  = s => document.querySelector(s);
const qsa = s => [...document.querySelectorAll(s)];

/* ════════════════════════════════════════
   1. PAGE LOADER
   ════════════════════════════════════════ */
(function initLoader() {
  const loader = document.createElement('div');
  loader.id = 'page-loader';
  loader.innerHTML = `
    <div class="loader-content">
      <div class="loader-name">
        ${[...'HARSH RAJ'].map(c => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('')}
      </div>
      <div class="loader-line"><div class="loader-fill"></div></div>
    </div>`;
  document.body.prepend(loader);

  window.addEventListener('load', () => {
    const spans = loader.querySelectorAll('.loader-name span');
    const fill  = loader.querySelector('.loader-fill');
    spans.forEach((s, i) => {
      s.style.cssText = `opacity:0;transform:translateY(40px);transition:opacity .6s ease ${i*0.06}s,transform .6s cubic-bezier(.16,1,.3,1) ${i*0.06}s`;
      requestAnimationFrame(() => { s.style.opacity = '1'; s.style.transform = 'translateY(0)'; });
    });
    fill.style.cssText = 'width:0;transition:width 0.7s cubic-bezier(.16,1,.3,1) 0.3s';
    requestAnimationFrame(() => fill.style.width = '100%');

    setTimeout(() => {
      loader.style.transition = 'opacity 0.8s ease, transform 0.8s cubic-bezier(.16,1,.3,1)';
      loader.style.opacity = '0';
      loader.style.transform = 'translateY(-100%)';
      document.body.classList.add('loaded');
      setTimeout(() => { loader.remove(); initHeroEntrance(); }, 800);
    }, 1200);
  });
})();


/* ════════════════════════════════════════
   2. WEBGL NOISE BACKGROUND (Three.js)
   ════════════════════════════════════════ */
loadScript(CDN.three, function() {
  const canvas = qs('#webgl-canvas');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene  = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const VERT = `
    void main() {
      gl_Position = vec4(position, 1.0);
    }`;

  const FRAG = `
    precision mediump float;
    uniform float u_time;
    uniform vec2  u_resolution;
    uniform vec2  u_mouse;

    vec3 mod289(vec3 x){ return x - floor(x*(1./289.))*289.; }
    vec4 mod289(vec4 x){ return x - floor(x*(1./289.))*289.; }
    vec4 permute(vec4 x){ return mod289(((x*34.)+1.)*x); }
    vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314*r; }

    float snoise(vec3 v) {
      const vec2 C = vec2(1./6., 1./3.);
      const vec4 D = vec4(0., .5, 1., 2.);
      vec3 i  = floor(v + dot(v, C.yyy));
      vec3 x0 = v - i + dot(i, C.xxx);
      vec3 g  = step(x0.yzx, x0.xyz);
      vec3 l  = 1.0 - g;
      vec3 i1 = min(g.xyz, l.zxy);
      vec3 i2 = max(g.xyz, l.zxy);
      vec3 x1 = x0 - i1 + C.xxx;
      vec3 x2 = x0 - i2 + C.yyy;
      vec3 x3 = x0 - D.yyy;
      i = mod289(i);
      vec4 p = permute(permute(permute(
        i.z + vec4(0., i1.z, i2.z, 1.))
        + i.y + vec4(0., i1.y, i2.y, 1.))
        + i.x + vec4(0., i1.x, i2.x, 1.));
      float n_ = .142857142857;
      vec3 ns = n_ * D.wyz - D.xzx;
      vec4 j  = p - 49.*floor(p*ns.z*ns.z);
      vec4 x_ = floor(j*ns.z);
      vec4 y_ = floor(j - 7.*x_);
      vec4 x  = x_*ns.x + ns.yyyy;
      vec4 y  = y_*ns.x + ns.yyyy;
      vec4 h  = 1.0 - abs(x) - abs(y);
      vec4 b0 = vec4(x.xy, y.xy);
      vec4 b1 = vec4(x.zw, y.zw);
      vec4 s0 = floor(b0)*2.+1.;
      vec4 s1 = floor(b1)*2.+1.;
      vec4 sh = -step(h, vec4(0.));
      vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
      vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
      vec3 p0 = vec3(a0.xy, h.x);
      vec3 p1 = vec3(a0.zw, h.y);
      vec3 p2 = vec3(a1.xy, h.z);
      vec3 p3 = vec3(a1.zw, h.w);
      vec4 norm = taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
      p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
      vec4 m = max(.6 - vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)), 0.);
      m = m*m;
      return 42.*dot(m*m, vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / u_resolution;
      vec2 mouse = u_mouse / u_resolution;
      float t = u_time * 0.18;

      float n1 = snoise(vec3(uv * 2.5, t));
      float n2 = snoise(vec3(uv * 1.2 + 0.5, t * 0.7));
      float n3 = snoise(vec3(uv * 4.0, t * 1.3));

      float dist = length(uv - mouse);
      float mouseInfluence = smoothstep(0.5, 0., dist) * 0.4;

      float noise = n1 * 0.5 + n2 * 0.3 + n3 * 0.2 + mouseInfluence;
      noise = (noise + 1.) * .5;

      vec3 c1 = vec3(0.03, 0.0,  0.08);
      vec3 c2 = vec3(0.12, 0.02, 0.25);
      vec3 c3 = vec3(0.5,  0.1,  0.8);

      vec3 col = mix(c1, c2, smoothstep(0., .5, noise));
      col = mix(col, c3, smoothstep(.5, .9, noise) * 0.35);

      gl_FragColor = vec4(col, 1.0);
    }`;

  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: {
      u_time:       { value: 0 },
      u_resolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      u_mouse:      { value: new THREE.Vector2(window.innerWidth / 2, window.innerHeight / 2) },
    },
  });

  const geo  = new THREE.PlaneGeometry(2, 2);
  scene.add(new THREE.Mesh(geo, mat));

  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let cmx = mx, cmy = my;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });

  window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    mat.uniforms.u_resolution.value.set(window.innerWidth, window.innerHeight);
  });

  const clock = new THREE.Clock();
  (function loop() {
    mat.uniforms.u_time.value = clock.getElapsedTime();
    cmx = lerp(cmx, mx, 0.03);
    cmy = lerp(cmy, my, 0.03);
    mat.uniforms.u_mouse.value.set(cmx, window.innerHeight - cmy);
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  })();
});


/* ════════════════════════════════════════
   3. FLUID CURSOR TRAIL
   ════════════════════════════════════════ */
(function initCursor() {
  if (isMobile()) return;
  const dot  = qs('.cursor-dot');
  const ring = qs('.cursor-ring');
  if (!dot || !ring) return;

  let mx = 0, my = 0, rx = 0, ry = 0;
  let isHover = false, started = false;

  // Trail dots
  const TRAIL = 8;
  const trail = Array.from({ length: TRAIL }, (_, i) => {
    const d = document.createElement('div');
    d.className = 'cursor-trail';
    d.style.cssText = `opacity:${1 - i/TRAIL};width:${4 - i*0.3}px;height:${4 - i*0.3}px`;
    document.body.appendChild(d);
    return { el: d, x: 0, y: 0 };
  });

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    if (!started) {
      started = true;
      rx = mx; ry = my;
      trail.forEach(t => { t.x = mx; t.y = my; });
      document.body.classList.add('cursor-active');
    }
  }, { passive: true });

  document.addEventListener('mouseleave', () => document.body.classList.remove('cursor-active'));
  document.addEventListener('mouseenter', () => { if (started) document.body.classList.add('cursor-active'); });

  qsa('a,button,.skill-card,.tool-card,.brand-card,.contact-card,.exp-card,.nav-logo').forEach(el => {
    el.addEventListener('mouseenter', () => isHover = true);
    el.addEventListener('mouseleave', () => isHover = false);
  });

  (function loop() {
    // Main dot
    dot.style.left = mx + 'px';
    dot.style.top  = my + 'px';

    // Ring lerp
    rx = lerp(rx, mx, 0.14);
    ry = lerp(ry, my, 0.14);
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';

    if (isHover) {
      ring.style.width  = '52px';
      ring.style.height = '52px';
      ring.style.borderColor = 'rgba(204,68,255,0.85)';
      ring.style.backgroundColor = 'rgba(204,68,255,0.07)';
      ring.style.mixBlendMode = 'normal';
      dot.style.opacity = '0';
    } else {
      ring.style.width  = '28px';
      ring.style.height = '28px';
      ring.style.borderColor = 'rgba(204,68,255,0.4)';
      ring.style.backgroundColor = 'transparent';
      dot.style.opacity = '1';
    }

    // Trail
    let px = mx, py = my;
    trail.forEach((t, i) => {
      t.x = lerp(t.x, px, 0.35 - i * 0.03);
      t.y = lerp(t.y, py, 0.35 - i * 0.03);
      t.el.style.left = t.x + 'px';
      t.el.style.top  = t.y + 'px';
      px = t.x; py = t.y;
    });

    requestAnimationFrame(loop);
  })();
})();


/* ════════════════════════════════════════
   4. MOUSE AURORA
   ════════════════════════════════════════ */
(function() {
  let tx = 50, ty = 50, cx = 50, cy = 50;
  document.addEventListener('mousemove', e => {
    tx = e.clientX / window.innerWidth  * 100;
    ty = e.clientY / window.innerHeight * 100;
  }, { passive: true });
  (function loop() {
    cx = lerp(cx, tx, 0.035);
    cy = lerp(cy, ty, 0.035);
    document.documentElement.style.setProperty('--mx', cx.toFixed(2) + '%');
    document.documentElement.style.setProperty('--my', cy.toFixed(2) + '%');
    requestAnimationFrame(loop);
  })();
})();


/* ════════════════════════════════════════
   5. HERO CINEMATIC ENTRANCE
   ════════════════════════════════════════ */
function initHeroEntrance() {
  const words   = qsa('.hero-title .word');
  const eyebrow = qs('.hero-eyebrow');
  const subs    = qsa('.reveal-hero');
  const pic     = qs('.profile-pic');

  // Set initial state
  words.forEach(w => { w.style.cssText = 'display:inline-block;opacity:0;transform:translateY(110%) skewY(8deg)'; });
  if (eyebrow) eyebrow.style.cssText = 'opacity:0;transform:translateY(20px)';
  subs.forEach(el => el.style.cssText = 'opacity:0;transform:translateY(28px)');
  if (pic) pic.style.cssText = 'opacity:0;transform:scale(0.88) translateY(20px)';

  const ease = 'cubic-bezier(0.16,1,0.3,1)';

  if (eyebrow) setTimeout(() => {
    eyebrow.style.transition = `opacity .9s ease, transform .9s ${ease}`;
    eyebrow.style.opacity = '1'; eyebrow.style.transform = 'none';
  }, 80);

  words.forEach((w, i) => setTimeout(() => {
    w.style.transition = `opacity 1s ${ease}, transform 1s ${ease}`;
    w.style.opacity = '1'; w.style.transform = 'none';
  }, 200 + i * 160));

  subs.forEach((el, i) => setTimeout(() => {
    el.style.transition = `opacity .9s ease, transform .9s ${ease}`;
    el.style.opacity = '1'; el.style.transform = 'none';
  }, 680 + i * 120));

  if (pic) setTimeout(() => {
    pic.style.transition = `opacity 1.2s ${ease}, transform 1.2s ${ease}`;
    pic.style.opacity = '1'; pic.style.transform = 'none';
  }, 400);
}


/* ════════════════════════════════════════
   6. GSAP SCROLL ANIMATIONS
   ════════════════════════════════════════ */
loadScript(CDN.gsap, function() {
  loadScript(CDN.st, function() {
    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);

    /* ── Section titles: split chars & animate each ── */
    qsa('.section-title').forEach(el => {
      const text = el.textContent;
      el.innerHTML = text.split('').map(c =>
        c === ' ' ? ' ' : `<span class="char">${c}</span>`
      ).join('');

      gsap.from(el.querySelectorAll('.char'), {
        opacity: 0,
        y: 60,
        rotateX: -80,
        stagger: 0.03,
        duration: 0.8,
        ease: 'back.out(1.7)',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });

    /* ── Underline draw ── */
    qsa('.section-title').forEach(el => {
      const line = document.createElement('div');
      line.className = 'title-underline';
      el.parentNode.insertBefore(line, el.nextSibling);
      gsap.from(line, {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%', once: true }
      });
    });

    /* ── Cards staggered rise ── */
    qsa('.skills-grid, .tools-grid, .brands-grid, .contact-grid').forEach(group => {
      gsap.from(group.children, {
        opacity: 0,
        y: 60,
        scale: 0.94,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: group, start: 'top 85%', once: true }
      });
    });

    /* ── Exp cards slide in from sides ── */
    const expCards = qsa('.exp-card');
    if (expCards[0]) gsap.from(expCards[0], { opacity: 0, x: -80, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: expCards[0], start: 'top 85%', once: true } });
    if (expCards[1]) gsap.from(expCards[1], { opacity: 0, x:  80, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: expCards[1], start: 'top 85%', once: true } });

    /* ── About desc: words animate in ── */
    const desc = qs('.about-desc');
    if (desc) {
      const words = desc.textContent.trim().split(' ');
      desc.innerHTML = words.map(w => `<span class="about-word">${w} </span>`).join('');
      gsap.from('.about-word', {
        opacity: 0,
        y: 20,
        duration: 0.5,
        stagger: 0.025,
        ease: 'power2.out',
        scrollTrigger: { trigger: desc, start: 'top 85%', once: true }
      });
    }

    /* ── Skills tags scroll marquee ── */
    const tags = qs('.skills-tags');
    if (tags) {
      gsap.from(tags, {
        opacity: 0, y: 30, duration: 0.8, ease: 'power3.out',
        scrollTrigger: { trigger: tags, start: 'top 90%', once: true }
      });
    }

    /* ── Parallax: hero content moves slower than scroll ── */
    if (!isMobile()) {
      gsap.to('.hero-content', {
        y: 120,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
      });
      gsap.to('.hero-profile', {
        y: 60,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
      });
    }

    /* ── Horizontal brand scroll hint ── */
    gsap.from('.brands-grid', {
      x: 60, opacity: 0, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: '.brands-grid', start: 'top 85%', once: true }
    });

    /* ── Contact cards: pop in sequence ── */
    gsap.from('.contact-card', {
      scale: 0.8, opacity: 0, duration: 0.7, stagger: 0.15, ease: 'back.out(1.5)',
      scrollTrigger: { trigger: '.contact-grid', start: 'top 85%', once: true }
    });

    /* ── Footer drift up ── */
    gsap.from('.footer', {
      opacity: 0, y: 40, duration: 1, ease: 'power2.out',
      scrollTrigger: { trigger: '.footer', start: 'top 95%', once: true }
    });
  });
});


/* ════════════════════════════════════════
   7. MAGNETIC ELEMENTS
   ════════════════════════════════════════ */
(function() {
  if (isMobile()) return;
  qsa('.nav-links a, .contact-card, .brand-card').forEach(el => {
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width  / 2) * 0.25;
      const y = (e.clientY - r.top  - r.height / 2) * 0.25;
      el.style.transform = `translate(${x}px, ${y}px)`;
      el.style.transition = 'transform 0.1s ease';
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
      el.style.transition = 'transform 0.5s cubic-bezier(0.16,1,0.3,1)';
    });
  });
})();


/* ════════════════════════════════════════
   8. 3D CARD TILT
   ════════════════════════════════════════ */
(function() {
  if (isMobile()) return;
  qsa('.skill-card, .tool-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width  - 0.5;
      const y = (e.clientY - r.top)  / r.height - 0.5;
      card.style.transform = `perspective(600px) rotateY(${x*14}deg) rotateX(${-y*14}deg) translateZ(10px)`;
      card.style.boxShadow = `${-x*20}px ${-y*20}px 40px rgba(204,68,255,0.2)`;
      card.style.background = `radial-gradient(circle at ${(x+.5)*100}% ${(y+.5)*100}%, rgba(204,68,255,0.08) 0%, var(--bg-card) 65%)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transition = 'transform 0.7s cubic-bezier(0.16,1,0.3,1), box-shadow 0.7s ease, background 0.7s ease';
      card.style.transform = ''; card.style.boxShadow = ''; card.style.background = '';
      setTimeout(() => card.style.transition = '', 700);
    });
  });
})();


/* ════════════════════════════════════════
   9. SCROLL PROGRESS BAR
   ════════════════════════════════════════ */
(function() {
  const bar = document.createElement('div');
  bar.id = 'scroll-progress';
  document.body.prepend(bar);
  window.addEventListener('scroll', () => {
    const pct = window.scrollY / (document.body.scrollHeight - window.innerHeight) * 100;
    bar.style.width = Math.min(pct, 100) + '%';
  }, { passive: true });
})();


/* ════════════════════════════════════════
   10. NAVBAR SHRINK + ACTIVE
   ════════════════════════════════════════ */
(function() {
  const nav  = qs('#navbar');
  const links = qsa('.nav-links a');
  const secs  = qsa('section[id]');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
    let cur = '';
    secs.forEach(s => { if (window.scrollY >= s.offsetTop - 160) cur = s.id; });
    links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
  }, { passive: true });
})();


/* ════════════════════════════════════════
   11. MOBILE NAV
   ════════════════════════════════════════ */
(function() {
  const btn = qs('#hamburger');
  const nav = qs('.nav-links');
  btn.addEventListener('click', () => { btn.classList.toggle('open'); nav.classList.toggle('open'); });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { btn.classList.remove('open'); nav.classList.remove('open'); }));
})();


/* ════════════════════════════════════════
   12. SMOOTH SCROLL
   ════════════════════════════════════════ */
qsa('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const t = qs(a.getAttribute('href'));
    if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: 'smooth' });
  });
});
