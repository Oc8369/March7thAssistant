// 官网和文档站共用访客当地日期，与客户端 utils/christmas.py 一致。
(function () {
  'use strict';

  function isChristmas(date) {
    return date.getMonth() === 11 && date.getDate() >= 24 && date.getDate() < 28;
  }

  function nextMidnight(date) {
    const next = new Date(date);
    next.setHours(24, 0, 0, 0);
    return next;
  }

  const art = document.querySelector('.hero .art');
  const dark = window.matchMedia('(prefers-color-scheme: dark)');
  const root = document.documentElement;
  let timer, image, observer;
  let currentSrc = '';

  function hang(ornament) {
    const toast = art.querySelector('.toast');
    const run = art.querySelector('.run');
    // 两张卡片会随屏宽和文字换行改变高度。挂绳接在上卡底边，空隙不足时只保留底色。
    function place() {
      const top = toast.getBoundingClientRect().bottom;
      const gap = run.getBoundingClientRect().top - top - 10;
      const width = Math.min(95, art.clientWidth * 0.2, gap * ornament.naturalWidth / ornament.naturalHeight);
      ornament.hidden = width < 43;
      art.classList.toggle('has-ornament', !ornament.hidden);
      ornament.style.width = Math.max(0, width) + 'px';
      ornament.style.top = (top - art.getBoundingClientRect().top) + 'px';
    }
    ornament.className = 'ornament';
    ornament.alt = '';
    art.appendChild(ornament);
    place();
    observer = new ResizeObserver(place);
    [art, toast, run].forEach(el => observer.observe(el));
  }

  function refresh() {
    const now = new Date();
    clearTimeout(timer);
    // 除本地零点外，每分钟校正一次前台改时或切换时区。
    timer = setTimeout(refresh, Math.min(60000, nextMidnight(now) - now));
    const active = isChristmas(now);
    const file = art ? (dark.matches ? 'dark' : 'light') + '-ornament.webp' : 'notification.png';
    const src = active ? '/assets/app/images/christmas/' + file + '?v=1' : '';
    if (src === currentSrc) return;
    currentSrc = src;

    if (observer) observer.disconnect();
    observer = null;
    if (image) image.remove();
    image = null;
    if (art) {
      art.classList.remove('has-ornament');
      art.classList.toggle('christmas', active);
    } else {
      root.style.removeProperty('--christmas-avatar');
    }
    if (!active || (art && !window.ResizeObserver)) return;

    // 先加载再显示。缺图时保留日常头像或星光，切换后忽略旧请求。
    const candidate = new Image();
    image = candidate;
    candidate.onload = function () {
      if (image !== candidate) return;
      if (!isChristmas(new Date())) return refresh();
      if (art) hang(candidate);
      else root.style.setProperty('--christmas-avatar', 'url("' + src + '")');
    };
    candidate.src = src;
  }

  window.addEventListener('pageshow', refresh);
  window.addEventListener('focus', refresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  if (art && dark.addEventListener) dark.addEventListener('change', refresh);
  refresh();
})();
