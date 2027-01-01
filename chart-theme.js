/* ================================================================
   chart-theme.js — 모든 Chart.js 그림의 공통 모양
   chart.umd.min.js 바로 다음에 불러온다. 글마다 색만 정하면
   글꼴, 눈금선, 범례, 말풍선은 여기서 통일한다.
================================================================ */
(function () {
  const Base = window.Chart, FONT = "'Pretendard Variable', Pretendard, 'Noto Sans KR', sans-serif";
  const D = Base.defaults;
  D.font.family = FONT; D.font.size = 12.5; D.color = '#59616e'; D.borderColor = '#e8eaee';
  D.maintainAspectRatio = true;
  const size = n => Math.max(12, Math.min(13.5, (n || 11) + 2));

  function tune(cfg) {
    const o = cfg.options = cfg.options || {}, pl = o.plugins = o.plugins || {};
    Object.values(o.scales || {}).forEach(s => {
      const dense = s.ticks && s.ticks.font && s.ticks.font.size < 8;
      s.ticks = { ...s.ticks, color: '#59616e', padding: 6, font: { family: FONT, size: dense ? 9.5 : 12 } };
      if (s.title) s.title = { ...s.title, color: '#59616e', font: { family: FONT, size: size(s.title.font && s.title.font.size), weight: 500 } };
      s.border = { ...s.border, display: false };
    });
    const sc = o.scales || {};
    if (sc.x) {
      const scatter = cfg.type === 'scatter' || cfg.type === 'bubble' || o.indexAxis === 'y';
      sc.x.grid = { ...sc.x.grid, color: '#eceef2', display: scatter };
      if (!scatter) sc.x.border = { display: true, color: '#aab1bd' };
      if (sc.x.ticks.maxRotation === undefined) sc.x.ticks.maxRotation = 0;
      if (sc.x.ticks.autoSkipPadding === undefined) sc.x.ticks.autoSkipPadding = 14;
    }
    ['y', 'y2'].forEach(k => { if (sc[k] && !(k === 'y2')) sc[k].grid = { ...sc[k].grid, color: '#eceef2', display: o.indexAxis !== 'y' }; });
    if (pl.legend && pl.legend.display !== false) {
      const l = pl.legend.labels || {};
      const bar = cfg.type === 'bar';
      pl.legend = { ...pl.legend, align: 'start', labels: { ...l, color: '#3d444f', usePointStyle: true, pointStyle: bar ? 'rectRounded' : 'line', boxWidth: bar ? 10 : 24, padding: 14, font: { family: FONT, size: 13 } } };
    }
    pl.tooltip = { ...pl.tooltip, backgroundColor: '#1b1e23', padding: 10, cornerRadius: 8, boxPadding: 4, titleFont: { family: FONT, size: 13 }, bodyFont: { family: FONT, size: 13 } };
    (cfg.data && cfg.data.datasets || []).forEach(d => { if ((d.type || cfg.type) === 'bar' && d.borderRadius === undefined) d.borderRadius = 3; });
    return cfg;
  }
  // 범례와 그림 사이 여백
  Base.register({ id: 'legendGap', beforeInit(c) {
    if (!c.legend) return;
    const fit = c.legend.fit;
    c.legend.fit = function () { fit.call(this); if (this.options.display) this.height += 8; };
  } });
  class Themed extends Base { constructor(ctx, cfg) { super(ctx, tune(cfg)); } }
  window.Chart = Themed;
  // 웹폰트가 늦게 도착하면 글자 폭을 다시 잰다.
  if (document.fonts) document.fonts.ready.then(() => Object.values(Base.instances).forEach(c => c.update('none')));
})();

/* 지수가 20일 이동평균을 밑돈 구간(값이 음수인 날짜)을 옅은 붉은 띠로 칠한다 */
window.belowBand = v => ({
  id: 'belowBand',
  beforeDraw({ ctx, chartArea: a, scales: { x } }) {
    if (!a) return;
    const half = (x.getPixelForValue(1) - x.getPixelForValue(0)) / 2;
    ctx.save(); ctx.fillStyle = 'rgba(194,52,52,.13)';
    for (let i = 0; i < v.length; i++) {
      if (v[i] >= 0) continue;
      let j = i; while (v[j + 1] < 0) j++;
      const l = Math.max(a.left, x.getPixelForValue(i) - half), r = Math.min(a.right, x.getPixelForValue(j) + half);
      ctx.fillRect(l, a.top, r - l, a.bottom - a.top); i = j;
    }
    ctx.restore();
  }
});
