// Lightbox global para imágenes de productos y galería comunitaria (delegación de eventos)
(function () {
  const lightbox = document.getElementById('lightbox');
  if (!lightbox) return;

  const imgEl = document.getElementById('lightboxImg');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  const closeBtn = document.getElementById('lightboxClose');

  let items = [];
  let index = 0;
  let lastTrigger = null;

  function open(imagesList, startIdx, triggerEl) {
    items = Array.isArray(imagesList) ? imagesList.filter(item => item && item.src) : [];
    if (!items.length) return;

    index = Math.max(0, Math.min(startIdx || 0, items.length - 1));
    lastTrigger = triggerEl || document.activeElement;

    const hasMultiple = items.length > 1;
    if (prevBtn) prevBtn.hidden = !hasMultiple;
    if (nextBtn) nextBtn.hidden = !hasMultiple;

    update();
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');
    closeBtn?.focus();
  }

  function close() {
    if (!lightbox.classList.contains('open')) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');
    if (lastTrigger && typeof lastTrigger.focus === 'function' && document.contains(lastTrigger)) {
      lastTrigger.focus();
    }
    lastTrigger = null;
  }

  function update() {
    if (!items.length || !imgEl) return;
    const current = items[index];
    imgEl.src = current.src;
    imgEl.alt = current.alt || 'Imagen de producto';
  }

  function next() {
    if (items.length <= 1) return;
    index = (index + 1) % items.length;
    update();
  }

  function prev() {
    if (items.length <= 1) return;
    index = (index - 1 + items.length) % items.length;
    update();
  }

  // Clic delegado sobre cualquier imagen en tarjetas de producto o comunidad
  document.addEventListener('click', (e) => {
    const targetImg = e.target.closest('.card .thumb img');
    if (!targetImg) return;

    const carousel = targetImg.closest('.carousel');
    const galleryGrid = targetImg.closest('#petGalleryGrid');
    let imgNodes = [];

    if (carousel) {
      imgNodes = Array.from(carousel.querySelectorAll('.carousel-track img'));
    } else if (galleryGrid) {
      imgNodes = Array.from(galleryGrid.querySelectorAll('.pet-card .thumb img'));
    } else {
      imgNodes = [targetImg];
    }

    const list = imgNodes
      .map(node => ({ src: node.getAttribute('src'), alt: node.getAttribute('alt') || '' }))
      .filter(item => Boolean(item.src));

    const clickedSrc = targetImg.getAttribute('src');
    const startIdx = Math.max(0, list.findIndex(item => item.src === clickedSrc));
    open(list, startIdx, targetImg);
  });

  prevBtn?.addEventListener('click', prev);
  nextBtn?.addEventListener('click', next);
  closeBtn?.addEventListener('click', close);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) close();
  });

  window.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') prev();
    if (e.key === 'ArrowRight') next();
  });
})();
