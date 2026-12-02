/* =============================================================
 *  editor.js — 可视化内容编辑器
 *  右下角铅笔（或 Ctrl / ⌘ + E）打开；改动自动保存在浏览器，
 *  导出 content.js 覆盖源文件后才能永久生效。
 * ============================================================= */
(function () {
  'use strict';

  var app = window.SiteApp;
  if (!app) return;

  var LABELS = {
    meta: '站点信息',
    title: '浏览器标题',
    description: '页面描述',
    storageVersion: '草稿版本（改内容可不动）',
    nav: '导航',
    label: '文字',
    href: '链接',
    hero: '首屏',
    greeting: '顶部小字',
    name: '名字 / 账号',
    title1: '大标题第一行',
    title2: '大标题第二行',
    roles: '循环显示的身份',
    tagline: '自我介绍',
    avatar: '头像图片',
    avatarAlt: '头像替代文字',
    portrait: '备用插图',
    portraitAlt: '插图替代文字',
    primary: '主按钮',
    secondary: '次按钮',
    socials: '社交链接',
    stats: '数字概览',
    value: '数字',
    note: '小字说明',
    projects: '项目',
    intro: '板块介绍',
    kicker: '项目类型',
    background: '卡片背景图',
    image: '项目截图',
    imageAlt: '截图替代文字',
    imageNote: '截图角标',
    description: '项目描述',
    highlights: '项目亮点',
    tags: '技术标签',
    links: '相关链接',
    blogCta: '底部链接',
    process: '构建方法',
    eyebrow: '小标题',
    headline: '大标题',
    problem: '问题描述',
    method: '方法描述',
    stages: '方法阶段',
    no: '编号',
    detail: '阶段说明',
    media: '方法配图',
    src: '图片路径',
    alt: '替代文字',
    caption: '图片说明',
    cta: '按钮文字',
    steps: '展开后的步骤',
    body: '正文',
    closing: '结尾',
    skills: '技术栈',
    emoji: '小图标',
    documentary: '项目切片',
    hint: '提示文字',
    photos: '图片列表',
    about: '关于',
    paragraphs: '段落',
    figures: '配图',
    contact: '联系',
    heading: '大标题',
    email: '邮箱（可留空）',
    linkLabel: '按钮文字',
    message: '说明文字',
    monogram: '背景字母',
    form: '留言表单',
    enabled: '启用表单',
    endpoint: 'Formspree 地址',
    submitLabel: '按钮文字',
    mailtoLabel: '邮件按钮文字',
    success: '成功提示',
    error: '失败提示',
    nameLabel: '姓名字段',
    emailLabel: '邮箱字段',
    messageLabel: '留言字段',
    privacy: '隐私提示',
    footer: '页脚',
    tagline: '标语',
    copyright: '版权'
  };

  var SECTION_TITLES = {
    meta: '站点信息',
    nav: '导航',
    hero: '首屏',
    stats: '数字概览',
    projects: '项目',
    process: '构建方法',
    skills: '技术栈',
    documentary: '项目切片',
    about: '关于',
    contact: '联系',
    footer: '页脚'
  };

  var ORDER = [
    'meta',
    'nav',
    'hero',
    'stats',
    'projects',
    'process',
    'skills',
    'documentary',
    'about',
    'contact',
    'footer'
  ];

  var LONG_KEYS = {
    description: 1,
    tagline: 1,
    intro: 1,
    problem: 1,
    method: 1,
    body: 1,
    closing: 1,
    message: 1,
    paragraph: 1,
    paragraphs: 1,
    detail: 1,
    note: 1,
    privacy: 1,
    caption: 1,
    headline: 1,
    heading: 1
  };

  var IMAGE_KEYS = {
    avatar: 1,
    portrait: 1,
    image: 1,
    background: 1,
    src: 1
  };

  var panel = null;
  var scrim = null;
  var bodyEl = null;
  var importInput = null;
  var imageInput = null;
  var imageTarget = null;
  var built = false;
  var refreshTimer = null;

  /* ---------- path helpers ---------- */
  function getByPath(path) {
    return path.split('.').reduce(function (obj, key) {
      return obj == null ? undefined : obj[key];
    }, app.getContent());
  }

  function setByPath(path, value) {
    var parts = path.split('.');
    var obj = app.getContent();
    for (var i = 0; i < parts.length - 1; i++) {
      var key = parts[i];
      if (obj[key] == null || typeof obj[key] !== 'object') {
        obj[key] = /^\d+$/.test(parts[i + 1]) ? [] : {};
      }
      obj = obj[key];
    }
    obj[parts[parts.length - 1]] = value;
  }

  function isObj(value) {
    return value && typeof value === 'object' && !Array.isArray(value);
  }

  function labelFor(key) {
    return LABELS[key] || key;
  }

  function isImageKey(key, value) {
    if (IMAGE_KEYS[key]) return true;
    var text = String(value || '');
    if (/^data:image\//i.test(text)) return true;
    return /\.(png|jpe?g|webp|gif|svg|avif)(\?|#|$)/i.test(text);
  }

  function esc(value) {
    return app.esc(value);
  }

  function refreshSoon() {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(function () {
      app.refresh();
    }, 260);
  }

  /* ---------- form builders ---------- */
  function fieldHTML(key, value, path) {
    var text = String(value == null ? '' : value);
    var image = isImageKey(key, text);
    var long = !image && (LONG_KEYS[key] || text.length > 80);
    var id = 'f_' + path.replace(/\./g, '_');
    var input = long
      ? '<textarea id="' + id + '" class="ed-textarea" rows="4" data-path="' + esc(path) + '">' +
        esc(text) + '</textarea>'
      : '<input id="' + id + '" class="ed-input" type="text" data-path="' + esc(path) +
        '" value="' + esc(text) + '">';

    if (image) {
      return (
        '<div class="ed-field"><label class="ed-label" for="' + id + '">' + esc(labelFor(key)) + '</label>' +
        '<div class="ed-image">' +
        (text ? '<img class="ed-image-preview" src="' + esc(text) + '" alt="">' : '') +
        '<div class="ed-image-row">' + input +
        '<button class="ed-upload" type="button" data-action="upload" data-path="' + esc(path) + '">选图</button>' +
        '</div></div></div>'
      );
    }

    return (
      '<div class="ed-field"><label class="ed-label" for="' + id + '">' + esc(labelFor(key)) + '</label>' +
      input + '</div>'
    );
  }

  function objectHTML(obj, path, parentKey) {
    return Object.keys(obj)
      .map(function (key) {
        var value = obj[key];
        var childPath = path ? path + '.' + key : key;
        if (Array.isArray(value)) {
          return arrayHTML(value, childPath, key);
        }
        if (isObj(value)) {
          return (
            '<details class="ed-section" data-section="' + esc(childPath) + '">' +
            '<summary>' + esc(labelFor(key)) + '</summary>' +
            '<div class="ed-section-body">' + objectHTML(value, childPath, key) + '</div>' +
            '</details>'
          );
        }
        return fieldHTML(key, value, childPath);
      })
      .join('');
  }

  function arrayHTML(arr, path, key) {
    var simple = arr.every(function (item) {
      return item == null || typeof item !== 'object';
    });

    var items = arr
      .map(function (item, index) {
        var itemPath = path + '.' + index;
        var title = simple
          ? labelFor(key) + ' ' + (index + 1)
          : (item && (item.title || item.label || item.name)) || labelFor(key) + ' ' + (index + 1);

        var inner = simple
          ? fieldHTML(key, item, itemPath)
          : objectHTML(item, itemPath, key);

        return (
          '<div class="ed-item"><div class="ed-item-head">' +
          '<span class="ed-item-title">' + esc(title) + '</span>' +
          '<span class="ed-item-btns">' +
          '<button class="ed-icon-btn" type="button" title="上移" data-action="up" data-path="' +
          esc(itemPath) + '" data-array="' + esc(path) + '">↑</button>' +
          '<button class="ed-icon-btn" type="button" title="下移" data-action="down" data-path="' +
          esc(itemPath) + '" data-array="' + esc(path) + '">↓</button>' +
          '<button class="ed-icon-btn" type="button" title="删除" data-action="del" data-path="' +
          esc(itemPath) + '" data-array="' + esc(path) + '">×</button>' +
          '</span></div>' + inner + '</div>'
        );
      })
      .join('');

    return (
      '<div class="ed-field"><span class="ed-label">' + esc(labelFor(key)) + '</span>' + items +
      '<button class="ed-add" type="button" data-action="add" data-path="' + esc(path) +
      '" data-key="' + esc(key) + '">+ 添加' + esc(labelFor(key)) + '</button></div>'
    );
  }

  function sectionHTML(key, value) {
    var inner = Array.isArray(value)
      ? arrayHTML(value, key, key)
      : isObj(value)
      ? objectHTML(value, key, key)
      : fieldHTML(key, value, key);

    return (
      '<details class="ed-section" data-section="' + esc(key) + '">' +
      '<summary>' + esc(SECTION_TITLES[key] || key) + '</summary>' +
      '<div class="ed-section-body">' + inner + '</div></details>'
    );
  }

  function buildForm() {
    if (!bodyEl) return;
    var openSections = [];
    bodyEl.querySelectorAll('details[open]').forEach(function (el) {
      openSections.push(el.getAttribute('data-section'));
    });
    var scrollTop = bodyEl.scrollTop;

    var content = app.getContent();
    var html =
      '<p class="editor-hint">改动会立即更新页面，并自动保存在本机浏览器。' +
      '要永久生效：点底部「导出 content.js」，覆盖 assets/js/content.js。</p>';

    ORDER.forEach(function (key) {
      if (!(key in content)) return;
      html += sectionHTML(key, content[key]);
    });

    bodyEl.innerHTML = html;

    openSections.forEach(function (key) {
      var el = bodyEl.querySelector('details[data-section="' + key + '"]');
      if (el) el.open = true;
    });
    bodyEl.scrollTop = scrollTop;
    built = true;
  }

  /* ---------- actions ---------- */
  function blankLike(sample) {
    if (Array.isArray(sample)) return [];
    if (isObj(sample)) {
      var out = {};
      Object.keys(sample).forEach(function (key) {
        out[key] = blankLike(sample[key]);
      });
      return out;
    }
    if (typeof sample === 'number') return 0;
    if (typeof sample === 'boolean') return false;
    return '';
  }

  function handleStructure(action, el) {
    var path = el.getAttribute('data-path');
    var arrayPath = el.getAttribute('data-array');
    var arr;
    var index;

    if (action === 'add') {
      arr = getByPath(path);
      if (!Array.isArray(arr)) return;
      var sample = arr.length ? arr[arr.length - 1] : '';
      arr.push(blankLike(sample));
    } else if (action === 'del') {
      arr = getByPath(arrayPath);
      index = Number(path.split('.').pop());
      if (!Array.isArray(arr)) return;
      if (!confirm('确定删除这一项吗？')) return;
      arr.splice(index, 1);
    } else if (action === 'up' || action === 'down') {
      arr = getByPath(arrayPath);
      index = Number(path.split('.').pop());
      var next = action === 'up' ? index - 1 : index + 1;
      if (!Array.isArray(arr) || next < 0 || next >= arr.length) return;
      var temp = arr[index];
      arr[index] = arr[next];
      arr[next] = temp;
    } else {
      return;
    }

    app.saveLocal();
    buildForm();
    app.refresh();
    app.toast('已更新');
  }

  function exportContent() {
    var content = app.getContent();
    var header =
      '/* 网站内容。修改后刷新生效，也可在可视化编辑器中修改并导出。\n' +
      ' * 由可视化编辑器导出 · ' +
      new Date().toLocaleString('zh-CN') +
      '\n */\n';
    var code = header + 'window.SITE_CONTENT = ' + JSON.stringify(content, null, 2) + ';\n';
    var blob = new Blob([code], { type: 'text/javascript;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'content.js';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 2000);
    app.toast('已下载 content.js，用它覆盖源文件即可');
  }

  function importFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var ok = app.importContent(String(reader.result || ''));
      if (ok) {
        buildForm();
        app.toast('内容已导入并保存');
      } else {
        app.toast('导入失败：文件格式不正确');
      }
    };
    reader.readAsText(file);
  }

  function resetAll() {
    if (!confirm('重置会清除本机所有修改，回到 content.js 的初始内容。继续吗？')) return;
    app.resetLocal();
    buildForm();
    app.toast('已重置为初始内容');
  }

  function uploadImage(file) {
    if (!file || !imageTarget) return;
    if (file.size > 2.5 * 1024 * 1024) {
      app.toast('图片太大了，请压缩到 2.5MB 以内');
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      setByPath(imageTarget, String(reader.result || ''));
      app.saveLocal();
      buildForm();
      app.refresh();
      app.toast('图片已替换');
      imageTarget = null;
    };
    reader.readAsDataURL(file);
  }

  /* ---------- open / close ---------- */
  function openEditor() {
    if (!panel) return;
    if (!built) buildForm();
    panel.classList.add('is-open');
    scrim.classList.add('is-open');
    document.body.classList.add('no-scroll');
    var first = panel.querySelector('summary');
    if (first) first.focus({ preventScroll: true });
  }

  function closeEditor() {
    if (!panel) return;
    panel.classList.remove('is-open');
    scrim.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
  }

  function toggleEditor() {
    if (panel.classList.contains('is-open')) closeEditor();
    else openEditor();
  }

  /* ---------- dock ---------- */
  function ensureDockButton() {
    var dock = document.getElementById('dock');
    if (!dock || dock.querySelector('[data-editor-open]')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dock-btn';
    btn.setAttribute('data-editor-open', '');
    btn.setAttribute('aria-label', '编辑内容');
    btn.title = '编辑内容 (Ctrl / ⌘ + E)';
    btn.innerHTML = app.icon('edit');
    dock.appendChild(btn);
  }

  /* ---------- events ---------- */
  function bind() {
    document.addEventListener('click', function (event) {
      var el = event.target.closest && event.target.closest('[data-editor-open]');
      if (el) {
        toggleEditor();
        return;
      }

      if (event.target.closest('[data-editor-close]')) {
        closeEditor();
        return;
      }

      var actionEl = event.target.closest && event.target.closest('[data-action]');
      if (!actionEl) return;
      var action = actionEl.getAttribute('data-action');

      if (action === 'add' || action === 'del' || action === 'up' || action === 'down') {
        event.preventDefault();
        handleStructure(action, actionEl);
      } else if (action === 'upload') {
        event.preventDefault();
        imageTarget = actionEl.getAttribute('data-path');
        if (imageInput) imageInput.click();
      } else if (action === 'export') {
        event.preventDefault();
        exportContent();
      } else if (action === 'import') {
        event.preventDefault();
        if (importInput) importInput.click();
      } else if (action === 'reset') {
        event.preventDefault();
        resetAll();
      }
    });

    document.addEventListener('input', function (event) {
      var input = event.target;
      if (!input.matches || !input.matches('[data-path]')) return;
      if (!panel.classList.contains('is-open')) return;
      setByPath(input.getAttribute('data-path'), input.value);
      app.saveLocal();
      refreshSoon();
    });

    document.addEventListener('keydown', function (event) {
      if ((event.ctrlKey || event.metaKey) && String(event.key).toLowerCase() === 'e') {
        event.preventDefault();
        toggleEditor();
        return;
      }
      if (event.key === 'Escape' && panel.classList.contains('is-open')) {
        if (document.querySelector('.modal, .lightbox')) return;
        closeEditor();
      }
    });

    if (importInput) {
      importInput.addEventListener('change', function () {
        importFile(importInput.files && importInput.files[0]);
        importInput.value = '';
      });
    }

    if (imageInput) {
      imageInput.addEventListener('change', function () {
        uploadImage(imageInput.files && imageInput.files[0]);
        imageInput.value = '';
      });
    }

    document.addEventListener('site:rendered', ensureDockButton);
  }

  /* ---------- mount ---------- */
  function mount() {
    scrim = document.createElement('div');
    scrim.className = 'editor-scrim';
    scrim.setAttribute('data-editor-close', '');

    panel = document.createElement('aside');
    panel.className = 'editor';
    panel.setAttribute('aria-label', '内容编辑器');
    panel.innerHTML =
      '<div class="editor-head"><div>' +
      '<div class="editor-title">内容编辑</div>' +
      '<span class="editor-sub">AUTO-SAVED LOCALLY</span>' +
      '</div><button class="editor-close" type="button" data-editor-close aria-label="关闭编辑器">' +
      app.icon('close') + '</button></div>' +
      '<div class="editor-body" id="editor-body"></div>' +
      '<div class="editor-foot">' +
      '<button class="ed-btn ed-btn--primary ed-export" type="button" data-action="export">导出 content.js</button>' +
      '<button class="ed-btn" type="button" data-action="import">导入</button>' +
      '<button class="ed-btn ed-btn--danger" type="button" data-action="reset">重置</button>' +
      '</div>';

    importInput = document.createElement('input');
    importInput.type = 'file';
    importInput.accept = '.js,.json,text/javascript';
    importInput.hidden = true;

    imageInput = document.createElement('input');
    imageInput.type = 'file';
    imageInput.accept = 'image/*';
    imageInput.hidden = true;

    document.body.appendChild(scrim);
    document.body.appendChild(panel);
    document.body.appendChild(importInput);
    document.body.appendChild(imageInput);
    bodyEl = panel.querySelector('#editor-body');

    ensureDockButton();
    bind();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();