(function () {
  'use strict';

  var root = document.documentElement;

  /* ---------- Language (TR / EN) ---------- */
  var TITLES = { tr: 'Barış Değirmenci', en: 'Barış Değirmenci' };

  function setLang(lang, save) {
    root.setAttribute('data-lang', lang);
    root.setAttribute('lang', lang);
    document.title = TITLES[lang];
    document.querySelectorAll('[data-alt-' + lang + ']').forEach(function (el) {
      el.setAttribute('alt', el.getAttribute('data-alt-' + lang));
    });
    if (save) { try { localStorage.setItem('bd-lang', lang); } catch (e) {} }
  }
  // initial language is decided in the <head> script (English while TR is hidden)
  setLang(root.getAttribute('data-lang') === 'tr' ? 'tr' : 'en', false);

  document.querySelectorAll('[data-set-lang]').forEach(function (btn) {
    btn.addEventListener('click', function () { setLang(btn.getAttribute('data-set-lang'), true); });
  });

  /* ---------- Theme (paper / night notebook) ---------- */
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function syncThemeColor() {
    // browser UI colour follows the current paper (theme + palette)
    var paper = getComputedStyle(root).getPropertyValue('--paper').trim();
    if (themeMeta && paper) themeMeta.setAttribute('content', paper);
  }
  function setTheme(theme, save) {
    root.setAttribute('data-theme', theme);
    syncThemeColor();
    if (save) { try { localStorage.setItem('bd-theme', theme); } catch (e) {} }
  }
  setTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light', false);

  /* ---------- Colour palette (leaf / wax / surf) ---------- */
  var PALETTES = ['leaf', 'wax', 'surf'];
  var paletteBtns = document.querySelectorAll('[data-set-palette]');
  var svgIcon = document.querySelector('link[rel="icon"][type="image/svg+xml"]');
  function setPalette(p, save) {
    if (PALETTES.indexOf(p) === -1) p = 'leaf';
    root.setAttribute('data-palette', p);
    paletteBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-set-palette') === p ? 'true' : 'false');
    });
    // the tab icon follows the palette too
    if (svgIcon) svgIcon.setAttribute('href', 'img/favicon-' + p + '.svg?v=3');
    syncThemeColor();
    if (save) { try { localStorage.setItem('bd-palette', p); } catch (e) {} }
  }
  setPalette(root.getAttribute('data-palette'), false);
  paletteBtns.forEach(function (btn) {
    btn.addEventListener('click', function () { setPalette(btn.getAttribute('data-set-palette'), true); });
  });


  var themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
    });
  }
  // follow the OS setting until the visitor picks one
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var onChange = function (e) {
      var saved = null;
      try { saved = localStorage.getItem('bd-theme'); } catch (err) {}
      if (!saved) setTheme(e.matches ? 'dark' : 'light', false);
    };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
  }

  /* ---------- Header border + active nav ---------- */
  var header = document.querySelector('.site-header');
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Phone menu: a button opens the nav + settings as a panel ---------- */
  var menuBtn = document.getElementById('menu-btn');
  function setMenu(open) {
    header.classList.toggle('is-open', open);
    if (menuBtn) menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', function () { setMenu(!header.classList.contains('is-open')); });
    // a section link closes it; the palette/theme/language buttons keep it open
    document.querySelectorAll('#site-menu .nav a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && header.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (header.classList.contains('is-open') && !header.contains(e.target)) setMenu(false);
    });
    if (window.matchMedia) {
      var wide = window.matchMedia('(min-width: 861px)');
      var onWide = function () { if (wide.matches) setMenu(false); };
      if (wide.addEventListener) wide.addEventListener('change', onWide);
    }
  }

  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a'));
  if ('IntersectionObserver' in window && navLinks.length) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) {
      var s = document.querySelector(a.getAttribute('href'));
      if (s) navObs.observe(s);
    });
  }

  /* ---------- Case dialog ---------- */
  var dialog = document.getElementById('case-dialog');
  var body = document.getElementById('case-body');
  var CASES = ['atlas', 'pursebook', 'kadran', 'phishing', 'unipazar', 'games', 'brand', '3d'];
  var lastTrigger = null;
  // true while the open case has its own history entry, so Back closes it
  var pushed = false;

  function openCase(id, trigger, fromHistory) {
    var tpl = document.getElementById('tpl-' + id);
    if (!tpl || !dialog) return;
    lastTrigger = trigger || null;
    body.innerHTML = '';
    body.appendChild(tpl.content.cloneNode(true));
    var title = body.querySelector('.case__title');
    if (title) title.id = 'case-title';   // the dialog is labelled by it
    body.scrollTop = 0;
    var wasOpen = dialog.open;
    if (!wasOpen) dialog.showModal();
    document.body.style.overflow = 'hidden';
    lazyEmbeds();
    turntables();
    if (!fromHistory && location.hash !== '#case-' + id) {
      if (wasOpen) history.replaceState(null, '', '#case-' + id);
      else { history.pushState({ case: id }, '', '#case-' + id); pushed = true; }
    }
  }

  // Embeds (e.g. Figma) load only when scrolled into view at their real size
  var embedObs = null;
  function lazyEmbeds() {
    if (embedObs) embedObs.disconnect();
    var boxes = body.querySelectorAll('[data-embed]');
    if (!boxes.length) return;
    var load = function (box) {
      if (box.querySelector('iframe')) return;
      var f = document.createElement('iframe');
      // {lang} in the address becomes the page language (the video player uses it)
      f.src = box.getAttribute('data-embed').replace('{lang}', root.getAttribute('data-lang') || 'en');
      f.title = box.getAttribute('title') || 'Embed';
      f.allowFullscreen = true;
      f.allow = 'autoplay; fullscreen';
      box.appendChild(f);
    };
    if (!('IntersectionObserver' in window)) { boxes.forEach(load); return; }
    embedObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && e.boundingClientRect.width > 200) {
          load(e.target);
          embedObs.unobserve(e.target);
        }
      });
    }, { root: body, threshold: 0.25 });
    boxes.forEach(function (b) { embedObs.observe(b); });
  }

  // A model rendered from 36 sides: drag or use the arrow keys to turn it
  function turntables() {
    body.querySelectorAll('[data-turntable]').forEach(function (box) {
      var stage = box.querySelector('.turntable__stage');
      var img = stage.querySelector('img');
      var base = box.getAttribute('data-turntable');
      var count = +box.getAttribute('data-count');
      var frame = +box.getAttribute('data-start');
      var mode = 'colour';
      var sets = {};
      var timer = null;

      function url(m, i) { return base + m + '-' + (i < 10 ? '0' : '') + i + '.webp'; }
      function show() {
        img.src = url(mode, frame);
        var deg = Math.round(frame * 360 / count);
        stage.setAttribute('aria-valuenow', deg);
        stage.setAttribute('aria-valuetext', deg + '°');
      }
      function turn(to) { frame = ((to % count) + count) % count; show(); }
      function load(m) {
        if (!sets[m]) {
          sets[m] = Promise.all(Array.from({ length: count }, function (_, i) {
            return new Promise(function (done) {
              var im = new Image();
              im.onload = im.onerror = function () { done(im); };
              im.src = url(m, i);
            });
          }));
        }
        return sets[m];
      }
      function stop() { clearInterval(timer); timer = null; }

      // one slow turn shows that it moves
      load(mode).then(function () {
        if (stage.dataset.touched || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        var left = count;
        timer = setInterval(function () {
          if (!stage.isConnected || !left--) { stop(); return; }
          turn(frame + 1);
        }, 90);
      });

      var from = null;
      stage.addEventListener('pointerdown', function (e) {
        stage.dataset.touched = '1';
        stop();
        from = { x: e.clientX, frame: frame };
        stage.setPointerCapture(e.pointerId);
      });
      stage.addEventListener('pointermove', function (e) {
        if (!from) return;
        // the width of the picture is a bit more than half a turn
        var next = from.frame + Math.round((e.clientX - from.x) / img.clientWidth * count * .6);
        if (((next % count) + count) % count !== frame) turn(next);
      });
      ['pointerup', 'pointercancel'].forEach(function (t) {
        stage.addEventListener(t, function () { from = null; });
      });
      stage.addEventListener('keydown', function (e) {
        var d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        stage.dataset.touched = '1';
        stop();
        turn(frame + d);
      });
      box.querySelectorAll('[data-mode]').forEach(function (b) {
        b.addEventListener('click', function () {
          mode = b.getAttribute('data-mode');
          box.querySelectorAll('[data-mode]').forEach(function (o) {
            o.setAttribute('aria-pressed', o === b ? 'true' : 'false');
          });
          show();
          load(mode);
        });
      });
    });
  }

  // The phishing video player (projects/phishing/) reports its own height,
  // so its frame fits it exactly in both landscape and portrait.
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin || !e.data || e.data.type !== 'phish-player-height') return;
    document.querySelectorAll('.player-embed iframe').forEach(function (f) {
      if (f.contentWindow === e.source) f.style.height = Math.max(240, Math.min(e.data.h, 2000)) + 'px';
    });
  });

  if (dialog) {
    dialog.addEventListener('close', function () {
      // 'close' fires async; if another case was opened meanwhile, keep it
      if (dialog.open) return;
      document.body.style.overflow = '';
      body.innerHTML = ''; // stops any playing video
      if (location.hash.indexOf('#case-') === 0) {
        // closed with the X or Escape: drop the entry we added, else just tidy the address
        if (pushed) history.back();
        else history.replaceState(null, '', '#work');
      }
      pushed = false;
      if (lastTrigger) lastTrigger.focus({ preventScroll: true });
    });

    // Back (or Forward) on a phone closes or reopens the case instead of leaving the site
    window.addEventListener('popstate', function () {
      var hm = location.hash.match(/^#case-([\w-]+)$/);
      if (hm && CASES.indexOf(hm[1]) !== -1) {
        pushed = true;
        openCase(hm[1], document.querySelector('[data-case="' + hm[1] + '"]'), true);
      } else if (dialog.open) {
        pushed = false;
        dialog.close();
      }
    });
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) dialog.close();
    });
  }

  document.querySelectorAll('[data-case]').forEach(function (btn) {
    btn.addEventListener('click', function () { openCase(btn.getAttribute('data-case'), btn); });
  });

  document.querySelectorAll('[data-close]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var d = btn.closest('dialog');
      if (d) d.close();
    });
  });

  var m = location.hash.match(/^#case-([\w-]+)$/);
  if (m && CASES.indexOf(m[1]) !== -1) openCase(m[1]);

  /* ---------- Lightbox + YouTube ---------- */
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightbox-img');
  var lbCap = document.getElementById('lightbox-cap');

  function openLightbox(img) {
    if (!lightbox) return;
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    var fig = img.closest('figure');
    var cap = fig && fig.querySelector('figcaption');
    // only the caption in the active language is visible
    lbCap.textContent = cap ? cap.innerText.trim() : '';
    lightbox.showModal();
  }

  document.addEventListener('click', function (e) {
    var yt = e.target.closest('.yt');
    if (yt && !yt.querySelector('iframe')) {
      var iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + yt.getAttribute('data-yt') + '?autoplay=1&rel=0';
      iframe.title = yt.getAttribute('aria-label') || 'Video';
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      iframe.allowFullscreen = true;
      yt.innerHTML = '';
      yt.appendChild(iframe);
      return;
    }
    // a game plays in place on wide screens; on phones the link opens it full size
    var game = e.target.closest('a.play-embed');
    if (game && game.clientWidth > 700 && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      e.preventDefault();
      var box = document.createElement('div');
      box.className = 'play-embed';
      var gf = document.createElement('iframe');
      gf.src = game.href;
      gf.title = game.title;
      gf.allow = 'autoplay; fullscreen';
      gf.allowFullscreen = true;
      gf.onload = function () { gf.focus(); };
      box.appendChild(gf);
      game.replaceWith(box);
      return;
    }
    var img = e.target.closest('.gallery img, .screens img, .sketch img, .wide-shot img, .making img, .paper-start img');
    if (img) openLightbox(img);
  });

  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox || e.target.tagName === 'FIGURE') lightbox.close();
    });
  }

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
