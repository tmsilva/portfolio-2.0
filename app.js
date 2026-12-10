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
})();
