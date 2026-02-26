import { DATA } from './data.js';

const $ = (sel) => document.querySelector(sel);

const el = {
  shopSelect: $('#shopSelect'),

  shopName: $('#shopName'),
  shopTagline: $('#shopTagline'),
  shopBadges: $('#shopBadges'),
  reportPeriod: $('#reportPeriod'),
  shopRegion: $('#shopRegion'),
  shopCategory: $('#shopCategory'),
  shopSummary: $('#shopSummary'),
  keyInsights: $('#keyInsights'),

  kpiTraffic: $('#kpiTraffic'),
  kpiTrafficHint: $('#kpiTrafficHint'),
  kpiConversion: $('#kpiConversion'),
  kpiConversionHint: $('#kpiConversionHint'),
  kpiAbandonment: $('#kpiAbandonment'),
  kpiAbandonmentHint: $('#kpiAbandonmentHint'),
  kpiAOV: $('#kpiAOV'),
  kpiAOVHint: $('#kpiAOVHint'),
  kpiLCP: $('#kpiLCP'),
  kpiLCPHint: $('#kpiLCPHint'),
  kpiSatisfaction: $('#kpiSatisfaction'),
  kpiSatisfactionHint: $('#kpiSatisfactionHint'),

  feedbackList: $('#feedbackList'),
  recommendationsList: $('#recommendationsList'),

  funnelChart: $('#funnelChart'),
  conversionChart: $('#conversionChart'),
  deviceChart: $('#deviceChart'),
  dropoffChart: $('#dropoffChart'),
};

let charts = {
  funnel: null,
  conversion: null,
  device: null,
  dropoff: null,
};

function formatInt(n) {
  return new Intl.NumberFormat('sr-RS').format(n);
}
function formatPct(n) {
  return `${n.toFixed(1)}%`;
}
function formatMs(n) {
  return `${formatInt(n)} ms`;
}
function formatEur(n) {
  return new Intl.NumberFormat('sr-RS', {
    style: 'currency',
    currency: 'EUR',
  }).format(n);
}

function toneToPill(tone) {
  if (tone === 'good') return 'pill pill--good';
  if (tone === 'warn') return 'pill pill--warn';
  return 'pill pill--bad';
}
function impactToTone(impact) {
  if (impact === 'high') return 'good';
  if (impact === 'medium') return 'warn';
  return 'bad';
}
function effortToTone(effort) {
  if (effort === 'low') return 'good';
  if (effort === 'medium') return 'warn';
  return 'bad';
}
function npsTone(nps) {
  if (nps >= 30) return 'good';
  if (nps >= 10) return 'warn';
  return 'bad';
}
function lcpTone(ms) {
  if (ms <= 2000) return 'good';
  if (ms <= 3000) return 'warn';
  return 'bad';
}
function abandonmentTone(pct) {
  if (pct <= 55) return 'good';
  if (pct <= 65) return 'warn';
  return 'bad';
}
function conversionTone(pct) {
  if (pct >= 3.0) return 'good';
  if (pct >= 1.8) return 'warn';
  return 'bad';
}

function destroyCharts() {
  Object.values(charts).forEach((c) => c?.destroy?.());
  charts = { funnel: null, conversion: null, device: null, dropoff: null };
}

function renderShopOptions() {
  el.shopSelect.innerHTML = '';
  for (const s of DATA.shops) {
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = s.name;
    el.shopSelect.appendChild(opt);
  }
}

function renderHeader(shop) {
  el.shopName.textContent = shop.name;
  el.shopTagline.textContent = shop.tagline;
  el.reportPeriod.textContent = `Period: ${DATA.reportPeriod}`;
  el.shopRegion.textContent = `Region: ${shop.region}`;
  el.shopCategory.textContent = `Kategorija: ${shop.category}`;

  el.shopBadges.innerHTML = '';
  for (const b of shop.badges) {
    const span = document.createElement('span');
    span.className = `badge badge--${b.tone}`;
    span.innerHTML = `<i class="fa-solid ${b.icon}"></i><span>${b.label}</span>`;
    el.shopBadges.appendChild(span);
  }

  el.shopSummary.textContent = shop.summary;

  el.keyInsights.innerHTML = '';
  for (const text of shop.insights) {
    const row = document.createElement('div');
    row.className = 'mini-item';
    row.innerHTML = `<i class="fa-solid fa-check"></i><div>${escapeHtml(text)}</div>`;
    el.keyInsights.appendChild(row);
  }
}

function renderKpis(shop) {
  const m = shop.metrics;

  el.kpiTraffic.textContent = formatInt(m.trafficMonthly);
  el.kpiTrafficHint.textContent = `Bounce: ${formatPct(m.bounceRate)}`;

  el.kpiConversion.textContent = formatPct(m.conversionRate);
  el.kpiConversionHint.textContent = `Trend: ${m.conversionTrend.at(-1).toFixed(1)}% (poslednji mesec)`;

  el.kpiAbandonment.textContent = formatPct(m.cartAbandonmentRate);
  el.kpiAbandonmentHint.textContent = `Checkout completion: ${formatPct(m.checkoutCompletionRate)}`;

  el.kpiAOV.textContent = formatEur(m.aovEur);
  el.kpiAOVHint.textContent = `Procena: ${formatEur(m.aovEur * (m.conversionRate / 100) * (m.trafficMonthly / 1000))} / 1000 poseta`;

  el.kpiLCP.textContent = formatMs(m.lcpMs);
  el.kpiLCPHint.textContent = `Kvalitet: ${lcpTone(m.lcpMs).toUpperCase()}`;

  el.kpiSatisfaction.textContent = `${m.csat.toFixed(1)} / 5 • NPS ${m.nps}`;
  el.kpiSatisfactionHint.textContent = `NPS stanje: ${npsTone(m.nps).toUpperCase()}`;

  paintKpi(el.kpiConversion, conversionTone(m.conversionRate));
  paintKpi(el.kpiAbandonment, abandonmentTone(m.cartAbandonmentRate));
  paintKpi(el.kpiLCP, lcpTone(m.lcpMs));
  paintKpi(el.kpiSatisfaction, npsTone(m.nps));
}

function paintKpi(node, tone) {
  node.style.color =
    tone === 'good'
      ? 'var(--good)'
      : tone === 'warn'
        ? 'var(--warn)'
        : 'var(--bad)';
}

function renderLists(shop) {
  el.feedbackList.innerHTML = '';
  for (const f of shop.feedback) {
    const item = document.createElement('div');
    item.className = 'item';
    item.innerHTML = `
      <div class="item__top">
        <div class="item__title">
          <i class="fa-solid ${f.sentiment === 'good' ? 'fa-face-smile' : f.sentiment === 'warn' ? 'fa-face-meh' : 'fa-face-frown'}"></i>
          <span>${escapeHtml(f.title)}</span>
        </div>
        <div class="item__meta">
          <span class="${toneToPill(f.sentiment)}">${f.frequency}</span>
        </div>
      </div>
      <p>“${escapeHtml(f.quote)}”</p>
      <div class="item__small">
        <span><i class="fa-solid fa-bullhorn"></i> Kanal: ${escapeHtml(f.channel)}</span>
        <span><i class="fa-solid fa-user"></i> Persona: ${escapeHtml(f.persona)}</span>
      </div>
    `;
    el.feedbackList.appendChild(item);
  }

  el.recommendationsList.innerHTML = '';
  for (const r of shop.recommendations) {
    const impactTone = impactToTone(r.impact);
    const effortTone = effortToTone(r.effort);

    const item = document.createElement('div');
    item.className = 'item';
    item.innerHTML = `
      <div class="item__top">
        <div class="item__title">
          <i class="fa-solid fa-wand-magic-sparkles"></i>
          <span>${escapeHtml(r.title)}</span>
        </div>
        <div class="item__meta">
          <span class="${toneToPill(impactTone)}">Impact: ${escapeHtml(r.impact)}</span>
          <span class="${toneToPill(effortTone)}">Effort: ${escapeHtml(r.effort)}</span>
        </div>
      </div>
      <p><strong>Zašto:</strong> ${escapeHtml(r.why)}</p>
      <p><strong>Kako:</strong> ${escapeHtml(r.how)}</p>
      <div class="item__small">
        <span><i class="fa-solid fa-bullseye"></i> Target: ${escapeHtml(r.metricTarget)}</span>
      </div>
    `;
    el.recommendationsList.appendChild(item);
  }
}

function renderCharts(shop) {
  destroyCharts();

  const m = shop.metrics;

  // Funnel (bar)
  charts.funnel = new Chart(el.funnelChart, {
    type: 'bar',
    data: {
      labels: m.funnel.map((x) => x.step),
      datasets: [
        {
          label: 'Korisnici',
          data: m.funnel.map((x) => x.value),
          borderWidth: 1,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: { label: (ctx) => ` ${formatInt(ctx.raw)} korisnika` },
        },
      },
      scales: { y: { ticks: { callback: (v) => formatInt(v) } } },
    },
  });

  // Conversion trend (line)
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'Maj',
    'Jun',
    'Jul',
    'Avg',
    'Sep',
    'Okt',
    'Nov',
    'Dec',
  ];
  charts.conversion = new Chart(el.conversionChart, {
    type: 'line',
    data: {
      labels: months,
      datasets: [
        {
          label: 'Konverzija (%)',
          data: m.conversionTrend,
          tension: 0.25,
          fill: false,
          pointRadius: 3,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (ctx) => ` ${ctx.raw.toFixed(1)}%` } },
      },
      scales: { y: { ticks: { callback: (v) => `${v}%` } } },
    },
  });

  // Device share (doughnut)
  charts.device = new Chart(el.deviceChart, {
    type: 'doughnut',
    data: {
      labels: ['Mobile', 'Desktop', 'Tablet'],
      datasets: [
        {
          data: [
            m.deviceShare.mobile,
            m.deviceShare.desktop,
            m.deviceShare.tablet,
          ],
          borderWidth: 1,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom' },
        tooltip: {
          callbacks: { label: (ctx) => ` ${ctx.label}: ${ctx.raw}%` },
        },
      },
    },
  });

  // Drop-off reasons (bar horizontal)
  charts.dropoff = new Chart(el.dropoffChart, {
    type: 'bar',
    data: {
      labels: m.dropoffReasons.map((x) => x.label),
      datasets: [
        {
          label: 'Udeo (%)',
          data: m.dropoffReasons.map((x) => x.value),
          borderWidth: 1,
        },
      ],
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (ctx) => ` ${ctx.raw}%` } },
      },
      scales: { x: { ticks: { callback: (v) => `${v}%` }, max: 40 } },
    },
  });
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function setShopById(id) {
  const shop = DATA.shops.find((s) => s.id === id) ?? DATA.shops[0];
  el.shopSelect.value = shop.id;

  renderHeader(shop);
  renderKpis(shop);
  renderCharts(shop);
  renderLists(shop);
}

function init() {
  renderShopOptions();
  setShopById(DATA.shops[0].id);

  el.shopSelect.addEventListener('change', (e) => {
    setShopById(e.target.value);
  });
}

init();
