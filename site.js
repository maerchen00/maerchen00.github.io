/* ================================================================
   site.js — 사이드바, 글 목록, 태그 필터, 이전·다음 글
   글 정보는 전부 posts.js에서 읽는다. 새 글은 posts.js에 한 항목만 추가하면 된다.
================================================================ */
(function () {
  const ROOT = document.currentScript.src.replace(/site\.js.*$/, '');
  const { POSTS, SERIES, CATS } = window.BLOG;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const byId = id => POSTS.find(p => p.id === id);
  const link = p => ROOT + p.url;
  const home = q => ROOT + 'index.html' + (q || '');
  const date = p => p.date.replace('. ', '년 ') + '월';
  const enc = encodeURIComponent;

  const allTags = {};
  POSTS.forEach(p => p.tags.forEach(t => allTags[t] = (allTags[t] || 0) + 1));
  const tagNames = Object.keys(allTags).sort((a, b) => allTags[b] - allTags[a] || a.localeCompare(b, 'ko'));

  const tag = t => `<a class="tag" data-tag="${t}" href="${home('?t=' + enc(t))}">#${t}</a>`;
  const tags = p => `<div class="tg">${p.tags.map(tag).join('')}</div>`;
  const meta = p => `<div class="mt"><b>${CATS[p.cat]}</b><span>${date(p)}</span><span>${p.len}</span></div>`;
  const thumb = p => `<span class="th${p.cat === 'Club' ? ' pg' : ''}"><img src="${ROOT}thumbs/${p.id}.jpg" alt="" width="720" height="450" loading="lazy"></span>`;

  /* ── 사이드바 ── */
  function menu() {
    const cats = `<a data-cat="" href="${home()}">전체 글 <span>${POSTS.length}</span></a>` + Object.entries(CATS).map(([k, v]) =>
      `<a data-cat="${k}" href="${home('?c=' + k)}">${v} <span>${POSTS.filter(p => p.cat === k).length}</span></a>`).join('');
    const ser = SERIES.map(s => `<a data-ser="${s.name}" href="${home('?s=' + enc(s.name))}">${s.name} <span>${s.posts.length}/${s.posts.length + s.plan.length}</span></a>`).join('');
    return `<p>경제학·금융·수학·컴퓨터과학 에세이</p>
      <div class="lk"><a href="https://github.com/maerchen00" target="_blank" rel="noopener">GitHub</a><a href="${ROOT}feed.xml">RSS</a><a href="#" class="mail">이메일</a></div>
      <h2>카테고리</h2><nav class="ct" aria-label="카테고리">${cats}</nav>
      <h2>시리즈</h2><nav class="sr" aria-label="시리즈">${ser}</nav>
      <h2>태그</h2><div class="tg">${tagNames.map(tag).join('')}</div>`;
  }
  function sidebar() {
    $('#sd').innerHTML = `<div class="sd-in"><div class="dk"><a href="${home()}"><span class="av" aria-hidden="true">무</span><span class="nm">무제</span></a>${menu()}</div>
      <details class="mn"><summary><a href="${home()}">무제</a><span>메뉴</span></summary><div>${menu()}</div></details></div>`;
  }
  // 메일 주소는 수집 봇이 긁지 못하게 클릭할 때 조립한다. 첫 클릭은 복사, 두 번째는 메일 앱.
  document.addEventListener('click', e => {
    const m = e.target.closest('.mail'); if (!m) return;
    e.preventDefault();
    const a = ['maerchen00', 'gmail.com'].join('@');
    if (m.dataset.ok) { location.href = 'mailto:' + a; return; }
    if (navigator.clipboard) navigator.clipboard.writeText(a).then(() => { m.textContent = '주소 복사됨'; }, () => { m.textContent = a; });
    else m.textContent = a;
    m.dataset.ok = 1;
  });

  /* ── 홈: 목록과 필터 ── */
  function list() {
    $('#list').innerHTML = POSTS.map(p => `<div class="po" data-id="${p.id}"><div><article class="c-${p.cat}"><div class="bd"><div class="hd">${meta(p)}<h2><a href="${link(p)}">${p.title}</a></h2></div><p>${p.desc}</p>${tags(p)}</div><a class="ta" href="${link(p)}" tabindex="-1" aria-hidden="true">${thumb(p)}</a></article></div></div>`).join('')
      // 시리즈를 골랐을 때만 보이는 예정 글
      + SERIES.map(s => s.plan.map((t, i) => `<div class="po soon hide" data-id="${s.name}/${s.posts.length + i + 1}"><article><div class="bd"><div class="hd"><div class="mt" data-no="${s.posts.length + i + 1}편"><span>예정</span></div><h2>${t}</h2></div></div></article></div>`).join('')).join('');

    const F = { c: '', s: '', t: [], q: '' };
    const read = () => {
      const u = new URLSearchParams(location.search);
      F.c = CATS[u.get('c')] ? u.get('c') : '';
      F.s = SERIES.some(s => s.name === u.get('s')) ? u.get('s') : '';
      F.t = (u.get('t') || '').split(',').filter(t => allTags[t]);
      F.q = u.get('q') || '';
    };
    const text = {};
    POSTS.forEach(p => text[p.id] = [p.title, p.desc, CATS[p.cat], ...p.tags].join(' ').toLowerCase());
    const hit = (p, t) => (!F.c || p.cat === F.c) && (!F.s || SERIES.find(s => s.name === F.s).posts.includes(p.id))
      && t.every(x => p.tags.includes(x)) && F.q.toLowerCase().split(/\s+/).every(w => text[p.id].includes(w));
    const cur = (el, on) => on ? el.setAttribute('aria-current', 'true') : el.removeAttribute('aria-current');

    /* 목록 전환: 빠질 글이 흐려지고, 남는 글은 새 자리로 미끄러지고, 들어올 글이 떠오른다 */
    const EASE = 'cubic-bezier(.3,.7,.2,1)';
    let run = 0;
    // 시리즈에서는 1편부터 순서대로, 나머지는 최신순
    const order = () => {
      const s = SERIES.find(s => s.name === F.s);
      $$('.po:not(.soon)').forEach(el => {
        const n = s ? s.posts.indexOf(el.dataset.id) + 1 : 0, m = el.querySelector('.mt');
        el.style.order = n || ''; n ? m.dataset.no = n + '편' : delete m.dataset.no;
      });
      $$('.soon').forEach(el => el.style.order = el.dataset.id.split('/').pop());
    };
    async function swap(show, animate, toTop) {
      const me = ++run, els = $$('.po'), on = el => el.classList.contains('soon') ? !!plan && el.dataset.id.startsWith(plan) : show.some(p => p.id === el.dataset.id);
      const none = $('#none'), plan = F.s && !F.t.length && !F.q ? F.s + '/' : null;
      if (animate) {
        const out = els.filter(el => !el.classList.contains('hide') && !on(el));
        out.forEach(el => el.animate({ opacity: [getComputedStyle(el).opacity, 0] }, { duration: 150, easing: 'ease-out', fill: 'forwards' }));
        if (out.length) await new Promise(r => setTimeout(r, 150));
        if (me !== run) return;
      }
      const was = new Map(els.filter(el => !el.classList.contains('hide')).map(el => [el, el.getBoundingClientRect().top]));
      els.forEach(el => { el.getAnimations().forEach(a => a.cancel()); el.classList.toggle('hide', !on(el)); });
      order();
      none.hidden = show.length > 0;
      if (toTop && scrollY > 160) scrollTo({ top: 0, behavior: 'instant' });
      if (!animate) return;
      if (!show.length) none.animate({ opacity: [0, 1] }, { duration: 250 });
      let k = 0;
      els.filter(on).sort((a, b) => a.style.order - b.style.order).forEach(el => {
        const top = el.getBoundingClientRect().top;
        if (top > innerHeight + 200) return;
        const dy = was.has(el) ? was.get(el) - top : null;
        if (dy !== null && Math.abs(dy) < 1) return;
        if (dy !== null && Math.abs(dy) < innerHeight) el.animate({ transform: [`translateY(${dy}px)`, 'none'] }, { duration: 420, easing: EASE });
        else el.animate({ opacity: [0, 1], transform: ['translateY(14px)', 'none'] }, { duration: 340, delay: 35 * Math.min(k++, 5), easing: EASE, fill: 'backwards' });
      });
    }

    let chips = [];
    function apply(animate, toTop) {
      const show = POSTS.filter(p => hit(p, F.t));
      swap(show, animate, toTop);
      $$('[data-cat]').forEach(el => cur(el, el.dataset.cat === F.c && !(el.dataset.cat === '' && (F.s || F.t.length))));
      $$('[data-ser]').forEach(el => cur(el, el.dataset.ser === F.s));
      $$('.tag[data-tag]').forEach(el => {
        const t = el.dataset.tag, on = F.t.includes(t);
        cur(el, on);
        if (el.closest('.sd')) el.classList.toggle('off', !on && !POSTS.some(p => hit(p, [...F.t, t])));
      });
      const h = `${F.s ? F.s + ' 시리즈' : F.c ? CATS[F.c] : F.t.length || F.q ? '찾은 글' : '전체 글'} <span>${show.length}${F.s && !F.t.length && !F.q ? '/' + (show.length + SERIES.find(s => s.name === F.s).plan.length) : ''}</span>`;
      if ($('#lh').innerHTML !== h) {
        $('#lh').innerHTML = h;
        if (animate) $('#lh').animate({ opacity: [0, 1] }, { duration: 300, easing: 'ease' });
      }
      $('#fl').classList.toggle('on', !!F.t.length);
      if (F.t.length) $('#fl > div').innerHTML = F.t.map(t => `<button type="button"${chips.includes(t) ? '' : ' class="new"'} data-tag="${t}" aria-label="${t} 태그 빼기">#${t} ×</button>`).join('') + '<button type="button" class="clr">모두 지우기</button>';
      chips = F.t;
      const u = new URLSearchParams();
      if (F.c) u.set('c', F.c); if (F.s) u.set('s', F.s); if (F.t.length) u.set('t', F.t.join(',')); if (F.q) u.set('q', F.q);
      const q = decodeURIComponent(u.toString().replace(/\+/g, '%20'));
      history.replaceState(null, '', location.pathname + (q ? '?' + q : ''));
    }
    document.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      const el = e.target.closest('[data-tag],[data-cat],[data-ser],.clr'); if (!el) return;
      e.preventDefault();
      if (el.classList.contains('clr')) F.t = [];
      else if (el.dataset.tag) F.t = F.t.includes(el.dataset.tag) ? F.t.filter(t => t !== el.dataset.tag) : [...F.t, el.dataset.tag];
      else {
        // 카테고리와 시리즈는 하나만 고른다. 고르면 태그 선택은 비운다.
        const s = el.dataset.ser || '';
        F.s = s && s !== F.s ? s : ''; F.c = el.dataset.cat || ''; F.t = []; F.q = ''; $('#q').value = '';
        const d = el.closest('details'); if (d) d.open = false;
      }
      apply(true, true);
    });
    $('#q').addEventListener('input', e => { F.q = e.target.value.trim(); apply(true); });
    read(); $('#q').value = F.q; apply(false);
  }

  /* ── 글 안에서 이동 ──
     가까운 곳은 부드럽게 스크롤하고, 먼 곳은 본문을 잠깐 흐렸다가 도착 지점에서 다시 띄운다.
     이동하는 동안에는 목차 표시를 고정해 중간 장들이 펼쳐졌다 접히지 않게 한다. */
  let jumping = 0, seq = 0;
  async function jump(el, center) {
    const id = jumping = ++seq, r = el.getBoundingClientRect(), box = $('.mi > div');
    const y = Math.max(0, Math.min(scrollY + r.top - (center ? (innerHeight - r.height) / 2 : 28), document.documentElement.scrollHeight - innerHeight));
    const far = Math.abs(y - scrollY) > innerHeight * 1.5 || matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (far) {
      box.animate({ opacity: [1, 0] }, { duration: 130, easing: 'ease-in', fill: 'forwards' });
      await new Promise(res => setTimeout(res, 130));
      if (id !== jumping) return;
      scrollTo({ top: y, behavior: 'instant' });
      box.getAnimations().forEach(a => a.cancel());
      box.animate({ opacity: [0, 1] }, { duration: 260, easing: 'ease-out' });
    } else {
      scrollTo({ top: y, behavior: 'smooth' });
      await new Promise(res => { let p = -1, n = 0; const t = setInterval(() => { if (scrollY === p || ++n > 25) { clearInterval(t); res(); } p = scrollY; }, 60); });
    }
    await new Promise(res => setTimeout(res, 60));
    if (id === jumping) { jumping = 0; }
  }

  /* ── 글: 머리말, 시리즈, 목차, 마무리 ── */
  const me = () => byId(document.body.dataset.post);
  function head() {
    const p = me(), h = $('.ph');
    h.classList.add('c-' + p.cat);
    h.insertAdjacentHTML('afterbegin', meta(p)); h.insertAdjacentHTML('beforeend', tags(p));
    const s = SERIES.find(s => s.posts.includes(p.id));
    if (s && s.posts.length + s.plan.length > 1) h.insertAdjacentHTML('afterend', `<div class="sb"><b>${s.name} 시리즈</b><ol>${s.posts.map(id => id === p.id
      ? `<li class="me" aria-current="page">${p.title}</li>` : `<li><a href="${link(byId(id))}">${byId(id).title}</a></li>`).join('')}${s.plan.map(t => `<li class="plan">${t} (예정)</li>`).join('')}</ol></div>`);
  }
  function foot() {
    const p = me(), i = POSTS.indexOf(p), nx = POSTS[i - 1], pv = POSTS[i + 1];
    const score = o => 3 * o.tags.filter(t => p.tags.includes(t)).length + (o.cat === p.cat);
    const rel = POSTS.filter(o => o !== p).map(o => [score(o), o]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(x => x[1]);
    $('#foot').innerHTML = `<nav class="pn" aria-label="이전 글, 다음 글">${pv ? `<a href="${link(pv)}"><small>이전 글</small>${pv.title}</a>` : ''}${nx ? `<a class="nx" href="${link(nx)}"><small>다음 글</small>${nx.title}</a>` : ''}</nav>
      <section class="rl"><h2>함께 읽을 글</h2><div>${rel.map(o => `<a href="${link(o)}">${thumb(o)}<strong>${o.title}</strong><small class="d">${date(o)}</small></a>`).join('')}</div></section>`;
    const items = $$('.toc a'), marks = items.map(a => document.getElementById(a.hash.slice(1))).filter(Boolean);
    const mark = id => {
      items.forEach(a => a.classList.toggle('on', a.hash === '#' + id));
      $$('.toc .subs').forEach(s => s.classList.toggle('open', !!s.querySelector('.on') || s.previousElementSibling.classList.contains('on')));
    };
    const spy = () => {
      if (jumping || !marks.length) return;
      let c = marks[0]; for (const m of marks) if (m.getBoundingClientRect().top < 140) c = m;
      mark(c.id);
    };
    addEventListener('scroll', spy, { passive: true }); spy();
    items.forEach(a => a.addEventListener('click', e => {
      const el = document.getElementById(a.hash.slice(1)); if (!el) return;
      e.preventDefault(); history.pushState(null, '', a.hash); mark(el.id); jump(el);
    }));
    $$('.report-page').forEach(im => im.addEventListener('click', () => window.open(im.src, '_blank')));
  }
  window.Site = { sidebar, list, head, foot, jump };
})();
