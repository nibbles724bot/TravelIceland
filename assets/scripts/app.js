// 手機 App 介面：頂欄、分頁列、底部選單與日期滑列。樣式在 assets/styles/app.css。
(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const phone = matchMedia('(max-width: 760px)');
  const smooth = () => (reducedMotion() ? 'instant' : 'smooth');
  const make = (tag, props = {}, html = '') => Object.assign(document.createElement(tag), props, { innerHTML: html });

  // 頂欄緊急電話
  $('header').append(make('a', { className: 'app-sos', href: 'tel:112' }, '緊急 112'));

  // 「更多」底部選單：收納次要分頁、路況連結與列印
  const extra = { flights: ['✈️', '航班'], budget: ['👛', '預算'], norway: ['⛰️', '挪威'] };
  const sheet = make('dialog', { className: 'app-sheet' }, `
    <div class="app-sheet-grip" aria-hidden="true"></div>
    <div class="app-sheet-head"><h2 id="app-sheet-title" tabindex="-1" autofocus>更多</h2><button type="button" class="app-sheet-close" aria-label="關閉">×</button></div>
    <div class="app-tiles">${Object.entries(extra).map(([id, [icon, name]]) => `<button type="button" class="app-tile" data-app-go="${id}"><span aria-hidden="true">${icon}</span>${name}</button>`).join('')}</div>
    <div class="app-road"><h3>出發前查詢</h3><div class="app-list"></div></div>
    <h3>列印</h3><div class="app-list"><button type="button" data-app-print="#print-current">列印這一頁</button><button type="button" data-app-print="#print">整份行程 PDF</button></div>`);
  sheet.setAttribute('aria-labelledby', 'app-sheet-title');
  document.querySelectorAll('.road-shortcuts a:not(.emergency-link)').forEach(a => {
    const link = a.cloneNode(true); link.removeAttribute('class'); $('.app-road .app-list', sheet).append(link);
  });
  document.body.append(sheet);

  const more = make('button', { type: 'button', className: 'app-more' }, '更多');
  more.setAttribute('aria-haspopup', 'dialog');
  more.addEventListener('click', () => sheet.showModal());
  bottomNav.append(more);

  sheet.addEventListener('click', event => {
    const go = event.target.closest('[data-app-go]');
    const print = event.target.closest('[data-app-print]');
    if (event.target === sheet || go || print || event.target.closest('.app-sheet-close')) sheet.close();
    if (go) $(`.sheet-nav [data-sheet-button="${go.dataset.appGo}"]`).click();
    if (print) $(print.dataset.appPrint).click();
  });
  phone.addEventListener('change', () => { if (!phone.matches && sheet.open) sheet.close(); });

  // 往下拖曳可關閉選單
  let startY = null, dragged = 0;
  sheet.addEventListener('touchstart', e => { startY = sheet.scrollTop <= 0 ? e.touches[0].clientY : null; dragged = 0; }, { passive: true });
  sheet.addEventListener('touchmove', e => {
    if (startY === null) return;
    dragged = Math.max(0, e.touches[0].clientY - startY);
    sheet.style.transform = `translateY(${dragged}px)`;
  }, { passive: true });
  for (const type of ['touchend', 'touchcancel']) sheet.addEventListener(type, () => {
    sheet.style.transform = '';
    if (type === 'touchend' && dragged > 90) sheet.close();
    startY = null; dragged = 0;
  });

  // 再點一次目前分頁會回到頂端
  bottomNav.addEventListener('click', event => {
    const button = event.target.closest('[data-mobile-sheet]');
    if (button?.dataset.mobileSheet !== currentSheet) return;
    event.stopPropagation();
    scrollTo({ top: 0, behavior: smooth() });
  }, true);

  // 日期滑列
  const strip = make('div', { className: 'app-day-strip' }, trips.map((t, i) =>
    `<button type="button" data-app-day="${i + 1}" aria-label="第 ${i + 1} 天，${t[0]}"><small>9/${i + 1}</small>${i + 1}</button>`).join(''));
  strip.setAttribute('role', 'group'); strip.setAttribute('aria-label', '選擇日期');
  $('.tabs').after(strip);
  document.querySelectorAll('.tabs [data-week]').forEach(b => { b.innerHTML = b.dataset.week === 'all' ? '全部<span class="week-area"> 21 天</span>' : b.textContent.replace(/(・.*)/, '<span class="week-area">$1</span>'); });

  let activeDay = 0;
  function markDay(day) {
    if (!day || day === activeDay) return;
    activeDay = day;
    for (const b of strip.children) {
      if (Number(b.dataset.appDay) !== day) { b.removeAttribute('aria-current'); continue; }
      b.setAttribute('aria-current', 'date');
      strip.scrollTo({ left: b.offsetLeft - strip.offsetLeft - (strip.clientWidth - b.offsetWidth) / 2, behavior: smooth() });
    }
  }
  function trackDay() {
    if (!phone.matches || currentSheet !== 'itinerary') return;
    const line = strip.getBoundingClientRect().bottom + 40;
    const cards = [...days.querySelectorAll('.day')];
    const card = cards.filter(c => c.getBoundingClientRect().top <= line).pop() || cards[0];
    if (card) markDay(Number(card.id.replace('itinerary-day-', '')));
  }
  strip.addEventListener('click', event => {
    const button = event.target.closest('[data-app-day]');
    if (!button) return;
    const day = Number(button.dataset.appDay);
    if (!$('#itinerary-day-' + day)) { resetDayFilters(); render(String(Math.ceil(day / 7))); }
    // 直接跳到當天：頁面與滑列同時平滑捲動會互相中斷
    $('#itinerary-day-' + day).scrollIntoView({ behavior: 'instant', block: 'start' });
    markDay(day);
  });
  let queued = false;
  addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; trackDay(); });
  }, { passive: true });
  new MutationObserver(trackDay).observe(days, { childList: true });

  // 搜尋與篩選收合
  const filter = make('button', { type: 'button', className: 'app-filter-toggle' }, '搜尋與篩選');
  filter.setAttribute('aria-expanded', 'false');
  filter.addEventListener('click', () => filter.setAttribute('aria-expanded', String($('#itinerary').classList.toggle('app-filters-open'))));
  $('.itinerary-view-options').append(filter);

  // 切換分頁：更新頂欄與選單狀態，並播放進場
  const main = $('main');
  main.addEventListener('animationend', event => { if (event.target === main) main.classList.remove('app-enter'); });
  function syncSheet() {
    document.body.dataset.appSheet = currentSheet;
    const inMore = currentSheet in extra;
    if (inMore) more.setAttribute('aria-current', 'page'); else more.removeAttribute('aria-current');
    sheet.querySelectorAll('[data-app-go]').forEach(b => { if (b.dataset.appGo === currentSheet) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    $('.app-road', sheet).hidden = currentSheet === 'norway';
    trackDay();
  }
  const baseShowSheet = showSheet;
  showSheet = function (name, scroll = true) {
    const before = currentSheet;
    baseShowSheet(name, scroll);
    syncSheet();
    if (currentSheet !== before) { main.classList.remove('app-enter'); void main.offsetWidth; main.classList.add('app-enter'); }
  };
  syncSheet();
})();
