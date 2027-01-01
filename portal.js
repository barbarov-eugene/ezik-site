(() => {
  const shell = document.querySelector('.portal-shell');
  const collapseBtn = document.getElementById('sidebar-collapse-btn');
  const mobileMenuBtn = document.getElementById('mobile-drawer-btn');
  const backdrop = document.getElementById('sidebar-backdrop');

  // 1. Desktop sidebar collapse (matches Lesta « СВЕРНУТЬ МЕНЮ)
  try {
    if (localStorage.getItem('ezik.sidebar.collapsed') === 'true') {
      shell.classList.add('sidebar-collapsed');
      collapseBtn?.setAttribute('aria-expanded', 'false');
    }
  } catch {}

  collapseBtn?.addEventListener('click', () => {
    const collapsed = shell.classList.toggle('sidebar-collapsed');
    collapseBtn.setAttribute('aria-expanded', String(!collapsed));
    const label = collapseBtn.querySelector('span');
    if (label) label.textContent = collapsed ? 'Развернуть' : 'Свернуть меню';
    try { localStorage.setItem('ezik.sidebar.collapsed', String(collapsed)); } catch {}
  });

  // 2. Mobile drawer
  function setDrawer(open) {
    shell.classList.toggle('drawer-open', open);
    mobileMenuBtn?.setAttribute('aria-expanded', String(open));
  }

  mobileMenuBtn?.addEventListener('click', () => setDrawer(!shell.classList.contains('drawer-open')));
  backdrop?.addEventListener('click', () => setDrawer(false));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && shell.classList.contains('drawer-open')) setDrawer(false);
  });

  document.querySelectorAll('.sidebar-link').forEach(link => {
    link.addEventListener('click', () => setDrawer(false));
  });

  // 3. Active navigation highlight on scroll
  const navTargets = ['top', 'about', 'rules', 'join', 'discord', 'connection-help']
    .map(id => document.getElementById(id))
    .filter(Boolean);

  function updateActiveNav() {
    const offset = window.scrollY + 140;
    let currentId = 'top';
    for (const el of navTargets) {
      if (el.offsetTop <= offset) currentId = el.id;
    }
    document.querySelectorAll('.sidebar-link, .topbar-tab').forEach(a => {
      const href = a.getAttribute('href');
      a.classList.toggle('is-active', href === `#${currentId}`);
    });
  }

  let rafNav = 0;
  window.addEventListener('scroll', () => {
    if (!rafNav) {
      rafNav = requestAnimationFrame(() => {
        rafNav = 0;
        updateActiveNav();
      });
    }
  }, { passive: true });
  updateActiveNav();

  // 4. Военкомат segmented tabs (Через Discord / Через клиент игры)
  const segTabs = document.querySelectorAll('.seg-tab');
  const segPanes = document.querySelectorAll('.recruit-tab-pane');
  segTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      segTabs.forEach(t => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      segPanes.forEach(pane => {
        pane.hidden = pane.dataset.pane !== target;
      });
    });
  });

  // 5. Copy clan tag [-EZIK] (supports both hero and recruit buttons)
  const copyStatuses = document.querySelectorAll('.copy-status');
  document.querySelectorAll('.copy-tag').forEach(btn => {
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      const orig = btn.textContent;
      try {
        await navigator.clipboard.writeText('[-EZIK]');
        btn.textContent = 'Скопировано: [-EZIK]';
        copyStatuses.forEach(s => { s.textContent = 'Тег [-EZIK] скопирован в буфер обмена.'; });
      } catch {
        copyStatuses.forEach(s => { s.textContent = 'Скопируй тег вручную: [-EZIK]'; });
      } finally {
        setTimeout(() => {
          btn.textContent = orig;
          btn.disabled = false;
        }, 1800);
      }
    });
  });

  // 6. Share site button
  const shareStatus = document.querySelector('.share-status');
  const shareFallback = document.querySelector('.share-fallback');
  const shareUrl = document.getElementById('share-url');
  document.querySelectorAll('.share-site').forEach(btn => {
    btn.addEventListener('click', async () => {
      const data = {
        title: 'Боевые ёжики · [-EZIK]',
        text: 'Играем в удовольствие. Присоединяйся к нашему клану!',
        url: 'https://ezik.site/'
      };
      if (shareStatus) shareStatus.textContent = '';
      if (shareFallback) shareFallback.hidden = true;
      btn.disabled = true;
      try {
        if (typeof navigator.share === 'function') {
          try { await navigator.share(data); return; } catch (err) { if (err.name === 'AbortError') return; }
        }
        try {
          await navigator.clipboard.writeText(data.url);
          if (shareStatus) shareStatus.textContent = 'Ссылка ezik.site скопирована — отправь её другу.';
        } catch {
          if (shareFallback && shareUrl) {
            shareFallback.hidden = false;
            shareUrl.focus();
            shareUrl.select();
          }
        }
      } finally {
        btn.disabled = false;
      }
    });
  });

  // 7. Back-to-top button
  const backToTop = document.querySelector('.back-to-top');
  function syncBackToTop() {
    if (!backToTop) return;
    backToTop.hidden = window.scrollY < 260;
  }
  window.addEventListener('scroll', syncBackToTop, { passive: true });
  syncBackToTop();

  // 8. Mirror live Discord online count from discord-hangar.js into Hero KPI & Topbar
  const hangarOnline = document.querySelector('.hangar-online');
  const kpiOnline = document.getElementById('kpi-discord-online');
  const topbarOnline = document.getElementById('topbar-online-text');
  function syncDiscordMetrics() {
    if (!hangarOnline) return;
    const txt = hangarOnline.textContent || '';
    const match = txt.match(/(\d+)/);
    if (match) {
      if (kpiOnline) kpiOnline.textContent = match[1];
      if (topbarOnline) topbarOnline.textContent = `Discord: ${match[1]} онлайн`;
    }
  }
  if (hangarOnline && 'MutationObserver' in window) {
    new MutationObserver(syncDiscordMetrics).observe(hangarOnline, { childList: true, characterData: true, subtree: true });
  }
})();
