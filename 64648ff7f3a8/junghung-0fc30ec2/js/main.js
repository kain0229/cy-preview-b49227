/* 중흥 시안1 "두 현장" v1.0 - 동작
   initHeader / initStickyCta / initInquiry / initFaq / initReveal / initSections / init
   GSAP이 없거나 움직임 줄이기면 고정 장면을 켜지 않고 세로로 쌓인 모양 그대로 둔다. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var isPC = function () { return window.innerWidth >= 1100; };
  var isMobile = function () { return window.innerWidth < 768; };

  /* ---------- 머리말 ---------- */
  function initHeader() {
    var hd = $('#hd'), menuBtn = $('.hd__menu'), mnav = $('#mnav');
    var csBtn = $('.hd__cs-btn'), csMenu = $('#cs-menu');
    var onScroll = function () { hd.classList.toggle('is-solid', window.scrollY > 80); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    menuBtn.addEventListener('click', function () {
      var open = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!open));
      menuBtn.textContent = open ? '메뉴' : '닫기';
      mnav.hidden = open;
      hd.classList.add('is-solid');
    });
    $$('a', mnav).forEach(function (a) {
      a.addEventListener('click', function () {
        mnav.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.textContent = '메뉴';
      });
    });
    csBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = csBtn.getAttribute('aria-expanded') === 'true';
      csBtn.setAttribute('aria-expanded', String(!open)); csMenu.hidden = open;
    });
    doc.addEventListener('click', function () { csBtn.setAttribute('aria-expanded', 'false'); csMenu.hidden = true; });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { csBtn.setAttribute('aria-expanded', 'false'); csMenu.hidden = true; }
    });

    // 지금 보는 섹션의 메뉴에 밑줄
    if ('IntersectionObserver' in window) {
      var links = {};
      $$('[data-nav]').forEach(function (a) { links[a.getAttribute('data-nav')] = a; });
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (en.isIntersecting) {
            Object.keys(links).forEach(function (k) { links[k].classList.toggle('is-on', k === en.target.id); });
          }
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      Object.keys(links).forEach(function (k) { var el = doc.getElementById(k); if (el) io.observe(el); });
      ['top', 'door-l', 'door-r', 'scope', 'proof', 'contact'].forEach(function (k) { var el = doc.getElementById(k); if (el) io.observe(el); });
    }
  }

  /* ---------- 모바일 아래 고정 띠 ---------- */
  function initStickyCta() {
    var bar = $('[data-testid="sticky-cta"]'), contact = $('#contact');
    if (!bar || !contact || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (es) {
      bar.classList.toggle('is-hidden', es[0].isIntersecting);
    }, { threshold: 0 }).observe(contact);
  }

  /* ---------- v1.2 떠 있는 빠른 단추 + 연혁 줄 ---------- */
  function initQuick() {
    var q = $('[data-testid="quick"]'), hero = $('#top'), contact = $('#contact');
    if (q && hero && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { q.classList.toggle('is-on', !es[0].isIntersecting); }, { threshold: 0, rootMargin: '-30% 0px 0px 0px' }).observe(hero);
      if (contact) new IntersectionObserver(function (es) { q.classList.toggle('is-contact', es[0].isIntersecting); }, { threshold: .15 }).observe(contact);
    } else if (q) { q.classList.add('is-on'); }
    // 맨 위로: 고정 장면이 있어도 확실히 첫 화면으로
    $$('a[href="#top"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
        var logo = $('.hd__logo'); if (logo) logo.focus({ preventScroll: true });
      });
    });
    var hist = $('.hist');
    if (hist) {
      if (RM || !('IntersectionObserver' in window)) { hist.classList.add('is-in'); return; }
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { hist.classList.add('is-in'); io.disconnect(); } }, { threshold: .35 });
      io.observe(hist);
    }
  }

  /* ---------- 상담 신청 칸 ---------- */
  function initInquiry() {
    var form = $('#inq'), done = $('[data-testid="inquiry-done"]'), more = $('#more');
    var kindInput = $('#f-kind'), kinds = $$('.kind__btn', form);

    function pick(kind) {
      kindInput.value = kind;
      kinds.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-kind') === kind)); });
      $$('.more__grp', form).forEach(function (g) {
        var s = g.getAttribute('data-show');
        g.hidden = !(s === kind || (s === 'all' && kind));
      });
      $('.more__hint', form).hidden = !!kind;
      showErr('kind', false);
    }
    kinds.forEach(function (b) { b.addEventListener('click', function () { pick(b.getAttribute('data-kind')); }); });

    // 본문 "물류 상담" / "도급 상담" 단추: 문의 종류를 미리 골라 두고 신청 칸으로
    $$('[data-inquiry]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        pick(a.getAttribute('data-inquiry'));
        more.open = true;
        var c = doc.getElementById('contact');
        c.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
        if (history.replaceState) history.replaceState(null, '', '#contact');
      });
    });

    function showErr(key, on) {
      var e = doc.getElementById('e-' + key); if (e) e.hidden = !on;
      var f = doc.getElementById('f-' + key);
      if (f && f.type !== 'hidden') f.setAttribute('aria-invalid', on ? 'true' : 'false');
    }
    ['company', 'name', 'tel', 'email'].forEach(function (k) {
      var f = doc.getElementById('f-' + k);
      f.addEventListener('input', function () { if (f.getAttribute('aria-invalid') === 'true') showErr(k, false); });
    });
    $('#f-agree').addEventListener('change', function () { if (this.checked) showErr('agree', false); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = [];
      var v = function (id) { return doc.getElementById(id).value.trim(); };
      if (!kindInput.value) bad.push(['kind', kinds[0]]);
      if (v('f-company').length < 1) bad.push(['company']);
      if (v('f-name').length < 1) bad.push(['name']);
      if (!/^[0-9-]{9,13}$/.test(v('f-tel'))) bad.push(['tel']);
      if (!$('#f-agree').checked) bad.push(['agree']);
      var em = v('f-email');
      if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { bad.push(['email']); more.open = true; }
      ['kind', 'company', 'name', 'tel', 'agree', 'email'].forEach(function (k) {
        showErr(k, bad.some(function (b) { return b[0] === k; }));
      });
      if (bad.length) {
        var first = bad[0][1] || doc.getElementById('f-' + bad[0][0]);
        first.focus();
        return;
      }
      // 시안 단계: 실제로 보내지 않는다(설계 4-5)
      form.hidden = true;
      done.hidden = false;
      done.focus();
    });
  }

  /* ---------- 자주 묻는 질문 ---------- */
  function initFaq() {
    $$('.qa__q').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var open = btn.getAttribute('aria-expanded') === 'true';
        var group = btn.closest('[data-faq-group]');
        $$('.qa__q[aria-expanded="true"]', group).forEach(function (o) { if (o !== btn) toggle(o, false); });
        toggle(btn, !open);
      });
    });
    function toggle(btn, open) {
      var panel = doc.getElementById(btn.getAttribute('aria-controls'));
      btn.setAttribute('aria-expanded', String(open));
      if (open) {
        panel.hidden = false;
        if (!RM && panel.animate) panel.animate([{ height: '0px', opacity: 0 }, { height: panel.scrollHeight + 'px', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.22,1,.36,1)' });
      } else {
        if (!RM && panel.animate) {
          var a = panel.animate([{ height: panel.scrollHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 300, easing: 'cubic-bezier(.22,1,.36,1)' });
          a.onfinish = function () { if (btn.getAttribute('aria-expanded') === 'false') panel.hidden = true; };
        } else panel.hidden = true;
      }
    }
  }

  /* ---------- 나타나기 ---------- */
  function initReveal() {
    if (RM || !('IntersectionObserver' in window)) return;
    var els = $$('.scenes__lead, .sec .lead, .stat, .big, .proof__kind, .faq__kind, .qa, .steps__note, .panel, .map, .hist__title, .hist__item, .cert, .partners__head');
    els.forEach(function (el, i) { el.classList.add('rv'); });
    $$('.stats .stat, .proof__col .big').forEach(function (el, i) { el.style.transitionDelay = (i % 2) * 100 + 'ms'; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* v1.1: 숫자 굴림(0부터 올라가기)은 뺐다. 멈춘 화면/캡처/검색 글자에서 틀린 값이 보였기 때문(검수 F11). */

  /* ---------- 섹션별 장치 ---------- */
  function initHero() {
    var hero = $('.hero'), halves = $$('.hero__half'), vids = $$('.hero__video');
    var pauseBtn = $('.hero__pause'), paused = false;
    requestAnimationFrame(function () { hero.classList.add('is-go'); });

    if (!RM && !isMobile()) {
      var ready = 0;
      vids.forEach(function (v) {
        v.src = v.getAttribute('data-src');
        v.addEventListener('canplay', function once() {
          v.removeEventListener('canplay', once);
          ready++;
          if (ready === vids.length && !paused) {
            setTimeout(function () {
              vids.forEach(function (x) { var p = x.play(); if (p && p.catch) p.catch(function () {}); x.classList.add('is-ready'); });
            }, 600);
          }
        });
        v.load();
      });
    } else { pauseBtn.hidden = true; }

    pauseBtn.addEventListener('click', function () {
      paused = !paused;
      vids.forEach(function (v) { if (paused) v.pause(); else if (v.classList.contains('is-ready')) v.play(); });
      pauseBtn.setAttribute('aria-pressed', String(paused));
      pauseBtn.querySelector('span').textContent = paused ? '영상 재생' : '영상 멈춤';
      pauseBtn.querySelector('use').setAttribute('href', paused ? '#i-play' : '#i-pause');
    });

    // 한쪽에 마우스/초점이 가면 그쪽이 60%로 넓어짐
    function focusSide(side) {
      if (!isPC()) return;
      hero.style.setProperty('--split', side === 'l' ? '60%' : side === 'r' ? '40%' : '50%');
      halves.forEach(function (h) {
        var other = side && h.getAttribute('data-side') !== side;
        h.classList.toggle('is-dim', !!other);
        var v = $('video', h);
        if (v && v.classList.contains('is-ready') && !paused) { if (other) v.pause(); else v.play(); }
      });
    }
    halves.forEach(function (h) {
      var side = h.getAttribute('data-side');
      h.addEventListener('mouseenter', function () { focusSide(side); });
      h.addEventListener('mouseleave', function () { focusSide(null); });
      var go = $('.hero__go', h);
      go.addEventListener('focus', function () { focusSide(side); });
      go.addEventListener('blur', function () { focusSide(null); });
    });
  }

  function initMap() {
    var map = $('.map'); if (!map || RM || !('IntersectionObserver' in window)) return;
    var routes = $$('.map__route', map), pts = $$('.map__pt', map);
    routes.forEach(function (r) { var L = r.getTotalLength(); r.style.strokeDasharray = L; r.style.strokeDashoffset = L; });
    new IntersectionObserver(function (es, io) {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      routes.forEach(function (r, i) {
        r.style.transition = 'stroke-dashoffset 900ms cubic-bezier(.22,1,.36,1) ' + (200 + i * 200) + 'ms';
        r.style.strokeDashoffset = '0';
      });
      pts.forEach(function (p, i) {
        if (!p.animate) return;
        p.querySelector('.map__ring').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.6)' }, { transform: 'scale(1)' }], { duration: 400, delay: i === 0 ? 100 : 900 + (i - 1) * 200 });
      });
    }, { threshold: .6 }).observe(map);
  }

  function initSteps() {
    var rail = $('.steps__rail'); if (!rail) return;
    var steps = $$('.step', rail);
    function upd() {
      var r = rail.getBoundingClientRect(), vh = window.innerHeight;
      var p = RM ? 1 : Math.max(0, Math.min(1, isMobile() ? (vh * 0.75 - r.top) / r.height : (vh * 0.9 - r.top) / (vh * 0.35)));
      rail.style.setProperty('--fill', (p * 100).toFixed(1) + '%');
      steps.forEach(function (s, i) { s.classList.toggle('is-on', p >= (isMobile() ? i / steps.length : i / (steps.length - 1)) - 0.001); });
    }
    upd();
    window.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd);
  }

  function initStrips() {
    if (RM || !('IntersectionObserver' in window)) return;
    var strips = $$('.strip');
    strips.forEach(function (s, i) { s.classList.add('rv'); s.style.transitionDelay = i * 100 + 'ms'; });
    new IntersectionObserver(function (es, io) {
      if (!es[0].isIntersecting) return; io.disconnect();
      strips.forEach(function (s) { s.classList.add('is-in'); });
      setTimeout(function () { strips.forEach(function (s) { s.style.transitionDelay = ''; }); }, 1200);
    }, { threshold: .25 }).observe($('.strips'));
  }

  // 모바일: 머리말 아래 얇은 띠에 "물류 현장 03 / 05"
  function initTrack() {
    var track = $('.hd__track'); if (!track || !('IntersectionObserver' in window)) return;
    var nameEl = $('.hd__track-name', track), numEl = $('.hd__track-num', track);
    var scenes = $$('.scenes .scene');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var sec = en.target.closest('.scenes'), list = $$('.scene', sec), i = list.indexOf(en.target);
        nameEl.textContent = sec.getAttribute('data-kind') === 'logistics' ? '물류 현장' : '도급 현장';
        numEl.textContent = '0' + (i + 1) + ' / 0' + list.length;
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    scenes.forEach(function (s) { io.observe(s); });
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (en) { en.target._in = en.isIntersecting; });
      var any = $$('.scenes').some(function (s) { return s._in; });
      track.classList.toggle('is-on', any && isMobile() && !root.classList.contains('pin-on'));
    }, { rootMargin: '-60px 0px -60% 0px' });
    $$('.scenes').forEach(function (s) { io2.observe(s); });
  }

  /* ---------- v1.5 물류/도급: 붙어 있는 사진 + 내려 읽는 단계 목록 (PC 1100 이상) ---------- */
  function initSceneSticky() {
    if (!window.matchMedia('(min-width:1100px)').matches) return;
    $$('.scenes').forEach(function (sec) {
      var pin = $('.scenes__pin', sec), stack = $('.scenes__stack', sec), scenes = $$('.scene', sec), n = scenes.length;
      var frame = doc.createElement('div'); frame.className = 'scenes__frame'; frame.setAttribute('aria-hidden', 'true');
      var imgs = scenes.map(function (sc, i) {
        var im = $('.scene__fig img', sc).cloneNode(); im.alt = ''; im.removeAttribute('loading');
        if (i === 0) im.classList.add('is-on'); frame.appendChild(im); return im;
      });
      var cnt = doc.createElement('p'); cnt.className = 'scenes__count';
      cnt.innerHTML = '<b>01</b><span>/ 0' + n + '</span><i><em></em></i>'; frame.appendChild(cnt);
      pin.insertBefore(frame, stack);
      sec.classList.add('is-sticky');
      var bar = $('em', cnt), num = $('b', cnt);
      function setIdx(i) {
        scenes.forEach(function (sc, k) { sc.classList.toggle('is-active', k === i); });
        imgs.forEach(function (im, k) { im.classList.toggle('is-on', k === i); });
        num.textContent = (i < 9 ? '0' : '') + (i + 1);
        bar.style.transform = 'scaleX(' + ((i + 1) / n) + ')';
      }
      setIdx(0);
      if (!('IntersectionObserver' in window)) return;
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) setIdx(scenes.indexOf(en.target)); });
      }, { rootMargin: '-48% 0px -48% 0px' });
      scenes.forEach(function (sc) { io.observe(sc); });
    });
  }

  /* 고정 장면(GSAP) */
  function initPinned() {
    var G = window.gsap, ST = window.ScrollTrigger;
    if (!G || !ST || RM || !isPC()) return false;
    G.registerPlugin(ST);
    root.classList.add('pin-on');

    // S3 문 장면: 작은 사진 카드 -> 화면 가득, 질문 낱말이 밝아짐
    function pinDoor(door) {
      var img = $('.door__img', door), veil = $('.door__veil', door), words = $$('.door__q span', door), who = $('.door__who', door), then = $('.door__then', door);
      // v1.1: 처음부터 사진 카드가 화면 대부분(빈 짙은 화면 줄임), 질문도 처음부터 흐리게 보임
      G.set(then, { opacity: 0, y: 24 });
      var tl = G.timeline({ scrollTrigger: { trigger: door, start: 'top top', end: '+=120%', pin: true, scrub: .6 } });
      tl.fromTo(veil, { opacity: .5 }, { opacity: 1, ease: 'none', duration: .6 }, 0)
        .fromTo(img, { clipPath: 'inset(9% 14% 9% 14% round 8px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', duration: .6 }, 0)
        .fromTo($('img', img), { scale: 1.12 }, { scale: 1, ease: 'none', duration: .6 }, 0)
        .to(then, { opacity: 1, y: 0, duration: .15 }, .75)
        .to({}, { duration: .05 });
    }

    // S3/S5 번호 장면: 사진이 화면 가득. 물류는 오른쪽에서 밀려 들어오고, 도급은 겹쳐 밝아진다.
    function pinScenes(sec) {
      var scenes = $$('.scene', sec), figs = scenes.map(function (s) { return $('.scene__fig', s); });
      var imgs = figs.map(function (f) { return $('img', f); });
      var btns = $$('.scenes__list button', sec);
      var n = scenes.length, idx = -1, wipe = sec.classList.contains('scenes--l');
      function setIdx(i) {
        if (i === idx) return; idx = i;
        scenes.forEach(function (s, k) { s.classList.toggle('is-active', k === i); s.classList.toggle('is-past', k < i); });
        btns.forEach(function (b, k) { b.classList.toggle('is-on', k === i); b.classList.toggle('is-past', k < i); b.setAttribute('aria-current', k === i ? 'step' : 'false'); });
      }
      setIdx(0);
      var tl = G.timeline({ defaults: { ease: 'none' } });
      figs.forEach(function (f, i) {
        if (i === 0) return;
        if (wipe) {
          tl.fromTo(f, { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .8 }, i - 1 + .1)
            .fromTo(imgs[i], { xPercent: 8 }, { xPercent: 0, duration: .8 }, i - 1 + .1)
            .to(imgs[i - 1], { xPercent: -6, duration: .8 }, i - 1 + .1);
        } else {
          tl.fromTo(f, { opacity: 0 }, { opacity: 1, duration: .7 }, i - 1 + .15)
            .fromTo(imgs[i], { scale: 1.16 }, { scale: 1, duration: .85 }, i - 1 + .15);
        }
      });
      tl.to({}, { duration: .1 }, n - 1.1);
      var st = ST.create({
        trigger: sec, start: 'top top', end: '+=' + (n - 1) * 100 + '%', pin: true, scrub: .5, animation: tl,
        onUpdate: function (self) { setIdx(Math.min(n - 1, Math.round(self.progress * (n - 1)))); }
      });
      btns.forEach(function (b, k) {
        b.addEventListener('click', function () {
          window.scrollTo({ top: st.start + (st.end - st.start) * (k / (n - 1)) + 2, behavior: 'smooth' });
        });
      });
    }
    // 고정 구간은 화면 순서대로 만들어야 뒤 구간의 시작 위치가 맞는다
    $$('.door').forEach(pinDoor);

    // 첫 화면: 스크롤하면 제목과 입구가 위로 빠지며 흐려짐
    // (첫 화면 등장 움직임이 끝난 뒤에 묶는다. 위치는 바꾸지 않고 흐려짐만)
    setTimeout(function () {
      $$('.hero__center, .hero__entry').forEach(function (el) { el.style.transition = 'none'; });
      G.to('.hero__center, .hero__entry', { opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: '5% top', end: '55% top', scrub: true } });
    }, 2300);
    G.to('.hero__halves', { yPercent: 15, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    // 상담 배경 사진: 스크롤보다 천천히
    G.fromTo('.contact__bg', { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'bottom top', scrub: true } });

    window.addEventListener('load', function () { ST.refresh(); });
    return true;
  }

  function initDoorsSimple() {
    // 고정을 쓰지 않을 때: 문장만 아래에서 올라옴
    if (RM || !('IntersectionObserver' in window)) return;
    var els = $$('.door__txt > *');
    els.forEach(function (el, i) { el.classList.add('rv'); el.style.transitionDelay = (i % 3) * 120 + 'ms'; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { threshold: .3 });
    els.forEach(function (el) { io.observe(el); });
  }

  function initSections() {
    initHero();
    initMap();
    initSteps();
    var pinned = false;
    try { pinned = initPinned(); } catch (err) { root.classList.remove('pin-on'); pinned = false; }
    if (!pinned) initDoorsSimple();
    initSceneSticky();
    initTrack();
  }

  function init() {
    initHeader();
    initStickyCta();
    initQuick();
    if ($('#inq')) initInquiry();
    if ($('.faq')) initFaq();
    initReveal();
    if ($('.hero')) initSections();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
