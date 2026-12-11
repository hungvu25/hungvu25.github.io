(function () {
  'use strict';

  const GALLERIES = {
    crowns: [
      {
        src: 'assets/crowns/living-city.webp',
        captionKey: 'crowns_cap_0',
        alt: 'Crowns of an Unwritten World — Era IV coastal city and night lighting'
      },
      {
        src: 'assets/crowns/city-builder.webp',
        captionKey: 'crowns_cap_1',
        alt: 'Crowns of an Unwritten World — Faction city builder inspector'
      },
      {
        src: 'assets/crowns/siege-diplomacy.webp',
        captionKey: 'crowns_cap_2',
        alt: 'Crowns of an Unwritten World — Active siege battle and diplomacy panel'
      },
      {
        src: 'assets/crowns/main-menu.webp',
        captionKey: 'crowns_cap_3',
        alt: 'Crowns of an Unwritten World — V5.0.1 main menu and 9 game modes'
      }
    ],
    voidseeker: [
      {
        src: 'assets/ui_login.png',
        captionKey: 'void_cap_0',
        alt: 'Void Seeker — pixel-art title screen'
      },
      {
        src: 'assets/gameplay.png',
        captionKey: 'void_cap_1',
        alt: 'Void Seeker — top-down combat gameplay and HUD'
      }
    ]
  };

  const state = {
    lang: localStorage.getItem('lang') || 'en',
    activeIndex: {
      crowns: 0,
      voidseeker: 0
    },
    lightbox: {
      project: null,
      index: 0
    }
  };

  function t(key) {
    const dict = (window.PORTFOLIO_I18N && window.PORTFOLIO_I18N[state.lang]) || {};
    return dict[key] || '';
  }

  function formatCounter(index, total) {
    return String(index + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
  }

  /* --------------------------------------------------------------------------
     Language Switching
     -------------------------------------------------------------------------- */
  function applyLanguage(lang) {
    if (!window.PORTFOLIO_I18N || !window.PORTFOLIO_I18N[lang]) return;
    state.lang = lang;
    localStorage.setItem('lang', lang);
    document.documentElement.setAttribute('lang', lang);

    const title = t('page_title');
    if (title) document.title = title;

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      const key = el.getAttribute('data-i18n');
      const val = t(key);
      if (val) el.innerHTML = val;
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      const key = el.getAttribute('data-i18n-placeholder');
      const val = t(key);
      if (val) el.setAttribute('placeholder', val);
    });

    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-lang') === lang));
    });

    // Keep dynamic gallery caption & lightbox caption synced with current slide
    syncStageCaption('crowns');
    if (state.lightbox.project) {
      renderLightboxSlide();
    }
  }

  function syncStageCaption(project) {
    if (project !== 'crowns') return;
    const item = GALLERIES.crowns[state.activeIndex.crowns];
    const capEl = document.getElementById('crowns-stage-caption');
    if (capEl && item) {
      capEl.textContent = t(item.captionKey);
    }
  }

  /* --------------------------------------------------------------------------
     Theme Toggle (Dark Obsidian / Light Paper)
     -------------------------------------------------------------------------- */
  function initTheme() {
    const toggleBtn = document.getElementById('theme-toggle');
    if (!toggleBtn) return;

    toggleBtn.addEventListener('click', function () {
      const isLight = document.documentElement.classList.toggle('light-theme');
      localStorage.setItem('theme', isLight ? 'light' : 'dark');
    });
  }

  /* --------------------------------------------------------------------------
     Navigation (Mobile Drawer + Active Link Highlighting)
     -------------------------------------------------------------------------- */
  function initNavigation() {
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('#nav-menu a');

    if (navToggle && navMenu) {
      navToggle.addEventListener('click', function () {
        const isOpen = navMenu.classList.toggle('is-open');
        navToggle.setAttribute('aria-expanded', String(isOpen));
      });

      navLinks.forEach(function (link) {
        link.addEventListener('click', function () {
          navMenu.classList.remove('is-open');
          navToggle.setAttribute('aria-expanded', 'false');
        });
      });

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && navMenu.classList.contains('is-open')) {
          navMenu.classList.remove('is-open');
          navToggle.setAttribute('aria-expanded', 'false');
        }
      });
    }

    const sectionIds = ['work', 'about', 'skills', 'contact'];
    const sections = sectionIds
      .map(function (id) { return document.getElementById(id); })
      .filter(Boolean);

    if ('IntersectionObserver' in window && sections.length) {
      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            const id = entry.target.id;
            navLinks.forEach(function (link) {
              link.classList.toggle('is-active', link.getAttribute('href') === '#' + id);
            });
          });
        },
        { rootMargin: '-30% 0px -55% 0px', threshold: 0 }
      );
      sections.forEach(function (sec) { observer.observe(sec); });
    }
  }

  /* --------------------------------------------------------------------------
     Subtle Scroll Reveal
     -------------------------------------------------------------------------- */
  function initReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -40px 0px', threshold: 0.05 }
    );

    items.forEach(function (el) { observer.observe(el); });
  }

  /* --------------------------------------------------------------------------
     Inline Project Galleries & Fullscreen Lightbox
     -------------------------------------------------------------------------- */
  function selectProjectSlide(project, index) {
    const slides = GALLERIES[project];
    if (!slides || !slides[index]) return;

    state.activeIndex[project] = index;
    const item = slides[index];
    const stageImg = document.getElementById(project + '-stage-img');

    if (stageImg) {
      stageImg.style.opacity = '0.35';
      window.setTimeout(function () {
        stageImg.src = item.src;
        stageImg.alt = item.alt;
        stageImg.style.opacity = '1';
      }, 90);
    }

    if (project === 'crowns') {
      const counterEl = document.getElementById('crowns-stage-counter');
      if (counterEl) counterEl.textContent = formatCounter(index, slides.length);
      syncStageCaption('crowns');
    }

    document
      .querySelectorAll('[data-gallery="' + project + '"]')
      .forEach(function (btn) {
        const isCurrent = Number(btn.getAttribute('data-index')) === index;
        btn.classList.toggle('is-active', isCurrent);
        btn.setAttribute('aria-selected', String(isCurrent));
      });
  }

  function renderLightboxSlide() {
    const project = state.lightbox.project;
    if (!project) return;
    const slides = GALLERIES[project];
    const item = slides[state.lightbox.index];

    const img = document.getElementById('lightbox-img');
    const counter = document.getElementById('lightbox-counter');
    const caption = document.getElementById('lightbox-caption');

    if (img) {
      img.src = item.src;
      img.alt = item.alt;
    }
    if (counter) {
      counter.textContent = formatCounter(state.lightbox.index, slides.length);
    }
    if (caption) {
      caption.textContent = t(item.captionKey);
    }
  }

  function openLightbox(project, index) {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox || !GALLERIES[project]) return;

    state.lightbox.project = project;
    state.lightbox.index = typeof index === 'number' ? index : state.activeIndex[project];
    renderLightboxSlide();

    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';

    const closeBtn = lightbox.querySelector('.lightbox-close');
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox || lightbox.hidden) return;

    lightbox.hidden = true;
    document.body.style.overflow = '';
    state.lightbox.project = null;
  }

  function stepLightbox(delta) {
    const project = state.lightbox.project;
    if (!project) return;
    const total = GALLERIES[project].length;
    state.lightbox.index = (state.lightbox.index + delta + total) % total;
    renderLightboxSlide();
  }

  function initGalleries() {
    document.querySelectorAll('[data-gallery]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const project = btn.getAttribute('data-gallery');
        const index = Number(btn.getAttribute('data-index'));
        selectProjectSlide(project, index);
      });
    });

    document.querySelectorAll('[data-lightbox-trigger]').forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        const project = trigger.getAttribute('data-lightbox-trigger');
        openLightbox(project, state.activeIndex[project]);
      });
    });

    document.querySelectorAll('[data-lightbox-close]').forEach(function (el) {
      el.addEventListener('click', closeLightbox);
    });

    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');
    if (prevBtn) prevBtn.addEventListener('click', function () { stepLightbox(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { stepLightbox(1); });

    document.addEventListener('keydown', function (e) {
      if (!state.lightbox.project) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') stepLightbox(-1);
      if (e.key === 'ArrowRight') stepLightbox(1);
    });
  }

  /* --------------------------------------------------------------------------
     Copy Email Helper
     -------------------------------------------------------------------------- */
  function initCopyEmail() {
    const copyBtn = document.getElementById('copy-email');
    if (!copyBtn) return;

    let timer = null;
    copyBtn.addEventListener('click', function () {
      const email = copyBtn.getAttribute('data-email');
      if (!email) return;

      const finish = function () {
        copyBtn.textContent = t('contact_copied') || 'Copied';
        if (timer) window.clearTimeout(timer);
        timer = window.setTimeout(function () {
          copyBtn.textContent = t('contact_copy') || 'Copy';
        }, 1800);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(finish).catch(finish);
      } else {
        finish();
      }
    });
  }

  /* --------------------------------------------------------------------------
     Contact Form (EmailJS v3)
     -------------------------------------------------------------------------- */
  function initContactForm() {
    if (window.emailjs) {
      window.emailjs.init('chgqyUDZwTGxzYKGp');
    }

    const form = document.getElementById('contact-form');
    const status = document.getElementById('contact-status');
    const submitBtn = document.getElementById('contact-submit');
    if (!form || !status || !submitBtn) return;

    function setStatus(message, type) {
      status.textContent = message;
      status.className = 'contact-status' + (type ? ' is-' + type : '');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const message = form.message.value.trim();

      if (!name || !email || !message) {
        setStatus(t('contact_required'), 'error');
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setStatus(t('contact_invalid_email'), 'error');
        return;
      }

      if (!window.emailjs) {
        setStatus(t('contact_error'), 'error');
        return;
      }

      submitBtn.disabled = true;
      setStatus(t('contact_sending'), 'pending');

      window.emailjs
        .send('hungvu25', 'hungvu205', {
          from_name: name,
          from_email: email,
          message: message
        })
        .then(
          function () {
            setStatus(t('contact_success'), 'success');
            form.reset();
          },
          function (err) {
            console.error('EmailJS error:', err);
            setStatus(t('contact_error'), 'error');
          }
        )
        .finally(function () {
          submitBtn.disabled = false;
        });
    });
  }

  /* --------------------------------------------------------------------------
     Bootstrap
     -------------------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyLanguage(btn.getAttribute('data-lang'));
      });
    });

    applyLanguage(state.lang);
    initTheme();
    initNavigation();
    initReveal();
    initGalleries();
    initCopyEmail();
    initContactForm();
  });
})();
