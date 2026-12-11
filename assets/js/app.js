/* =============================================================
 *  app.js — 渲染、主题、导航、弹窗、灯箱、留言
 *  内容全部来自 content.js；可视化编辑器通过 window.SiteApp 调用。
 * ============================================================= */
(function () {
  'use strict';

  var BASE = window.SITE_CONTENT || {};
  var content = null;
  var STORAGE_KEY = 'portfolio-draft';
  var THEME_KEY = 'portfolio-theme';

  var revealObserver = null;
  var spyObserver = null;
  var roleTimer = null;
  var rolePos = 0;
  var toastTimer = null;
  var headerBound = false;
  var menuBound = false;

  /* ---------- utils ---------- */
  function clone(value) {
    if (value === undefined) return undefined;
    return JSON.parse(JSON.stringify(value));
  }

  function isObj(value) {
    return value && typeof value === 'object' && !Array.isArray(value);
  }

  function merge(base, over) {
    if (over === undefined) return clone(base);
    if (Array.isArray(over)) return clone(over);
    if (isObj(base) && isObj(over)) {
      var out = clone(base);
      Object.keys(over).forEach(function (key) {
        out[key] = merge(base[key], over[key]);
      });
      return out;
    }
    return clone(over);
  }

  /**
   * 解析导入的 content 文本，只接受纯数据格式，不执行任何代码。
   * 支持两种写法（编辑器自身导出的第二种）：
   *   1. 纯 JSON
   *   2. window.SITE_CONTENT = { ... };
   * 之前这里用 new Function 执行整段文本，导入一个恶意 .js 就能在页面里
   * 执行任意代码；而这两种纯数据格式已经覆盖了导出的全部场景。
   */
  function parseImported(text) {
    var source = String(text == null ? '' : text).trim();
    if (!source) return null;

    var direct = tryParseJson(source);
    if (direct) return direct;

    var marker = 'window.SITE_CONTENT';
    var at = source.indexOf(marker);
    if (at < 0) return null;
    var rest = source.slice(at + marker.length).trim();
    if (rest.charAt(0) !== '=') return null;
    rest = rest.slice(1).trim();
    if (rest.slice(-1) === ';') rest = rest.slice(0, -1).trim();
    return tryParseJson(rest);
  }

  function tryParseJson(source) {
    try {
      return JSON.parse(source);
    } catch (e) {
      return null;
    }
  }

  function safeHref(value) {
    var href = String(value == null ? '' : value).trim();
    if (!href || /[\u0000-\u001f\u007f]/.test(href)) return '#';
    var scheme = /^([a-z][a-z0-9+.-]*):/i.exec(href);
    if (scheme && !/^(https?|mailto|tel)$/i.test(scheme[1])) return '#';
    return href;
  }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function version() {
    return (BASE.meta && BASE.meta.storageVersion) || 'v1';
  }

  function readDraft() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var box = JSON.parse(raw);
      if (!box || box.version !== version() || !box.content) return null;
      return box.content;
    } catch (e) {
      return null;
    }
  }

  function writeDraft() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ version: version(), content: content })
      );
      return true;
    } catch (e) {
      toast('保存失败：浏览器存储空间不足');
      return false;
    }
  }

  function clearDraft() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
  }

  function loadContent() {
    content = merge(clone(BASE), readDraft() || {});
  }

  function isSvg(src) {
    return /\.svg(\?|#|$)/i.test(String(src || ''));
  }

  function icon(name) {
    var paths = {
      arrow: 'M7 17 17 7M9 7h8v8',
      down: 'M12 5v14M6 13l6 6 6-6',
      sun:
        'M12 3v2M12 19v2M5.6 5.6 7 7M17 17l1.4 1.4M3 12h2M19 12h2M5.6 18.4 7 17M17 7l1.4-1.4',
      moon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z',
      close: 'M6 6l12 12M18 6 6 18',
      left: 'M15 18l-6-6 6-6',
      right: 'M9 6l6 6-6 6',
      edit: 'M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17v3ZM14.5 6.5l3 3',
      send: 'M4 12 20 4l-6 16-3-7-7-1Z',
      plus: 'M12 5v14M5 12h14'
    };
    var body = paths[name] || paths.arrow;
    var extra = name === 'sun' ? '<circle cx="12" cy="12" r="3.6"/>' : '';
    return (
      '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="' + body + '"/>' + extra + '</svg>'
    );
  }

  function toast(message) {
    var el = document.querySelector('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = message;
    void el.offsetWidth;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('show');
    }, 2400);
  }

  function imgTag(src, alt, eager, cls) {
    return (
      '<img src="' + esc(src) + '" alt="' + esc(alt || '') + '" ' +
      (cls ? 'class="' + esc(cls) + '" ' : '') +
      (eager ? '' : 'loading="lazy" ') +
      'decoding="async">'
    );
  }

  /* ---------- nav ---------- */
  function renderNav() {
    var list = document.getElementById('nav-list');
    if (!list) return;
    var nav = Array.isArray(content.nav) ? content.nav : [];
    list.innerHTML = nav
      .map(function (item) {
        return (
          '<li><a href="' + esc(safeHref(item.href)) + '" data-nav>' +
          esc(item.label) + '</a></li>'
        );
      })
      .join('');
  }

  function setActiveNav(id) {
    var links = document.querySelectorAll('.nav-links a[data-nav]');
    for (var i = 0; i < links.length; i++) {
      var href = links[i].getAttribute('href') || '';
      links[i].classList.toggle('is-active', href === '#' + id);
    }
  }

  function initSpy() {
    if (spyObserver) spyObserver.disconnect();
    if (!('IntersectionObserver' in window)) return;
    var sections = [];
    (content.nav || []).forEach(function (item) {
      if (!item.href || item.href.charAt(0) !== '#') return;
      var el = document.getElementById(item.href.slice(1));
      if (el) sections.push(el);
    });
    spyObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) setActiveNav(entry.target.id);
        });
      },
      { rootMargin: '-42% 0px -52% 0px', threshold: 0 }
    );
    sections.forEach(function (el) {
      spyObserver.observe(el);
    });
  }

  function initMenu() {
    if (menuBound) return;
    menuBound = true;
    var btn = document.getElementById('menu-btn');
    if (!btn) return;

    btn.addEventListener('click', function () {
      var open = document.body.classList.toggle('nav-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    });

    document.addEventListener('click', function (event) {
      var link = event.target.closest && event.target.closest('[data-nav]');
      if (link) {
        document.body.classList.remove('nav-open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && document.body.classList.contains('nav-open')) {
        document.body.classList.remove('nav-open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function initHeader() {
    if (headerBound) return;
    headerBound = true;
    var header = document.getElementById('site-header');
    if (!header) return;

    function update() {
      header.classList.toggle('is-stuck', window.scrollY > 12);
    }

    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  /* ---------- hero ---------- */
  function renderHero() {
    var host = document.getElementById('home');
    if (!host) return;
    var h = content.hero || {};
    var roles = Array.isArray(h.roles) && h.roles.length ? h.roles : ['把想法做成工具'];
    var title1 = h.title1 || '把想法';
    var title2 = h.title2 || '做成工具';
    var tail = title2.length > 2 ? esc(title2.slice(0, -2)) : '';
    var mark = title2.length > 2 ? title2.slice(-2) : title2;

    var projects = (content.projects && content.projects.items) || [];
    var order = [0, 2, 1];
    var classes = ['a', 'b', 'c'];
    var shots = order
      .map(function (index, slot) {
        var item = projects[index];
        if (!item) return '';
        var cls = classes[slot];
        return (
          '<figure class="shot shot--' + cls + (isSvg(item.image) ? ' shot--diagram' : '') + '">' +
          '<div class="shot-bar"><i></i><i></i><i></i><em>' + esc(item.kicker || '') + '</em></div>' +
          imgTag(item.image, item.imageAlt || item.title, true) +
          '<figcaption class="shot-label"><b>' + esc(item.title) + '</b>' +
          '<span>0' + (index + 1) + '</span></figcaption>' +
          '</figure>'
        );
      })
      .join('');

    host.innerHTML =
      '<div class="hero-inner">' +
      '<div class="hero-grid">' +
      '<div class="hero-copy reveal">' +
      '<span class="eyebrow"><span class="eyebrow-dot"></span>' + esc(h.greeting) + '</span>' +
      '<h1 class="display"><span>' + esc(title1) + '</span>' +
      '<span>' + tail + '<span class="outline">' + esc(mark) + '</span><span class="period">.</span></span></h1>' +
      '<p class="roles"><span class="role-index">01 /</span>' +
      '<span class="role-text" id="role-text">' + esc(roles[0]) + '</span></p>' +
      '<p class="hero-tagline">' + esc(h.tagline) + '</p>' +
      '<div class="hero-actions">' +
      '<a class="btn btn--ink" href="' + esc(safeHref((h.primary && h.primary.href) || '#projects')) + '">' +
      esc((h.primary && h.primary.label) || '看看我的项目') + icon('arrow') + '</a>' +
      '<a class="btn btn--ghost" href="' + esc(safeHref((h.secondary && h.secondary.href) || '#')) + '" target="_blank" rel="noreferrer">' +
      esc((h.secondary && h.secondary.label) || 'GitHub') + icon('arrow') + '</a>' +
      '</div>' +
      (h.avatar
        ? '<div class="hero-meta">' + imgTag(h.avatar, h.avatarAlt || h.name, true, 'hero-avatar') +
          '<div class="hero-meta-text"><span class="hero-meta-name">' + esc(h.name) + '</span>' +
          '<span class="hero-meta-sub">AI · FULL-STACK · AUTOMATION</span></div></div>'
        : '') +
      '</div>' +
      '<div class="hero-stage reveal" style="--d:120ms">' + shots +
      '<span class="stage-badge">OPEN<b>' + String(projects.length).padStart(2, '0') + '</b>PROJECTS</span>' +
      '</div>' +
      '</div>' +
      '</div>';

    document.title = (content.meta && content.meta.title) || document.title;
    var desc = document.querySelector('meta[name="description"]');
    if (desc && content.meta) desc.setAttribute('content', content.meta.description || '');
  }

  function initRoleRotator() {
    clearInterval(roleTimer);
    var roles = (content.hero && content.hero.roles) || [];
    if (roles.length < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    rolePos = 0;
    roleTimer = setInterval(function () {
      var el = document.getElementById('role-text');
      if (!el) return;
      rolePos = (rolePos + 1) % roles.length;
      el.classList.add('is-out');
      setTimeout(function () {
        el.textContent = roles[rolePos];
        el.classList.remove('is-out');
      }, 320);
    }, 3600);
  }

  /* ---------- ticker ---------- */
  function renderTicker() {
    var track = document.getElementById('ticker-track');
    if (!track) return;
    var seen = {};
    var tags = [];
    function add(list) {
      (list || []).forEach(function (tag) {
        var key = String(tag).toLowerCase();
        if (!seen[key]) {
          seen[key] = true;
          tags.push(tag);
        }
      });
    }
    ((content.projects && content.projects.items) || []).forEach(function (item) {
      add(item.tags);
    });
    ((content.skills && content.skills.items) || []).forEach(function (item) {
      add(item.tags);
    });
    tags = tags.slice(0, 14);
    var row = tags
      .map(function (tag) {
        return '<span class="ticker-item">' + esc(tag) + '</span>';
      })
      .join('');
    track.innerHTML = row + row;
  }

  /* ---------- stats ---------- */
  function renderStats() {
    var host = document.getElementById('stats');
    if (!host) return;
    var stats = content.stats || [];
    if (!stats.length) {
      host.innerHTML = '';
      return;
    }
    host.innerHTML =
      '<div class="wrap"><div class="stats">' +
      stats
        .map(function (stat) {
          return (
            '<div class="stat"><span class="stat-value">' + esc(stat.value) + '</span>' +
            '<span class="stat-label">' + esc(stat.label) +
            '<span class="stat-note">' + esc(stat.note || '') + '</span></span></div>'
          );
        })
        .join('') +
      '</div></div>';
  }

  /* ---------- projects ---------- */
  function renderProjects() {
    var host = document.getElementById('projects');
    if (!host) return;
    var p = content.projects || {};
    var items = p.items || [];

    var cases = items
      .map(function (item, index) {
        var flip = index % 2 === 1;
        var tags = (item.tags || [])
          .map(function (tag) {
            return '<span class="tag">' + esc(tag) + '</span>';
          })
          .join('');
        var points = (item.highlights || [])
          .map(function (point, i) {
            return (
              '<li class="case-point"><span>0' + (i + 1) + '</span>' + esc(point) + '</li>'
            );
          })
          .join('');
        var link = (item.links && item.links[0]) || { label: '查看项目', href: item.href };
        return (
          '<article class="case' + (flip ? ' case--flip' : '') + '">' +
          '<div class="case-copy reveal">' +
          '<div class="case-kicker"><span>' + esc(item.kicker || '') + '</span>' +
          '<span class="no">0' + (index + 1) + '</span></div>' +
          '<h3 class="case-title">' + esc(item.title) + '</h3>' +
          '<p class="case-desc">' + esc(item.description) + '</p>' +
          '<ul class="case-points">' + points + '</ul>' +
          '<div class="case-tags">' + tags + '</div>' +
          '<a class="case-link" href="' + esc(safeHref(link.href)) + '" target="_blank" rel="noreferrer">' +
          esc(link.label) + icon('arrow') + '</a>' +
          '</div>' +
          '<figure class="case-media' + (isSvg(item.image) ? ' is-diagram' : '') + ' reveal" style="--d:80ms">' +
          '<div class="browser"><i></i><i></i><i></i><em>' + esc(item.title) + '</em></div>' +
          imgTag(item.image, item.imageAlt || item.title) +
          (item.imageNote ? '<figcaption>' + esc(item.imageNote) + '</figcaption>' : '') +
          '</figure>' +
          '</article>'
        );
      })
      .join('');

    var cta = p.blogCta;
    host.innerHTML =
      '<div class="wrap"><div class="section-grid">' +
      '<div class="rail"><span class="rail-no">01</span><span class="rail-label">SELECTED WORK</span></div>' +
      '<div class="section-body">' +
      '<div class="section-head reveal">' +
      '<h2 class="section-title">' + esc(p.title || '') + '</h2>' +
      '<p class="lede">' + esc(p.intro || '') + '</p>' +
      '</div>' +
      '<div class="cases">' + cases + '</div>' +
      (cta
        ? '<div class="cases-foot reveal"><a class="text-link" href="' + esc(safeHref(cta.href)) +
          '" target="_blank" rel="noreferrer">' + esc(cta.label) + icon('arrow') + '</a></div>'
        : '') +
      '</div></div></div>';
  }

  /* ---------- process ---------- */
  function renderProcess() {
    var host = document.getElementById('design-process');
    if (!host) return;
    var p = content.process || {};
    var stages = p.stages || [];
    var media = p.media || {};

    var steps = stages
      .map(function (stage, index) {
        return (
          '<div class="step reveal" style="--d:' + index * 60 + 'ms">' +
          '<div class="step-no">' + esc(stage.no || '0' + (index + 1)) + '</div>' +
          '<div class="step-label">' + esc(stage.label) + '</div>' +
          '<p class="step-detail">' + esc(stage.detail) + '</p>' +
          '</div>'
        );
      })
      .join('');

    host.innerHTML =
      '<div class="wrap"><div class="section-grid">' +
      '<div class="rail"><span class="rail-no">02</span><span class="rail-label">METHOD</span></div>' +
      '<div class="section-body">' +
      '<div class="band-head reveal">' +
      '<span class="eyebrow" style="color:var(--band-muted)"><span class="eyebrow-dot"></span>' +
      esc(p.eyebrow || '') + '</span>' +
      '<h2 class="section-title">' + esc(p.headline || p.title || '') + '</h2>' +
      '</div>' +
      '<div class="band-cols">' +
      '<div class="band-text reveal"><p>' + esc(p.problem || '') + '</p>' +
      '<p>' + esc(p.method || '') + '</p></div>' +
      (media.src
        ? '<figure class="method-media reveal" style="--d:100ms">' +
          imgTag(media.src, media.alt || '', true) +
          '<figcaption>' + esc(media.caption || '') + '</figcaption></figure>'
        : '') +
      '</div>' +
      '<div class="steps">' + steps + '</div>' +
      '<div class="band-foot reveal"><button class="btn btn--ghost" type="button" data-open-process>' +
      esc(p.cta || '展开我的构建方法') + icon('arrow') + '</button></div>' +
      '</div></div></div>';
  }

  /* ---------- skills ---------- */
  function renderSkills() {
    var host = document.getElementById('skills');
    if (!host) return;
    var s = content.skills || {};
    var rows = (s.items || [])
      .map(function (item, index) {
        var tags = (item.tags || [])
          .map(function (tag) {
            return '<span class="tag">' + esc(tag) + '</span>';
          })
          .join('');
        return (
          '<div class="stack-row reveal" style="--d:' + index * 60 + 'ms">' +
          '<span class="stack-no">0' + (index + 1) + '</span>' +
          '<div class="stack-title">' + (item.emoji ? '<span class="stack-glyph">' + esc(item.emoji) + '</span>' : '') +
          esc(item.title) + '</div>' +
          '<div class="stack-tags">' + tags + '</div>' +
          '</div>'
        );
      })
      .join('');

    host.innerHTML =
      '<div class="wrap"><div class="section-grid">' +
      '<div class="rail"><span class="rail-no">03</span><span class="rail-label">STACK</span></div>' +
      '<div class="section-body">' +
      '<div class="section-head reveal">' +
      '<h2 class="section-title">' + esc(s.title || '') + '</h2>' +
      '<p class="lede">' + esc(s.intro || '') + '</p>' +
      '</div>' +
      '<div class="stack">' + rows + '</div>' +
      '<p class="stack-note">// 工具会变，方法不变 — 以项目驱动选型</p>' +
      '</div></div></div>';
  }

  /* ---------- documentary ---------- */
  function renderDocumentary() {
    var host = document.getElementById('design-documentary');
    if (!host) return;
    var d = content.documentary || {};
    var photos = d.photos || [];
    var cards = photos
      .map(function (photo, index) {
        return (
          '<figure class="shot-card reveal" data-lightbox="' + index + '" tabindex="0" role="button" ' +
          'aria-label="查看大图：' + esc(photo.title) + '" style="--d:' + (index % 3) * 70 + 'ms">' +
          imgTag(photo.src, photo.title) +
          '<figcaption class="shot-cap"><span>0' + (index + 1) + '</span>' +
          esc(photo.title) + '</figcaption>' +
          '</figure>'
        );
      })
      .join('');

    host.innerHTML =
      '<div class="wrap"><div class="section-grid">' +
      '<div class="rail"><span class="rail-no">04</span><span class="rail-label">DETAILS</span></div>' +
      '<div class="section-body">' +
      '<div class="section-head reveal">' +
      '<h2 class="section-title">' + esc(d.title || '') + '</h2>' +
      '</div>' +
      '<div class="shots-grid">' + cards + '</div>' +
      '<p class="shots-hint">' + esc(d.hint || '') + '</p>' +
      '</div></div></div>';
  }

  /* ---------- about ---------- */
  function renderAbout() {
    var host = document.getElementById('about');
    if (!host) return;
    var a = content.about || {};
    var hero = content.hero || {};
    var paragraphs = a.paragraphs || [];
    var lead = paragraphs[0] || '';
    var rest = paragraphs.slice(1);
    var quote = rest.length > 1 ? rest.pop() : '';

    var body = rest
      .map(function (text) {
        return '<p>' + esc(text) + '</p>';
      })
      .join('');

    host.innerHTML =
      '<div class="wrap"><div class="section-grid">' +
      '<div class="rail"><span class="rail-no">05</span><span class="rail-label">ABOUT</span></div>' +
      '<div class="section-body">' +
      '<div class="section-head reveal">' +
      '<h2 class="section-title">' + esc(a.title || '关于我') + '</h2>' +
      '</div>' +
      '<div class="about-grid">' +
      '<aside class="profile reveal">' +
      '<div class="profile-top">' +
      (hero.avatar ? imgTag(hero.avatar, hero.avatarAlt || hero.name, false, 'profile-avatar') : '') +
      '<div><div class="profile-name">' + esc(hero.name || '') + '</div>' +
      '<div class="profile-role">AI · 全栈 · 自动化</div></div>' +
      '</div>' +
      '<a class="profile-link" href="' + esc(safeHref((content.contact && content.contact.href) || '#')) + '" target="_blank" rel="noreferrer">' +
      'GitHub ' + icon('arrow') + '</a>' +
      '<div class="now"><span class="now-label">NOW</span>' +
      '<span class="now-item">AI 应用与知识问答</span>' +
      '<span class="now-item">全栈系统与数据</span>' +
      '<span class="now-item">自动化与桌面工具</span>' +
      '</div>' +
      '</aside>' +
      '<div class="about-copy reveal" style="--d:80ms">' +
      '<p class="about-lead">' + esc(lead) + '</p>' +
      body +
      (quote ? '<p class="quote">' + esc(quote) + '</p>' : '') +
      '</div>' +
      '</div>' +
      '</div></div></div>';
  }

  /* ---------- contact ---------- */
  function renderContact() {
    var host = document.getElementById('contact');
    if (!host) return;
    var c = content.contact || {};
    var form = c.form || {};
    var href = c.href || '#';
    var hasEmail = Boolean(c.email);

    var formHTML = '';
    if (form.enabled) {
      formHTML =
        '<form class="contact-form" data-contact-form novalidate>' +
        '<div class="cf-row">' +
        '<label class="cf-field"><span>' + esc(form.nameLabel || '你的名字') + '</span>' +
        '<input type="text" name="name" required autocomplete="name"></label>' +
        '<label class="cf-field"><span>' + esc(form.emailLabel || '你的邮箱') + '</span>' +
        '<input type="email" name="email" required autocomplete="email"></label>' +
        '</div>' +
        '<label class="cf-field"><span>' + esc(form.messageLabel || '想说的话') + '</span>' +
        '<textarea name="message" rows="4" required></textarea></label>' +
        '<div class="cf-foot"><span class="cf-note">' + esc(form.privacy || '') + '</span>' +
        '<button class="btn btn--ink" type="submit">' + esc(form.submitLabel || '发送') + '</button></div>' +
        '<p class="cf-status" role="status"></p>' +
        '</form>';
    }

    host.innerHTML =
      '<div class="contact-inner">' +
      '<span class="contact-mark" aria-hidden="true">' + esc(c.monogram || 'M') + '</span>' +
      '<span class="contact-eyebrow">CONTACT / 06</span>' +
      '<h2 class="contact-title reveal">' + esc(c.heading || '联系我') + '</h2>' +
      '<div class="contact-body">' +
      '<p class="contact-sub reveal">' + esc(c.message || '') + '</p>' +
      '<div class="contact-actions reveal" style="--d:80ms">' +
      '<a class="btn btn--ink" href="' + esc(safeHref(href)) + '" target="_blank" rel="noreferrer">' +
      esc(c.linkLabel || '在 GitHub 找到我') + icon('arrow') + '</a>' +
      (hasEmail
        ? '<a class="btn btn--ghost" href="mailto:' + esc(c.email) + '">' + esc(c.title || '写邮件') + '</a>'
        : '') +
      '</div>' +
      '</div>' +
      formHTML +
      '<div class="contact-meta"><span>' + esc(c.title || '') + '</span>' +
      '<span>HTML / CSS / JS · 无框架</span>' +
      '<a href="#home">回到顶部 ↑</a></div>' +
      '</div>';
  }

  /* ---------- footer ---------- */
  function renderFooter() {
    var host = document.getElementById('site-footer');
    if (!host) return;
    var f = content.footer || {};
    host.innerHTML =
      '<div class="wrap"><div class="footer-inner">' +
      '<span class="footer-name">' + esc(f.name || '') + '</span>' +
      '<span class="footer-note">' + esc(f.tagline || '') + '</span>' +
      '<span class="footer-note">' + esc(f.copyright || '') + '</span>' +
      '<a class="footer-top" href="#home">TOP ↑</a>' +
      '</div></div>';
  }

  /* ---------- dock ---------- */
  function renderDock() {
    var host = document.getElementById('dock');
    if (!host) return;
    var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    host.innerHTML =
      '<button class="dock-btn" type="button" data-theme-toggle ' +
      'aria-label="切换明暗主题" title="切换明暗主题">' +
      icon(isDark ? 'sun' : 'moon') + '</button>';
    document.dispatchEvent(new CustomEvent('site:rendered'));
  }

  /* ---------- theme ---------- */
  function applyTheme(theme, persist) {
    var next = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    if (persist !== false) {
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (e) {}
    }
    var btn = document.querySelector('[data-theme-toggle]');
    if (btn) btn.innerHTML = icon(next === 'dark' ? 'sun' : 'moon');
  }

  function toggleTheme() {
    applyTheme(
      document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'
    );
  }

  /* ---------- dialog ---------- */
  function openDialog(html, onMount, label) {
    var overlay = document.createElement('div');
    overlay.className = 'modal';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', label || '对话框');
    overlay.innerHTML = '<div class="modal-card">' + html + '</div>';

    function close() {
      if (!overlay.parentNode) return;
      overlay.classList.remove('is-open');
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('no-scroll');
      var cleanup = overlay._cleanup;
      if (typeof cleanup === 'function') cleanup();
      setTimeout(function () {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      }, 300);
    }

    function onKey(event) {
      if (event.key === 'Escape') close();
    }

    overlay.addEventListener('click', function (event) {
      if (event.target === overlay) close();
      if (event.target.closest && event.target.closest('[data-close]')) close();
    });

    document.body.appendChild(overlay);
    document.body.classList.add('no-scroll');
    document.addEventListener('keydown', onKey);
    void overlay.offsetWidth;
    overlay.classList.add('is-open');

    if (typeof onMount === 'function') {
      overlay._cleanup = onMount(overlay, close) || null;
    }

    var focusable = overlay.querySelector('[data-autofocus], .modal-close, button, a[href]');
    if (focusable) focusable.focus({ preventScroll: true });

    return close;
  }

  function openProcess() {
    var p = content.process || {};
    var detail = p.detail || {};
    var steps = (detail.steps || [])
      .map(function (step) {
        return (
          '<div class="modal-step"><span class="modal-step-no">' + esc(step.no) + '</span>' +
          '<div class="modal-step-label">' + esc(step.label) + '</div>' +
          '<p class="modal-step-body">' + esc(step.body) + '</p></div>'
        );
      })
      .join('');

    openDialog(
      '<div class="modal-head"><div>' +
        '<span class="modal-eyebrow">METHOD / 02</span>' +
        '<h3 class="modal-title">' + esc(detail.title || '') + '</h3>' +
        '</div><button class="modal-close" type="button" data-close aria-label="关闭">' +
        icon('close') + '</button></div>' +
        '<p class="modal-intro">' + esc(detail.intro || '') + '</p>' +
        '<div class="modal-steps">' + steps + '</div>' +
        (detail.closing ? '<p class="modal-closing">' + esc(detail.closing) + '</p>' : ''),
      null,
      '构建方法'
    );
  }

  /* ---------- lightbox ---------- */
  function openLightbox(start) {
    var photos = (content.documentary && content.documentary.photos) || [];
    if (!photos.length) return;
    var index = Math.max(0, Math.min(photos.length - 1, Number(start) || 0));

    var overlay = document.createElement('div');
    overlay.className = 'lightbox';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', '图片查看');
    overlay.innerHTML =
      '<button class="lb-close" type="button" data-close aria-label="关闭">' + icon('close') + '</button>' +
      '<div class="lb-figure">' +
      '<span class="lb-count"></span>' +
      '<img class="lb-img" alt="">' +
      '<p class="lb-cap"></p>' +
      (photos.length > 1
        ? '<button class="lb-btn lb-prev" type="button" data-prev aria-label="上一张">' + icon('left') + '</button>' +
          '<button class="lb-btn lb-next" type="button" data-next aria-label="下一张">' + icon('right') + '</button>'
        : '') +
      '</div>';

    var img = overlay.querySelector('.lb-img');
    var cap = overlay.querySelector('.lb-cap');
    var count = overlay.querySelector('.lb-count');

    function show(next) {
      index = (next + photos.length) % photos.length;
      var photo = photos[index];
      img.src = photo.src;
      img.alt = photo.title || '';
      cap.textContent = photo.title || '';
      count.textContent =
        String(index + 1).padStart(2, '0') + ' / ' + String(photos.length).padStart(2, '0');
    }

    function close() {
      overlay.classList.remove('is-open');
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('no-scroll');
      setTimeout(function () {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      }, 300);
    }

    function onKey(event) {
      if (event.key === 'Escape') close();
      else if (event.key === 'ArrowLeft') show(index - 1);
      else if (event.key === 'ArrowRight') show(index + 1);
    }

    overlay.addEventListener('click', function (event) {
      if (event.target === overlay) close();
      if (event.target.closest('[data-close]')) close();
      if (event.target.closest('[data-prev]')) show(index - 1);
      if (event.target.closest('[data-next]')) show(index + 1);
    });

    show(index);
    document.body.appendChild(overlay);
    document.body.classList.add('no-scroll');
    document.addEventListener('keydown', onKey);
    void overlay.offsetWidth;
    overlay.classList.add('is-open');
    var closeBtn = overlay.querySelector('.lb-close');
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  /* ---------- contact form ---------- */
  function handleSubmit(form) {
    var formCfg = (content.contact && content.contact.form) || {};
    var status = form.querySelector('.cf-status');
    var data = {
      name: (form.elements.name && form.elements.name.value.trim()) || '',
      email: (form.elements.email && form.elements.email.value.trim()) || '',
      message: (form.elements.message && form.elements.message.value.trim()) || ''
    };

    if (!data.name || !data.email || !data.message) {
      if (status) status.textContent = '请把名字、邮箱和留言填写完整。';
      return;
    }

    var endpoint = String(formCfg.endpoint || '').trim();
    if (!endpoint) {
      var email = (content.contact && content.contact.email) || '';
      if (status) status.textContent = '正在打开你的邮件客户端…';
      window.location.href =
        'mailto:' + email + '?subject=' + encodeURIComponent('来自个人网站的留言：' + data.name) +
        '&body=' + encodeURIComponent(data.message + '\n\n—— ' + data.name + ' <' + data.email + '>');
      return;
    }

    if (status) status.textContent = '正在发送…';
    var btn = form.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;

    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        message: data.message,
        _subject: '个人网站留言 · ' + data.name,
        page: location.href
      })
    })
      .then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        form.reset();
        if (status) status.textContent = formCfg.success || '留言已提交，谢谢。';
      })
      .catch(function () {
        if (status) status.textContent = formCfg.error || '提交失败，请稍后重试。';
      })
      .finally(function () {
        if (btn) btn.disabled = false;
      });
  }

  /* ---------- reveal ---------- */
  function initReveal() {
    if (revealObserver) revealObserver.disconnect();
    var items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      for (var i = 0; i < items.length; i++) items[i].classList.add('in');
      return;
    }
    revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );
    for (var j = 0; j < items.length; j++) revealObserver.observe(items[j]);
  }

  /* ---------- events ---------- */
  function bindGlobalEvents() {
    document.addEventListener('click', function (event) {
      var target = event.target;
      if (!target || !target.closest) return;

      if (target.closest('[data-theme-toggle]')) {
        toggleTheme();
        return;
      }
      if (target.closest('[data-open-process]')) {
        openProcess();
        return;
      }
      var shot = target.closest('[data-lightbox]');
      if (shot) {
        openLightbox(shot.getAttribute('data-lightbox'));
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      var shot = event.target.closest && event.target.closest('[data-lightbox]');
      if (shot) {
        event.preventDefault();
        openLightbox(shot.getAttribute('data-lightbox'));
      }
    });

    document.addEventListener('submit', function (event) {
      var form = event.target.closest && event.target.closest('[data-contact-form]');
      if (!form) return;
      event.preventDefault();
      handleSubmit(form);
    });
  }

  /* ---------- render all ---------- */
  function renderAll() {
    renderNav();
    renderHero();
    renderTicker();
    renderStats();
    renderProjects();
    renderProcess();
    renderSkills();
    renderDocumentary();
    renderAbout();
    renderContact();
    renderFooter();
    renderDock();
    initReveal();
    initSpy();
    initRoleRotator();
    setActiveNav('home');
  }

  /* ---------- boot ---------- */
  function boot() {
    if (!BASE || !BASE.hero) {
      var main = document.getElementById('main');
      if (main) {
        main.innerHTML =
          '<p class="noscript">内容配置加载失败，请检查 assets/js/content.js 是否存在语法错误。</p>';
      }
      return;
    }

    loadContent();
    bindGlobalEvents();
    initMenu();
    initHeader();
    renderAll();
    applyTheme(document.documentElement.getAttribute('data-theme') || 'light', false);
  }

  /* ---------- exports ---------- */
  window.SiteApp = {
    getContent: function () {
      return content;
    },
    getDefaults: function () {
      return clone(BASE);
    },
    refresh: renderAll,
    saveLocal: writeDraft,
    hasLocalDraft: function () {
      return Boolean(readDraft());
    },
    resetLocal: function () {
      clearDraft();
      loadContent();
      renderAll();
    },
    setContent: function (next) {
      content = merge(clone(BASE), next || {});
      writeDraft();
      renderAll();
    },
    importContent: function (raw) {
      var parsed = parseImported(String(raw || ''));
      if (!parsed || !parsed.hero) return false;
      content = merge(clone(BASE), parsed);
      writeDraft();
      renderAll();
      return true;
    },
    applyTheme: applyTheme,
    openDialog: openDialog,
    openLightbox: openLightbox,
    toast: toast,
    esc: esc,
    icon: icon
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();