// 三語切換（中文／English／Íslenska）：頁面原文是中文，切換時依 i18n-data.js 與下方句型規則替換文字。
(() => {
  const LANGS = { zh: ['中文', '中', 'zh-Hant'], en: ['English', 'EN', 'en'], is: ['Íslenska', 'IS', 'is'] };
  const KEY = 'iceland-lang';
  const ATTRS = ['aria-label', 'title', 'alt', 'placeholder'];
  const HAN = /[㐀-鿿]/;
  const FULL = /[：／、，。；（）＋＆～]/;
  let lang = 'zh';

  const text = (en, is) => (lang === 'en' ? en : is);
  const num = s => (lang === 'is' ? s.replace(/(\d),(?=\d{3})/g, '$1.').replace(/(\d)\.(\d{1,2})(?!\d)/g, '$1,$2') : s);
  const date = (m, d) => text(`${d} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]}`, `${d}. ${['jan.', 'feb.', 'mars', 'apríl', 'maí', 'júní', 'júlí', 'ágúst', 'sept.', 'okt.', 'nóv.', 'des.'][m - 1]}`);
  const MONTHS = { en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], is: ['Jan', 'Feb', 'Mar', 'Apr', 'Maí', 'Jún', 'Júl', 'Ágú', 'Sep', 'Okt', 'Nóv', 'Des'] };
  const days = s => `${/[、–-]/.test(s) ? text('Days', 'Dagar') : text('Day', 'Dagur')} ${s.replace(/、/g, ', ')}`;
  const REGION = { 南岸: ['South Coast', 'Suðurland'], 東部: ['East', 'Austurland'], 北部: ['North', 'Norðurland'], 斯奈山: ['Snæfellsnes', 'Snæfellsnes'] };

  // 句型規則：t() 會再翻譯括號內的部分
  const RULES = [
    [/^9\.0?(\d+) ?– ?9\.(\d+)$/, (a, b) => text(`${a}–${b} September`, `${a}.–${b}. september`)],
    [/^Day (\d+) · 9\/(\d+) · (.+)$/, (a, b, c) => `${text('Day', 'Dagur')} ${a} · ${date(9, b)} · ${t(c)}`],
    [/^Day (\d+) · 9\/(\d+)$/i, (a, b) => `${text('Day', 'Dagur')} ${a} · ${date(9, b)}`],
    [/^Day (\d+)( \/ \d+)?$/i, (a, b = '') => `${text('Day', 'Dagur')} ${a}${b}`],
    [/^(\d{1,2}) ?\/ ?(\d{1,2})$/, (m, d) => date(+m, +d)],
    [/^第 ?([\d、–-]+) ?天$/, days],
    [/^第 (\d+) 天，(.+)$/, (a, b) => `${days(a)}, ${t(b)}`],
    [/^自駕：第([\d、]+)天$/, a => `${text('Driving', 'Akstur')}: ${days(a)}`],
    [/^查看第 ([\d、]+) 天地圖行程$/, a => `${text('Show on map', 'Sýna á korti')}: ${days(a)}`],
    [/^在地圖查看第 (\d+) 天目的地$/, a => `${text('Open destination map', 'Opna kort af áfangastað')}: ${days(a)}`],
    [/^在地圖查看(.+)$/, a => `${text('Open map', 'Opna kort')}: ${t(a)}`],
    [/^放大(.+)照片$/, a => `${text('Enlarge photo', 'Stækka mynd')}: ${t(a)}`],
    [/^(.+)實景照片$/, a => `${text('Photo', 'Mynd')}: ${t(a)}`],
    [/^(.+)活動示意照片$/, a => `${text('Example photo', 'Dæmi um mynd')}: ${t(a)}`],
    [/^(.+)照片來源$/, a => `${text('Photo source', 'Uppruni myndar')}: ${t(a)}`],
    [/^方式：(.+)$/, a => `${text('Getting around', 'Ferðamáti')}: ${t(a)}`],
    [/^住宿：(.+?) · (.+)$/, (a, b) => `${text('Stay', 'Gisting')}: ${t(a)} · ${t(b)}`],
    [/^住宿 · (.+)$/, a => `${text('Stay', 'Gisting')} · ${t(a)}`],
    [/^(.+) · UTC\+0 · 約值$/, a => `${t(a)} · UTC+0 · ${text('approx.', 'u.þ.b.')}`],
    [/^已安排 · (.+)$/, a => `${text('Planned', 'Á dagskrá')} · ${t(a)}`],
    [/^已完成 (.+)$/, a => `${text('Done', 'Lokið')} ${a}`],
    [/^約 ([\d–]+) 公里 · ([\d.–]+) 小時$/, (a, b) => `${text('About', 'Um')} ${a} km · ${num(b)} ${text('hours', 'klst.')}`],
    [/^日照約 ([\d.]+) 小時，其餘約 ([\d.]+) 小時$/, (a, b) => text(`About ${a} h of daylight, ${b} h without`, `Um ${num(a)} klst. dagsbirta, ${num(b)} klst. án hennar`)],
    [/^([\d.]+) 小時$/, a => `${num(a)} ${text('h', 'klst.')}`],
    [/^(\d+) ?月$/, a => MONTHS[lang][a - 1]],
    [/^(\d+)月：(.+)$/, (a, b) => `${MONTHS[lang][a - 1]}: ${t(b)}`],
    [/^搜尋：(.+)$/, a => `${text('Search', 'Leit')}: ${a}`],
    [/^(南岸|東部|北部|斯奈山) (\d+) 晚$/, (a, b) => `${REGION[a][lang === 'en' ? 0 : 1]} ${b} ${text('nights', 'nætur')}`],
    [/^第 (\d+) 天・(.+)｜小兔去冰島$/, (a, b) => `${text('Day', 'Dagur')} ${a} · ${t(b)} | ${t('小兔去冰島')}`],
    [/^分享第 (\d+) 天的連結$/, a => text(`Share the link to Day ${a}`, `Deila tengli á dag ${a}`)],
    [/^(總覽|航班|行程|預算|準備|活動|挪威)(分頁|內容)$/, a => t(a)]
  ];

  function t(source) {
    if (lang === 'zh') return source;
    const hit = I18N_TEXT[source];
    if (hit) return hit[lang === 'en' ? 0 : 1];
    for (const [pattern, build] of RULES) {
      const match = source.match(pattern);
      if (match) return build(...match.slice(1));
    }
    if (/^[NT$\d.,–−+ °C-]+$/.test(source)) return num(source);
    if (!HAN.test(source) && FULL.test(source)) return source.replace(/／/g, ' / ').replace(/＋/g, ' + ').replace(/：/g, ': ').replace(/、|，/g, ', ').replace(/。/g, '. ').replace(/（/g, ' (').replace(/）/g, ')');
    return source;
  }

  // 保留原文的頭尾空白；譯文以標點開頭時不留空白
  function convert(raw) {
    const key = raw.replace(/\s+/g, ' ').trim();
    if (!key || lang === 'zh') return raw;
    const out = t(key);
    if (out === key) return raw;
    return (/^\s/.test(raw) && !/^[.,]/.test(out) ? ' ' : '') + out + (/\s$/.test(raw) ? ' ' : '');
  }

  const seen = new WeakMap(); // 節點 → { 欄位: [原文, 目前顯示] }
  function swap(node, field, value, write) {
    if (value === null) return;
    let record = seen.get(node);
    if (!record) seen.set(node, record = {});
    const source = record[field] && record[field][1] === value ? record[field][0] : value;
    const out = convert(source);
    record[field] = [source, out];
    if (out !== value) write(out);
  }
  const skip = element => !element || element.closest('script, style, [data-no-i18n]');
  function visit(node) {
    if (node.nodeType === 3) { if (!skip(node.parentElement)) swap(node, 'text', node.nodeValue, v => { node.nodeValue = v; }); return; }
    if (node.nodeType !== 1 || skip(node)) return;
    for (const a of ATTRS) if (node.hasAttribute(a)) swap(node, a, node.getAttribute(a), v => node.setAttribute(a, v));
    for (const child of node.childNodes) visit(child);
  }
  new MutationObserver(records => {
    if (lang === 'zh') return;
    for (const r of records) {
      if (r.type === 'childList') r.addedNodes.forEach(visit);
      else if (r.type === 'characterData') visit(r.target);
      else if (!skip(r.target)) swap(r.target, r.attributeName, r.target.getAttribute(r.attributeName), v => r.target.setAttribute(r.attributeName, v));
    }
  }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });

  // 搜尋：也比對目前語言的譯文，並容許省略重音（jokulsarlon → Jökulsárlón）
  const fold = s => s.toLocaleLowerCase().replace(/\u00ad/g, '').replace(/ð/g, 'd').replace(/þ/g, 'th').replace(/æ/g, 'ae').normalize('NFD').replace(/[̀-ͯ]/g, '');
  window.i18nText = t;
  window.i18nMatch = (parts, query) => fold(parts.map(p => t(String(p))).join(' ')).includes(fold(query));

  // 冰島文版改連官方冰島文頁面
  const LINKS = { 'https://umferdin.is/en': 'https://umferdin.is/', 'https://en.vedur.is/': 'https://www.vedur.is/' };

  // 語言選單
  const picker = document.createElement('div');
  picker.className = 'lang-switch';
  picker.dataset.noI18n = '';
  picker.innerHTML = `<button type="button" class="lang-button" aria-haspopup="menu" aria-expanded="false" aria-controls="lang-menu"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/></svg><span class="lang-name"></span><span class="lang-code"></span><svg class="lang-caret" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
    <div class="lang-menu" id="lang-menu" role="menu" aria-label="語言 / Language / Tungumál" hidden>${Object.entries(LANGS).map(([id, [name, code, tag]]) => `<button type="button" role="menuitemradio" tabindex="-1" data-lang="${id}" lang="${tag}"><span class="lang-dot" aria-hidden="true">${code}</span>${name}<svg class="lang-check" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg></button>`).join('')}</div>`;
  const toggle = picker.querySelector('.lang-button');
  const menu = picker.querySelector('.lang-menu');
  const items = [...menu.children];
  function openMenu(open, refocus) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) items.find(b => b.dataset.lang === lang).focus({ preventScroll: true });
    else if (refocus) toggle.focus({ preventScroll: true });
  }
  toggle.addEventListener('click', () => openMenu(menu.hidden));
  menu.addEventListener('click', event => {
    const item = event.target.closest('[data-lang]');
    if (!item) return;
    openMenu(false, true);
    setLang(item.dataset.lang, true);
  });
  picker.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.hidden) { openMenu(false, true); return; }
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    const edge = { Home: 0, End: items.length - 1 }[event.key];
    if (step === undefined && edge === undefined) return;
    if (menu.hidden) { if (step) { event.preventDefault(); openMenu(true); } return; }
    event.preventDefault();
    items[edge ?? (items.indexOf(document.activeElement) + step + items.length) % items.length].focus();
  });
  picker.addEventListener('focusout', event => { if (event.relatedTarget && !picker.contains(event.relatedTarget)) openMenu(false); });
  document.addEventListener('pointerdown', event => { if (!menu.hidden && !picker.contains(event.target)) openMenu(false); });
  document.querySelector('header .print-actions').before(picker);

  function setLang(next, save) {
    lang = LANGS[next] ? next : 'zh';
    items.forEach(b => b.setAttribute('aria-checked', String(b.dataset.lang === lang)));
    toggle.setAttribute('aria-label', `${LANGS[lang][0]} – ${{ zh: '切換語言', en: 'Change language', is: 'Skipta um tungumál' }[lang]}`);
    picker.querySelector('.lang-name').textContent = LANGS[lang][0];
    picker.querySelector('.lang-code').textContent = LANGS[lang][1];
    document.documentElement.lang = LANGS[lang][2];
    visit(document.documentElement);
    document.querySelectorAll('a[href]').forEach(a => {
      const base = a.dataset.href || a.getAttribute('href');
      if (LINKS[base]) { a.dataset.href = base; a.href = lang === 'is' ? LINKS[base] : base; }
    });
    if (dayQuery) render(selected);
    if (tourQuery) renderTourCategory(activeTourCategory);
    if (save) try { localStorage.setItem(KEY, lang); } catch {}
  }

  let saved = new URLSearchParams(location.search).get('lang');
  if (!LANGS[saved]) try { saved = localStorage.getItem(KEY); } catch {}
  setLang(saved);
})();
