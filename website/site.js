(() => {
  'use strict';
  const button = document.querySelector('#language');
  const translated = [...document.querySelectorAll('[data-zh]')];
  const images = [...document.querySelectorAll('[data-alt-zh]')];
  for (const el of translated) el.dataset.en = el.textContent;
  for (const el of images) el.dataset.altEn = el.alt;
  const requested = new URLSearchParams(location.search).get('lang');
  let lang = requested === 'zh' ? 'zh' : 'en';
  let playing = false;
  const player = document.querySelector('#recording-player');
  const play = document.querySelector('#toggle-demo');
  function recordingLabel() {
    play.textContent = playing ? (lang === 'zh' ? '停止操作演示' : 'Stop the walkthrough') : (lang === 'zh' ? '播放操作演示' : 'Play the walkthrough');
    play.setAttribute('aria-expanded', String(playing));
  }
  function translate() {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    for (const el of translated) el.textContent = el.dataset[lang];
    for (const el of images) el.alt = lang === 'zh' ? el.dataset.altZh : el.dataset.altEn;
    document.querySelectorAll('[data-demo]').forEach(el => { el.href = 'app.html?lang=' + lang + '#demo'; });
    document.title = lang === 'zh' ? 'LabelDelta — 离线检查与标注返工复核' : 'LabelDelta — Review COCO & YOLO annotation changes';
    button.textContent = lang === 'zh' ? 'English' : '中文';
    button.setAttribute('aria-label', lang === 'zh' ? 'Switch to English' : '切换到中文');
    recordingLabel();
  }
  button.hidden = play.hidden = false;
  button.addEventListener('click', () => {
    lang = lang === 'zh' ? 'en' : 'zh';
    const url = new URL(location.href); url.searchParams.set('lang', lang);
    // Static local previews may not allow replacing the URL; translation still works.
    try { history.replaceState(null, '', url); } catch (_) {}
    translate();
  });
  play.addEventListener('click', () => {
    playing = !playing; player.hidden = !playing;
    const image = document.querySelector('#recording-image');
    if (playing) image.src = 'assets/demo.gif';
    else image.removeAttribute('src');
    recordingLabel();
  });
  translate();
})();
