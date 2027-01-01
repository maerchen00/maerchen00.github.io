/* ================================================================
   footnotes.js — 위키백과 스타일 각주: 호버 미리보기 + 클릭 이동
   의존: .footnotes 블록 안에 <p><sup>N</sup> ...본문...</p> 구조
================================================================ */
(function () {
  const fnList = document.querySelector('.footnotes');
  if (!fnList) return;

  let justNavigated = false;

  const fnMap = {};
  const fnParas = [];
  fnList.querySelectorAll('p').forEach(p => {
    const supEl = p.querySelector('sup');
    if (!supEl) return;
    const n = supEl.textContent.trim();
    p.id = 'fn' + n;
    p.tabIndex = -1;

    const clone = p.cloneNode(true);
    clone.querySelector('sup').remove();
    fnMap[n] = clone.innerHTML.trim();
    fnParas.push({ p, n });
  });

  const tooltip = document.createElement('div');
  tooltip.className = 'fn-tooltip';
  document.body.appendChild(tooltip);

  function showTooltip(a, n) {
    tooltip.innerHTML = fnMap[n];
    tooltip.classList.add('show');
    const r = a.getBoundingClientRect();
    tooltip.style.top = (r.bottom + window.scrollY + 6) + 'px';
    tooltip.style.left = (r.left + window.scrollX) + 'px';
    requestAnimationFrame(() => {
      const tw = tooltip.offsetWidth;
      const maxLeft = window.scrollX + document.documentElement.clientWidth - tw - 16;
      if (parseFloat(tooltip.style.left) > maxLeft) tooltip.style.left = maxLeft + 'px';
    });
  }
  function hideTooltip() { tooltip.classList.remove('show'); }

  // 같은 각주 번호가 본문에 여러 번 인용될 수 있으므로, id 중복을 피하기 위해
  // 되돌아갈 대표 위치(각주 번호가 가리킬 곳)는 첫 인용에만 부여한다.
  const fnRefs = {};
  document.querySelectorAll('article sup').forEach(sup => {
    if (sup.closest('.footnotes')) return;
    const n = sup.textContent.trim();
    if (!fnMap[n]) return;

    const a = document.createElement('a');
    a.href = '#fn' + n;
    if (!fnRefs[n]) a.id = 'fnref' + n;
    a.setAttribute('aria-label', '각주 ' + n);
    a.className = 'fn-ref';
    a.textContent = n;
    sup.replaceWith(a);
    if (!fnRefs[n]) fnRefs[n] = a;

    a.addEventListener('mouseenter', () => showTooltip(a, n));
    a.addEventListener('focus', () => { if (!justNavigated) showTooltip(a, n); });
    a.addEventListener('mouseleave', hideTooltip);
    a.addEventListener('blur', hideTooltip);
    a.addEventListener('click', e => {
      e.preventDefault(); hideTooltip();
      fnRefs[n] = a;                       // 각주 번호를 누르면 방금 누른 인용으로 돌아간다
      go(document.getElementById('fn' + n), '#fn' + n);
    });
  });

  // 본문에 인용되지 않은 각주(참고문헌 등)는 되돌아갈 곳이 없으므로 번호만 둔다
  fnParas.forEach(({ p, n }) => {
    if (!fnRefs[n]) return;
    const back = document.createElement('a');
    back.href = '#fnref' + n;
    back.className = 'fn-back';
    back.textContent = n;
    back.setAttribute('aria-label', '본문으로 돌아가기');
    back.addEventListener('click', e => { e.preventDefault(); hideTooltip(); go(fnRefs[n], '#fnref' + n); });
    p.querySelector('sup').replaceChildren(back);
  });

  function flash(el) {
    clearTimeout(el.flashTimer);
    el.classList.add('fn-flash');
    el.flashTimer = setTimeout(() => el.classList.remove('fn-flash'), 1600);
  }
  async function go(el, hash) {
    history.pushState(null, '', hash);
    await Site.jump(el, true);
    flash(el);
    justNavigated = true; el.focus({ preventScroll: true }); justNavigated = false;
  }
  // #fn3 같은 주소로 바로 들어온 경우
  const first = location.hash && document.getElementById(location.hash.slice(1));
  if (first && /^#fn/.test(location.hash)) addEventListener('load', () => { first.scrollIntoView({ block: 'center' }); flash(first); });
})();
