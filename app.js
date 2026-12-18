const models = [
  { id: 'yengil', name: 'Yengil', price: 4290000, range: 25, speed: 25, weight: 12.5, wheel: '8,5″', maxKg: 100, power: '350 Vt', charge: '4–5 soat', fold: 'ha, 3 soniyada', best: 'Metrogacha va qisqa yoʻllar uchun. Avtobusga koʻtarib chiqsa boʻladi.' },
  { id: 'shahar', name: 'Shahar', price: 6790000, range: 45, speed: 30, weight: 17, wheel: '10″', maxKg: 120, power: '500 Vt', charge: '6–7 soat', fold: 'ha', best: 'Har kuni ishga borib kelish uchun. Eng koʻp sotiladigan model.' },
  { id: 'kuchli', name: 'Kuchli', price: 11900000, range: 70, speed: 40, weight: 26, wheel: '11″, yoʻltanlamas', maxKg: 130, power: '2 × 800 Vt', charge: '8–9 soat', fold: 'ha, lekin ogʻir', best: 'Uzoq yoʻl, qiyaliklar va 100 kg dan ogʻir haydovchilar uchun.' }
];

const rows = [
  ['Narx', (m) => `<strong>${som(m.price)}</strong>`],
  ['Masofa', (m) => `${m.range} km gacha`],
  ['Tezlik', (m) => `${m.speed} km/soat`],
  ['Dvigatel', (m) => m.power],
  ['Ogʻirligi', (m) => `${String(m.weight).replace('.', ',')} kg`],
  ['Gʻildirak', (m) => m.wheel],
  ['Koʻtaradi', (m) => `${m.maxKg} kg gacha`],
  ['Quvvatlash', (m) => m.charge],
  ['Buklanadi', (m) => m.fold],
  ['Kimga', (m) => `<span class="best">${m.best}</span>`]
];

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
function som(n) { return (Math.round(n / 1000) * 1000).toLocaleString('ru-RU').replace(/\u00a0/g, ' ') + ' soʻm'; }

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3600);
}

function renderCompare() {
  const head = `<thead><tr><th></th>${models.map((m) => `<th><span class="m-name">${m.name}</span></th>`).join('')}</tr></thead>`;
  const body = rows.map(([label, f]) => `<tr><th scope="row">${label}</th>${models.map((m) => `<td>${f(m)}</td>`).join('')}</tr>`).join('');
  const foot = `<tr class="buy-row"><th></th>${models.map((m) => `<td><button class="btn btn-dark btn-sm" data-buy="${m.id}">Buyurtma</button></td>`).join('')}</tr>`;
  $('#compare').innerHTML = head + `<tbody>${body}${foot}</tbody>`;
}

// Real masofa: zavod raqami × 0,75 × vazn koeffitsienti × fasl
function realRange(m, kg, season) {
  const weightK = Math.min(1.1, 75 / kg) ** 0.8;
  return m.range * 0.75 * weightK * season;
}

function recalcRange() {
  const f = $('#rangeForm');
  const km = Number(f.elements.km.value);
  const kg = Number(f.elements.kg.value);
  const season = Number(f.querySelector('input[name="season"]:checked').value);
  const charge = f.elements.charge.checked;
  $('#kmVal').textContent = `${km} km`;
  $('#kgVal').textContent = `${kg} kg`;

  const need = charge ? km : km * 2;
  const fits = models.filter((m) => kg <= m.maxKg && realRange(m, kg, season) >= need * 1.15);
  const pick = fits[0];

  $('#rangeOut').innerHTML = models.map((m) => {
    const r = realRange(m, kg, season);
    const pct = Math.min(100, (need / r) * 100);
    const ok = kg <= m.maxKg && r >= need * 1.15;
    return `
      <div class="r-row ${m === pick ? 'pick' : ''} ${ok ? '' : 'no'}">
        <div class="r-top"><b>${m.name}</b><span>~${Math.round(r)} km real masofa</span></div>
        <div class="bar"><i style="width:${pct}%"></i></div>
        <small>${kg > m.maxKg ? 'Vazningiz uchun moʻljallanmagan' : ok ? `Yoʻlga batareyaning ${Math.round(pct)}% i ketadi` : 'Batareya yetmasligi mumkin'}</small>
      </div>`;
  }).join('') + `<p class="r-verdict">${pick
    ? `Sizga <b>${pick.name}</b> yetadi${pick.id !== 'kuchli' && fits.length > 1 ? ' — qimmatrogʻini olish shart emas' : ''}.`
    : 'Bunday masofaga hech bir model bir quvvatlashda yetmaydi. Ishda quvvatlash imkonini oʻylab koʻring.'}</p>`;
}

function recalcPay() {
  const f = $('#payForm');
  const m = models.find((x) => x.id === f.elements.model.value);
  const months = Number(f.querySelector('input[name="months"]:checked').value);
  const first = f.elements.first.checked;
  // Ustama: 3 oy — 8%, 6 oy — 15%, 12 oy — 28%; boshlangʻich toʻlovsiz +4%
  const markup = { 3: 0.08, 6: 0.15, 12: 0.28 }[months] + (first ? 0 : 0.04);
  const down = first ? m.price * 0.2 : 0;
  const rest = (m.price - down) * (1 + markup);
  $('#monthly').textContent = som(rest / months);
  $('#payTotal').textContent = som(rest + down);
  $('#payNote').textContent = first
    ? `Boshlangʻich toʻlov: ${som(down)}. Naqd narxdan ${som(rest + down - m.price)} qimmatroq.`
    : `Naqd narxdan ${som(rest - m.price)} qimmatroq. Mumkin boʻlsa, boshlangʻich toʻlov qiling.`;
}

function openModal(open, m) {
  if (m) $('#modalSummary').textContent = `${m.name} — ${som(m.price)}. Dubulgʻa chegirma bilan: 290 000 soʻm oʻrniga 190 000 soʻm.`;
  $('#modal').classList.toggle('open', open);
  $('#modal').setAttribute('aria-hidden', String(!open));
}

document.addEventListener('DOMContentLoaded', () => {
  renderCompare();
  $('#payModel').innerHTML = models.map((m, i) => `<option value="${m.id}" ${i === 1 ? 'selected' : ''}>${m.name} — ${som(m.price)}</option>`).join('');
  recalcRange();
  recalcPay();
  $('#rangeForm').addEventListener('input', recalcRange);
  $('#payForm').addEventListener('change', recalcPay);

  $('#compare').addEventListener('click', (e) => {
    const b = e.target.closest('[data-buy]');
    if (b) openModal(true, models.find((m) => m.id === b.dataset.buy));
  });
  $('#modalClose').addEventListener('click', () => openModal(false));
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') openModal(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') openModal(false); });

  $('#orderForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    const name = f.elements.name.value.trim();
    const digits = f.elements.phone.value.replace(/\D/g, '');
    const err = f.querySelector('.form-error');
    if (name.length < 2) { err.textContent = 'Ismingizni yozing.'; f.elements.name.focus(); return; }
    if (!(digits.length === 9 || (digits.length === 12 && digits.startsWith('998')))) {
      err.textContent = 'Telefon raqam toʻliq emas. Masalan: +998 90 123 45 67';
      f.elements.phone.focus();
      return;
    }
    err.textContent = '';
    f.reset();
    openModal(false);
    toast(`Rahmat, ${name}! 15 daqiqa ichida qoʻngʻiroq qilamiz.`);
  });

  const menuBtn = $('#menuBtn');
  const setMenu = (o) => {
    $('#nav').classList.toggle('open', o);
    menuBtn.setAttribute('aria-expanded', String(o));
    menuBtn.innerHTML = `<i class="fa-solid fa-${o ? 'xmark' : 'bars'}"></i>`;
  };
  menuBtn.addEventListener('click', () => setMenu(!$('#nav').classList.contains('open')));
  $$('#nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  $('#creditsOpen').addEventListener('click', (e) => { e.preventDefault(); $('#credits').hidden = !$('#credits').hidden; });
});
