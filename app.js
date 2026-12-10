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
})();
