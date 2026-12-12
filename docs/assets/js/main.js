/**
 * assets/js/main.js — static/public build for GitHub Pages.
 * Features: sticky header, filters, lightbox, fallbacks,
 * back-to-top, local likes (no server), scroll reveal, load more.
 */
(() => {
    'use strict';

    const $ = (selector, scope = document) => scope.querySelector(selector);
    const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const siteHeader = $('[data-site-header]');
    if (siteHeader) {
        const updateHeader = () => siteHeader.classList.toggle('is-scrolled', window.scrollY > 8);
        updateHeader();
        window.addEventListener('scroll', updateHeader, { passive: true });
    }

    $$('img[data-fallback]').forEach((image) => {
        image.addEventListener('error', () => {
            const fallback = image.dataset.fallback;
            if (fallback && image.src !== fallback) { image.removeAttribute('srcset'); image.src = fallback; }
        });
    });

    const filterButtons = $$('[data-filter]');
    const galleryCards = $$('.art-card[data-lightbox]');
    const galleryCount = $('[data-gallery-count]');
    const galleryEmpty = $('[data-gallery-empty]');
    let closeLightbox = null;
    const lightbox = $('[data-lightbox-modal]');

    if (lightbox) {
        const lightboxMedia = $('#lightbox-media');
        const lightboxTitle = $('#lightbox-title');
        const lightboxCategory = $('#lightbox-category');
        const lightboxDescription = $('#lightbox-description');
        const lightboxMedium = $('#lightbox-medium');
        const lightboxMediumRow = $('#lightbox-medium-row');
        const lightboxDate = $('#lightbox-date');
        const lightboxDateRow = $('#lightbox-date-row');
        const lightboxNote = $('#lightbox-note');
        const closeButtons = $$('[data-lightbox-close]', lightbox);
        const previousButton = $('[data-lightbox-prev]', lightbox);
        const nextButton = $('[data-lightbox-next]', lightbox);
        const dialog = $('.lightbox__dialog', lightbox);
        const placeholder = lightbox.dataset.placeholder || '';

        let activeTrigger = null;
        let activeItems = [];
        let activeIndex = -1;
        let navigationEnabled = false;

        const visibleGalleryItems = () => $$('.art-card[data-lightbox]').filter((card) => !card.hidden && !card.classList.contains('is-hidden'));
        const pauseVideos = () => { $$('video', lightboxMedia).forEach((video) => video.pause()); };
        const setText = (element, value) => { if (element) element.textContent = value || ''; };
        const showNote = (message) => { if (!lightboxNote) return; lightboxNote.textContent = message || ''; lightboxNote.hidden = !message; };
        const updateNavigation = () => { if (previousButton) previousButton.hidden = !navigationEnabled; if (nextButton) nextButton.hidden = !navigationEnabled; };

        const populate = (trigger) => {
            if (!lightboxMedia) return;
            pauseVideos();
            lightboxMedia.innerHTML = '';
            const type = trigger.dataset.type || 'image';
            const source = trigger.dataset.src || '';
            const poster = trigger.dataset.poster || '';
            const alt = trigger.dataset.alt || trigger.dataset.title || 'Artwork';
            const missing = trigger.dataset.missing === '1';
            if (type === 'video') {
                const video = document.createElement('video');
                video.controls = true; video.playsInline = true; video.preload = 'metadata'; video.setAttribute('aria-label', alt);
                if (poster) video.poster = poster;
                const videoSource = document.createElement('source');
                videoSource.src = source;
                videoSource.type = /\.webm(\?|#|$)/i.test(source) ? 'video/webm' : 'video/mp4';
                video.appendChild(videoSource);
                lightboxMedia.appendChild(video);
            } else {
                const image = document.createElement('img');
                image.src = source; image.alt = alt; image.decoding = 'async';
                if (placeholder) image.addEventListener('error', () => { if (image.src !== placeholder) image.src = placeholder; showNote('The original file for this piece is not available yet. This preview uses a placeholder.'); }, { once: true });
                lightboxMedia.appendChild(image);
            }
            setText(lightboxTitle, trigger.dataset.title || 'Untitled');
            setText(lightboxCategory, trigger.dataset.categoryLabel || trigger.dataset.category || '');
            const description = (trigger.dataset.description || '').trim();
            setText(lightboxDescription, description);
            if (lightboxDescription) lightboxDescription.hidden = description === '';
            const medium = (trigger.dataset.medium || '').trim();
            setText(lightboxMedium, medium);
            if (lightboxMediumRow) lightboxMediumRow.hidden = medium === '';
            const date = (trigger.dataset.date || '').trim();
            setText(lightboxDate, date);
            if (lightboxDateRow) lightboxDateRow.hidden = date === '' || date === '—';
            showNote(missing ? 'The original file for this piece is not available yet. This preview uses a placeholder.' : '');
        };

        const openLightbox = (trigger) => {
            activeTrigger = trigger;
            const isGalleryCard = trigger.classList.contains('art-card');
            activeItems = isGalleryCard ? visibleGalleryItems() : [];
            activeIndex = isGalleryCard ? activeItems.indexOf(trigger) : -1;
            navigationEnabled = isGalleryCard && activeItems.length > 1;
            populate(trigger);
            updateNavigation();
            lightbox.classList.add('is-open');
            lightbox.setAttribute('aria-hidden', 'false');
            document.body.classList.add('no-scroll');
            window.requestAnimationFrame(() => { const closeButton = $('.lightbox__close', lightbox); if (closeButton) closeButton.focus(); });
        };

        const close = () => {
            pauseVideos();
            lightbox.classList.remove('is-open');
            lightbox.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('no-scroll');
            if (activeTrigger && typeof activeTrigger.focus === 'function') activeTrigger.focus({ preventScroll: true });
            activeTrigger = null; activeItems = []; activeIndex = -1; navigationEnabled = false; updateNavigation();
        };
        closeLightbox = close;

        const goTo = (direction) => {
            if (!navigationEnabled || activeItems.length === 0) return;
            pauseVideos();
            activeIndex = (activeIndex + direction + activeItems.length) % activeItems.length;
            activeTrigger = activeItems[activeIndex];
            populate(activeTrigger);
        };

        const trapFocus = (event) => {
            if (!dialog) return;
            const focusable = $$('button, [href], input, select, textarea, video[controls], [tabindex]:not([tabindex="-1"])', dialog).filter((element) => !element.hidden && !element.disabled && element.offsetParent !== null);
            if (focusable.length === 0) return;
            const first = focusable[0]; const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        };

        document.addEventListener('click', (event) => {
            if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            const target = event.target instanceof Element ? event.target : null;
            const trigger = target ? target.closest('[data-lightbox]') : null;
            if (!trigger) return;
            event.preventDefault();
            openLightbox(trigger);
        });
        closeButtons.forEach((button) => button.addEventListener('click', close));
        if (previousButton) previousButton.addEventListener('click', () => goTo(-1));
        if (nextButton) nextButton.addEventListener('click', () => goTo(1));
        document.addEventListener('keydown', (event) => {
            if (!lightbox.classList.contains('is-open')) return;
            if (event.key === 'Escape') { event.preventDefault(); close(); }
            else if (event.key === 'ArrowLeft' && navigationEnabled) { event.preventDefault(); goTo(-1); }
            else if (event.key === 'ArrowRight' && navigationEnabled) { event.preventDefault(); goTo(1); }
            else if (event.key === 'Tab') { trapFocus(event); }
        });
    }

    const applyFilter = (filter, animate = true) => {
        if (typeof closeLightbox === 'function') closeLightbox();
        let visibleCount = 0;
        filterButtons.forEach((button) => {
            const isActive = button.dataset.filter === filter;
            button.classList.toggle('is-active', isActive);
            button.setAttribute('aria-pressed', String(isActive));
        });
        galleryCards.forEach((card) => {
            const show = filter === 'all' || card.dataset.category === filter;
            card.hidden = !show;
            card.classList.toggle('is-hidden', !show);
            if (!show) return;
            visibleCount++;
            if (animate && !prefersReducedMotion) { card.classList.remove('is-entering'); void card.offsetWidth; card.classList.add('is-entering'); }
        });
        if (galleryCount) galleryCount.textContent = `${visibleCount} ${visibleCount === 1 ? 'work' : 'works'}`;
        if (galleryEmpty) galleryEmpty.hidden = visibleCount !== 0;
    };
    if (filterButtons.length > 0 && galleryCards.length > 0) {
        filterButtons.forEach((button) => button.addEventListener('click', () => applyFilter(button.dataset.filter || 'all')));
        applyFilter('all', false);
    }

    const backToTop = $('[data-back-to-top]');
    if (backToTop) {
        const updateBackToTop = () => backToTop.classList.toggle('is-visible', window.scrollY > 400);
        updateBackToTop();
        window.addEventListener('scroll', updateBackToTop, { passive: true });
        backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' }));
    }

    // Local-only likes for static hosting (no server/database).
    $$('.like-btn[data-like]').forEach((btn) => {
        const card = btn.closest('[data-artwork-id]');
        const id = card ? card.dataset.artworkId : null;
        const countEl = $('[data-like-count]', btn);
        const storageKey = 'liked_artwork_' + id;
        if (localStorage.getItem(storageKey) === '1') btn.classList.add('is-liked');
        btn.addEventListener('click', (e) => {
            e.preventDefault(); e.stopPropagation();
            if (!id || localStorage.getItem(storageKey) === '1') return;
            const current = parseInt((countEl && countEl.textContent) || '0', 10) || 0;
            if (countEl) countEl.textContent = String(current + 1);
            btn.classList.add('is-liked');
            localStorage.setItem(storageKey, '1');
        });
    });

    if (!prefersReducedMotion && 'IntersectionObserver' in window) {
        const revealTargets = $$('.section, .art-card, .asset-card');
        revealTargets.forEach((el) => el.classList.add('reveal'));
        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('is-revealed'); io.unobserve(entry.target); } });
        }, { threshold: 0.12 });
        revealTargets.forEach((el) => io.observe(el));
    }

    const LOAD_STEP = 12;
    $$('[data-load-more]').forEach((btn) => {
        const target = btn.dataset.target;
        const grid = target === 'assets' ? $('[data-asset-grid]') || $('.asset-grid') : $('[data-gallery]');
        if (!grid) { btn.hidden = true; return; }
        const items = Array.from(grid.children);
        if (items.length <= LOAD_STEP) { btn.hidden = true; return; }
        let shown = LOAD_STEP;
        items.forEach((item, i) => { if (i >= shown) item.hidden = true; });
        btn.addEventListener('click', () => {
            shown += LOAD_STEP;
            items.forEach((item, i) => { item.hidden = i >= shown; });
            if (shown >= items.length) btn.hidden = true;
        });
    });
})();