/* 株式会社ペンギンズ 共通の動き（全ページ共通） */
(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Each page is its own file: <body data-page="..." data-root="...">. */
  const currentPage = document.body.getAttribute('data-page') || 'home';
  const siteRoot = document.body.getAttribute('data-root') || '';

  function pageUrl(page, target) {
    let url = siteRoot + (page === 'home' ? '' : page + '/');
    if (!url) url = './';
    return url + (target ? '#' + target : '');
  }

  /* ----------------------------------------------------------------------
     1. OPENING SPLASH LOADER (0% -> 100% Waddling Penguin)
     ---------------------------------------------------------------------- */
  const loaderEl = document.getElementById('penguin-loader');
  const loaderPenguinWrap = document.getElementById('loader-penguin-wrap');
  const loaderBarFill = document.getElementById('loader-bar-fill');
  const loaderPercent = document.getElementById('loader-percent');
  const footprintDots = Array.from(document.querySelectorAll('#loader-footprints .footprint-dot'));
  let loaderRafId = null;
  let loaderDone = false;

  function finishLoader() {
    if (loaderDone) return;
    loaderDone = true;
    if (loaderRafId) cancelAnimationFrame(loaderRafId);

    loaderBarFill.style.width = '100%';
    loaderPenguinWrap.style.left = '100%';
    loaderPercent.textContent = '100%';
    footprintDots.forEach(function (d) { d.classList.add('is-stepped'); });
    loaderPenguinWrap.classList.add('is-hop-done');

    setTimeout(function () {
      loaderEl.classList.add('is-lifting');
      setTimeout(function () {
        loaderEl.style.display = 'none';
        revealPageElements(currentPage, false);
      }, 560);
    }, prefersReducedMotion ? 20 : 220);
  }

  function runOpeningLoader() {
    loaderDone = false;
    if (loaderRafId) cancelAnimationFrame(loaderRafId);

    loaderEl.style.display = 'flex';
    loaderEl.classList.remove('is-lifting');
    loaderPenguinWrap.classList.remove('is-hop-done');
    loaderBarFill.style.width = '0%';
    loaderPenguinWrap.style.left = '0%';
    loaderPercent.textContent = '0%';
    footprintDots.forEach(function (d) { d.classList.remove('is-stepped'); });

    if (prefersReducedMotion) {
      finishLoader();
      return;
    }

    const duration = 1200;
    const startTime = performance.now();

    function step(now) {
      if (loaderDone) return;
      const elapsed = now - startTime;
      const raw = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - raw, 2.2);
      const pct = Math.round(eased * 100);

      loaderBarFill.style.width = pct + '%';
      loaderPenguinWrap.style.left = pct + '%';
      loaderPercent.textContent = pct + '%';

      const activeFootprints = Math.floor(eased * footprintDots.length);
      for (let i = 0; i < activeFootprints; i++) {
        footprintDots[i].classList.add('is-stepped');
      }

      if (raw < 1) {
        loaderRafId = requestAnimationFrame(step);
      } else {
        finishLoader();
      }
    }

    loaderRafId = requestAnimationFrame(step);
  }

  document.getElementById('replay-opening-btn').addEventListener('click', function () {
    setMenuOpen(false);
    runOpeningLoader();
  });
  document.getElementById('drawer-replay-opening-btn').addEventListener('click', function () {
    setMenuOpen(false);
    runOpeningLoader();
  });

  /* Opening plays only on the first page opened in this browser tab. */
  let skipOpening = false;
  try {
    skipOpening = Boolean(sessionStorage.getItem('pg-opened'));
    sessionStorage.setItem('pg-opened', '1');
  } catch (err) { /* storage unavailable: always play */ }

  /* 読み込みが遅く、先に中身を見せたあとなら、オープニングは出さない */
  if (!document.documentElement.classList.contains('pg-js')) skipOpening = true;

  if (skipOpening) {
    loaderDone = true;
    loaderEl.style.display = 'none';
    document.documentElement.classList.remove('pg-skip-opening');
  } else {
    runOpeningLoader();
    setTimeout(finishLoader, 2100);
  }

  /* ----------------------------------------------------------------------
     2. DRAWER & SEARCH MODAL CONTROLS
     ---------------------------------------------------------------------- */
  const menuBtn = document.getElementById('open-menu-btn');
  const closeMenuBtn = document.getElementById('close-menu-btn');
  const menuDrawer = document.getElementById('menu-drawer');
  const menuOverlay = document.getElementById('menu-overlay');
  const menuLabel = document.getElementById('menu-btn-label');
  const line1 = document.getElementById('burger-line-1');
  const line2 = document.getElementById('burger-line-2');
  let isMenuOpen = false;

  /* 開いている間は、Tabキーで動ける範囲をその中だけにする */
  function keepFocusInside(box) {
    box.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      const items = Array.from(box.querySelectorAll('a[href], button, input')).filter(function (el) { return el.offsetParent !== null; });
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  function setMenuOpen(state) {
    const wasOpen = isMenuOpen;
    const hadFocus = menuDrawer.contains(document.activeElement);
    isMenuOpen = Boolean(state);
    menuBtn.setAttribute('aria-expanded', String(isMenuOpen));
    menuDrawer.setAttribute('aria-hidden', String(!isMenuOpen));

    if (isMenuOpen) {
      menuDrawer.classList.remove('hidden', 'pointer-events-none');
      if (menuLabel) menuLabel.textContent = '閉じる';
      line1.style.transform = 'translateY(5px) rotate(45deg)';
      line2.style.transform = 'translateY(-5px) rotate(-45deg)';
      closeMenuBtn.focus({ preventScroll: true });
    } else {
      menuDrawer.classList.add('hidden', 'pointer-events-none');
      if (menuLabel) menuLabel.textContent = 'メニュー';
      line1.style.transform = '';
      line2.style.transform = '';
      if (wasOpen && hadFocus) menuBtn.focus({ preventScroll: true });
    }
  }

  menuBtn.addEventListener('click', function () { setMenuOpen(!isMenuOpen); });
  closeMenuBtn.addEventListener('click', function () { setMenuOpen(false); });
  menuOverlay.addEventListener('click', function () { setMenuOpen(false); });

  const searchModal = document.getElementById('search-modal');
  const searchInput = document.getElementById('site-search-input');
  const searchResults = document.getElementById('site-search-results');

  function setSearchOpen(state) {
    if (state) {
      setMenuOpen(false);
      searchModal.classList.remove('hidden', 'pointer-events-none');
      searchModal.querySelector('.search-card').scrollTop = 0;
      setTimeout(function () { searchInput.focus(); }, 50);
    } else {
      const hadFocus = searchModal.contains(document.activeElement);
      searchModal.classList.add('hidden', 'pointer-events-none');
      if (hadFocus) document.getElementById('open-search-btn').focus({ preventScroll: true });
    }
  }

  keepFocusInside(menuDrawer);
  keepFocusInside(searchModal);

  document.getElementById('open-search-btn').addEventListener('click', function () { setSearchOpen(true); });
  document.getElementById('close-search-btn').addEventListener('click', function () { setSearchOpen(false); });
  document.getElementById('search-backdrop').addEventListener('click', function () { setSearchOpen(false); });

  /* ----------------------------------------------------------------------
     3. SCROLL REVEAL OBSERVER
     ---------------------------------------------------------------------- */
  let revealObserver = null;
  if ('IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
  }

  function revealPageElements(pageId, forceImmediate) {
    const container = document.getElementById('page-' + pageId);
    if (!container) return;
    const targets = Array.from(container.querySelectorAll('.reveal'));

    targets.forEach(function (el) {
      if (forceImmediate || prefersReducedMotion || !revealObserver) {
        el.classList.add('is-visible');
        return;
      }
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.94) {
        el.classList.add('is-visible');
      } else {
        revealObserver.observe(el);
      }
    });
  }

  revealPageElements(currentPage, false);

  /* ----------------------------------------------------------------------
     4. PAGE LINKS (each page has its own URL) + OCEAN WAVE BETWEEN PAGES
     ---------------------------------------------------------------------- */
  const pageMeta = {
    home:       { num: '01 / 06', label: 'HOME · ホーム' },
    company:    { num: '02 / 06', label: 'COMPANY · 会社情報' },
    mindset:    { num: '03 / 06', label: 'MINDSET · 価値観' },
    workstyle:  { num: '04 / 06', label: 'WORK STYLE · 働く環境' },
    business:   { num: '05 / 06', label: 'BUSINESS · 事業内容' },
    internship: { num: '06 / 06', label: 'INTERNSHIP · インターン募集' },
    privacy:    { num: '', label: 'PRIVACY · 個人情報の取り扱い' }
  };

  const transitionOverlay = document.getElementById('page-transition-overlay');
  const transitionLabel = document.getElementById('transition-page-label');
  const footerPageIndicator = document.getElementById('footer-page-indicator');
  let isLeaving = false;
  let leaveTimer = null;

  /* 移動を途中でやめたときなど、元のページに残ったままなら波を片づけて、また移動できるようにする */
  function cancelLeaving() {
    clearTimeout(leaveTimer);
    if (transitionOverlay) transitionOverlay.classList.remove('is-covering');
    try { sessionStorage.removeItem('pg-wave'); } catch (err) { /* ignore */ }
    isLeaving = false;
  }

  document.querySelectorAll('.footer-nav-link, .header-nav-link').forEach(function (link) {
    const lp = link.getAttribute('data-nav-page');
    const lt = link.getAttribute('data-nav-target');
    link.classList.toggle('is-current-page', lp === currentPage && !lt);
  });
  if (footerPageIndicator && pageMeta[currentPage]) {
    footerPageIndicator.textContent = pageMeta[currentPage].num;
  }

  function scrollToTargetOrTop(targetId) {
    if (targetId) {
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* Arriving from another page of this site: the wave is covering the screen -> pull it away */
  let arrivingByWave = false;
  try {
    arrivingByWave = Boolean(sessionStorage.getItem('pg-wave'));
    sessionStorage.removeItem('pg-wave');
  } catch (err) { /* ignore */ }

  if (arrivingByWave && !prefersReducedMotion && transitionOverlay) {
    if (transitionLabel && pageMeta[currentPage]) {
      transitionLabel.textContent = pageMeta[currentPage].label;
    }
    transitionOverlay.classList.add('is-revealing');
    document.documentElement.classList.remove('pg-arriving');
    setTimeout(function () {
      transitionOverlay.classList.remove('is-revealing');
    }, 950);
  } else {
    document.documentElement.classList.remove('pg-arriving');
  }

  /* Coming back with the browser's Back button: never leave the wave on screen */
  window.addEventListener('pageshow', function (e) {
    if (e.persisted && transitionOverlay) {
      clearTimeout(leaveTimer);
      transitionOverlay.classList.remove('is-covering', 'is-revealing');
      document.documentElement.classList.remove('pg-arriving');
      isLeaving = false;
    }
  });

  /* Opened with a #section in the address: scroll again once styles are ready */
  window.addEventListener('load', function () {
    if (!location.hash) return;
    let id = '';
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (err) { return; /* 壊れた住所は無視する */ }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'auto', block: 'start' });
  });

  /* Single delegated click handler for ALL [data-nav-page] links */
  document.addEventListener('click', function (e) {
    const link = e.target.closest('a[data-nav-page]');
    if (!link) return;
    // Let the browser handle new-tab / new-window clicks
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    const page = link.getAttribute('data-nav-page');
    const targetId = link.getAttribute('data-nav-target') || '';
    e.preventDefault();
    setMenuOpen(false);
    setSearchOpen(false);

    // Same page -> smooth scroll without the wave
    if (page === currentPage) {
      scrollToTargetOrTop(targetId);
      return;
    }

    if (isLeaving) return;
    isLeaving = true;
    const href = link.href;
    leaveTimer = setTimeout(cancelLeaving, 8000);

    if (prefersReducedMotion || !transitionOverlay) {
      window.location.href = href;
      return;
    }

    if (transitionLabel && pageMeta[page]) {
      transitionLabel.textContent = pageMeta[page].label;
    }
    try { sessionStorage.setItem('pg-wave', '1'); } catch (err) { /* ignore */ }
    transitionOverlay.classList.remove('is-revealing');
    void transitionOverlay.offsetWidth;
    transitionOverlay.classList.add('is-covering');

    setTimeout(function () {
      window.location.href = href;
    }, 720);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      setMenuOpen(false);
      setSearchOpen(false);
    }
  });

  /* ----------------------------------------------------------------------
     5. HEADER SCROLL WADDLE / BELLY-SLIDE + SWIM-TO-TOP
     ---------------------------------------------------------------------- */
  const progressFill = document.getElementById('scroll-progress-fill');
  const headerPenguinAnchor = document.getElementById('header-penguin-anchor');
  const headerPenguinDir = document.getElementById('header-penguin-dir');
  const headerPenguinSvg = document.getElementById('header-penguin');
  const swimTopBtn = document.getElementById('swim-top-btn');
  const headerBar = document.getElementById('header');

  let lastScrollY = window.scrollY;
  let scrollStopTimer = null;
  let scrollTicking = false;
  /* Belly-slide detection: smoothed scroll speed (px/ms) with hysteresis + minimum hold */
  let lastScrollTime = performance.now();
  let scrollSpeed = 0;
  let slideHoldUntil = 0;
  const SLIDE_ENTER_SPEED = 1.1;  // px per ms → start belly-slide
  const SLIDE_EXIT_SPEED = 0.6;   // px per ms → back to waddle
  const SLIDE_MIN_HOLD = 320;     // ms to keep sliding once started

  function updateHeaderScrollPenguin() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const ratio = Math.min(Math.max(scrollTop / docHeight, 0), 1);
    const pct = ratio * 100;

    progressFill.style.width = pct + '%';

    const vw = window.innerWidth;
    const px = Math.min(Math.max(ratio * vw, 18), vw - 26);
    headerPenguinAnchor.style.left = px + 'px';

    const delta = scrollTop - lastScrollY;
    lastScrollY = scrollTop;

    const now = performance.now();
    const dt = Math.max(now - lastScrollTime, 8);
    lastScrollTime = now;
    const instantSpeed = Math.abs(delta) / dt;
    scrollSpeed = scrollSpeed * 0.55 + instantSpeed * 0.45;

    if (Math.abs(delta) > 0.5) {
      headerPenguinDir.style.transform = delta < 0 ? 'scaleX(-1)' : 'scaleX(1)';

      if (!prefersReducedMotion) {
        const isSliding = headerPenguinSvg.classList.contains('is-sliding');
        let slideNow;
        if (isSliding) {
          slideNow = now < slideHoldUntil || scrollSpeed > SLIDE_EXIT_SPEED;
        } else {
          slideNow = scrollSpeed > SLIDE_ENTER_SPEED || Math.abs(delta) > 28;
          if (slideNow) slideHoldUntil = now + SLIDE_MIN_HOLD;
        }

        if (slideNow) {
          headerPenguinSvg.classList.add('is-sliding');
          headerPenguinSvg.classList.remove('is-waddling');
        } else {
          headerPenguinSvg.classList.add('is-waddling');
          headerPenguinSvg.classList.remove('is-sliding');
        }
      }

      if (scrollStopTimer) clearTimeout(scrollStopTimer);
      scrollStopTimer = setTimeout(function () {
        headerPenguinSvg.classList.remove('is-waddling', 'is-sliding');
        scrollSpeed = 0;
      }, headerPenguinSvg.classList.contains('is-sliding') ? 260 : 160);
    }

    headerBar.classList.toggle('shadow-xs', scrollTop > 10);

    if (scrollTop > 300) {
      swimTopBtn.classList.remove('opacity-0', 'translate-y-4', 'pointer-events-none');
    } else {
      swimTopBtn.classList.add('opacity-0', 'translate-y-4', 'pointer-events-none');
    }

    scrollTicking = false;
  }

  window.addEventListener('scroll', function () {
    if (!scrollTicking) {
      requestAnimationFrame(updateHeaderScrollPenguin);
      scrollTicking = true;
    }
  }, { passive: true });

  window.addEventListener('resize', updateHeaderScrollPenguin, { passive: true });
  updateHeaderScrollPenguin();

  swimTopBtn.addEventListener('click', function () {
    swimTopBtn.classList.remove('is-darting');
    void swimTopBtn.offsetWidth;
    swimTopBtn.classList.add('is-darting');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(function () {
      swimTopBtn.classList.remove('is-darting');
    }, 550);
  });

  /* ----------------------------------------------------------------------
     6. SHORE PARADE PENGUINS CUTE HOP (Fix #2: Jump Only, Zero Speech Bubbles)
     ---------------------------------------------------------------------- */
  document.querySelectorAll('.shore-penguin-item').forEach(function (btn) {
    function hopPenguin() {
      const rig = btn.querySelector('.waddle-rig');
      if (!rig) return;
      rig.classList.remove('is-hopping');
      void rig.offsetWidth;
      rig.classList.add('is-hopping');
      setTimeout(function () {
        rig.classList.remove('is-hopping');
      }, 520);
    }
    btn.addEventListener('click', hopPenguin);
    btn.addEventListener('mouseenter', hopPenguin);
  });

  /* ----------------------------------------------------------------------
     7. HERO CAROUSEL (3 Slides Auto/Manual + Touch Swipe)
     ---------------------------------------------------------------------- */
  const slides = Array.from(document.querySelectorAll('.hero-slide'));
  const dots = Array.from(document.querySelectorAll('.hero-dot'));
  const slideCounter = document.getElementById('hero-slide-counter');
  const heroStage = document.getElementById('hero-carousel');
  let currentSlide = 0;
  let slideTimer = null;

  /* スライド2・3の写真（data-src）は、最初の画面の読み込みが終わってから、または表示する直前に読み込む */
  function loadSlidePhoto(slide) {
    const img = slide && slide.querySelector('img[data-src]');
    if (!img) return;
    img.src = img.getAttribute('data-src');
    img.removeAttribute('data-src');
  }
  if (document.readyState === 'complete') slides.forEach(loadSlidePhoto);
  else window.addEventListener('load', function () { slides.forEach(loadSlidePhoto); });

  function setHeroSlide(index) {
    currentSlide = (index + slides.length) % slides.length;
    loadSlidePhoto(slides[currentSlide]);
    slides.forEach(function (slide, i) {
      slide.classList.toggle('is-active', i === currentSlide);
    });
    dots.forEach(function (dot, i) {
      if (i === currentSlide) {
        dot.classList.add('bg-white', 'text-pg-navy');
        dot.classList.remove('bg-white/20', 'text-white', 'border', 'border-white/25');
      } else {
        dot.classList.remove('bg-white', 'text-pg-navy');
        dot.classList.add('bg-white/20', 'text-white', 'border', 'border-white/25');
      }
    });
    if (slideCounter) {
      slideCounter.textContent = (currentSlide + 1) + ' / ' + slides.length;
    }
  }

  function restartHeroTimer() {
    if (slideTimer) clearInterval(slideTimer);
    if (prefersReducedMotion) return; // 「動きを減らす」設定の人には、自動で切り替えない
    slideTimer = setInterval(function () {
      /* キーボードでスライドの中を操作している間は止める */
      if (heroStage && heroStage.querySelector(':focus-visible')) return;
      setHeroSlide(currentSlide + 1);
    }, 5500);
  }

  dots.forEach(function (dot) {
    dot.addEventListener('click', function () {
      setHeroSlide(parseInt(dot.getAttribute('data-hero-dot'), 10));
      restartHeroTimer();
    });
  });

  let touchStartX = 0;
  if (heroStage) {
    heroStage.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    heroStage.addEventListener('touchend', function (e) {
      const diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) > 45) {
        setHeroSlide(diff < 0 ? currentSlide + 1 : currentSlide - 1);
        restartHeroTimer();
      }
    }, { passive: true });
  }
  restartHeroTimer();

  /* ----------------------------------------------------------------------
     8. KEYWORD SEARCH MODAL (Results link to each page's URL)
     ---------------------------------------------------------------------- */
  const searchIndex = [
    { title: 'ホーム — 人と未来に、選択肢を', page: 'home', keywords: 'ホーム トップ ぶっちぎれ 関西圏 成長 3年後 変わりたい 始めどき ペンギンズの現在 稼働メンバー 10名 4事業' },
    { title: '会社情報 — 私たちの想いと、会社概要', page: 'company', keywords: '会社情報 会社概要 ペンギンズ 10名 関西圏 代表メッセージ 代表 設立 所在地 東大阪' },
    { title: '価値観 — 「若さ」という武器を、確かな実力に変える場所', page: 'mindset', keywords: '価値観 マインド 実力 基準 ミッション ビジョン バリュー コンセプト 若さ ファーストペンギン 誠実 行動指針' },
    { title: '働く環境 — 年齢は関係ない。挑んだ分だけ、任される', page: 'workstyle', keywords: '働く環境 職場 未経験 役割 仲間 挑戦 働く場所 拠点 東大阪 関西' },
    { title: '事業内容 — 通信インフラ事業', page: 'business', target: 'telecom-infrastructure', keywords: '事業内容 通信 インフラ 光回線 モバイル回線 インターネット プラン' },
    { title: '事業内容 — 再生可能エネルギー事業', page: 'business', target: 'renewable-energy', keywords: '事業内容 再生可能エネルギー 太陽光発電 蓄電池 電気代 災害 停電' },
    { title: '事業内容 — エネルギーコンサルティング事業', page: 'business', target: 'energy-consulting', keywords: '事業内容 エネルギー コンサルティング 電力 ガス 見直し コスト' },
    { title: '事業内容 — 人材事業', page: 'business', target: 'human-resources', keywords: '事業内容 人材 若手 キャリア 企業 実践機会' },
    { title: 'インターン募集 — ただ時間を使うだけのバイトじゃない', page: 'internship', keywords: 'インターン 募集 学生 バイト 休学 土日 応募 募集要項 10名 ぶっちぎれ エントリー 先輩 よくある質問 未経験 両立 面談' },
    { title: 'お問い合わせ — 電話・メールフォーム', page: 'home', target: 'contact', keywords: 'お問い合わせ 連絡 電話 メール 応募 相談 090-1279-1907' },
    { title: '個人情報の取り扱いについて', page: 'privacy', keywords: '個人情報 プライバシー ポリシー 取り扱い 使い道' }
  ];

  document.getElementById('site-search-form').addEventListener('submit', function (e) {
    e.preventDefault();
    const q = searchInput.value.trim().toLowerCase();
    searchResults.innerHTML = '';
    searchResults.classList.remove('hidden');

    const hits = q
      ? searchIndex.filter(function (item) {
          return (item.title + ' ' + item.keywords).toLowerCase().includes(q);
        })
      : searchIndex;

    if (hits.length === 0) {
      searchResults.innerHTML = '<p class="py-4 text-xs text-pg-sub">該当するページが見つかりませんでした。</p>';
      return;
    }

    hits.forEach(function (hit) {
      const link = document.createElement('a');
      link.href = pageUrl(hit.page, hit.target);
      link.setAttribute('data-nav-page', hit.page);
      if (hit.target) link.setAttribute('data-nav-target', hit.target);
      link.className = 'w-full py-3.5 px-3 rounded-xl hover:bg-pg-ice text-left flex items-center justify-between text-sm font-bold text-pg-ink hover:text-pg-navy transition-colors cursor-pointer';
      link.innerHTML = '<span>' + hit.title + '</span><span class="rounded-full bg-pg-ice px-2.5 py-0.5 text-xs text-pg-navy shrink-0 ml-2">移動 →</span>';
      searchResults.appendChild(link);
    });
  });

  /* ----------------------------------------------------------------------
     9. CONTACT FORM (home only): check inputs, send via Web3Forms, show result
     ---------------------------------------------------------------------- */
  const inquiryForm = document.getElementById('inquiry-form');
  if (inquiryForm) {
    const inquiryThanks = document.getElementById('inquiry-thanks');
    const inquiryThanksDetail = document.getElementById('inquiry-thanks-detail');
    const inquirySubmitBtn = document.getElementById('inquiry-submit-btn');
    const inquirySendError = document.getElementById('inquiry-send-error');
    const inquirySendUnknown = document.getElementById('inquiry-send-unknown');
    const pgToast = document.getElementById('pg-toast');
    const SEND_TIMEOUT = 20000; // 送信を待つ上限（ミリ秒）
    inquiryForm.noValidate = true; // 入力の確認はこのファイルで行う
    document.getElementById('your-tel').removeAttribute('title');

    function showToast() {
      if (!pgToast) return;
      /* 文は送信できたときだけ入れる（読み上げ機能が、送っていないのに読まないように） */
      const toastTitle = document.getElementById('pg-toast-title');
      const toastText = document.getElementById('pg-toast-text');
      toastTitle.textContent = '送信が完了しました';
      toastText.textContent = '担当者より折り返しご連絡いたします。';
      pgToast.classList.remove('opacity-0', '-translate-y-3');
      setTimeout(function () {
        pgToast.classList.add('opacity-0', '-translate-y-3');
        setTimeout(function () { toastTitle.textContent = ''; toastText.textContent = ''; }, 400);
      }, 3800);
    }

    inquiryForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const nameInput = document.getElementById('your-name');
      const emailInput = document.getElementById('your-email');
      const telInput = document.getElementById('your-tel');
      const typeInput = document.getElementById('your-type');

      let valid = true;
      let firstBad = null;
      function setFieldState(el, isOk) {
        const err = el.parentElement.querySelector('.field-error');
        if (err) err.classList.toggle('hidden', isOk);
        el.setAttribute('aria-invalid', isOk ? 'false' : 'true');
        if (!isOk) { valid = false; if (!firstBad) firstBad = el; }
      }

      setFieldState(nameInput, nameInput.value.trim().length > 0);
      setFieldState(emailInput, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim()));
      const telDigits = telInput.value.replace(/[^0-9０-９]/g, '').length;
      setFieldState(telInput, telDigits >= 10 && telDigits <= 15);
      setFieldState(typeInput, typeInput.value !== '');

      if (!valid) { firstBad.focus(); return; }

      inquirySendError.classList.add('hidden');
      inquirySendUnknown.classList.add('hidden');
      if (navigator.onLine === false) { inquirySendError.classList.remove('hidden'); return; }
      inquirySubmitBtn.disabled = true;
      inquirySubmitBtn.textContent = '送信しています…';

      const data = Object.fromEntries(new FormData(inquiryForm));
      data.replyto = emailInput.value.trim();
      /* 件名に種類と日時を入れる（件名が同じだと、Gmailで別の人のお問い合わせが1つにまとまるため。名前は通知で人目に触れないよう、本文だけに載せる） */
      const sentAt = new Date().toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      data.subject = '【ペンギンズHP】' + data['お問い合わせの種類'] + '（' + sentAt + '）';

      /* はっきり断られたときだけ「送信できませんでした」。通信が切れた・遅すぎるときは、届いた可能性があると伝える */
      let refused = false;
      const stopper = new AbortController();
      const stopTimer = setTimeout(function () { stopper.abort(); }, SEND_TIMEOUT);

      fetch(inquiryForm.action, {
        method: 'POST',
        signal: stopper.signal,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data)
      })
        .then(function (res) {
          if (!res.ok) {
            /* 400番台は断られた。500番台や時間切れ（408）は、届いているかもしれない */
            refused = res.status >= 400 && res.status < 500 && res.status !== 408;
            throw new Error('send failed');
          }
          return res.json();
        })
        .then(function (json) {
          if (!json.success) { refused = true; throw new Error('send failed'); }
          inquiryThanksDetail.textContent =
            nameInput.value.trim() + ' 様、お問い合わせありがとうございます。ご入力いただいたメールアドレスまたはお電話番号へ、担当者より折り返しご連絡いたします。';
          inquiryForm.classList.add('hidden');
          inquiryThanks.classList.remove('hidden');
          inquiryThanks.focus({ preventScroll: true });
          inquiryThanks.scrollIntoView({ behavior: 'smooth', block: 'center' });
          showToast();
        })
        .catch(function () {
          (refused ? inquirySendError : inquirySendUnknown).classList.remove('hidden');
        })
        .finally(function () {
          clearTimeout(stopTimer);
          inquirySubmitBtn.disabled = false;
          inquirySubmitBtn.textContent = '上記の内容で送信する';
        });
    });

    document.getElementById('inquiry-reset-btn').addEventListener('click', function () {
      inquiryForm.reset();
      inquiryForm.querySelectorAll('.field-error').forEach(function (el) { el.classList.add('hidden'); });
      inquiryThanks.classList.add('hidden');
      inquiryForm.classList.remove('hidden');
    });
  }

  window.pgMainReady = true;
})();
