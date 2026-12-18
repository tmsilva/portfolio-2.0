/* app.js */
(function () {
  const TOTAL_FRAMES = 300;
  const getFramePath = (index) => `./animation/ezgif-frame-${String(index).padStart(3, '0')}.jpg`;

  const canvas = document.getElementById('animation-canvas');
  const ctx = canvas.getContext('2d');

  const frameImages = [];
  let loadedCount = 0;

  // Smooth scroll state (LERP)
  let targetFrame = 0;
  let currentFrame = 0;
  let lastDrawnFrame = -1;

  // High DPI canvas resize handler
  function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    drawFrame(Math.round(currentFrame));
  }

  window.addEventListener('resize', resizeCanvas);

  // Preload image frames
  function preloadImages() {
    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = getFramePath(i);
      
      img.onload = () => {
        loadedCount++;
        if (loadedCount === TOTAL_FRAMES) {
          onAllLoaded();
        }
      };

      img.onerror = () => {
        loadedCount++;
        if (loadedCount === TOTAL_FRAMES) {
          onAllLoaded();
        }
      };

      frameImages.push(img);
    }
  }

  function onAllLoaded() {
    resizeCanvas();
    requestAnimationFrame(updateScrollAnimation);
  }

  // Draw current frame image to canvas keeping aspect ratio centered
  function drawFrame(frameIdx) {
    const img = frameImages[frameIdx];
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const cWidth = canvas.width;
    const cHeight = canvas.height;

    ctx.clearRect(0, 0, cWidth, cHeight);

    // Calculate aspect ratio fill ("cover")
    const hRatio = cWidth / img.naturalWidth;
    const vRatio = cHeight / img.naturalHeight;
    const ratio = Math.max(hRatio, vRatio);

    const drawWidth = img.naturalWidth * ratio;
    const drawHeight = img.naturalHeight * ratio;

    const offsetX = (cWidth - drawWidth) / 2;
    const offsetY = (cHeight - drawHeight) / 2;

    ctx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight, offsetX, offsetY, drawWidth, drawHeight);
  }

  function getScrollTop() {
    return window.scrollY || window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
  }

  function getScrollHeight() {
    return Math.max(
      document.body.scrollHeight,
      document.documentElement.scrollHeight,
      document.body.offsetHeight,
      document.documentElement.offsetHeight,
      document.body.clientHeight,
      document.documentElement.clientHeight
    );
  }

  // Render loop with smooth interpolation (LERP)
  function updateScrollAnimation() {
    const scrollTop = getScrollTop();
    const scrollHeight = getScrollHeight();
    let maxScroll = scrollHeight - window.innerHeight;
    
    const footer = document.querySelector('.footer');
    if (footer) {
      // Calcula a posição absoluta do footer na página de forma confiável
      const footerTop = footer.getBoundingClientRect().top + scrollTop;
      maxScroll = Math.max(1, footerTop - window.innerHeight);
    }
    
    const scrollProgress = maxScroll > 0 ? Math.min(1, scrollTop / maxScroll) : 0;
    targetFrame = scrollProgress * (TOTAL_FRAMES - 1);

    // Lerp easing factor (0.1 for silky smooth movement)
    currentFrame += (targetFrame - currentFrame) * 0.1;

    const frameToRender = Math.round(currentFrame);
    if (frameToRender !== lastDrawnFrame) {
      drawFrame(frameToRender);
      lastDrawnFrame = frameToRender;
    }

    requestAnimationFrame(updateScrollAnimation);
  }

  preloadImages();

  // Tech filtering logic
  const filterBtns = document.querySelectorAll('.filter-btn');
  const techCards = document.querySelectorAll('.tech-card');

  if (filterBtns.length > 0 && techCards.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // Remove active class from all buttons
        filterBtns.forEach(b => b.classList.remove('active'));
        // Add active class to clicked button
        btn.classList.add('active');

        const filterValue = btn.getAttribute('data-filter');

        // Filter cards based on category
        techCards.forEach(card => {
          if (filterValue === 'all') {
            card.classList.remove('hidden');
          } else {
            const categories = card.getAttribute('data-category');
            if (categories && categories.includes(filterValue)) {
              card.classList.remove('hidden');
            } else {
              card.classList.add('hidden');
            }
          }
        });
      });
    });
  }
  // Mobile/Tablet Hamburger Menu Toggle with Accessibility & Overlay
  const menuToggle = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const menuOverlay = document.getElementById('menu-overlay');
  const navLinksList = document.querySelectorAll('.nav-menu a');

  function openMenu() {
    menuToggle.classList.add('open');
    navMenu.classList.add('open');
    menuOverlay.classList.add('open');
    menuToggle.setAttribute('aria-expanded', 'true');
    // Shift focus to the menu dialog for accessibility
    navMenu.focus();
  }

  function closeMenu() {
    menuToggle.classList.remove('open');
    navMenu.classList.remove('open');
    menuOverlay.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }

  function toggleMenu(e) {
    e.stopPropagation();
    if (navMenu.classList.contains('open')) {
      closeMenu();
    } else {
      openMenu();
    }
  }

  if (menuToggle && navMenu && menuOverlay) {
    // Add tabindex to navMenu to allow focus for accessibility
    navMenu.setAttribute('tabindex', '-1');

    menuToggle.addEventListener('click', toggleMenu);
    menuOverlay.addEventListener('click', closeMenu);

    // Close menu when clicking a link
    navLinksList.forEach(link => {
      link.addEventListener('click', closeMenu);
    });

    // Close on Escape key press (Accessibility)
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('open')) {
        closeMenu();
        menuToggle.focus();
      }
    });

    // Close menu when clicking outside of it
    document.addEventListener('click', (e) => {
      if (!navMenu.contains(e.target) && !menuToggle.contains(e.target) && navMenu.classList.contains('open')) {
        closeMenu();
      }
    });
  }

  // Navbar scroll effects (glassmorphism, progress bar & active link highlight)
  const navbar = document.querySelector('.navbar');
  const sectionLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  const trackedSections = Array.from(sectionLinks)
    .map(link => {
      const target = document.querySelector(link.getAttribute('href'));
      return target ? { link, target } : null;
    })
    .filter(Boolean);

  let navTicking = false;

  function updateNavbarEffects() {
    navTicking = false;
    if (!navbar) return;

    const scrollTop = getScrollTop();
    const docHeight = getScrollHeight() - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

    navbar.classList.toggle('scrolled', scrollTop > 30);
    navbar.style.setProperty('--scroll-progress', progress.toFixed(4));

    if (trackedSections.length > 0) {
      const triggerLine = scrollTop + window.innerHeight * 0.32;
      let activeItem = null;

      for (const item of trackedSections) {
        const top = item.target.getBoundingClientRect().top + scrollTop;
        const bottom = top + item.target.offsetHeight;
        if (triggerLine >= top && triggerLine < bottom) {
          activeItem = item;
          break;
        }
      }

      trackedSections.forEach(({ link }) => link.classList.remove('active'));
      if (activeItem) {
        activeItem.link.classList.add('active');
      }
    }
  }

  function onNavbarScroll() {
    if (!navTicking) {
      navTicking = true;
      requestAnimationFrame(updateNavbarEffects);
    }
  }

  if (navbar) {
    window.addEventListener('scroll', onNavbarScroll, { passive: true });
    window.addEventListener('resize', onNavbarScroll, { passive: true });
    updateNavbarEffects();
  }

  // Connected Carousel (Outros Projetos)
  const carouselEl = document.getElementById('outros-carousel');
  const stageEl = document.getElementById('carousel-view-panel');
  const tablistEl = document.getElementById('carousel-tablist');

  if (carouselEl && stageEl && tablistEl) {
    const PROJECTS = [
      {
        id: 'petpass',
        title: 'PetPass',
        description:
          'Plataforma inteligente para gerenciamento da saúde pet, com passaporte sanitário digital, vacinas, consultas, documentos e histórico.',
        stack: 'React · TypeScript · Tailwind',
        category: 'Plataforma Web · Saúde Pet',
        image: 'imgs/petpass.png',
        alt: 'Projeto PetPass',
        liveUrl: 'https://petpass-six.vercel.app/',
        repoUrl: 'https://github.com/tmsilva/petpass'
      },
      {
        id: 'nova-arq',
        title: 'Nova Arq.',
        description:
          'Site institucional moderno para escritório de arquitetura, destacando o portfólio de obras, identidade visual sofisticada, serviços e contato.',
        stack: 'React · TypeScript · Tailwind',
        category: 'Site Institucional · Arquitetura',
        image: 'imgs/novaarq.jpg',
        alt: 'Projeto Nova Arq.',
        liveUrl: 'https://nova-arq-six.vercel.app',
        repoUrl: 'https://github.com/tmsilva/nova-arq'
      },
      {
        id: 'aurora',
        title: 'Aurora',
        description:
          'Landing page conceitual de cafés especiais com estética editorial, vitrine filtrável de lotes e guia interativo de extração desenvolvido com foco em UI/UX e front-end.',
        stack: 'React · TypeScript · Tailwind',
        category: 'Landing Page · Cafés Especiais',
        image: 'imgs/aurora.jpg',
        alt: 'Projeto Aurora',
        liveUrl: 'https://aurora-khaki-one.vercel.app',
        repoUrl: 'https://github.com/tmsilva/aurora'
      },
      {
        id: 'lumea-estetica',
        title: 'Lumea Estética',
        description:
          'Site institucional para clínica de estética avançada, apresentando tratamentos personalizados, tecnologias de ponta, estrutura da clínica e agendamento.',
        stack: 'HTML · CSS · JavaScript',
        category: 'Site Institucional · Estética Avançada',
        image: 'imgs/lumea.jpg',
        alt: 'Projeto Lumea Estética',
        liveUrl: 'https://lumea-estetica-eight.vercel.app/',
        repoUrl: 'https://github.com/tmsilva/lumea-estetica'
      }
    ];

    const VISIBLE_OFFSETS = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
    const AUTO_PLAY_INTERVAL = 6000;
    const total = PROJECTS.length;

    let page = 0;
    let elapsed = 0;
    let lastTime = null;
    let isHovered = false;
    let touchStartX = null;
    const cardNodes = new Map();
    const tabNodes = [];

    function getTierInfo() {
      const vw = window.innerWidth;
      if (vw < 768) {
        return {
          tier: 'mobile',
          activeW: Math.min(350, vw - 56),
          activeH: 480
        };
      }
      if (vw < 1120) {
        return {
          tier: 'tablet',
          activeW: Math.min(600, vw - 200),
          activeH: 420
        };
      }
      return {
        tier: 'desktop',
        activeW: 860,
        activeH: 470
      };
    }

    function getVariant(offset, info) {
      const { tier, activeW, activeH } = info;

      if (tier === 'mobile') {
        const gap = 16;
        const peekW = 60;
        const peekH = 400;

        if (offset === 0) {
          return { x: -activeW / 2, y: -activeH / 2, width: activeW, height: activeH, opacity: 1, zIndex: 0, pointerEvents: 'auto' };
        }
        if (offset === -1) {
          return { x: -activeW / 2 - gap - peekW, y: -peekH / 2, width: peekW, height: peekH, opacity: 1, zIndex: 100, pointerEvents: 'auto' };
        }
        if (offset === 1) {
          return { x: activeW / 2 + gap, y: -peekH / 2, width: peekW, height: peekH, opacity: 1, zIndex: 100, pointerEvents: 'auto' };
        }
        return {
          x: offset < 0 ? -activeW / 2 - 220 : activeW / 2 + 220,
          y: -peekH / 2,
          width: peekW,
          height: peekH,
          opacity: 0,
          zIndex: 0,
          pointerEvents: 'none'
        };
      }

      if (tier === 'tablet') {
        const gap = 16;
        const sideW = 86;
        const sideH = 320;

        if (offset === 0) {
          return { x: -activeW / 2, y: -activeH / 2, width: activeW, height: activeH, opacity: 1, zIndex: 0, pointerEvents: 'auto' };
        }
        if (offset === -1) {
          return { x: -activeW / 2 - gap - sideW, y: -sideH / 2, width: sideW, height: sideH, opacity: 1, zIndex: 100, pointerEvents: 'auto' };
        }
        if (offset === 1) {
          return { x: activeW / 2 + gap, y: -sideH / 2, width: sideW, height: sideH, opacity: 1, zIndex: 100, pointerEvents: 'auto' };
        }
        return {
          x: offset < 0 ? -activeW / 2 - 240 : activeW / 2 + 240,
          y: -sideH / 2,
          width: 74,
          height: 205,
          opacity: 0,
          zIndex: 0,
          pointerEvents: 'none'
        };
      }

      switch (offset) {
        case 0:
          return { x: -430, y: -235, width: 860, height: 470, opacity: 1, zIndex: 0, pointerEvents: 'auto' };
        case -1:
          return { x: -550, y: -165, width: 100, height: 330, opacity: 1, zIndex: 100, pointerEvents: 'auto' };
        case 1:
          return { x: 450, y: -165, width: 100, height: 330, opacity: 1, zIndex: 100, pointerEvents: 'auto' };
        case -2:
          return { x: -634, y: -98, width: 68, height: 196, opacity: 1, zIndex: 100, pointerEvents: 'auto' };
        case 2:
          return { x: 566, y: -98, width: 68, height: 196, opacity: 1, zIndex: 100, pointerEvents: 'auto' };
        case -3:
          return { x: -750, y: -98, width: 68, height: 196, opacity: 0, zIndex: 0, pointerEvents: 'none' };
        case 3:
          return { x: 682, y: -98, width: 68, height: 196, opacity: 0, zIndex: 0, pointerEvents: 'none' };
        default:
          return {
            x: offset < 0 ? -890 : 890,
            y: -98,
            width: 68,
            height: 196,
            opacity: 0,
            zIndex: 0,
            pointerEvents: 'none'
          };
      }
    }

    function createBridgeSvg(className, viewBox, pathD) {
      const wrapper = document.createElement('div');
      wrapper.setAttribute('aria-hidden', 'true');
      wrapper.className = `cc-bridge ${className}`;
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', viewBox);
      svg.setAttribute('preserveAspectRatio', 'none');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', pathD);
      svg.appendChild(path);
      wrapper.appendChild(svg);
      return wrapper;
    }

    function buildCardNode(virtualIndex, project) {
      const card = document.createElement('div');
      card.className = 'cc-card';
      card.dataset.virtualIndex = String(virtualIndex);

      const lgPath = 'M0 0C0 0 1.2422 13.5759 10 13.5759C18.7578 13.5759 20 0 20 0V37.3338C20 37.3338 18.7578 23.7578 10 23.7578C1.2422 23.7578 0 37.3338 0 37.3338V0Z';
      const smPath = 'M0 0C0 0 0.993759 10.1818 8 10.1818C15.0062 10.1818 16 0 16 0V28C16 28 15.0062 17.8182 8 17.8182C0.993759 17.8182 0 28 0 28V0Z';

      card.appendChild(createBridgeSvg('cc-bridge-right-lg', '0 0 20 37.3338', lgPath));
      card.appendChild(createBridgeSvg('cc-bridge-left-lg', '0 0 20 37.3338', lgPath));
      card.appendChild(createBridgeSvg('cc-bridge-right-sm', '0 0 16 28', smPath));
      card.appendChild(createBridgeSvg('cc-bridge-left-sm', '0 0 16 28', smPath));

      const inner = document.createElement('div');
      inner.className = 'cc-card-inner';

      const previewLayer = document.createElement('div');
      previewLayer.className = 'cc-preview-layer';
      const previewFrame = document.createElement('div');
      previewFrame.className = 'cc-preview-frame';
      const previewImg = document.createElement('img');
      previewImg.src = project.image;
      previewImg.alt = project.alt;
      previewImg.draggable = false;
      previewFrame.appendChild(previewImg);
      previewLayer.appendChild(previewFrame);

      const activeShell = document.createElement('div');
      activeShell.className = 'cc-active-shell';

      const activeContent = document.createElement('div');
      activeContent.className = 'cc-active-content';

      const info = document.createElement('div');
      info.className = 'cc-info';

      const title = document.createElement('h4');
      title.className = 'cc-title';
      title.textContent = project.title;

      const desc = document.createElement('p');
      desc.className = 'cc-desc';
      desc.textContent = project.description;

      const metaStack = document.createElement('div');
      metaStack.className = 'cc-meta-stack';

      const badgeTop = document.createElement('span');
      badgeTop.className = 'cc-badge-top';
      badgeTop.textContent = project.stack;

      const badgeNotch = document.createElement('div');
      badgeNotch.className = 'cc-badge-notch';
      badgeNotch.innerHTML =
        '<svg preserveAspectRatio="none" viewBox="0 -2 14 12" width="14" height="10"><path d="M0 -2 V0 C0 0 5.09091 0.49688 5.09091 4 C5.09091 7.50312 0 8 0 8 V10 H14 V8 C14 8 8.90909 7.50312 8.90909 4 C8.90909 0.49688 14 0 14 0 V-2 Z" /></svg>';

      const badgeBottom = document.createElement('span');
      badgeBottom.className = 'cc-badge-bottom';
      const badgeBottomText = document.createElement('span');
      badgeBottomText.textContent = project.category;
      badgeBottom.appendChild(badgeBottomText);

      metaStack.appendChild(badgeTop);
      metaStack.appendChild(badgeNotch);
      metaStack.appendChild(badgeBottom);

      const actions = document.createElement('div');
      actions.className = 'cc-actions';

      const liveLink = document.createElement('a');
      liveLink.href = project.liveUrl;
      liveLink.target = '_blank';
      liveLink.rel = 'noopener noreferrer';
      liveLink.className = 'btn-primary';
      liveLink.innerHTML = 'ACESSE &nearr;';

      const repoLink = document.createElement('a');
      repoLink.href = project.repoUrl;
      repoLink.target = '_blank';
      repoLink.rel = 'noopener noreferrer';
      repoLink.className = 'btn-secondary';
      repoLink.innerHTML =
        '<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg> CÓDIGO';

      actions.appendChild(liveLink);
      actions.appendChild(repoLink);

      info.appendChild(title);
      info.appendChild(desc);
      info.appendChild(metaStack);
      info.appendChild(actions);

      const media = document.createElement('div');
      media.className = 'cc-media';
      const mediaImg = document.createElement('img');
      mediaImg.src = project.image;
      mediaImg.alt = project.alt;
      mediaImg.draggable = false;
      media.appendChild(mediaImg);

      activeContent.appendChild(info);
      activeContent.appendChild(media);
      activeShell.appendChild(activeContent);

      inner.appendChild(previewLayer);
      inner.appendChild(activeShell);
      card.appendChild(inner);

      card.addEventListener('click', () => {
        const currentOffset = Number.parseInt(card.dataset.offset || '0', 10);
        if (currentOffset !== 0) {
          goByOffset(currentOffset);
        }
      });

      return card;
    }

    function applyCardLayout(card, offset, info) {
      const variant = getVariant(offset, info);
      const isActive = offset === 0;

      card.dataset.offset = String(offset);
      card.classList.toggle('is-active', isActive);
      card.style.width = `${variant.width}px`;
      card.style.height = `${variant.height}px`;
      card.style.transform = `translate3d(${variant.x}px, ${variant.y}px, 0)`;
      card.style.opacity = String(variant.opacity);
      card.style.zIndex = String(variant.zIndex);
      card.style.pointerEvents = variant.pointerEvents;

      const activeShell = card.querySelector('.cc-active-shell');
      const activeContent = card.querySelector('.cc-active-content');
      if (activeShell) {
        activeShell.style.width = `${info.activeW}px`;
        activeShell.style.height = `${info.activeH}px`;
      }
      if (activeContent) {
        activeContent.style.transform = isActive
          ? 'translateX(0)'
          : `translateX(${offset < 0 ? -822 : 822}px)`;
      }
    }

    function buildTabs() {
      tablistEl.innerHTML = '';
      tabNodes.length = 0;

      PROJECTS.forEach((project, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cc-tab';
        btn.setAttribute('role', 'tab');
        btn.id = `carousel-tab-${idx}`;
        btn.setAttribute('aria-controls', 'carousel-view-panel');
        btn.setAttribute('aria-label', `Ver projeto ${project.title}`);
        btn.dataset.index = String(idx);

        const fill = document.createElement('div');
        fill.className = 'cc-tab-fill';
        btn.appendChild(fill);

        btn.addEventListener('click', () => {
          const activeIndex = ((page % total) + total) % total;
          let diff = idx - activeIndex;
          if (diff > total / 2) diff -= total;
          else if (diff < -total / 2) diff += total;
          if (diff !== 0) {
            goByOffset(diff);
          } else {
            resetProgress();
          }
        });

        tablistEl.appendChild(btn);
        tabNodes.push({ btn, fill });
      });
    }

    function updateTabs(progressRatio) {
      const activeIndex = ((page % total) + total) % total;
      tabNodes.forEach(({ btn, fill }, idx) => {
        const isSelected = idx === activeIndex;
        btn.classList.toggle('is-selected', isSelected);
        btn.setAttribute('aria-selected', String(isSelected));
        btn.setAttribute('tabindex', isSelected ? '0' : '-1');
        fill.style.transform = isSelected ? `scaleX(${progressRatio})` : 'scaleX(0)';
      });
    }

    function renderCarousel() {
      const info = getTierInfo();
      carouselEl.dataset.tier = info.tier;
      stageEl.style.height = `${info.activeH}px`;

      const minV = page + VISIBLE_OFFSETS[0];
      const maxV = page + VISIBLE_OFFSETS[VISIBLE_OFFSETS.length - 1];

      for (const [vIdx, node] of cardNodes.entries()) {
        if (vIdx < minV || vIdx > maxV) {
          node.remove();
          cardNodes.delete(vIdx);
        }
      }

      VISIBLE_OFFSETS.forEach((offset) => {
        const virtualIndex = page + offset;
        const itemIndex = ((virtualIndex % total) + total) % total;
        const project = PROJECTS[itemIndex];

        let card = cardNodes.get(virtualIndex);
        if (!card) {
          card = buildCardNode(virtualIndex, project);
          card.style.transition = 'none';
          applyCardLayout(card, offset, info);
          stageEl.appendChild(card);
          card.getBoundingClientRect();
          card.style.transition = '';
          cardNodes.set(virtualIndex, card);
        } else {
          applyCardLayout(card, offset, info);
        }
      });

      updateTabs(Math.min(elapsed / AUTO_PLAY_INTERVAL, 1));
    }

    function resetProgress() {
      elapsed = 0;
      lastTime = null;
      updateTabs(0);
    }

    function goByOffset(diff) {
      elapsed = 0;
      lastTime = null;
      page += diff;
      renderCarousel();
    }

    function stepAutoPlay(timestamp) {
      if (!isHovered && !document.hidden) {
        if (lastTime === null) {
          lastTime = timestamp;
        }
        const delta = timestamp - lastTime;
        lastTime = timestamp;
        elapsed += delta;

        if (elapsed >= AUTO_PLAY_INTERVAL) {
          elapsed = 0;
          lastTime = null;
          page += 1;
          renderCarousel();
        } else {
          updateTabs(Math.min(elapsed / AUTO_PLAY_INTERVAL, 1));
        }
      } else {
        lastTime = null;
      }

      requestAnimationFrame(stepAutoPlay);
    }

    carouselEl.addEventListener('mouseenter', () => {
      isHovered = true;
    });

    carouselEl.addEventListener('mouseleave', () => {
      isHovered = false;
    });

    carouselEl.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goByOffset(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goByOffset(1);
      }
    });

    stageEl.addEventListener(
      'touchstart',
      (e) => {
        touchStartX = e.touches[0].clientX;
      },
      { passive: true }
    );

    stageEl.addEventListener(
      'touchend',
      (e) => {
        if (touchStartX === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        touchStartX = null;
        if (Math.abs(dx) > 40) {
          goByOffset(dx < 0 ? 1 : -1);
        }
      },
      { passive: true }
    );

    window.addEventListener('resize', renderCarousel, { passive: true });

    buildTabs();
    renderCarousel();
    requestAnimationFrame(stepAutoPlay);
  }

  // WebThreads Footer Background (WebGL2)
  function initWebThreads(container, userOptions = {}) {
    if (!container) return;

    const MAX_THREADS = 24;
    const MAX_COLORS = 6;
    const MAX_SURGES = 3;
    const SURGE_SECONDS = 1.6;
    const SURGE_STAGGER = 0.05;
    const STROKE_SECONDS = 1.25;
    const TAU = Math.PI * 2;

    const VERTEX = `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

    const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uPhase;
uniform float uClock;
uniform int uCount;
uniform float uFrequency;
uniform float uSpread;
uniform float uTaper;
uniform float uPosition;
uniform float uPinch;
uniform float uNodes;
uniform vec2 uAngle;
uniform float uGlow;
uniform float uFalloff;
uniform float uThickness;
uniform float uBrightness;
uniform float uOpacity;
uniform float uMirror;
uniform float uShimmer;
uniform float uDepth;
uniform float uPulses;
uniform float uFade;
uniform float uGrain;
uniform vec3 uColors[${MAX_COLORS}];
uniform int uColorCount;
uniform vec3 uCore;
uniform vec3 uBackground;
uniform float uOpaque;
uniform float uLight;
uniform vec4 uIntro;
uniform float uFocus[${MAX_THREADS}];
uniform vec2 uFocusState;
uniform vec4 uSurges[${MAX_SURGES}];
out vec4 outColor;

const float PI = 3.14159265;
const float TAU = 6.28318530;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float easeInOut(float t) {
  return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) * 0.5;
}

vec3 palette(float t) {
  if (uColorCount <= 1) return uColors[0];
  float scaled = clamp(t, 0.0, 1.0) * float(uColorCount - 1);
  int index = int(min(floor(scaled), float(uColorCount - 2)));
  return mix(uColors[index], uColors[index + 1], scaled - float(index));
}

vec2 envelope(float x) {
  float dx = x - uPinch;
  if (uNodes <= 1.0) return vec2(uSpread * abs(dx), uSpread * sign(dx));
  float k = PI * uNodes;
  float c = cos(k * (dx + 0.5));
  return vec2(uSpread * 0.5 * abs(c), -uSpread * 0.5 * k * sin(k * (dx + 0.5)) * sign(c));
}

vec2 space(vec2 p, float aspect) {
  vec2 q = (p - 0.5) * vec2(aspect, 1.0);
  q = vec2(q.x * uAngle.x + q.y * uAngle.y, -q.x * uAngle.y + q.y * uAngle.x);
  return vec2(q.x / aspect + 0.5, q.y + 0.5);
}

float hubAt(float x) {
  if (uNodes <= 1.0) return uPinch;
  float spacing = 1.0 / uNodes;
  return uPinch - 0.5 + (floor((x - uPinch + 0.5) / spacing) + 0.5) * spacing;
}

vec3 thread(float x, float i, float n) {
  float lane = uNodes <= 1.0 ? x - uPinch : (x - uPinch + 0.5) * uNodes - 0.5;
  float side = uMirror > 0.5 ? (mod(floor(lane), 2.0) < 0.5 ? -1.0 : 1.0) : 1.0;
  vec2 env = envelope(x);
  float amp = 1.0 + i * uTaper;
  float shimmer = uShimmer > 0.5 ? sin(uClock * 1.7 + i * 1.3) * 0.35 : 0.0;
  float angle = x * uFrequency + (uPhase + i * TAU / max(n, 1.0)) * side + shimmer;
  float wave = sin(angle);
  float y = uPosition - env.x * amp * wave;
  float slope = -(env.y * amp * wave + env.x * amp * cos(angle) * uFrequency);
  return vec3(y, slope, angle);
}

void main() {
  vec2 p = gl_FragCoord.xy / uResolution;
  float aspect = uResolution.x / uResolution.y;
  vec2 s = space(p, aspect);
  float x = s.x;
  float y = s.y;
  float n = float(uCount);
  float pixel = 1.0 / uResolution.y;
  float hub = hubAt(x);
  float presence = uFocusState.x;
  float settle = uFocusState.y;

  vec3 color = vec3(0.0);
  float energy = 0.0;
  float ink = 0.0;
  vec3 inkColor = vec3(0.0);

  for (int idx = 0; idx < ${MAX_THREADS}; idx++) {
    if (idx >= uCount) break;
    float i = float(idx);
    float ci = n > 1.0 ? i / (n - 1.0) : 0.0;

    float head = 2.0;
    float bead = 0.0;
    float born = 1.0;
    if (uIntro.w > 0.5) {
      float progress = clamp((uIntro.x - i * uIntro.y) / uIntro.z, 0.0, 1.0);
      head = mix(-0.06, 1.06, easeInOut(progress));
      bead = sin(PI * progress);
      born = progress > 0.0 ? smoothstep(-0.05, 0.03, head) : 0.0;
    }
    if (born <= 0.0) continue;

    bool tip = x > head;
    vec3 lead = bead > 0.0 || tip ? thread(head, i, n) : vec3(0.0);
    vec3 t = tip ? lead : thread(x, i, n);

    float focus = uFocus[idx];
    float spot = tip ? head : x;
    float twist = uDepth * smoothstep(0.0, 0.07, abs(spot - hubAt(spot)));
    float depth = 0.5 + 0.5 * cos(t.z);
    float front = mix(1.0, 0.3 + 0.7 * depth, twist);
    float width = uThickness * mix(1.0, 0.55 + 0.7 * depth, twist) * (1.0 + 0.3 * focus * presence);

    float d;
    if (tip) {
      float back = head - 0.02;
      vec2 a = vec2(back * aspect, thread(back, i, n).x);
      vec2 b = vec2(head * aspect, lead.x);
      vec2 pa = vec2(x * aspect, y) - a;
      vec2 ba = b - a;
      d = length(pa - ba * clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0));
    } else {
      float bend = t.y * smoothstep(0.0, 0.04, abs(x - hub));
      d = abs(y - t.x) / sqrt(1.0 + bend * bend / (aspect * aspect));
    }
    float g = uGlow / pow(max(d / width, pixel * 0.35), uFalloff) * front * born;
    float onLine = exp(-d / (width * 0.012));

    if (bead > 0.0) {
      vec2 near = vec2((x - head) * aspect, y - lead.x);
      g *= 1.0 + bead * 1.6 * exp(-dot(near, near) / 0.0025);
    }

    float light = 0.0;
    for (int k = 0; k < ${MAX_SURGES}; k++) {
      vec4 surge = uSurges[k];
      if (surge.w <= 0.0) continue;
      float progress = clamp((surge.y - i * ${SURGE_STAGGER.toFixed(3)}) / ${SURGE_SECONDS.toFixed(2)}, 0.0, 1.0);
      if (progress <= 0.0 || progress >= 1.0) continue;
      float lead = mix(surge.x, surge.z > 0.0 ? 1.12 : -0.12, easeInOut(progress));
      float along = (x - lead) * surge.z * aspect;
      float trail = along < 0.0 ? exp(along / 0.24) : exp(-along * along / 0.0009);
      light += trail * sin(PI * progress);
    }
    g *= 1.0 + light * (0.12 + 2.8 * onLine);

    if (uPulses > 0.0) {
      float travel = abs(x - hub);
      float pulse = pow(0.5 + 0.5 * sin(travel * 16.0 + uClock * 2.2 + i * 1.9), 24.0);
      g *= 1.0 + uPulses * 5.0 * pulse * onLine;
    }

    float sheen = pow(0.5 + 0.5 * sin(abs(x - hub) * 11.0 + uClock * 1.4), 10.0);
    float lift = focus * presence;
    g *= (1.0 - settle * (1.0 - focus)) * (1.0 + lift * (0.9 + 1.4 * sheen * onLine));

    vec3 tint = mix(palette(ci), uCore, 0.3 * lift);
    color += g * tint;
    energy += g;
    float stroke = smoothstep(0.45, 1.3, g);
    inkColor += tint * stroke;
    ink += stroke;
  }

  float fade = 1.0;
  if (uFade > 0.0) {
    float edge = min(x, 1.0 - x);
    float f = clamp(edge / max(uFade * 0.5, 0.001), 0.0, 1.0);
    fade = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  }
  float core = smoothstep(0.5, 2.2, energy);
  color = mix(color, uCore * energy, core * 0.5);
  color *= uBrightness * fade;
  float alpha = clamp(energy * fade, 0.0, 1.0) * uOpacity;
  float grain = (hash(gl_FragCoord.xy + fract(uClock) * 97.0) - 0.5) * uGrain;

  if (uLight < 0.5) {
    vec3 rgb = max(color * alpha * (1.0 + grain * 2.0), 0.0);
    if (uOpaque > 0.5) {
      outColor = vec4(min(uBackground * (1.0 - alpha) + rgb, 1.0), 1.0);
    } else {
      outColor = vec4(rgb, alpha);
    }
  } else {
    ink *= fade;
    vec3 hue = ink > 0.0001 ? inkColor / ink : palette(0.5);
    float body = clamp(ink, 0.0, 1.0);
    float haze = clamp(1.0 - exp(-energy * fade * 0.3), 0.0, 1.0) * 0.12;
    float focal = smoothstep(2.0, 9.0, energy * fade) * 0.25;
    float cover = clamp((body * 0.9 + (haze + focal) * (1.0 - body)) * (1.0 + grain * 2.0), 0.0, 0.95) * uOpacity;
    vec3 stroke = hue;
    if (uOpaque > 0.5) {
      outColor = vec4(mix(uBackground, stroke, cover), 1.0);
    } else {
      outColor = vec4(stroke * cover, cover);
    }
  }
}`;

    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
    const mod = (value, base) => ((value % base) + base) % base;

    let probe = null;
    const parseColor = (value, fallback) => {
      if (value === 'transparent') return null;
      if (!probe) probe = document.createElement('canvas').getContext('2d');
      if (!probe) return fallback;
      probe.fillStyle = '#000000';
      probe.fillStyle = value;
      const text = probe.fillStyle;
      if (text.startsWith('#')) {
        const hex = parseInt(text.slice(1), 16);
        return [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
      }
      const match = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(text);
      if (!match) return fallback;
      if (match[4] !== undefined && Number(match[4]) === 0) return null;
      return [Number(match[1]) / 255, Number(match[2]) / 255, Number(match[3]) / 255];
    };

    const staggerFor = count => Math.min(0.12, 0.9 / Math.max(count - 1, 1));

    const toThreadSpace = (point, aspect, angle) => {
      const qx = (point[0] - 0.5) * aspect;
      const qy = 0.5 - point[1];
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      return [(qx * cos + qy * sin) / aspect + 0.5, -qx * sin + qy * cos + 0.5];
    };

    const threadY = (s, x, index, phase, clock) => {
      const lane = s.nodes <= 1 ? x - s.pinch : (x - s.pinch + 0.5) * s.nodes - 0.5;
      const side = s.mirror ? (mod(Math.floor(lane), 2) < 0.5 ? -1 : 1) : 1;
      const dx = x - s.pinch;
      const env =
        s.nodes <= 1 ? s.spread * Math.abs(dx) : s.spread * 0.5 * Math.abs(Math.cos(Math.PI * s.nodes * (dx + 0.5)));
      const shimmer = s.shimmer ? Math.sin(clock * 1.7 + index * 1.3) * 0.35 : 0;
      const angle = x * s.frequency + (phase + (index * TAU) / Math.max(s.count, 1)) * side + shimmer;
      return s.position - env * (1 + index * s.taper) * Math.sin(angle);
    };

    const compile = (gl, type, source) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const prefersReduced = () =>
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const opts = {
      colors: ['#5227FF', '#FF9FFC'],
      coreColor: '#FFFFFF',
      backgroundColor: 'transparent',
      lightMode: false,
      threadCount: 6,
      speed: 0.2,
      frequency: 5,
      spread: 0.18,
      taper: 1,
      position: 0.5,
      pinch: 0.5,
      nodes: 1,
      angle: 0,
      glow: 0.02,
      falloff: 0.6,
      thickness: 1.1,
      brightness: 0.6,
      opacity: 1,
      depth: 0,
      pulses: 0,
      mirror: true,
      shimmer: false,
      fade: 0,
      grain: 0.05,
      intro: true,
      mouseInteraction: true,
      mouseStrength: 0.5,
      pulseOnClick: true,
      paused: false,
      dpr: 2,
      ...userOptions
    };

    const palette = opts.colors
      .slice(0, MAX_COLORS)
      .map(value => parseColor(value, [1, 1, 1]) ?? [1, 1, 1]);

    const s = {
      palette: palette.length ? palette : [[1, 1, 1]],
      core: parseColor(opts.coreColor, [1, 1, 1]) ?? [1, 1, 1],
      paper: parseColor(opts.backgroundColor, null),
      lightMode: opts.lightMode,
      count: clamp(Math.round(opts.threadCount), 1, MAX_THREADS),
      speed: opts.speed,
      frequency: opts.frequency,
      spread: opts.spread,
      taper: opts.taper,
      position: opts.position,
      pinch: opts.pinch,
      nodes: clamp(Math.round(opts.nodes), 1, 6),
      angle: (opts.angle * Math.PI) / 180,
      glow: Math.max(0, opts.glow),
      falloff: Math.max(0.05, opts.falloff),
      thickness: Math.max(0.05, opts.thickness),
      brightness: Math.max(0, opts.brightness),
      opacity: clamp(opts.opacity, 0, 1),
      depth: clamp(opts.depth, 0, 1),
      pulses: Math.max(0, opts.pulses),
      mirror: opts.mirror,
      shimmer: opts.shimmer,
      fade: clamp(opts.fade, 0, 1),
      grain: typeof opts.grain === 'number' ? Math.max(0, opts.grain) : opts.grain ? 0.05 : 0,
      intro: opts.intro,
      mouseInteraction: opts.mouseInteraction,
      mouseStrength: clamp(opts.mouseStrength, 0, 1),
      pulseOnClick: opts.pulseOnClick,
      paused: opts.paused,
      dpr: Math.max(0.5, opts.dpr)
    };

    const canvas = document.createElement('canvas');
    canvas.className = 'web-threads-canvas';
    container.appendChild(canvas);

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: 'high-performance'
    });
    if (!gl) {
      canvas.remove();
      return;
    }

    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) {
      canvas.remove();
      return;
    }
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.bindAttribLocation(program, 0, 'aPosition');
    gl.linkProgram(program);
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      canvas.remove();
      return;
    }

    const names = [
      'uResolution', 'uPhase', 'uClock', 'uCount', 'uFrequency', 'uSpread', 'uTaper',
      'uPosition', 'uPinch', 'uNodes', 'uAngle', 'uGlow', 'uFalloff', 'uThickness',
      'uBrightness', 'uOpacity', 'uMirror', 'uShimmer', 'uDepth', 'uPulses', 'uFade',
      'uGrain', 'uColors', 'uColorCount', 'uCore', 'uBackground', 'uOpaque', 'uLight',
      'uIntro', 'uFocus', 'uFocusState', 'uSurges'
    ];
    const u = {};
    names.forEach(name => {
      u[name] = gl.getUniformLocation(program, name);
    });

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.useProgram(program);

    const colorData = new Float32Array(MAX_COLORS * 3);
    const surgeData = new Float32Array(MAX_SURGES * 4);
    const focus = new Float32Array(MAX_THREADS);
    const state = {
      width: 1,
      height: 1,
      phase: 0,
      clock: 0,
      last: 0,
      visible: false,
      introAt: -1,
      pointer: [0.5, 0.5],
      inside: false,
      presence: 0,
      settle: 0,
      target: -1,
      surges: [],
      quiet: 0
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, s.dpr);
      const width = Math.max(1, Math.round(container.clientWidth * ratio));
      const height = Math.max(1, Math.round(container.clientHeight * ratio));
      if (width === state.width && height === state.height) return;
      state.quiet = 0;
      state.width = width;
      state.height = height;
      canvas.width = width;
      canvas.height = height;
    };

    const introLength = (s.count - 1) * staggerFor(s.count) + STROKE_SECONDS;

    const updateFocus = (dt, reduced) => {
      const wanted = s.mouseInteraction && state.inside;
      if (wanted) {
        const aspect = state.width / Math.max(state.height, 1);
        const [cx, cy] = toThreadSpace(state.pointer, aspect, s.angle);
        let best = -1;
        let bestDistance = Infinity;
        for (let index = 0; index < s.count; index++) {
          const distance = Math.abs(threadY(s, cx, index, state.phase, reduced ? 0 : state.clock) - cy);
          const reach = index === state.target ? 0.11 : 0.085;
          if (distance < reach && distance < bestDistance) {
            best = index;
            bestDistance = distance;
          }
        }
        state.target = best;
      } else {
        state.target = -1;
      }
      const ease = 1 - Math.exp(-dt / 0.22);
      let strongest = 0;
      for (let index = 0; index < MAX_THREADS; index++) {
        const goal = index === state.target ? 1 : 0;
        focus[index] += (goal - focus[index]) * ease;
        strongest = Math.max(strongest, focus[index]);
      }
      state.presence += ((wanted ? 1 : 0) - state.presence) * (1 - Math.exp(-dt / 0.3));
      const settleGoal = s.mouseStrength * 0.65 * strongest * state.presence;
      state.settle += (settleGoal - state.settle) * (1 - Math.exp(-dt / 0.3));
      return strongest > 0.002 || state.presence > 0.002 || state.settle > 0.002;
    };

    const render = reduced => {
      const introClock = state.introAt < 0 ? 0 : state.clock - state.introAt;
      const introRunning = s.intro && !reduced && introClock < introLength;
      gl.viewport(0, 0, state.width, state.height);
      gl.uniform2f(u.uResolution, state.width, state.height);
      gl.uniform1f(u.uPhase, state.phase);
      gl.uniform1f(u.uClock, reduced ? 0 : state.clock);
      gl.uniform1i(u.uCount, s.count);
      gl.uniform1f(u.uFrequency, s.frequency);
      gl.uniform1f(u.uSpread, s.spread);
      gl.uniform1f(u.uTaper, s.taper);
      gl.uniform1f(u.uPosition, s.position);
      gl.uniform1f(u.uPinch, s.pinch);
      gl.uniform1f(u.uNodes, s.nodes);
      gl.uniform2f(u.uAngle, Math.cos(s.angle), Math.sin(s.angle));
      gl.uniform1f(u.uGlow, s.glow * Math.sqrt(6 / Math.max(s.count, 6)));
      gl.uniform1f(u.uFalloff, s.falloff);
      gl.uniform1f(u.uThickness, s.thickness);
      gl.uniform1f(u.uBrightness, s.brightness);
      gl.uniform1f(u.uOpacity, s.opacity);
      gl.uniform1f(u.uMirror, s.mirror ? 1 : 0);
      gl.uniform1f(u.uShimmer, s.shimmer && !reduced ? 1 : 0);
      gl.uniform1f(u.uDepth, s.depth);
      gl.uniform1f(u.uPulses, s.pulses);
      gl.uniform1f(u.uFade, s.fade);
      gl.uniform1f(u.uGrain, s.grain);
      colorData.fill(0);
      s.palette.slice(0, MAX_COLORS).forEach((rgb, index) => colorData.set(rgb, index * 3));
      gl.uniform3fv(u.uColors, colorData);
      gl.uniform1i(u.uColorCount, Math.min(s.palette.length, MAX_COLORS));
      gl.uniform3f(u.uCore, s.core[0], s.core[1], s.core[2]);
      const paperColor = s.paper ?? [0, 0, 0];
      gl.uniform3f(u.uBackground, paperColor[0], paperColor[1], paperColor[2]);
      gl.uniform1f(u.uOpaque, s.paper ? 1 : 0);
      gl.uniform1f(u.uLight, s.lightMode ? 1 : 0);
      gl.uniform4f(u.uIntro, introClock, staggerFor(s.count), STROKE_SECONDS, introRunning ? 1 : 0);
      gl.uniform1fv(u.uFocus, focus);
      gl.uniform2f(u.uFocusState, state.presence * (0.4 + 0.6 * s.mouseStrength), state.settle);
      surgeData.fill(0);
      state.surges.slice(-MAX_SURGES).forEach((surge, index) => {
        surgeData.set([surge.x, state.clock - surge.at, surge.direction, 1], index * 4);
      });
      gl.uniform4fv(u.uSurges, surgeData);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const tick = now => {
      requestAnimationFrame(tick);
      if (!state.visible || document.hidden) {
        state.last = now;
        return;
      }
      const dt = state.last ? Math.min((now - state.last) / 1000, 0.1) : 1 / 60;
      state.last = now;
      const reduced = prefersReduced();
      state.clock += dt;
      if (state.introAt < 0) state.introAt = state.clock;
      if (!s.paused && !reduced) state.phase += dt * s.speed;
      const focusing = updateFocus(dt, reduced);
      state.surges = state.surges.filter(
        surge => state.clock - surge.at < SURGE_SECONDS + (s.count - 1) * SURGE_STAGGER
      );

      const still = s.paused || reduced;
      const transient =
        state.surges.length > 0 || (s.intro && !reduced && state.clock - state.introAt < introLength) || focusing;
      if (transient || !still) state.quiet = 0;
      else state.quiet += 1;
      if (state.quiet > 3) return;

      resize();
      render(reduced);
    };

    const local = event => {
      const rect = container.getBoundingClientRect();
      return {
        x: (event.clientX - rect.left) / Math.max(rect.width, 1),
        y: (event.clientY - rect.top) / Math.max(rect.height, 1),
        inside:
          event.clientX >= rect.left &&
          event.clientX <= rect.right &&
          event.clientY >= rect.top &&
          event.clientY <= rect.bottom
      };
    };

    window.addEventListener('pointermove', event => {
      const point = local(event);
      state.inside = point.inside;
      if (point.inside) state.pointer = [point.x, point.y];
    }, { passive: true });

    document.documentElement.addEventListener('pointerleave', () => {
      state.inside = false;
    });

    window.addEventListener('pointerdown', event => {
      if (!s.pulseOnClick || event.button !== 0 || prefersReduced()) return;
      if (
        event.target instanceof Element &&
        event.target.closest('a, button, input, textarea, select, label, [role="button"]')
      )
        return;
      const point = local(event);
      if (!point.inside) return;
      const aspect = state.width / Math.max(state.height, 1);
      const [x] = toThreadSpace([point.x, point.y], aspect, s.angle);
      const direction = x <= s.pinch ? 1 : -1;
      state.surges.push({ x, direction, at: state.clock });
      if (state.surges.length > MAX_SURGES) state.surges.shift();
    });

    const visibility = new IntersectionObserver(entries => {
      state.visible = entries.some(entry => entry.isIntersecting);
    });
    visibility.observe(container);

    const sizes = new ResizeObserver(() => {
      state.quiet = 0;
    });
    sizes.observe(container);

    resize();
    requestAnimationFrame(tick);
  }

  const footerThreadsEl = document.getElementById('footer-web-threads');
  if (footerThreadsEl) {
    initWebThreads(footerThreadsEl, {
      colors: ['#a855f7', '#004ecf'],
      coreColor: '#FFFFFF',
      threadCount: 6,
      spread: 0.18,
      opacity: 0.2
    });
  }
})();
