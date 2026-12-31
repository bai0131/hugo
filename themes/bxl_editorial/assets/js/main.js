(function () {
  'use strict';

  /* 1. Topbar date */
  var todayEl = document.getElementById('today');
  if (todayEl) {
    var d = new Date();
    var wk = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()];
    todayEl.textContent =
      d.getFullYear() + ' 年 ' + (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日 · 星期' + wk;
  }

  /* 2. Light / Dark theme toggle */
  var themeBtn = document.getElementById('themeBtn');
  function syncThemeUI(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (themeBtn) {
      themeBtn.textContent = theme === 'dark' ? '☀ 日间版' : '☾ 夜间版';
    }
    var giscusFrame = document.querySelector('iframe.giscus-frame');
    if (giscusFrame && giscusFrame.contentWindow) {
      giscusFrame.contentWindow.postMessage(
        { giscus: { setConfig: { theme: theme === 'dark' ? 'dark' : 'light' } } },
        'https://giscus.app'
      );
    }
  }

  var currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
  syncThemeUI(currentTheme);

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('bai-theme', next);
      } catch (e) {}
      syncThemeUI(next);
    });
  }

  /* 3. Mobile hamburger menu */
  var navToggle = document.getElementById('navToggle');
  var mobileDrawer = document.getElementById('mobileDrawer');
  if (navToggle && mobileDrawer) {
    function closeDrawer() {
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', '打开导航菜单');
      mobileDrawer.hidden = true;
    }

    navToggle.addEventListener('click', function () {
      var isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeDrawer();
      } else {
        navToggle.setAttribute('aria-expanded', 'true');
        navToggle.setAttribute('aria-label', '关闭导航菜单');
        mobileDrawer.hidden = false;
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !mobileDrawer.hidden) {
        closeDrawer();
        navToggle.focus();
      }
    });

    document.addEventListener('click', function (e) {
      if (!mobileDrawer.hidden && !e.target.closest('.main-nav')) {
        closeDrawer();
      }
    });
  }

  /* 4. Reading progress bar (article reader pages) */
  var progressBar = document.getElementById('progress');
  if (progressBar && document.body.classList.contains('is-reader')) {
    var updateProgress = function () {
      var el = document.documentElement;
      var max = el.scrollHeight - el.clientHeight;
      progressBar.style.width = (max > 0 ? Math.min(100, (el.scrollTop / max) * 100) : 0) + '%';
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  /* 5. Articles page: category filter + live search */
  var articleTools = document.getElementById('articleTools');
  var articleRows = document.getElementById('articleRows');
  if (articleTools && articleRows) {
    var searchInput = document.getElementById('articleSearch');
    var emptyEl = document.getElementById('articleEmpty');
    var countEl = document.getElementById('articleCount');
    var rows = Array.prototype.slice.call(articleRows.querySelectorAll('.row'));
    var curCat = '全部';
    var curQuery = '';

    function applyFilter() {
      var visible = 0;
      rows.forEach(function (row) {
        var cat = row.getAttribute('data-cat') || '';
        var haystack = row.getAttribute('data-search') || '';
        var matchCat = curCat === '全部' || cat === curCat;
        var matchQuery = !curQuery || haystack.indexOf(curQuery) !== -1;
        var show = matchCat && matchQuery;
        row.hidden = !show;
        if (show) visible++;
      });
      if (emptyEl) emptyEl.hidden = visible > 0;
      if (countEl) countEl.textContent = '共 ' + visible + ' 篇';
    }

    articleTools.addEventListener('click', function (e) {
      var btn = e.target.closest('.fbtn');
      if (!btn) return;
      curCat = btn.getAttribute('data-cat') || '全部';
      articleTools.querySelectorAll('.fbtn').forEach(function (b) {
        b.classList.toggle('on', b === btn);
      });
      applyFilter();
    });

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        curQuery = this.value.trim().toLowerCase();
        applyFilter();
      });
    }
  }
})();
