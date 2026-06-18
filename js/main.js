/* Andreea Voica — Main JS */

(function () {
  'use strict';

  // ── Header scroll state ──
  const header = document.querySelector('.header');
  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ── Mobile menu ──
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileNav = document.querySelector('.mobile-nav');

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('open');
      menuToggle.classList.toggle('active', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        menuToggle.classList.remove('active');
        document.body.style.overflow = '';
      });
    });
  }

  // ── Scroll reveal ──
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  }

  // ── Product carousel ──
  const carousel = document.querySelector('.carousel');
  if (carousel) {
    const track = carousel.querySelector('.carousel__track');
    const slides = carousel.querySelectorAll('.carousel__slide');
    const prevBtn = carousel.querySelector('.carousel__btn--prev');
    const nextBtn = carousel.querySelector('.carousel__btn--next');
    let index = 0;

    const getVisible = () => {
      if (window.innerWidth <= 480) return 1;
      if (window.innerWidth <= 768) return 2;
      if (window.innerWidth <= 1024) return 3;
      return 4;
    };

    const update = () => {
      const slide = slides[0];
      if (!slide) return;
      const gap = parseFloat(getComputedStyle(track).gap) || 16;
      const slideW = slide.offsetWidth + gap;
      const max = Math.max(0, slides.length - getVisible());
      index = Math.min(index, max);
      track.style.transform = `translateX(-${index * slideW}px)`;
    };

    if (prevBtn) prevBtn.addEventListener('click', () => { index = Math.max(0, index - 1); update(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { index = Math.min(slides.length - getVisible(), index + 1); update(); });

    window.addEventListener('resize', update);
    update();
  }

  // ── Product page: gallery & color swatches ──
  const productData = window.PRODUCT_DATA;
  if (productData) {
    const mainImg = document.querySelector('.product__main-image img');
    const thumbs = document.querySelectorAll('.product__thumb');
    const swatches = document.querySelectorAll('.color-swatch');
    const colorLabel = document.querySelector('.color-label');
    const priceEl = document.querySelector('.product__price');
    const editorialImg = document.getElementById('editorial-image');

    const swapImage = (img, src, alt) => {
      if (!img) return;
      img.style.opacity = '0';
      setTimeout(() => {
        img.src = src;
        if (alt) img.alt = alt;
        img.style.opacity = '1';
      }, 200);
    };

    const setVariant = (variant) => {
      if (!variant) return;
      const gallery = variant.gallery || [variant.image];

      swapImage(mainImg, gallery[0], `Jewel Frame Clutch — ${variant.name}`);
      if (colorLabel) colorLabel.textContent = variant.name;
      if (priceEl) priceEl.textContent = variant.price;
      if (editorialImg && gallery[1]) swapImage(editorialImg, gallery[1], `${variant.name} editorial`);

      swatches.forEach((s) => s.classList.toggle('active', s.dataset.id === variant.id));
      thumbs.forEach((t, i) => {
        const img = t.querySelector('img');
        if (gallery[i]) img.src = gallery[i];
        t.classList.toggle('active', i === 0);
      });
    };

    swatches.forEach((swatch) => {
      swatch.addEventListener('click', () => {
        const variant = productData.variants.find((v) => v.id === swatch.dataset.id);
        setVariant(variant);
      });
    });

    thumbs.forEach((thumb) => {
      thumb.addEventListener('click', () => {
        const src = thumb.querySelector('img').src;
        swapImage(mainImg, src);
        thumbs.forEach((t) => t.classList.remove('active'));
        thumb.classList.add('active');
      });
    });

    // [AI] Pre-select variant from URL ?color=emerald
    const params = new URLSearchParams(window.location.search);
    const colorParam = params.get('color');
    if (colorParam) {
      const variant = productData.variants.find((v) => v.id === colorParam);
      if (variant) setVariant(variant);
    }
  }

  // ── Accordions ──
  document.querySelectorAll('.accordion-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.accordion-item');
      const wasOpen = item.classList.contains('open');
      document.querySelectorAll('.accordion-item').forEach((i) => i.classList.remove('open'));
      if (!wasOpen) item.classList.add('open');
    });
  });

  // ── Add to bag (persists across pages) ──
  const addBtn = document.querySelector('.btn-primary');
  const bagCounts = document.querySelectorAll('.bag-count');
  let count = parseInt(sessionStorage.getItem('av-bag-count') || '0', 10);

  const updateBagUI = () => {
    bagCounts.forEach((el) => { el.textContent = count; });
    sessionStorage.setItem('av-bag-count', String(count));
  };

  updateBagUI();

  if (addBtn) {
    addBtn.addEventListener('click', () => {
      count++;
      updateBagUI();
      addBtn.textContent = 'Added to Bag';
      addBtn.classList.add('added');
      showToast('Added to your bag');

      setTimeout(() => {
        addBtn.textContent = 'Add to Bag';
        addBtn.classList.remove('added');
      }, 2000);
    });
  }

  // ── Newsletter ──
  const newsletterForm = document.querySelector('.newsletter__form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('input');
      if (input.value.trim()) {
        showToast('Thank you for subscribing');
        input.value = '';
      }
    });
  }

  // ── Toast helper ──
  let toastEl;
  function showToast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastEl._timer);
    toastEl._timer = setTimeout(() => toastEl.classList.remove('show'), 2800);
  }
})();
