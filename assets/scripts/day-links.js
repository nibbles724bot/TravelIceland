// 每天的獨立網址：#day-1 … #day-21。打開就切到行程並跳到那一天；捲動行程時網址列跟著目前那天。
(() => {
  const ROUTE = /^#(?:day-?|itinerary-day-)(\d{1,2})$/;
  const baseTitle = document.title;
  // 自己算位置：這頁的 scrollIntoView 會停在 scroll-margin 下方很遠的地方
  const align = card => scrollTo({ top: scrollY + card.getBoundingClientRect().top - (parseFloat(getComputedStyle(card).scrollMarginTop) || 0), behavior: 'instant' });
  const dayFromHash = () => {
    const day = Number((location.hash.match(ROUTE) || [])[1]);
    return day >= 1 && day <= trips.length ? day : 0;
  };
  const link = day => {
    const lang = { en: 'en', is: 'is' }[document.documentElement.lang];
    return `${location.origin}${location.pathname}${lang ? `?lang=${lang}` : ''}#day-${day}`;
  };

  // 讓舊的分頁判斷也認得 #day-N
  const baseSheetFromHash = sheetFromHash;
  sheetFromHash = () => (dayFromHash() ? 'itinerary' : baseSheetFromHash());

  let shownDay = 0;
  function setTitle(day) {
    shownDay = day;
    document.title = day ? `第 ${day} 天・${trips[day - 1][0]}｜小兔去冰島` : baseTitle;
  }

  let arriving = false;
  function goToDay(day) {
    showSheet('itinerary', false);
    if (!document.querySelector('#itinerary-day-' + day)) { resetDayFilters(); render(String(Math.ceil(day / 7))); }
    const card = document.querySelector('#itinerary-day-' + day);
    arriving = true;
    align(card);
    setTitle(day);
    card.classList.remove('day-arrived'); void card.offsetWidth; card.classList.add('day-arrived');
    // 字型或圖片載入後版面可能移動，再對準一次（使用者已經自己捲動就不動）
    const settle = () => { if (arriving) align(card); };
    document.fonts?.ready.then(settle);
    setTimeout(() => { settle(); arriving = false; }, 700);
  }
  addEventListener('wheel', () => { arriving = false; }, { passive: true });
  addEventListener('touchstart', () => { arriving = false; }, { passive: true });

  addEventListener('hashchange', () => {
    const day = dayFromHash();
    if (day) goToDay(day); else setTitle(0);
  });
  if (dayFromHash()) goToDay(dayFromHash());

  // 捲動時把網址換成目前那天（不新增瀏覽紀錄）
  function track() {
    if (currentSheet !== 'itinerary') { if (shownDay) setTitle(0); return; }
    const cards = [...document.querySelectorAll('#days .day')];
    if (!cards.length) return;
    // 卡片停靠線＝scroll-margin（電腦版行程工具列固定在上方）再往下一點
    const line = (parseFloat(getComputedStyle(cards[0]).scrollMarginTop) || 0) + Math.min(120, innerHeight * 0.2);
    const card = cards.filter(c => c.getBoundingClientRect().top <= line).pop();
    const day = card ? Number(card.id.replace('itinerary-day-', '')) : 0;
    if (day === shownDay) return;
    history.replaceState(history.state, '', day ? `#day-${day}` : '#itinerary');
    setTitle(day);
  }
  // 用計時器而不是 requestAnimationFrame：分頁在背景時 rAF 會暫停，追蹤就會卡住
  let timer = 0;
  addEventListener('scroll', () => {
    if (!timer) timer = setTimeout(() => { timer = 0; track(); }, 120);
  }, { passive: true });

  // 分享：手機用系統分享，其他複製連結
  const toast = Object.assign(document.createElement('div'), { className: 'day-toast', role: 'status' });
  document.body.append(toast);
  let toastTimer;
  function say(text) {
    toast.textContent = text;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }
  document.addEventListener('click', async event => {
    const button = event.target.closest('[data-share-day]');
    if (!button) return;
    const day = Number(button.dataset.shareDay);
    const url = link(day);
    const title = button.closest('.day')?.querySelector('h3')?.textContent || '';
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      try { await navigator.share({ title, url }); } catch {}
      return;
    }
    try { await navigator.clipboard.writeText(url); say('已複製這天的連結'); }
    catch { prompt((window.i18nText || String)('複製這天的連結'), url); }
  });
})();
