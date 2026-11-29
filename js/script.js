/* ==========================================================================
   WOLFBYTE STUDIO — Engine 3D WebGL (Three.js + Fallback) & Scroll Motion
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initWebGLBackground();
  initScrollProgressAndNav();
  initScrollReveals();
  initWolfParallax();
  initMapLayerSwitcher();
  initContactMapScan();
  initTiltCards();
  initMobileMenu();
  initContactForm();
});

/* ---------------- Preloader ---------------- */
function initPreloader() {
  const preloader = document.getElementById('preloader');
  if (!preloader) return;
  setTimeout(() => {
    preloader.classList.add('hidden');
  }, 850);
}

/* ---------------- 3D WebGL Background (estilo Igloo.inc) ---------------- */
function initWebGLBackground() {
  const canvas = document.getElementById('webgl-bg');
  if (!canvas) return;

  // Se Three.js carregou via CDN, renderiza cena 3D com monolito wireframe + partículas
  if (typeof window.THREE !== 'undefined') {
    try {
      const THREE = window.THREE;
      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x05070b, 0.06);

      const camera = new THREE.PerspectiveCamera(
        55,
        window.innerWidth / window.innerHeight,
        0.1,
        100
      );
      camera.position.set(0, 0.4, 7.5);

      const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);

      // Grupo principal (monolito cristalino)
      const monolithGroup = new THREE.Group();
      scene.add(monolithGroup);

      const coreGeo = new THREE.IcosahedronGeometry(2.1, 1);
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0x0b1524,
        roughness: 0.25,
        metalness: 0.85,
        flatShading: true,
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      monolithGroup.add(coreMesh);

      const wireGeo = new THREE.IcosahedronGeometry(2.16, 1);
      const wireMat = new THREE.MeshBasicMaterial({
        color: 0x38e8ff,
        wireframe: true,
        transparent: true,
        opacity: 0.28,
      });
      const wireMesh = new THREE.Mesh(wireGeo, wireMat);
      monolithGroup.add(wireMesh);

      // Anel orbital âmbar
      const ringGeo = new THREE.TorusGeometry(3.15, 0.015, 8, 96);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xff7a18,
        transparent: true,
        opacity: 0.45,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 2.6;
      monolithGroup.add(ringMesh);

      // Partículas espaciais
      const particleCount = 420;
      const positions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * 24;
        positions[i + 1] = (Math.random() - 0.5) * 20;
        positions[i + 2] = (Math.random() - 0.5) * 18;
      }
      const particlesGeo = new THREE.BufferGeometry();
      particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const particlesMat = new THREE.PointsMaterial({
        color: 0x38e8ff,
        size: 0.045,
        transparent: true,
        opacity: 0.65,
      });
      const particles = new THREE.Points(particlesGeo, particlesMat);
      scene.add(particles);

      // Iluminação
      const ambient = new THREE.AmbientLight(0x38e8ff, 0.45);
      scene.add(ambient);

      const dirCyan = new THREE.DirectionalLight(0x38e8ff, 2.2);
      dirCyan.position.set(5, 6, 4);
      scene.add(dirCyan);

      const dirAmber = new THREE.DirectionalLight(0xff7a18, 1.4);
      dirAmber.position.set(-5, -4, 3);
      scene.add(dirAmber);

      let mouseX = 0;
      let mouseY = 0;
      window.addEventListener('pointermove', (e) => {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
      });

      window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      });

      const clock = new THREE.Clock();
      const animate = () => {
        requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const scrollRatio = window.scrollY / maxScroll;

        // Rotação contínua + resposta direta ao scroll
        monolithGroup.rotation.y = t * 0.14 + scrollRatio * Math.PI * 2.2 + mouseX * 0.35;
        monolithGroup.rotation.x = Math.sin(t * 0.2) * 0.12 + scrollRatio * 0.9 - mouseY * 0.2;

        // Move levemente o monolito para o lado ao rolar
        monolithGroup.position.x = Math.sin(scrollRatio * Math.PI * 2) * 1.35;
        monolithGroup.position.y = Math.cos(scrollRatio * Math.PI) * 0.35;

        ringMesh.rotation.z = t * 0.25;
        particles.rotation.y = -t * 0.03 + scrollRatio * 0.4;

        camera.position.x += (mouseX * 0.45 - camera.position.x) * 0.04;
        camera.position.y += (-mouseY * 0.3 + 0.3 - camera.position.y) * 0.04;
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
      };
      animate();
      return;
    } catch (_) {
      // Cai para fallback 2D caso WebGL não esteja disponível
    }
  }

  initCanvas2DFallback(canvas);
}

function initCanvas2DFallback(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize);

  const dots = Array.from({ length: 70 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vx: (Math.random() - 0.5) * 0.35,
    vy: (Math.random() - 0.5) * 0.35,
    r: Math.random() * 1.8 + 0.6,
  }));

  const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(56, 232, 255, 0.55)';
    dots.forEach((d) => {
      d.x = (d.x + d.vx + canvas.width) % canvas.width;
      d.y = (d.y + d.vy + canvas.height) % canvas.height;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    });
    requestAnimationFrame(draw);
  };
  draw();
}

/* ---------------- Barra de Progresso & Navegação Ativa ---------------- */
function initScrollProgressAndNav() {
  const progressBar = document.getElementById('scroll-progress');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main section[id]');

  const onScroll = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
    if (progressBar) progressBar.style.width = `${pct}%`;

    const scrollMid = window.scrollY + window.innerHeight * 0.35;
    sections.forEach((sec) => {
      const top = sec.offsetTop;
      const bottom = top + sec.offsetHeight;
      if (scrollMid >= top && scrollMid < bottom) {
        const id = sec.getAttribute('id');
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---------------- Animações de Entrada no Scroll ---------------- */
function initScrollReveals() {
  const targets = document.querySelectorAll('.reveal, .reveal-clip, .reveal-wolf');
  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('in-view'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
        }
      });
    },
    { threshold: 0.14 }
  );

  targets.forEach((el) => observer.observe(el));
}

/* ---------------- Parallax Holográfico no Lobo + Logo ---------------- */
function initWolfParallax() {
  const stage = document.getElementById('wolf-parallax-stage');
  const wolf = stage?.querySelector('.wolf-holo-img');
  if (!stage || !wolf) return;

  const update = () => {
    const rect = stage.getBoundingClientRect();
    const viewCenter = window.innerHeight * 0.5;
    const delta = (rect.top + rect.height * 0.5 - viewCenter) / window.innerHeight;
    const offset = Math.max(-22, Math.min(22, delta * -36));
    wolf.style.setProperty('--wolf-parallax', `${offset.toFixed(1)}px`);
  };

  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* ---------------- Scan Holográfico de Brasília ao abrir Contato ---------------- */
function initContactMapScan() {
  const overlay = document.getElementById('contact-map-holo');
  const contactSection = document.getElementById('contact');
  const skipBtn = document.getElementById('skip-contact-scan');
  const replayBtn = document.getElementById('replay-contact-scan');
  if (!overlay || !contactSection) return;

  let scanTimer = null;
  let hasPlayedOnScroll = false;

  const stopScan = () => {
    clearTimeout(scanTimer);
    overlay.classList.remove('scanning');
    overlay.setAttribute('aria-hidden', 'true');
  };

  const triggerScan = () => {
    clearTimeout(scanTimer);
    overlay.classList.remove('scanning');
    void overlay.offsetWidth; // reinicia animação da barra
    overlay.classList.add('scanning');
    overlay.setAttribute('aria-hidden', 'false');
    scanTimer = setTimeout(stopScan, 2300);
  };

  // Dispara sempre que clicar em links que apontam para #contact
  document.querySelectorAll('a[href="#contact"]').forEach((link) => {
    link.addEventListener('click', () => {
      hasPlayedOnScroll = true;
      setTimeout(triggerScan, 320);
    });
  });

  // Dispara 1x automaticamente se o usuário chegar em Contato rolando a página
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasPlayedOnScroll) {
            hasPlayedOnScroll = true;
            triggerScan();
            obs.disconnect();
          }
        });
      },
      { threshold: 0.28 }
    );
    obs.observe(contactSection);
  }

  skipBtn?.addEventListener('click', stopScan);
  replayBtn?.addEventListener('click', triggerScan);
}

/* ---------------- Seletor das 3 Camadas do Mapa de Brasília ---------------- */
function initMapLayerSwitcher() {
  const buttons = document.querySelectorAll('.layer-btn');
  const layers = document.querySelectorAll('.map-layer');
  const coordLabel = document.getElementById('map-coord');
  if (!buttons.length || !layers.length) return;

  let current = 0;
  let userPaused = false;

  const activate = (index) => {
    current = index;
    layers.forEach((img, idx) => img.classList.toggle('active', idx === index));
    buttons.forEach((btn, idx) => btn.classList.toggle('active', idx === index));
    const activeBtn = buttons[index];
    if (coordLabel && activeBtn?.dataset.label) {
      coordLabel.textContent = activeBtn.dataset.label;
    }
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      userPaused = true;
      activate(Number(btn.dataset.target));
    });
  });

  // Alterna automaticamente entre as 3 fotos do mapa até o usuário clicar
  setInterval(() => {
    if (!userPaused) {
      activate((current + 1) % layers.length);
    }
  }, 4200);
}

/* ---------------- Efeito Tilt 3D nos Cards ---------------- */
function initTiltCards() {
  const cards = document.querySelectorAll('[data-tilt]');
  cards.forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg)`;
    });

    card.addEventListener('pointerleave', () => {
      card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
    });
  });
}

/* ---------------- Menu Mobile ---------------- */
function initMobileMenu() {
  const toggle = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (!toggle || !drawer) return;

  const closeDrawer = () => {
    drawer.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    drawer.setAttribute('aria-hidden', 'true');
  };

  toggle.addEventListener('click', () => {
    const isOpen = drawer.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    drawer.setAttribute('aria-hidden', String(!isOpen));
  });

  drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeDrawer));
}

/* ---------------- Formulário de Contato (Teste Local + Pronto p/ Produção) ---------------- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');
  if (!form || !feedback) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const phone = form.phone.value.trim();
    const linkedin = form.linkedin.value.trim();
    const service = form.service.value;
    const message = form.message.value.trim();

    if (!name || !email || !phone || !message) {
      feedback.className = 'form-feedback show error';
      feedback.textContent = 'ERRO // Preencha Nome, E-mail, Telefone e Descrição do Projeto.';
      return;
    }

    feedback.className = 'form-feedback show';
    feedback.innerHTML =
      `TRANSMISSÃO REGISTRADA (MODO TESTE) //<br>` +
      `<strong>${escapeHtml(name)}</strong> · ${escapeHtml(service)}<br>` +
      `Contato: ${escapeHtml(phone)} | ${escapeHtml(email)}` +
      (linkedin ? ` | LinkedIn informado` : '') +
      `<br>Para receber envios reais no GitHub Pages, conecte este formulário ao Formspree ou Web3Forms.`;

    form.reset();
  });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
