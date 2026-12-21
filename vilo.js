'use strict';

/* =========================================================
   Moje Centrum — Finanse · Dieta · Trening
   Dane zapisywane lokalnie w przeglądarce (localStorage).
   ========================================================= */

const KEY = 'mojaApka.v1';

/* ---------- Helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : 0; };
let __vwsync=false;
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseISO = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d || 1); };
const today = () => iso(new Date());
const monthKey = d => iso(d).slice(0, 7);
const addMonths = (key, n) => { const d = parseISO(key + '-01'); d.setMonth(d.getMonth() + n); return monthKey(d); };
const addDays = (s, n) => { const d = parseISO(s); d.setDate(d.getDate() + n); return iso(d); };
const weekdayIdx = s => (parseISO(s).getDay() + 6) % 7; // 0 = poniedziałek
const sum = (arr, k) => arr.reduce((s, x) => s + (typeof k === 'function' ? k(x) : num(x[k])), 0);
const r1 = v => Math.round(v * 10) / 10;
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const plural = (n, one, few, many) => {
  const w = n === 1 ? one : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) ? few : many;
  return `${n} ${w}`;
};

const PLN = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' });
const PLN0 = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN', maximumFractionDigits: 0 });
const NUM = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 1 });
const COMPACT = new Intl.NumberFormat('pl-PL', { notation: 'compact', maximumFractionDigits: 1 });
const money = v => PLN.format(v);
const fmtMonth = key => cap(new Intl.DateTimeFormat('pl-PL', { month: 'long', year: 'numeric' }).format(parseISO(key + '-01')));
const fmtMonthShort = key => new Intl.DateTimeFormat('pl-PL', { month: 'short' }).format(parseISO(key + '-01')).replace('.', '');
const fmtDay = s => cap(new Intl.DateTimeFormat('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' }).format(parseISO(s)));
const fmtDate = s => new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' }).format(parseISO(s));
const relDay = s => {
  const t = today();
  if (s === t) return 'Dziś';
  if (s === addDays(t, -1)) return 'Wczoraj';
  if (s === addDays(t, 1)) return 'Jutro';
  return fmtDay(s);
};

const DAYS = ['Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota', 'Niedziela'];
const DAYS_SHORT = ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd'];

const I = {
  left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  plusCircle: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 14.5a1 1 0 1 1-2 0V13H7.5a1 1 0 1 1 0-2H11V7.5a1 1 0 1 1 2 0V11h3.5a1 1 0 1 1 0 2H13z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  barcode: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 7V5a1 1 0 0 1 1-1h2M18 4h2a1 1 0 0 1 1 1v2M21 17v2a1 1 0 0 1-1 1h-2M6 20H4a1 1 0 0 1-1-1v-2"/><path d="M7 8v8M10 8v8M13 8v8M15.5 8v8M17.5 8v8"/></svg>',
  camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-2.5h6L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/></svg>',
};

/* ---------- Skan etykiety (zdjęcie → Claude odczytuje wartości na 100 g) ---------- */
let samplePromise = null;
function getSample() {
  if (!samplePromise) samplePromise = (window.claude && typeof window.claude.use === 'function')
    ? window.claude.use('sample').catch(() => null) : Promise.resolve(null);
  return samplePromise;
}
let scanOff = false;
async function scanAvailable() {
  if (scanOff) return null;
  const s = await getSample();
  if (!s) return null;
  const l = await s.limits().catch(() => null);
  return l && l.images ? { s, l } : null;
}
async function shrinkImage(file, max = 1600) {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const cv = document.createElement('canvas');
    cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
    cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
    return await new Promise(r => cv.toBlob(b => r(b || file), 'image/jpeg', 0.85));
  } catch { return file; }
}
/* Jednostki ilości (przeliczane na gramy; dla płynów 1 ml ≈ 1 g) */
const UNITS = {
  g: { g: 1, w: ['g', 'g', 'g'] },
  kg: { g: 1000, w: ['kg', 'kg', 'kg'] },
  ml: { g: 1, w: ['ml', 'ml', 'ml'] },
  l: { g: 1000, w: ['l', 'l', 'l'] },
  szkl: { g: 250, w: ['szklanka', 'szklanki', 'szklanek'] },
  lyz: { g: 15, w: ['łyżka', 'łyżki', 'łyżek'] },
  lyzc: { g: 5, w: ['łyżeczka', 'łyżeczki', 'łyżeczek'] },
};
function unitWord(n, u) {
  const w = (UNITS[u] || UNITS.g).w;
  if (!Number.isInteger(n)) return w[1];
  return n === 1 ? w[0] : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) ? w[1] : w[2];
}
function qtyText(i) {
  const u = UNITS[i.unit] ? i.unit : 'g';
  if (u === 'g' || i.qty == null || i.qty === '') return `${NUM.format(i.g)} g`;
  const q = num(i.qty);
  const fd = i.foodId && S.diet.foods.find(f => f.id === i.foodId);
  return `${NUM.format(q)} ${unitWord(q, u)}${u === 'ml' || u === 'l' || u === 'kg' ? '' : ` · ${NUM.format(i.g)} ${fd && fd.unit === 'ml' ? 'ml' : 'g'}`}`;
}
const unitOptions = cur => Object.keys(UNITS).map(k => `<option value="${k}" ${k === cur ? 'selected' : ''}>${UNITS[k].w[k === 'g' || k === 'ml' || k === 'l' || k === 'kg' ? 0 : 1]}</option>`).join('');

/* Kod kreskowy: najpierw dekoder w przeglądarce, potem (awaryjnie) Claude czyta cyfry */
let zxingP = null;
function loadZXing() {
  if (window.ZXing) return Promise.resolve(window.ZXing);
  if (!zxingP) zxingP = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js';
    s.onload = () => window.ZXing ? res(window.ZXing) : rej(new Error('zxing'));
    s.onerror = () => { zxingP = null; rej(new Error('zxing')); };
    document.head.appendChild(s);
  });
  return zxingP;
}
const validEan = s => /^\d{8,14}$/.test(String(s || ''));
async function decodeBarcode(file) {
  let bmp;
  try { bmp = await createImageBitmap(file); } catch { return null; }
  if ('BarcodeDetector' in window) {
    try {
      const det = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'] });
      const r = await det.detect(bmp);
      if (r[0] && validEan(r[0].rawValue)) return r[0].rawValue;
    } catch { }
  }
  let Z;
  try { Z = await loadZXing(); } catch { return null; }
  const hints = new Map();
  hints.set(Z.DecodeHintType.TRY_HARDER, true);
  hints.set(Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.EAN_13, Z.BarcodeFormat.EAN_8, Z.BarcodeFormat.UPC_A, Z.BarcodeFormat.UPC_E, Z.BarcodeFormat.CODE_128]);
  const reader = new Z.MultiFormatReader();
  for (const max of [1200, 800, 1800]) {
    for (const rot of [0, 90]) {
      const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
      const w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
      const cv = document.createElement('canvas');
      cv.width = rot ? h : w; cv.height = rot ? w : h;
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      if (rot) { ctx.translate(h, 0); ctx.rotate(Math.PI / 2); }
      ctx.drawImage(bmp, 0, 0, w, h);
      const px = ctx.getImageData(0, 0, cv.width, cv.height).data;
      const lum = new Uint8ClampedArray(cv.width * cv.height);
      for (let i = 0, j = 0; j < lum.length; i += 4, j++) lum[j] = (px[i] * 299 + px[i + 1] * 587 + px[i + 2] * 114) / 1000;
      try {
        const res = reader.decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.RGBLuminanceSource(lum, cv.width, cv.height))), hints);
        const t = res.getText();
        if (validEan(t)) return t;
      } catch { }
    }
  }
  return null;
}
const EAN_PROMPT = `Na zdjęciu jest kod kreskowy produktu. Odczytaj cyfry wydrukowane pod kreskami (kod EAN/UPC).
Odpowiedz WYŁĄCZNIE JSON: {"ean":"same cyfry"} albo {"ean":null}, jeśli cyfr nie widać wyraźnie.`;
const SCAN_PROMPT = `Na zdjęciu jest produkt spożywczy — najczęściej tabela wartości odżywczych z opakowania.
Odczytaj wartości NA 100 g (lub 100 ml). Jeśli tabela podaje tylko wartości na porcję, przelicz je na 100 g.
Odczytaj też masę/objętość netto opakowania i wielkość porcji, jeśli są widoczne.
Odpowiedz WYŁĄCZNIE obiektem JSON:
{"ok":true,"name":"krótka nazwa produktu po polsku (pusty tekst, jeśli nie widać)","kcal":liczba,"p":białko_g,"f":tłuszcz_g,"c":węglowodany_g,"portion":gramy_porcji_lub_null,"net":masa_netto_lub_null,"unit":"g albo ml","estimate":false}
Jeśli nie widać tabeli, ale rozpoznajesz konkretny produkt z opakowania, podaj jego typowe wartości i ustaw "estimate":true.
Jeśli na zdjęciu nie ma produktu spożywczego albo nic nie da się odczytać, odpowiedz {"ok":false}.`;

function scanBlock() {
  return `<div class="scan">
    <div class="scan-btns">
      <button type="button" class="btn btn-tinted scan-code">${I.barcode}<span>Skanuj kod kreskowy</span></button>
      <button type="button" class="btn scan-label" hidden>${I.camera}<span>Etykieta</span></button>
    </div>
    <input type="file" accept="image/*" capture="environment" class="scan-file" hidden>
    <p class="hint scan-hint">Zrób zdjęcie kodu kreskowego z bliska. Nowy produkt skanujesz raz — potem rozpoznam go po kodzie.</p>
  </div>`;
}
/**
 * h.onFood(food)   — kod znaleziony w Moich produktach
 * h.onCode(ean)    — kod odczytany (zawsze, przed onFood)
 * h.onLabel(r)     — wartości z etykiety na 100 g: {name,kcal,p,f,c,portion,net,unit}
 */
function bindScan(form, h) {
  const box = form.querySelector('.scan');
  if (!box) return;
  const codeBtn = box.querySelector('.scan-code'), labelBtn = box.querySelector('.scan-label');
  const inp = box.querySelector('.scan-file'), hint = box.querySelector('.scan-hint');
  let mode = 'code', ai = null;
  scanAvailable().then(a => {
    if (!a || !form.isConnected) return;
    ai = a; labelBtn.hidden = false;
  });
  const busy = (btn, on, text) => { btn.disabled = on; btn.querySelector('span').textContent = text; };
  codeBtn.addEventListener('click', () => { mode = 'code'; inp.click(); });
  labelBtn.addEventListener('click', () => { mode = 'label'; inp.click(); });
  inp.addEventListener('change', async () => {
    const file = inp.files && inp.files[0];
    inp.value = '';
    if (!file) return;
    if (mode === 'code') {
      busy(codeBtn, true, 'Szukam kodu…');
      try {
        let ean = await decodeBarcode(file);
        if (!ean && ai) {
          try { const r = await ai.s.json(EAN_PROMPT, { images: [await shrinkImage(file, 1800)], cache: false }); if (r && validEan(r.ean)) ean = String(r.ean); } catch { }
        }
        if (!form.isConnected) return;
        if (!ean) { toast('Nie widzę kodu — zrób ostre zdjęcie z bliska, kod poziomo'); return; }
        h.onCode && h.onCode(ean);
        const food = S.diet.foods.find(f => f.ean === ean);
        if (food) { h.onFood && h.onFood(food); toast(`Rozpoznano: ${food.name}`); hint.textContent = `Kod ${ean} — ${food.name}`; return; }
        hint.textContent = ai
          ? `Nowy produkt (kod ${ean}). Zrób teraz zdjęcie etykiety z wartościami — zapamiętam go pod tym kodem.`
          : `Nowy produkt (kod ${ean}). Wpisz wartości — zapamiętam go pod tym kodem.`;
        hint.classList.add('accent');
        if (ai) labelBtn.classList.add('btn-tinted');
        toast('Nowy kod — dodaj produkt raz, potem rozpoznam go od razu');
      } finally { busy(codeBtn, false, 'Skanuj kod kreskowy'); }
      return;
    }
    if (!ai) return;
    busy(labelBtn, true, 'Czytam…');
    try {
      const r = await ai.s.json(SCAN_PROMPT, { images: [await shrinkImage(file)], cache: false });
      if (!r || !r.ok) { toast('Nie udało się odczytać etykiety — spróbuj wyraźniejszego zdjęcia'); return; }
      const clean = {
        name: String(r.name || '').trim(), kcal: Math.round(num(r.kcal)), p: r1(num(r.p)), f: r1(num(r.f)), c: r1(num(r.c)),
        portion: num(r.portion) || '', net: num(r.net) || '', unit: r.unit === 'ml' ? 'ml' : 'g',
      };
      if (form.isConnected) h.onLabel && h.onLabel(clean);
      toast(r.estimate ? 'Wpisano szacunkowe wartości — sprawdź je' : 'Odczytano etykietę — sprawdź wartości');
    } catch (e) {
      const code = e && e.code;
      if (code === 'not_granted' || code === 'images_unavailable') { scanOff = true; ai = null; labelBtn.hidden = true; toast('Odczyt etykiety wymaga zgody na użycie Claude'); }
      else if (code === 'rate_limited') toast('Za dużo skanów naraz — spróbuj za chwilę');
      else toast('Nie udało się odczytać etykiety');
    } finally { busy(labelBtn, false, 'Etykieta'); }
  });
}
/* ---------- Kategorie i kolory ---------- */
const CATS = {
  expense: [
    ['Jedzenie', 'orange'], ['Mieszkanie', 'blue'], ['Rachunki', 'yellow'], ['Transport', 'teal'], ['Paliwo', 'brown'], ['Papierosy', 'gray'],
    ['Zakupy', 'indigo'], ['Rozrywka', 'purple'], ['Zdrowie', 'pink'], ['Kredyty', 'red'],
    ['Subskrypcje', 'mint'], ['Inne', 'gray'],
  ],
  income: [['Wynagrodzenie', 'green'], ['Premia', 'mint'], ['Sprzedaż', 'teal'], ['Zwrot', 'blue'], ['Inne', 'gray']],
};
const PALETTE = ['blue', 'green', 'orange', 'purple', 'pink', 'teal', 'indigo', 'yellow', 'mint', 'brown', 'red'];
const catColor = (name, type = 'expense') => {
  const hit = (CATS[type] || []).find(c => c[0] === name) || CATS.expense.find(c => c[0] === name) || CATS.income.find(c => c[0] === name);
  if (hit) return `var(--${hit[1]})`;
  let h = 0; for (const ch of String(name)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return `var(--${PALETTE[h % PALETTE.length]})`;
};

const MEALS = ['Śniadanie', 'II śniadanie', 'Obiad', 'Podwieczorek', 'Kolacja', 'Przekąski'];
const MACRO = {
  kcal: { label: 'Kalorie', color: 'var(--pink)', unit: 'kcal' },
  p: { label: 'Białko', color: 'var(--blue)', unit: 'g' },
  f: { label: 'Tłuszcze', color: 'var(--orange)', unit: 'g' },
  c: { label: 'Węglowodany', color: 'var(--green)', unit: 'g' },
};
const WORKOUT_TYPES = ['Siłowy', 'Cardio', 'Bieganie', 'Rower', 'Pływanie', 'Rozciąganie', 'Sporty drużynowe', 'Inny'];

/* ---------- Stan ---------- */
function defaults() {
  return {
    finance: { tx: [], loans: [], chart: 'pie', recurring: [], budgets: [], savings: [] },
    diet: { goals: { kcal: 2500, p: 150, f: 80, c: 300, water: 2500, weight: '' }, days: {}, foods: [], sets: [], weights: {}, water: {} },
    training: { plan: Array.from({ length: 7 }, () => ({ name: '', exercises: [] })), logs: [] },
    ui: { tab: 'today', month: monthKey(new Date()), dietDate: today(), calMonth: monthKey(new Date()), trainDate: today(), trainView: 'log', prEx: '' },
  };
}
function merge(a, b) {
  for (const k in b) {
    const av = a[k], bv = b[k];
    if (bv && typeof bv === 'object' && !Array.isArray(bv) && av && typeof av === 'object' && !Array.isArray(av)) merge(av, bv);
    else a[k] = bv;
  }
  return a;
}
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return merge(defaults(), JSON.parse(raw));
  } catch (e) { console.warn('Nie udało się wczytać danych', e); }
  return defaults();
}
let S = load();
{ const q = new URLSearchParams(location.search); const t = q.get('tab'); if (t && ['finance','diet','training','today'].includes(t)) S.ui.tab = t; if (q.has('embed')) document.documentElement.classList.add('embed'); }
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* brak pamięci lokalnej — działa dalej w chmurze lub w pamięci */ }
  pushDocs();
}
function commit() { save(); render(); }
const hasData = st => st.finance.tx.length || st.finance.loans.length || st.finance.recurring.length || st.finance.budgets.length || st.finance.savings.length || st.training.logs.length || Object.keys(st.diet.days).length || st.diet.foods.length || st.diet.sets.length || Object.keys(st.diet.weights).length || Object.keys(st.diet.water).length;

/* ---------- Synchronizacja w chmurze (gdy aplikacja działa jako strona na claude.ai) ----------
   Każdy użytkownik ma prywatny folder data/users/<id>:
   - dokument "core": kredyty, cele, produkty, plan treningowy
   - dokumenty "m-RRRR-MM": transakcje, dni diety i treningi z danego miesiąca */
const sync = { col: null, status: 'local', ready: false, last: {}, pending: {}, busy: {}, timer: null };
const EMPTY_MONTH = () => ({ tx: [], days: {}, logs: [] });

function splitState(st) {
  const docs = { core: { loans: st.finance.loans, recurring: st.finance.recurring, budgets: st.finance.budgets, savings: st.finance.savings, chart: st.finance.chart, goals: st.diet.goals, foods: st.diet.foods, sets: st.diet.sets, weights: st.diet.weights, water: st.diet.water, plan: st.training.plan } };
  const m = k => (docs['m-' + k] ||= EMPTY_MONTH());
  st.finance.tx.forEach(t => m(t.date.slice(0, 7)).tx.push(t));
  Object.entries(st.diet.days).forEach(([d, items]) => { if (items && items.length) m(d.slice(0, 7)).days[d] = items; });
  st.training.logs.forEach(l => m(l.date.slice(0, 7)).logs.push(l));
  return docs;
}
function joinDocs(map) {
  const st = defaults();
  st.ui = S.ui;
  const core = map.core || {};
  if (Array.isArray(core.loans)) st.finance.loans = core.loans;
  if (Array.isArray(core.recurring)) st.finance.recurring = core.recurring;
  if (Array.isArray(core.budgets)) st.finance.budgets = core.budgets;
  if (core.chart) st.finance.chart = core.chart;
  if (core.goals) st.diet.goals = { ...st.diet.goals, ...core.goals };
  if (Array.isArray(core.foods)) st.diet.foods = core.foods;
  if (Array.isArray(core.savings)) st.finance.savings = core.savings;
  if (Array.isArray(core.sets)) st.diet.sets = core.sets;
  if (core.weights && typeof core.weights === 'object') st.diet.weights = core.weights;
  if (core.water && typeof core.water === 'object') st.diet.water = core.water;
  if (Array.isArray(core.plan) && core.plan.length === 7) st.training.plan = core.plan;
  for (const [id, d] of Object.entries(map)) {
    if (!id.startsWith('m-')) continue;
    st.finance.tx.push(...(d.tx || []));
    Object.assign(st.diet.days, d.days || {});
    st.training.logs.push(...(d.logs || []));
  }
  return st;
}
function pushDocs() {
  if (!sync.col || !sync.ready) return;
  const docs = splitState(S);
  const ids = new Set([...Object.keys(docs), ...Object.keys(sync.last)]);
  for (const id of ids) {
    const body = docs[id] || EMPTY_MONTH();
    const json = JSON.stringify(body);
    if (sync.last[id] === json) continue;
    sync.last[id] = json;
    writeDoc(id, JSON.parse(json));
  }
}
async function writeDoc(id, body) {
  sync.pending[id] = body;
  if (sync.busy[id]) return;
  sync.busy[id] = true;
  while (sync.pending[id]) {
    const b = sync.pending[id]; sync.pending[id] = null;
    try { await sync.col.doc(id).set(b); }
    catch (e) {
      if (e && e.code === 'unavailable') {
        await new Promise(r => setTimeout(r, 800 + Math.random() * 1200));
        try { await sync.col.doc(id).set(b); continue; } catch (e2) { e = e2; }
      }
      sync.status = 'error';
      if (e && (e.code === 'invalid_argument' || e.code === 'not_granted' || e.code === 'permission_denied')) {
        sync.status = 'local'; sync.col = null; break; // brak prawa zapisu — zostajemy przy danych na urządzeniu
      }
      toast(e && e.code === 'quota_exceeded' ? 'Brak miejsca w chmurze — usuń stare dane' : 'Nie udało się zapisać w chmurze. Dane są na tym urządzeniu.');
    }
  }
  sync.busy[id] = false;
}
async function initSync() {
  if (!window.claude || typeof window.claude.use !== 'function') return;
  let db, user;
  try { [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); } catch { return; }
  if (!db || !user) return;
  const id = await user.id();
  if (!id) return;
  // Osoba z samym podglądem (np. spoza organizacji) nie może zapisywać w chmurze — działa lokalnie
  let canWrite = null;
  try { canWrite = await user.can('data.write'); } catch { }
  if (canWrite === false) { sync.status = 'local'; return; }
  sync.col = db.collection('data/users/' + id);
  sync.status = 'loading';
  sync.timer = setTimeout(() => {
    if (!sync.ready) { sync.status = 'slow'; toast('Brak połączenia z chmurą — pokazuję dane z tego urządzenia'); }
  }, 10000);
  sync.col.onSnapshot(snap => {
    if (snap.metadata.fromCache && !sync.ready) {
      if (snap.empty) return;
    }
    const map = {};
    snap.docs.forEach(d => { const data = d.data(); if (data) map[d.id] = structuredClone(data); });
    if (!snap.metadata.fromCache) clearTimeout(sync.timer);
    const first = !sync.ready;
    if (first && snap.empty) {
      // Pierwsze uruchomienie: wyślij to, co jest na tym urządzeniu (jeśli coś jest)
      sync.ready = true; sync.status = 'on';
      if (hasData(S)) pushDocs(); else sync.last.core = '';
      return;
    }
    let changed = first;
    for (const [k, d] of Object.entries(map)) {
      const j = JSON.stringify(d);
      if (sync.last[k] !== j) { sync.last[k] = j; changed = true; }
    }
    sync.ready = true;
    if (!snap.metadata.fromCache) sync.status = 'on';
    if (changed) {
      S = joinDocs(map);
      if (applyRecurring()) save();
      else { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } }
      if (!sheetCfg) render();
    }
  }, err => {
    clearTimeout(sync.timer);
    sync.status = 'error';
    toast('Synchronizacja niedostępna — dane zapisują się na tym urządzeniu');
  });
}

/* ---------- Okno potwierdzenia (zamiast window.confirm) ---------- */
document.body.insertAdjacentHTML('beforeend', '<div id="alert-root" class="alert-root" aria-live="assertive"></div>');
function askConfirm(msg, okLabel = 'Usuń', destructive = true) {
  return new Promise(resolve => {
    const root = $('#alert-root');
    root.innerHTML = `<div class="alert-backdrop"></div>
      <div class="alert" role="alertdialog" aria-modal="true">
        <p>${esc(msg)}</p>
        <div class="alert-btns"><button type="button" data-r="0">Anuluj</button><button type="button" data-r="1" class="${destructive ? 'red' : ''}">${esc(okLabel)}</button></div>
      </div>`;
    root.classList.add('open');
    const done = ok => { root.classList.remove('open'); root.innerHTML = ''; resolve(ok); };
    root.onclick = e => {
      e.stopPropagation();
      const b = e.target.closest('[data-r]');
      if (b) done(b.dataset.r === '1');
      else if (e.target.classList.contains('alert-backdrop')) done(false);
    };
    root.querySelector('[data-r="1"]').focus();
  });
}

/* ---------- UI primitives ---------- */
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2000);
}
const titleBar = (title, sub, actions = '') => `
  <header class="title-bar">
    <div><h1>${title}</h1>${sub ? `<div class="sub">${sub}</div>` : ''}</div>
    <div class="title-actions">${actions}</div>
  </header>`;
const seg = (path, opts, cur) => `<div class="segmented" role="tablist">${opts.map(([v, l]) =>
  `<button class="${v === cur ? 'on' : ''}" data-act="seg" data-path="${path}" data-val="${v}">${l}</button>`).join('')}</div>`;
const stepper = (act, label) => `
  <div class="stepper">
    <button data-act="${act}" data-dir="-1" aria-label="Wstecz">${I.left}</button>
    <span class="label">${label}</span>
    <button data-act="${act}" data-dir="1" aria-label="Dalej">${I.right}</button>
  </div>`;
const stat = (k, v, cls = '', s = '', dot = '') => `
  <div class="stat"><div class="k">${dot ? `<i style="background:${dot}"></i>` : ''}${k}</div>
  <div class="v ${cls}">${v}</div>${s ? `<div class="s">${s}</div>` : ''}</div>`;
const empty = (title, text = '') => `<div class="empty"><b>${title}</b>${text}</div>`;
const field = (label, input, unit = '') => `<label class="row"><span>${label}</span>${input}${unit ? `<span class="unit">${unit}</span>` : ''}</label>`;
const radio = (name, val, label, cur) => `<label><input type="radio" name="${name}" value="${val}" ${val === cur ? 'checked' : ''}><span>${label}</span></label>`;
const setPath = (path, val) => { const ks = path.split('.'); let o = S; while (ks.length > 1) o = o[ks.shift()]; o[ks[0]] = val; };

/* ---------- Sheet (modal) ---------- */
let sheetCfg = null;
function openSheet(cfg) {
  sheetCfg = cfg;
  const root = $('#sheet-root');
  root.innerHTML = `
    <div class="backdrop" data-close></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(cfg.title)}">
      <div class="sheet-head">
        <button class="link" data-close>${cfg.onSave ? 'Anuluj' : ''}</button>
        <h3>${esc(cfg.title)}</h3>
        <button class="link bold" id="sheetSave">${cfg.onSave ? (cfg.saveLabel || 'Zapisz') : 'Gotowe'}</button>
      </div>
      <form class="sheet-body" id="sheetForm" novalidate autocomplete="off">${cfg.body}<button type="submit" hidden></button></form>
    </div>`;
  const form = $('#sheetForm');
  cfg.onMount && cfg.onMount(form);
  requestAnimationFrame(() => {
    root.classList.add('open');
    const first = form.querySelector('[autofocus]');
    if (first && matchMedia('(min-width: 721px)').matches) first.focus();
  });
  const submit = e => {
    e && e.preventDefault();
    if (!cfg.onSave) return closeSheet();
    if (cfg.onSave(form) !== false) closeSheet();
  };
  $('#sheetSave').onclick = submit;
  form.onsubmit = submit;
}
function closeSheet() {
  const root = $('#sheet-root');
  root.classList.remove('open');
  sheetCfg = null;
  setTimeout(() => { if (!sheetCfg) root.innerHTML = ''; }, 300);
}
function invalid(input) {
  const row = input.closest('.row') || input;
  row.classList.remove('invalid-shake'); void row.offsetWidth; row.classList.add('invalid-shake', 'invalid');
  input.focus();
  setTimeout(() => row.classList.remove('invalid'), 1500);
}
const val = (form, n) => (form.elements[n] ? form.elements[n].value : '').trim();

/* =========================================================
   FINANSE
   ========================================================= */
function renderFinance() {
  const F = S.finance, m = S.ui.month;
  const tx = F.tx.filter(t => t.date.startsWith(m)).sort((a, b) => b.date.localeCompare(a.date) || (b.created || 0) - (a.created || 0));
  const inc = sum(tx.filter(t => t.type === 'income'), 'amount');
  const exp = sum(tx.filter(t => t.type === 'expense'), 'amount');
  const active = F.loans.filter(l => l.remaining > 0);
  const rates = sum(active, l => Math.min(l.installment, l.remaining));
  const debt = sum(active, 'remaining');
  const bal = inc - exp;
  const prev = monthTotals(addMonths(m, -1));

  return `
    ${titleBar('Finanse', '', stepper('month', fmtMonth(m)))}
    <div class="grid stats">
      ${stat('Saldo miesiąca', money(bal), bal >= 0 ? 'pos' : 'neg', inc ? `Oszczędzasz ${Math.round(Math.max(bal, 0) / inc * 100)}% wpływów` : '')}
      ${stat('Wpływy', money(inc), '', deltaText(inc, prev.inc, m, true) || plural(tx.filter(t => t.type === 'income').length, 'transakcja', 'transakcje', 'transakcji'), 'var(--green)')}
      ${stat('Wydatki', money(exp), '', deltaText(exp, prev.exp, m, false) || plural(tx.filter(t => t.type === 'expense').length, 'transakcja', 'transakcje', 'transakcji'), 'var(--red)')}
      ${stat('Raty kredytów', money(rates), '', `Zadłużenie: ${PLN0.format(debt)}`, 'var(--orange)')}
    </div>
    <section class="card">
      <div class="card-head"><h2>Szybki wpis wydatków</h2><span class="meta">wpisz i rozbij po kategoriach</span></div>
      <div style="display:flex;gap:8px;align-items:center">
        <input id="finQ" placeholder="kebab 15, paliwo 200, netflix 43" autocapitalize="off" autocomplete="off" autocorrect="off" onkeydown="if(event.key==='Enter')finQuick()" style="flex:1;font:inherit;color:var(--label);background:var(--fill);border:1px solid var(--sep);border-radius:12px;padding:12px 14px;outline:none">
        <button class="btn btn-tinted" onclick="finQuick()">Dodaj</button>
      </div>
      <p class="hint" style="margin:8px 0 0;color:var(--label-2);font-size:12px">Sam przypisze kategorie. Kilka naraz po przecinku. Dla wplywu dopisz „+” przed kwota (np. +3000 wyplata).</p>
    </section>
    <div class="grid two">
      ${planCard(m, rates)}
      ${budgetCard(m, tx)}
    </div>
    ${savingsCard()}
    <div class="grid two">
      <section class="card">
        <div class="card-head">
          <h2>${F.chart === 'pie' ? 'Wydatki wg kategorii' : 'Wpływy i wydatki'}</h2>
          ${seg('finance.chart', [['pie', 'Kołowy'], ['bar', 'Słupkowy']], F.chart)}
        </div>
        ${F.chart === 'pie' ? pieChart(tx.filter(t => t.type === 'expense')) : barChart(m)}
      </section>
      <section class="card">
        <div class="card-head">
          <h2>Transakcje</h2>
          <button class="btn btn-tinted" data-act="txAdd">${I.plus}Dodaj</button>
        </div>
        ${txList(tx)}
      </section>
    </div>
    <section class="card">
      <div class="card-head">
        <h2>Kredyty</h2>
        <button class="btn btn-tinted" data-act="loanAdd">${I.plus}Dodaj kredyt</button>
      </div>
      ${F.loans.length ? `<div class="loans">${F.loans.map(loanCard).join('')}</div>` : empty('Brak kredytów', 'Dodaj kredyt, aby śledzić spłatę i raty.')}
    </section>`;
}

function txList(tx) {
  if (!tx.length) return empty('Brak transakcji', 'Dodaj pierwszy wydatek lub wpływ w tym miesiącu.');
  let html = '<div class="list scroll">', last = '';
  for (const t of tx) {
    if (t.date !== last) { html += `<div class="group-label">${relDay(t.date)}</div>`; last = t.date; }
    const col = catColor(t.category, t.type);
    const inc = t.type === 'income';
    html += `
      <div class="item" data-act="txEdit" data-id="${t.id}">
        <div class="ico" style="background:${col}">${esc((t.category || '?')[0].toUpperCase())}</div>
        <div class="main"><div class="t">${esc(t.note || t.category || 'Bez nazwy')}${t.recId ? ' <span class="pill">Stały</span>' : ''}</div><div class="d">${esc(t.category || 'Inne')}</div></div>
        <div class="amt ${inc ? 'c-green' : ''}">${inc ? '+' : '−'}${money(t.amount)}</div>
      </div>`;
  }
  return html + '</div>';
}

function pieChart(exp) {
  const by = {};
  exp.forEach(t => { const k = t.category || 'Inne'; by[k] = (by[k] || 0) + num(t.amount); });
  const entries = Object.entries(by).sort((a, b) => b[1] - a[1]);
  const total = sum(entries, e => e[1]);
  if (!total) return empty('Brak wydatków', 'W tym miesiącu nie dodano jeszcze żadnych wydatków.');
  const R = 78, CIRC = 2 * Math.PI * R;
  let off = 0;
  const gap = entries.length > 1 ? 2.5 : 0;
  const segs = entries.map(([k, v]) => {
    const len = v / total * CIRC;
    const s = `<circle r="${R}" cx="100" cy="100" style="stroke:${catColor(k)}" stroke-dasharray="${Math.max(len - gap, 0.5)} ${CIRC}" stroke-dashoffset="${-off}"><title>${esc(k)}: ${money(v)}</title></circle>`;
    off += len; return s;
  }).join('');
  return `
    <div class="pie">
      <svg viewBox="0 0 200 200" role="img" aria-label="Wykres kołowy wydatków">
        <circle r="${R}" cx="100" cy="100" fill="none" style="stroke:var(--fill)" stroke-width="26"/>
        <g transform="rotate(-90 100 100)" fill="none" stroke-width="26">${segs}</g>
        <text x="100" y="94" class="pie-label">Razem</text>
        <text x="100" y="116" class="pie-total">${PLN0.format(total)}</text>
      </svg>
      <ul class="legend">${entries.map(([k, v]) => `
        <li><i style="background:${catColor(k)}"></i><span class="n">${esc(k)}</span><span class="a">${money(v)}</span><span class="p">${Math.round(v / total * 100)}%</span></li>`).join('')}
      </ul>
    </div>`;
}

function niceMax(v) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v)), n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}

function barChart(m) {
  const months = []; for (let i = 5; i >= 0; i--) months.push(addMonths(m, -i));
  const data = months.map(k => {
    const t = S.finance.tx.filter(x => x.date.startsWith(k));
    return { k, inc: sum(t.filter(x => x.type === 'income'), 'amount'), exp: sum(t.filter(x => x.type === 'expense'), 'amount') };
  });
  const max = Math.max(...data.flatMap(d => [d.inc, d.exp]));
  if (!max) return empty('Brak danych', 'Dodaj transakcje, aby zobaczyć porównanie miesięcy.');
  const top = niceMax(max);
  const W = 560, H = 250, L = 52, R = 8, T = 10, B = 30;
  const pw = W - L - R, ph = H - T - B, gw = pw / data.length;
  const bw = Math.min(22, gw * 0.28);
  const y = v => T + ph - v / top * ph;
  let g = '';
  for (let i = 0; i <= 4; i++) {
    const v = top * i / 4, yy = y(v);
    g += `<line class="grid-line" x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}"/><text class="axis" x="${L - 8}" y="${yy + 4}" text-anchor="end">${COMPACT.format(v)}</text>`;
  }
  const bar = (x, v, col, label) => {
    const h = Math.max(v / top * ph, v > 0 ? 2 : 0);
    return `<rect class="bar-r" x="${x}" y="${T + ph - h}" width="${bw}" height="${h}" rx="${Math.min(5, bw / 2)}" style="fill:${col}"><title>${label}: ${money(v)}</title></rect>`;
  };
  data.forEach((d, i) => {
    const cx = L + gw * i + gw / 2;
    g += bar(cx - bw - 2, d.inc, 'var(--green)', `Wpływy ${fmtMonthShort(d.k)}`);
    g += bar(cx + 2, d.exp, 'var(--red)', `Wydatki ${fmtMonthShort(d.k)}`);
    g += `<text class="xlabel ${d.k === m ? 'cur' : ''}" x="${cx}" y="${H - 8}">${fmtMonthShort(d.k)}</text>`;
  });
  return `
    <div class="bars">
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Wykres słupkowy wpływów i wydatków">${g}</svg>
      <ul class="legend inline">
        <li><i style="background:var(--green)"></i>Wpływy</li>
        <li><i style="background:var(--red)"></i>Wydatki</li>
      </ul>
    </div>`;
}

function loanCard(l) {
  const paid = Math.max(num(l.total) - num(l.remaining), 0);
  const pct = l.total > 0 ? Math.min(100, Math.round(paid / l.total * 100)) : 0;
  const left = l.installment > 0 ? Math.ceil(l.remaining / l.installment) : 0;
  const done = l.remaining <= 0;
  return `
    <div class="loan">
      <div class="loan-top">
        <div><b>${esc(l.name)}</b><small>Rata ${money(l.installment)}${l.rate ? ` · ${NUM.format(l.rate)}%` : ''}${l.payDay ? ` · płatność ${l.payDay}. dnia` : ''}</small></div>
        <button class="btn btn-plain" data-act="loanEdit" data-id="${l.id}">Edytuj</button>
      </div>
      <div class="progress"><span style="width:${pct}%"></span></div>
      <div class="loan-meta">
        <span>Spłacono <strong>${PLN0.format(paid)}</strong> · ${pct}%</span>
        <span>Pozostało <strong>${PLN0.format(Math.max(l.remaining, 0))}</strong></span>
      </div>
      <div class="loan-actions">
        <span class="loan-meta">${done ? '' : `≈ ${left} ${left === 1 ? 'rata' : left < 5 && left > 1 ? 'raty' : 'rat'} do końca`}</span>
        ${done ? '<span class="done-badge">Spłacony</span>' : `<button class="btn btn-tinted" data-act="loanPay" data-id="${l.id}">Zapłacono ratę</button>`}
      </div>
    </div>`;
}

/* ---------- Stałe pozycje (np. wynagrodzenie z umowy) ---------- */
const daysInMonth = key => { const d = parseISO(key + '-01'); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); };
const recDate = (r, m) => `${m}-${pad(Math.min(num(r.day) || 1, daysInMonth(m)))}`;
const recActiveIn = (r, m) => r.active !== false && (!r.start || r.start <= m);

// Dopisuje stałe pozycje do transakcji, gdy nadejdzie dzień płatności. Zwraca liczbę dodanych.
function applyRecurring() {
  const t = today(), cur = t.slice(0, 7);
  let added = 0;
  for (const r of S.finance.recurring || []) {
    if (r.active === false) continue;
    if (!Array.isArray(r.posted)) r.posted = [];
    let m = r.start || cur, guard = 0;
    while (m <= cur && guard++ < 240) {
      const date = recDate(r, m);
      if (date <= t && !r.posted.includes(m)) {
        const id = `rec-${r.id}-${m}`;
        if (!S.finance.tx.some(x => x.id === id)) {
          S.finance.tx.push({ id, created: Date.now(), type: r.type, amount: num(r.amount), category: r.category, date, note: r.name, recId: r.id });
          added++;
        }
        r.posted.push(m);
      }
      m = addMonths(m, 1);
    }
  }
  return added;
}

function planCard(m, rates) {
  const R = (S.finance.recurring || []).filter(r => recActiveIn(r, m));
  const inc = sum(R.filter(r => r.type === 'income'), 'amount');
  const fixed = sum(R.filter(r => r.type === 'expense'), 'amount');
  const bud = sum(S.finance.budgets || [], 'amount');
  const free = inc - fixed - rates - bud;
  const all = [...(S.finance.recurring || [])].sort((a, b) => (a.type === b.type ? num(a.day) - num(b.day) : a.type === 'income' ? -1 : 1));
  return `
    <section class="card">
      <div class="card-head">
        <h2>Plan miesiąca</h2>
        <button class="btn btn-tinted" data-act="recAdd">${I.plus}Stała pozycja</button>
      </div>
      <div class="plan-sum">
        <div class="r"><span>Stałe przychody</span><span class="c-green">+${money(inc)}</span></div>
        <div class="r"><span>Stałe wydatki</span><span>−${money(fixed)}</span></div>
        <div class="r"><span>Raty kredytów</span><span>−${money(rates)}</span></div>
        <div class="r"><span>Zaplanowane budżety</span><span>−${money(bud)}</span></div>
        <div class="r total"><span>Zostaje na resztę</span><span class="${free >= 0 ? 'pos' : 'neg'}">${money(free)}</span></div>
      </div>
      ${all.length ? `<div class="list">${all.map(r => {
        const active = recActiveIn(r, m);
        const posted = (r.posted || []).includes(m);
        const pill = r.active === false ? '<span class="pill">Wstrzymane</span>'
          : !active ? `<span class="pill">Od ${esc(fmtMonthShort(r.start))} ${esc(r.start.slice(0, 4))}</span>`
          : posted ? '<span class="pill green">Zaksięgowano</span>'
          : `<span class="pill blue">${parseISO(recDate(r, m)).getDate()}. dnia</span>`;
        const inc = r.type === 'income';
        return `
        <div class="item" data-act="recEdit" data-id="${r.id}">
          <div class="ico" style="background:${catColor(r.category, r.type)}">${esc((r.name || '?')[0].toUpperCase())}</div>
          <div class="main"><div class="t">${esc(r.name)}</div><div class="d">Co miesiąc, ${num(r.day) || 1}. dnia · ${esc(r.category)}</div></div>
          <div style="display:grid;justify-items:end;gap:3px">
            <div class="amt ${inc ? 'c-green' : ''}" style="${active ? '' : 'opacity:.5'}">${inc ? '+' : '−'}${money(r.amount)}</div>${pill}
          </div>
        </div>`;
      }).join('')}</div>` : empty('Brak stałych pozycji', 'Dodaj np. wynagrodzenie z umowy albo czynsz — będą dopisywane automatycznie co miesiąc.')}
    </section>`;
}

function budgetCard(m, tx) {
  const B = S.finance.budgets || [];
  const spentOf = name => sum(tx.filter(t => t.type === 'expense' && (t.category || '').toLowerCase() === name.toLowerCase()), 'amount');
  const totalPlan = sum(B, 'amount'), totalSpent = sum(B, b => spentOf(b.name));
  return `
    <section class="card">
      <div class="card-head">
        <h2>Budżety</h2>
        <button class="btn btn-tinted" data-act="budAdd">${I.plus}Budżet</button>
      </div>
      ${B.length ? `<div>${B.map(b => {
        const s = spentOf(b.name), p = num(b.amount);
        const pct = p ? Math.min(100, s / p * 100) : 0, over = s > p, warn = !over && p && s / p >= 0.8;
        const col = over ? 'var(--red)' : warn ? 'var(--orange)' : catColor(b.name);
        return `
        <div class="budget" data-act="budEdit" data-id="${b.id}">
          <div class="budget-top"><b><i style="background:${catColor(b.name)}"></i>${esc(b.name)}</b><span><strong>${money(s)}</strong> / ${PLN0.format(p)}</span></div>
          <div class="progress"><span style="width:${pct}%;background:${col}"></span></div>
          <div class="sub ${over ? 'over' : warn ? 'warn' : ''}">${over ? `Przekroczono o ${money(s - p)}` : warn ? `⚠️ Wykorzystano ${Math.round(s / p * 100)}% · zostało ${money(p - s)}` : `Zostało ${money(p - s)}`}</div>
        </div>`;
      }).join('')}</div>
      <div class="budget-total"><span>Razem wydano</span><span>${money(totalSpent)} z ${money(totalPlan)}</span></div>`
      : empty('Brak budżetów', 'Zaplanuj, ile chcesz wydać w miesiącu, np. na paliwo czy papierosy. Wydatki z tej kategorii będą się tu sumować.')}
    </section>`;
}

function recForm(id) {
  const ex = (S.finance.recurring || []).find(r => r.id === id);
  const t = today(), cur = t.slice(0, 7);
  const defStart = ex ? ex.start : cur;
  const r = ex || { type: 'income', name: '', amount: '', category: 'Wynagrodzenie', day: 10, start: defStart, active: true };
  openSheet({
    title: ex ? 'Stała pozycja' : 'Nowa stała pozycja',
    body: `
      <div class="segmented full">${radio('type', 'income', 'Przychód', r.type)}${radio('type', 'expense', 'Wydatek', r.type)}</div>
      <div class="group">
        ${field('Nazwa', `<input name="name" value="${esc(r.name)}" placeholder="np. Pensja — umowa o pracę" autofocus>`)}
        ${field('Kwota co miesiąc', `<input name="amount" type="number" step="0.01" min="0" inputmode="decimal" value="${r.amount}" placeholder="0,00">`, 'zł')}
        ${field('Kategoria', `<input name="category" list="cat-${r.type}" value="${esc(r.category)}">`)}
      </div>
      <div class="group">
        ${field('Dzień miesiąca', `<input name="day" type="number" min="1" max="31" value="${r.day}">`)}
        ${field('Od miesiąca', `<input name="start" type="month" value="${esc(r.start || cur)}">`)}
        <label class="row"><span>Aktywna</span><input type="checkbox" class="switch" name="active" ${r.active !== false ? 'checked' : ''}></label>
      </div>
      <p class="hint">W dniu płatności pozycja sama dopisze się do transakcji danego miesiąca. Wybierz miesiąc wstecz, żeby uzupełnić wcześniejsze miesiące.</p>
      ${catLists()}
      ${ex ? `<button type="button" class="btn-danger" data-act="recDel" data-id="${r.id}">Usuń stałą pozycję</button>` : ''}`,
    onMount(form) {
      $$('[name=type]', form).forEach(x => x.addEventListener('change', () => {
        const type = form.elements.type.value;
        form.elements.category.setAttribute('list', 'cat-' + type);
        if (!ex && ['Wynagrodzenie', 'Inne', ''].includes(form.elements.category.value)) form.elements.category.value = type === 'income' ? 'Wynagrodzenie' : 'Inne';
      }));
    },
    onSave(form) {
      const E = form.elements;
      const name = val(form, 'name');
      if (!name) { invalid(E.name); return false; }
      const amount = num(val(form, 'amount'));
      if (amount <= 0) { invalid(E.amount); return false; }
      const start = /^\d{4}-\d{2}$/.test(val(form, 'start')) ? val(form, 'start') : cur;
      const type = E.type.value;
      const data = {
        type, name, amount: Math.round(amount * 100) / 100,
        category: val(form, 'category') || (type === 'income' ? 'Wynagrodzenie' : 'Inne'),
        day: Math.min(31, Math.max(1, Math.round(num(val(form, 'day'))) || 1)), start, active: E.active.checked,
      };
      if (ex) Object.assign(ex, data);
      else S.finance.recurring.push({ id: uid(), posted: [], ...data });
      const n = applyRecurring();
      commit();
      toast(n ? `Zapisano · dopisano ${plural(n, 'transakcję', 'transakcje', 'transakcji')}` : 'Zapisano stałą pozycję');
    },
  });
}

function budgetForm(id) {
  const ex = (S.finance.budgets || []).find(b => b.id === id);
  const b = ex || { name: '', amount: '' };
  openSheet({
    title: ex ? 'Edytuj budżet' : 'Nowy budżet',
    body: `
      <div class="group">
        ${field('Na co', `<input name="name" list="cat-expense" value="${esc(b.name)}" placeholder="np. Paliwo, Papierosy" autofocus>`)}
        ${field('Miesięcznie', `<input name="amount" type="number" step="1" min="0" inputmode="decimal" value="${b.amount}" placeholder="0">`, 'zł')}
      </div>
      <p class="hint">Budżet liczy wydatki z kategorii o tej samej nazwie. Dodając wydatek, wybierz kategorię „${esc(b.name || 'Paliwo')}”.</p>
      ${catLists()}
      ${ex ? `<button type="button" class="btn-danger" data-act="budDel" data-id="${b.id}">Usuń budżet</button>` : ''}`,
    onSave(form) {
      const name = val(form, 'name');
      if (!name) { invalid(form.elements.name); return false; }
      const amount = num(val(form, 'amount'));
      if (amount <= 0) { invalid(form.elements.amount); return false; }
      if (!ex && S.finance.budgets.some(x => x.name.toLowerCase() === name.toLowerCase())) { toast('Taki budżet już istnieje'); return false; }
      if (ex) Object.assign(ex, { name, amount }); else S.finance.budgets.push({ id: uid(), name, amount });
      commit(); toast('Zapisano budżet');
    },
  });
}

function defaultTxDate() {
  const t = today();
  return t.startsWith(S.ui.month) ? t : S.ui.month + '-01';
}
const catLists = () => `
  <datalist id="cat-expense">${CATS.expense.map(c => `<option value="${c[0]}">`).join('')}${customCats('expense')}</datalist>
  <datalist id="cat-income">${CATS.income.map(c => `<option value="${c[0]}">`).join('')}${customCats('income')}</datalist>`;
function customCats(type) {
  const base = new Set(CATS[type].map(c => c[0]));
  const extra = type === 'expense' ? (S.finance.budgets || []).map(b => b.name) : [];
  return [...new Set([...extra, ...S.finance.tx.filter(t => t.type === type && t.category).map(t => t.category)].filter(c => !base.has(c)))]
    .map(c => `<option value="${esc(c)}">`).join('');
}

function txForm(id) {
  const ex = S.finance.tx.find(t => t.id === id);
  const t = ex || { type: 'expense', amount: '', category: '', date: defaultTxDate(), note: '' };
  openSheet({
    title: ex ? 'Edytuj transakcję' : 'Nowa transakcja',
    body: `
      <div class="segmented full">${radio('type', 'expense', 'Wydatek', t.type)}${radio('type', 'income', 'Wpływ', t.type)}</div>
      <div class="group">
        ${field('Kwota', `<input name="amount" type="number" step="0.01" min="0" inputmode="decimal" value="${t.amount}" placeholder="0,00" autofocus>`, 'zł')}
        ${field('Kategoria', `<input name="category" list="cat-${t.type}" value="${esc(t.category)}" placeholder="Wybierz lub wpisz">`)}
        ${field('Data', `<input name="date" type="date" value="${t.date}">`)}
        ${field('Opis', `<input name="note" value="${esc(t.note)}" placeholder="np. Biedronka">`)}
      </div>
      ${catLists()}
      ${ex ? `<button type="button" class="btn-danger" data-act="txDel" data-id="${t.id}">Usuń transakcję</button>` : ''}`,
    onMount(form) {
      $$('[name=type]', form).forEach(r => r.addEventListener('change', () => form.elements.category.setAttribute('list', 'cat-' + form.elements.type.value)));
    },
    onSave(form) {
      const amount = num(val(form, 'amount'));
      if (amount <= 0) { invalid(form.elements.amount); return false; }
      const type = form.elements.type.value;
      const data = { type, amount: Math.round(amount * 100) / 100, category: val(form, 'category') || 'Inne', date: val(form, 'date') || today(), note: val(form, 'note') };
      if (ex) Object.assign(ex, data);
      else S.finance.tx.push({ id: uid(), created: Date.now(), ...data });
      if (!data.date.startsWith(S.ui.month)) S.ui.month = data.date.slice(0, 7);
      commit(); toast(ex ? 'Zapisano zmiany' : (type === 'income' ? 'Dodano wpływ' : 'Dodano wydatek'));
      budgetAlert(data);
    },
  });
}

function loanForm(id) {
  const ex = S.finance.loans.find(l => l.id === id);
  const l = ex || { name: '', total: '', remaining: '', installment: '', rate: '', payDay: '' };
  openSheet({
    title: ex ? 'Edytuj kredyt' : 'Nowy kredyt',
    body: `
      <div class="group">
        ${field('Nazwa', `<input name="name" value="${esc(l.name)}" placeholder="np. Kredyt hipoteczny" autofocus>`)}
        ${field('Kwota kredytu', `<input name="total" type="number" step="0.01" min="0" value="${l.total}" placeholder="0">`, 'zł')}
        ${field('Pozostało do spłaty', `<input name="remaining" type="number" step="0.01" min="0" value="${l.remaining}" placeholder="= kwota kredytu">`, 'zł')}
      </div>
      <div class="group">
        ${field('Rata miesięczna', `<input name="installment" type="number" step="0.01" min="0" value="${l.installment}" placeholder="0">`, 'zł')}
        ${field('Oprocentowanie', `<input name="rate" type="number" step="0.01" min="0" value="${l.rate}" placeholder="0">`, '%')}
        ${field('Dzień płatności', `<input name="payDay" type="number" min="1" max="31" value="${l.payDay}" placeholder="np. 10">`)}
      </div>
      <p class="hint">„Zapłacono ratę” zmniejsza pozostałą kwotę i dodaje wydatek w kategorii Kredyty.</p>
      ${ex ? `<button type="button" class="btn-danger" data-act="loanDel" data-id="${l.id}">Usuń kredyt</button>` : ''}`,
    onSave(form) {
      const name = val(form, 'name');
      if (!name) { invalid(form.elements.name); return false; }
      const total = num(val(form, 'total'));
      if (total <= 0) { invalid(form.elements.total); return false; }
      const remRaw = val(form, 'remaining');
      const data = {
        name, total, remaining: remRaw === '' ? total : num(remRaw),
        installment: num(val(form, 'installment')), rate: num(val(form, 'rate')),
        payDay: Math.min(31, Math.max(0, Math.round(num(val(form, 'payDay'))))) || '',
      };
      if (ex) Object.assign(ex, data); else S.finance.loans.push({ id: uid(), ...data });
      commit(); toast(ex ? 'Zapisano kredyt' : 'Dodano kredyt');
    },
  });
}

/* =========================================================
   DIETA
   ========================================================= */
const kcalFrom = (p, f, c) => Math.round(p * 4 + f * 9 + c * 4);
function totals(items) {
  return items.reduce((t, i) => ({ kcal: t.kcal + num(i.kcal), p: t.p + num(i.p), f: t.f + num(i.f), c: t.c + num(i.c) }), { kcal: 0, p: 0, f: 0, c: 0 });
}

function renderDiet() {
  const d = S.ui.dietDate, items = S.diet.days[d] || [], G = S.diet.goals;
  const eaten = totals(items.filter(i => i.eaten));
  const all = totals(items);
  const isToday = d === today();
  const plannedOnly = items.length && !items.some(i => i.eaten);

  // rozkład makro (z całego dnia)
  const pk = all.p * 4, fk = all.f * 9, ck = all.c * 4, tk = pk + fk + ck;
  const pct = v => tk ? Math.round(v / tk * 100) : 0;

  const rows = ['kcal', 'p', 'f', 'c'].map(k => {
    const v = eaten[k], g = num(G[k]), m = MACRO[k];
    const rest = g - v;
    const pr = g ? Math.min(100, v / g * 100) : 0;
    return `
      <div class="macro-row">
        <div class="name"><i style="background:${m.color}"></i>${m.label}</div>
        <div class="val">${NUM.format(Math.round(v))} <small>/ ${NUM.format(g)} ${m.unit}</small></div>
        <div class="progress"><span style="width:${pr}%;background:${m.color}"></span></div>
        <div class="rest">${rest >= 0 ? `Zostało ${NUM.format(Math.round(rest))} ${m.unit}` : `Ponad cel o ${NUM.format(Math.round(-rest))} ${m.unit}`}${all[k] !== v ? ` · w planie ${NUM.format(Math.round(all[k]))} ${m.unit}` : ''}</div>
      </div>`;
  }).join('');

  return `
    ${titleBar('Dieta', '', `
      ${!isToday ? '<button class="btn btn-gray" data-act="dietToday">Dziś</button>' : ''}
      <div class="stepper">
        <button data-act="dietDay" data-dir="-1" aria-label="Poprzedni dzień">${I.left}</button>
        <span class="label">${relDay(d)}</span>
        <button data-act="dietDay" data-dir="1" aria-label="Następny dzień">${I.right}</button>
      </div>
      <input type="date" class="btn btn-gray" style="width:auto" value="${d}" data-change="dietPick" aria-label="Wybierz dzień">`)}

    ${weeklyDiet()}
    <section class="card">
      <div class="card-head"><h2>Szybki wpis</h2><span class="meta">wpisz i policz makro</span></div>
      <div style="display:flex;gap:8px;align-items:center">
        <input id="dietQ" placeholder="jajko 3, tymbark 300, kebab, snickers" autocapitalize="off" autocomplete="off" autocorrect="off" style="flex:1;font:inherit;color:var(--label);background:var(--fill);border:1px solid var(--sep);border-radius:12px;padding:12px 14px;outline:none" onkeydown="if(event.key==='Enter')dietQuick()">
        <button class="btn btn-tinted" onclick="dietQuick()">Dodaj</button>
      </div>
      <p class="hint" style="margin:8px 0 0;color:var(--label-2);font-size:12px">Zna kilkaset polskich produktów i marek oraz twoje „Moje produkty”. Gramy, ml, litry albo sztuki (jajko 2, piwo 1). „woda 500” dolewa szklanki w GRIND. Kilka rzeczy po przecinku.</p>
    </section>

    <div class="grid two-wide">
      <section class="card">
        <div class="card-head">
          <h2>${plannedOnly ? 'Plan dnia' : 'Podsumowanie dnia'}</h2>
          <button class="btn btn-plain" data-act="goals">Cele</button>
        </div>
        <div class="rings-card">
          <div class="rings">${ringsSVG(eaten, G)}</div>
          <div class="macro-rows">${rows}</div>
        </div>
        ${plannedOnly ? '<p class="hint" style="padding:12px 0 0;color:var(--label-2);font-size:13px">Pierścienie pokazują zjedzone posiłki — odhacz pozycje, gdy je zjesz.</p>' : ''}
      </section>
      <section class="card">
        <div class="card-head"><h2>Rozkład makro</h2><span class="meta">${NUM.format(Math.round(all.kcal))} kcal w planie</span></div>
        ${tk ? `
          <div class="split">
            <span style="width:${pct(pk)}%;background:var(--blue)"></span>
            <span style="width:${pct(fk)}%;background:var(--orange)"></span>
            <span style="width:${pct(ck)}%;background:var(--green)"></span>
          </div>
          <div class="split-legend">
            <span><i style="background:var(--blue)"></i>Białko ${pct(pk)}%</span>
            <span><i style="background:var(--orange)"></i>Tłuszcze ${pct(fk)}%</span>
            <span><i style="background:var(--green)"></i>Węglowodany ${pct(ck)}%</span>
          </div>` : empty('Brak pozycji', 'Dodaj posiłki, aby zobaczyć rozkład.')}
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:18px">
          <button class="btn btn-tinted" data-act="dietCopy">Kopiuj z poprzedniego dnia</button>
          ${items.length ? '<button class="btn btn-gray" data-act="dietClear">Wyczyść dzień</button>' : ''}
        </div>
      </section>
    </div>

    ${weightCard()}

    <div class="grid two meals">
      ${MEALS.map(meal => mealCard(meal, items.filter(i => i.meal === meal))).join('')}
    </div>

    <section class="card">
      <div class="card-head">
        <h2>Moje produkty</h2>
        <button class="btn btn-tinted" data-act="foodAdd">${I.plus}Nowy produkt</button>
      </div>
      ${S.diet.foods.length ? `<div class="list">${[...S.diet.foods].sort((a, b) => a.name.localeCompare(b.name, 'pl')).map(f => `
        <div class="item no-icon" data-act="foodEdit" data-id="${f.id}">
          <div class="main"><div class="t">${esc(f.name)}</div><div class="d">na 100 ${f.unit === 'ml' ? 'ml' : 'g'} · ${NUM.format(f.kcal)} kcal · B ${NUM.format(f.p)} · T ${NUM.format(f.f)} · W ${NUM.format(f.c)}${f.portion ? ` · porcja ${f.portion} ${f.unit === 'ml' ? 'ml' : 'g'}` : ''}${f.ean ? ' · ma kod kreskowy' : ''}</div></div>
          <div class="amt">${NUM.format(f.kcal)} <span style="color:var(--label-2);font-weight:400">kcal</span></div>
        </div>`).join('')}</div>` : empty('Brak zapisanych produktów', 'Zapisz często jedzone produkty, aby dodawać je jednym kliknięciem.')}
    </section>`;
}

function ringsSVG(v, G) {
  const keys = ['kcal', 'p', 'f', 'c'];
  const sw = 15, gap = 3;
  return `<svg viewBox="0 0 200 200" role="img" aria-label="Postęp kalorii i makroskładników">
    ${keys.map((k, i) => {
      const r = 92 - sw / 2 - i * (sw + gap);
      const C = 2 * Math.PI * r;
      const p = G[k] ? Math.min(v[k] / G[k], 1) : 0;
      const col = MACRO[k].color;
      return `<circle class="ring-bg" cx="100" cy="100" r="${r}" fill="none" stroke-width="${sw}" style="stroke:${col}"/>
        <circle class="ring-fg" cx="100" cy="100" r="${r}" fill="none" stroke-width="${sw}" stroke-linecap="round" style="stroke:${col}"
          stroke-dasharray="${p > 0 ? Math.max(p * C, 0.01) : 0} ${C}" transform="rotate(-90 100 100)"><title>${MACRO[k].label}: ${Math.round(p * 100)}%</title></circle>`;
    }).join('')}
  </svg>`;
}

function mealCard(meal, items) {
  const t = totals(items);
  return `
    <section class="card meal">
      <div class="card-head">
        <h2>${meal}</h2>
        <span class="sum">${items.length ? `${Math.round(t.kcal)} kcal · B ${Math.round(t.p)} · T ${Math.round(t.f)} · W ${Math.round(t.c)}` : ''}</span>
      </div>
      ${items.length ? `<div class="list">${items.map(i => `
        <div class="item food ${i.eaten ? '' : 'planned'}" data-act="itemEdit" data-id="${i.id}">
          <button class="check ${i.eaten ? 'on' : ''}" data-act="itemToggle" data-id="${i.id}" aria-label="${i.eaten ? 'Zjedzone' : 'Zaplanowane'}" title="${i.eaten ? 'Zjedzone' : 'Zaplanowane — kliknij, gdy zjesz'}">${I.check}</button>
          <div class="main">
            <div class="t">${esc(i.name)}${i.g ? ` <span style="color:var(--label-2);font-weight:400">${qtyText(i)}</span>` : ''}</div>
            <div class="macros">B ${NUM.format(r1(i.p))} · T ${NUM.format(r1(i.f))} · W ${NUM.format(r1(i.c))}</div>
          </div>
          <div class="kcal">${Math.round(i.kcal)} <small>kcal</small></div>
        </div>`).join('')}</div>` : ''}
      <div class="meal-actions">
        <button class="add-row" data-act="itemAdd" data-meal="${meal}">${I.plusCircle}Dodaj produkt</button>
        ${(S.diet.sets || []).length ? `<button class="add-row muted" data-act="mealSetPick" data-meal="${meal}">Z zestawu</button>` : ''}
        ${items.length ? `<button class="add-row muted" data-act="mealSetSave" data-meal="${meal}">Zapisz zestaw</button>` : ''}
      </div>
    </section>`;
}

function itemForm(id, meal) {
  const d = S.ui.dietDate;
  const list = S.diet.days[d] || [];
  const ex = list.find(i => i.id === id);
  const it = ex || { meal: meal || MEALS[0], name: '', g: 100, kcal: '', p: '', f: '', c: '', eaten: d <= today() };
  const unit0 = UNITS[it.unit] ? it.unit : 'g';
  const qty0 = it.qty != null && it.qty !== '' ? it.qty : it.g;
  const foods = [...S.diet.foods].sort((a, b) => a.name.localeCompare(b.name, 'pl'));
  openSheet({
    title: ex ? 'Edytuj produkt' : 'Dodaj produkt',
    body: `
      ${ex ? '' : scanBlock()}
      ${foods.length ? `<div class="group">${field('Z moich produktów', `<select name="food"><option value="">— wybierz —</option>${foods.map(f => `<option value="${f.id}" ${ex && ex.foodId === f.id ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}</select>`)}</div>` : ''}
      <div class="group">
        ${field('Nazwa', `<input name="name" value="${esc(it.name)}" placeholder="np. Owsianka" ${ex ? '' : 'autofocus'}>`)}
        <label class="row qty-row"><span>Ilość</span>
          <input name="qty" type="number" step="any" min="0" inputmode="decimal" value="${qty0}">
          <select name="unit" class="unit-sel" aria-label="Jednostka">${unitOptions(unit0)}</select>
        </label>
        <div class="row approx" hidden><span></span></div>
        ${field('Posiłek', `<select name="meal">${MEALS.map(m => `<option ${m === it.meal ? 'selected' : ''}>${m}</option>`).join('')}</select>`)}
      </div>
      <div class="section-label" style="margin-top:18px">Wartości dla podanej ilości</div>
      <div class="group">
        ${field('Białko', `<input name="p" type="number" step="0.1" min="0" inputmode="decimal" value="${it.p}" placeholder="0">`, 'g')}
        ${field('Tłuszcze', `<input name="f" type="number" step="0.1" min="0" inputmode="decimal" value="${it.f}" placeholder="0">`, 'g')}
        ${field('Węglowodany', `<input name="c" type="number" step="0.1" min="0" inputmode="decimal" value="${it.c}" placeholder="0">`, 'g')}
        ${field('Kalorie', `<input name="kcal" type="number" step="1" min="0" inputmode="decimal" value="${it.kcal}" placeholder="auto z makro">`, 'kcal')}
      </div>
      <p class="hint">Zmiana ilości lub jednostki od razu przelicza kalorie i makro. Kalorie bez wpisu liczą się z makro (B×4 + T×9 + W×4). Łyżka ≈ 15 g, łyżeczka ≈ 5 g, szklanka ≈ 250 ml.</p>
      <div class="group" style="margin-top:18px">
        <label class="row"><span>Zjedzone</span><input type="checkbox" class="switch" name="eaten" ${it.eaten ? 'checked' : ''}></label>
        ${ex && ex.foodId ? '' : '<label class="row"><span>Zapisz w Moich produktach</span><input type="checkbox" class="switch" name="saveFood"></label>'}
      </div>
      ${ex ? `<button type="button" class="btn-danger" data-act="itemDel" data-id="${it.id}">Usuń z dnia</button>` : ''}`,
    onMount(form) {
      const E = form.elements;
      const approx = form.querySelector('.approx');
      const grams = () => num(E.qty.value) * UNITS[E.unit.value].g;
      // base = wartości na 100 g; kcal === null → liczone z makro
      let base = null;
      const showApprox = () => {
        const u = E.unit.value, gr = grams();
        const show = !['g', 'ml'].includes(u) && gr > 0;
        approx.hidden = !show;
        if (show) approx.firstElementChild.textContent = `≈ ${NUM.format(r1(gr))} ${u === 'l' || form.dataset.funit === 'ml' ? 'ml' : 'g'}`;
      };
      const baseFromFields = () => {
        const gr = grams();
        if (!(gr > 0)) { base = null; return; }
        const k = 100 / gr;
        const p = num(E.p.value), f = num(E.f.value), c = num(E.c.value);
        const kc = E.kcal.value === '' ? null : num(E.kcal.value);
        const auto = kc === null || Math.abs(kc - kcalFrom(p, f, c)) <= 1;
        base = { p: p * k, f: f * k, c: c * k, kcal: auto ? null : kc * k };
      };
      const fill = () => {
        showApprox();
        if (!base) return;
        const k = grams() / 100;
        const p = r1(base.p * k), f = r1(base.f * k), c = r1(base.c * k);
        E.p.value = p || (base.p ? p : ''); E.f.value = f || (base.f ? f : ''); E.c.value = c || (base.c ? c : '');
        const kc = base.kcal === null ? kcalFrom(p, f, c) : Math.round(base.kcal * k);
        E.kcal.value = kc || '';
      };
      const useFood = food => {
        if (E.food) E.food.value = food.id;
        E.name.value = food.name;
        form.dataset.funit = food.unit === 'ml' ? 'ml' : 'g';
        if (food.portion) { E.qty.value = food.portion; E.unit.value = food.unit === 'ml' ? 'ml' : 'g'; }
        else if (food.unit === 'ml' && E.unit.value === 'g') E.unit.value = 'ml';
        base = { p: num(food.p), f: num(food.f), c: num(food.c), kcal: num(food.kcal) };
        fill();
      };
      if (ex && grams() > 0 && (it.p !== '' || it.kcal !== '')) baseFromFields();
      showApprox();
      if (E.food) E.food.addEventListener('change', () => {
        const f = S.diet.foods.find(x => x.id === E.food.value);
        if (f) useFood(f);
      });
      ['input', 'change'].forEach(ev => {
        E.qty.addEventListener(ev, fill);
        E.unit.addEventListener(ev, fill);
      });
      ['p', 'f', 'c'].forEach(n => E[n].addEventListener('input', () => {
        if (E.food) E.food.value = '';
        if (!base || base.kcal === null) E.kcal.value = kcalFrom(num(E.p.value), num(E.f.value), num(E.c.value)) || '';
        baseFromFields();
      }));
      E.kcal.addEventListener('input', () => { if (E.food) E.food.value = ''; baseFromFields(); });
      bindScan(form, {
        onCode(ean) { form.dataset.ean = ean; },
        onFood: useFood,
        onLabel(r) {
          if (E.food) E.food.value = '';
          if (r.name) E.name.value = r.name;
          const amount = r.portion || r.net;
          if (amount) { E.qty.value = amount; E.unit.value = r.unit === 'ml' ? 'ml' : 'g'; }
          else if (r.unit === 'ml' && E.unit.value === 'g') E.unit.value = 'ml';
          base = { p: r.p, f: r.f, c: r.c, kcal: r.kcal || null };
          form.dataset.portion = r.portion || '';
          form.dataset.funit = r.unit;
          fill();
          if (E.saveFood) E.saveFood.checked = true;
          if (!r.name) E.name.focus();
        },
      });
    },
    onSave(form) {
      const E = form.elements;
      const name = val(form, 'name');
      if (!name) { invalid(E.name); return false; }
      const p = num(E.p.value), f = num(E.f.value), c = num(E.c.value);
      const kcal = E.kcal.value === '' ? kcalFrom(p, f, c) : num(E.kcal.value);
      const qty = num(E.qty.value), unit = E.unit.value;
      const g = r1(qty * UNITS[unit].g);
      const ean = form.dataset.ean || '';
      const data = { name, g, qty, unit, p: r1(p), f: r1(f), c: r1(c), kcal: Math.round(kcal), meal: E.meal.value, eaten: E.eaten.checked, foodId: E.food && E.food.value ? E.food.value : (ex && ex.foodId) || '' };
      const linked = data.foodId && S.diet.foods.find(x => x.id === data.foodId);
      if (linked && ean && !linked.ean) linked.ean = ean;
      if (!linked && g > 0 && ((E.saveFood && E.saveFood.checked) || ean)) {
        const k = 100 / g;
        const food = {
          id: uid(), name, kcal: Math.round(kcal * k), p: r1(p * k), f: r1(f * k), c: r1(c * k),
          portion: num(form.dataset.portion) || (unit === 'g' && g !== 100 ? g : ''),
          unit: (form.dataset.funit === 'ml' || unit === 'ml' || unit === 'l') ? 'ml' : 'g',
          ean,
        };
        S.diet.foods.push(food); data.foodId = food.id;
      }
      if (!S.diet.days[d]) S.diet.days[d] = [];
      if (ex) Object.assign(ex, data); else S.diet.days[d].push({ id: uid(), ...data });
      commit(); toast(ex ? 'Zapisano' : `Dodano do: ${data.meal}`);
    },
  });
}

function foodForm(id) {
  const ex = S.diet.foods.find(f => f.id === id);
  const f = ex || { name: '', kcal: '', p: '', f: '', c: '', portion: '', unit: 'g', ean: '' };
  const fu = f.unit === 'ml' ? 'ml' : 'g';
  openSheet({
    title: ex ? 'Edytuj produkt' : 'Nowy produkt',
    body: `
      ${scanBlock()}
      <div class="group">
        ${field('Nazwa', `<input name="name" value="${esc(f.name)}" placeholder="np. Pierś z kurczaka" ${ex ? '' : 'autofocus'}>`)}
        ${field('Mierzone w', `<select name="unit"><option value="g" ${fu === 'g' ? 'selected' : ''}>gramach (g)</option><option value="ml" ${fu === 'ml' ? 'selected' : ''}>mililitrach (ml)</option></select>`)}
        ${field('Typowa porcja', `<input name="portion" type="number" min="0" step="any" inputmode="decimal" value="${f.portion}" placeholder="opcjonalnie">`, `<span class="fu">${fu}</span>`)}
        ${field('Kod kreskowy', `<input name="ean" inputmode="numeric" value="${esc(f.ean || '')}" placeholder="opcjonalnie">`)}
      </div>
      <div class="section-label" style="margin-top:18px">Wartości na 100 <span class="fu">${fu}</span></div>
      <div class="group">
        ${field('Białko', `<input name="p" type="number" step="0.1" min="0" inputmode="decimal" value="${f.p}" placeholder="0">`, 'g')}
        ${field('Tłuszcze', `<input name="f" type="number" step="0.1" min="0" inputmode="decimal" value="${f.f}" placeholder="0">`, 'g')}
        ${field('Węglowodany', `<input name="c" type="number" step="0.1" min="0" inputmode="decimal" value="${f.c}" placeholder="0">`, 'g')}
        ${field('Kalorie', `<input name="kcal" type="number" step="1" min="0" inputmode="decimal" value="${f.kcal}" placeholder="auto z makro">`, 'kcal')}
      </div>
      ${ex ? `<button type="button" class="btn-danger" data-act="foodDel" data-id="${f.id}">Usuń produkt</button>` : ''}`,
    onMount(form) {
      const E = form.elements;
      const syncUnit = () => form.querySelectorAll('.fu').forEach(s => { s.textContent = E.unit.value; });
      E.unit.addEventListener('change', syncUnit);
      bindScan(form, {
        onCode(ean) {
          const other = S.diet.foods.find(x => x.ean === ean && x !== ex);
          if (other) { toast(`Ten kod ma już produkt: ${other.name}`); return; }
          E.ean.value = ean;
        },
        onLabel(r) {
          if (r.name) E.name.value = r.name;
          E.unit.value = r.unit === 'ml' ? 'ml' : 'g'; syncUnit();
          if (r.portion || r.net) E.portion.value = r.portion || r.net;
          E.p.value = r.p; E.f.value = r.f; E.c.value = r.c; E.kcal.value = r.kcal || '';
        },
      });
    },
    onSave(form) {
      const name = val(form, 'name');
      if (!name) { invalid(form.elements.name); return false; }
      const p = num(val(form, 'p')), fa = num(val(form, 'f')), c = num(val(form, 'c'));
      const kRaw = val(form, 'kcal');
      const ean = String(val(form, 'ean') || '').replace(/\D/g, '');
      const data = { name, p: r1(p), f: r1(fa), c: r1(c), kcal: kRaw === '' ? kcalFrom(p, fa, c) : Math.round(num(kRaw)), portion: num(val(form, 'portion')) || '', unit: form.elements.unit.value, ean };
      if (ex) Object.assign(ex, data); else S.diet.foods.push({ id: uid(), ...data });
      commit(); toast('Zapisano produkt');
    },
  });
}

function goalsForm() {
  const G = S.diet.goals;
  openSheet({
    title: 'Cele dzienne',
    body: `
      <div class="group">
        ${field('Kalorie', `<input name="kcal" type="number" min="0" value="${G.kcal}">`, 'kcal')}
        ${field('Białko', `<input name="p" type="number" min="0" value="${G.p}">`, 'g')}
        ${field('Tłuszcze', `<input name="f" type="number" min="0" value="${G.f}">`, 'g')}
        ${field('Węglowodany', `<input name="c" type="number" min="0" value="${G.c}">`, 'g')}
      </div>
      <p class="hint" id="goalHint"></p>
      <button type="button" class="big-add" id="goalCalc">Ustaw kalorie z makro</button>`,
    onMount(form) {
      const E = form.elements;
      const upd = () => { $('#goalHint').textContent = `Z makro wychodzi ${kcalFrom(num(E.p.value), num(E.f.value), num(E.c.value))} kcal.`; };
      ['p', 'f', 'c'].forEach(n => E[n].addEventListener('input', upd)); upd();
      $('#goalCalc').onclick = () => { E.kcal.value = kcalFrom(num(E.p.value), num(E.f.value), num(E.c.value)); };
    },
    onSave(form) {
      S.diet.goals = { kcal: num(val(form, 'kcal')), p: num(val(form, 'p')), f: num(val(form, 'f')), c: num(val(form, 'c')) };
      commit(); toast('Zapisano cele');
    },
  });
}

/* =========================================================
   TRENING
   ========================================================= */
const setVolume = s => num(s.reps) * num(s.weight);
const workoutVolume = w => sum(w.exercises || [], e => sum(e.sets || [], setVolume));
const workoutSets = w => sum(w.exercises || [], e => (e.sets || []).length);
const fmtDur = min => { min = Math.round(min); if (!min) return '0 min'; const h = Math.floor(min / 60), m = min % 60; return h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`; };
const planOf = date => S.training.plan[weekdayIdx(date)];
const hasPlan = p => p && (p.name || p.exercises.length);

function renderTraining() {
  const v = S.ui.trainView;
  return `
    ${titleBar('Trening', '', seg('ui.trainView', [['log', 'Dziennik'], ['plan', 'Planer']], v))}
    ${v === 'plan' ? renderPlanner() : renderLog()}`;
}

function renderLog() {
  const logs = S.training.logs;
  const cm = S.ui.calMonth;
  const monthLogs = logs.filter(l => l.date.startsWith(cm));
  const sel = S.ui.trainDate;
  const dayLogs = logs.filter(l => l.date === sel);
  const last = [...logs].filter(l => l.date <= today()).sort((a, b) => b.date.localeCompare(a.date))[0];
  const daysAgo = last ? Math.round((parseISO(today()) - parseISO(last.date)) / 864e5) : null;
  const plan = planOf(sel);
  const history = [...logs].sort((a, b) => b.date.localeCompare(a.date) || (b.created || 0) - (a.created || 0));
  const XS = exStats();

  return `
    <div class="grid stats">
      ${stat(`Treningi · ${fmtMonthShort(cm)}`, monthLogs.length, '', `${new Set(monthLogs.map(l => l.date)).size} dni aktywnych`, 'var(--blue)')}
      ${stat('Łączny czas', fmtDur(sum(monthLogs, 'duration')), '', 'w wybranym miesiącu', 'var(--green)')}
      ${stat('Objętość', `${NUM.format(Math.round(sum(monthLogs, workoutVolume)))} kg`, '', `${sum(monthLogs, workoutSets)} serii`, 'var(--orange)')}
      ${stat('Ostatni trening', last ? (daysAgo === 0 ? 'Dziś' : daysAgo === 1 ? 'Wczoraj' : `${daysAgo} dni temu`) : '—', '', last ? esc(last.title || last.type) : 'Brak zapisów', 'var(--purple)')}
    </div>
    <div class="grid two">
      <section class="card">${calendar(cm, sel)}</section>
      <section class="card">
        <div class="card-head">
          <h2>${relDay(sel)}</h2>
          <button class="btn btn-tinted" data-act="logAdd">${I.plus}Dodaj trening</button>
        </div>
        ${hasPlan(plan) && !dayLogs.length ? `
          <div class="workout" data-act="logFromPlan" style="border:1px dashed var(--label-3);background:transparent">
            <div class="workout-top"><b>${esc(plan.name || 'Plan')}</b><span class="pill blue">Zaplanowany</span></div>
            ${plan.exercises.slice(0, 4).map(planExLine).join('')}
            <div class="mini-add">Rozpocznij z planu →</div>
          </div>` : ''}
        ${dayLogs.map(workoutCard).join('')}
        ${!dayLogs.length && !hasPlan(plan) ? empty('Brak treningu', 'Dzień odpoczynku? Albo dodaj trening, który wykonałeś.') : ''}
      </section>
    </div>
    <div class="grid two">
      ${progressCard(XS)}
      ${recordsCard(XS)}
    </div>
    ${timerCard()}
    <section class="card">
      <div class="card-head"><h2>Historia</h2><span class="meta">${logs.length} zapisanych treningów</span></div>
      ${history.length ? `<div class="list scroll">${history.map(w => `
        <div class="item" data-act="logPick" data-date="${w.date}">
          <div class="ico" style="background:${typeColor(w.type)}">${esc((w.type || '?')[0])}</div>
          <div class="main"><div class="t">${esc(w.title || w.type)}</div><div class="d">${fmtDate(w.date)} · ${esc(w.type)}${w.exercises.length ? ` · ${w.exercises.length} ćw.` : ''}</div></div>
          <div class="amt" style="font-weight:500;color:var(--label-2)">${w.duration ? fmtDur(w.duration) : ''}</div>
        </div>`).join('')}</div>` : empty('Brak historii', 'Zapisane treningi pojawią się tutaj.')}
    </section>`;
}

function typeColor(t) {
  const map = { 'Siłowy': 'blue', 'Cardio': 'red', 'Bieganie': 'orange', 'Rower': 'green', 'Pływanie': 'teal', 'Rozciąganie': 'purple', 'Sporty drużynowe': 'indigo' };
  return `var(--${map[t] || 'gray'})`;
}

function calendar(cm, sel) {
  const first = parseISO(cm + '-01');
  const start = addDays(cm + '-01', -((first.getDay() + 6) % 7));
  const logDates = new Set(S.training.logs.map(l => l.date));
  const t = today();
  let cells = DAYS_SHORT.map(d => `<div class="wd">${d}</div>`).join('');
  for (let i = 0; i < 42; i++) {
    const d = addDays(start, i);
    if (i === 35 && !d.startsWith(cm)) break;
    const cls = ['day', d.startsWith(cm) ? '' : 'out', d === t ? 'today' : '', d === sel ? 'sel' : '', logDates.has(d) ? 'has' : '', hasPlan(planOf(d)) && d >= t ? 'planned' : ''].filter(Boolean).join(' ');
    const dot = logDates.has(d) || (hasPlan(planOf(d)) && d >= t);
    cells += `<button class="${cls}" data-act="calPick" data-date="${d}">${parseISO(d).getDate()}${dot ? '<i class="dot"></i>' : ''}</button>`;
  }
  return `
    <div class="cal-head">
      <b>${fmtMonth(cm)}</b>
      <div class="cal-nav">
        <button data-act="calMonth" data-dir="-1" aria-label="Poprzedni miesiąc">${I.left}</button>
        <button data-act="calMonth" data-dir="1" aria-label="Następny miesiąc">${I.right}</button>
      </div>
    </div>
    <div class="cal">${cells}</div>
    <div class="split-legend" style="margin-top:12px">
      <span><i style="background:var(--blue)"></i>Wykonany trening</span>
      <span><i style="border:1px solid var(--label-3)"></i>Zaplanowany</span>
    </div>`;
}

function workoutCard(w) {
  const vol = workoutVolume(w);
  const prs = exStats().prEvents;
  return `
    <div class="workout" data-act="logEdit" data-id="${w.id}">
      <div class="workout-top">
        <b>${esc(w.title || w.type)}</b>
        <span>${[w.type, w.duration ? fmtDur(w.duration) : '', vol ? `${NUM.format(Math.round(vol))} kg` : ''].filter(Boolean).map(esc).join(' · ')}</span>
      </div>
      ${(w.exercises || []).map(e => `<div class="ex-line"><span>${esc(e.name || 'Ćwiczenie')}${prs.has(w.id + '|' + exKey(e.name)) ? ` <span class="pill pr">${IC.trophy}Rekord</span>` : ''}</span><span>${summarizeSets(e.sets)}</span></div>`).join('')}
      ${w.note ? `<div class="note">${esc(w.note)}</div>` : ''}
    </div>`;
}
function summarizeSets(sets = []) {
  if (!sets.length) return '';
  const same = sets.every(s => s.reps == sets[0].reps && s.weight == sets[0].weight);
  const f = s => `${s.reps || '–'}${num(s.weight) ? ` × ${NUM.format(num(s.weight))} kg` : ''}`;
  if (same) return `${sets.length} × ${f(sets[0])}`;
  return sets.map(f).join(', ');
}
const planExLine = e => `<div class="ex-line"><span>${esc(e.name || 'Ćwiczenie')}</span><span>${[e.sets && `${e.sets} × ${e.reps || '–'}`, num(e.weight) ? `${NUM.format(num(e.weight))} kg` : ''].filter(Boolean).join(' · ')}</span></div>`;

function renderPlanner() {
  const t = weekdayIdx(today());
  return `
    <p style="color:var(--label-2);margin:-6px 0 16px">Ułóż tygodniowy plan. W dzienniku jednym kliknięciem rozpoczniesz trening z planu.</p>
    <div class="grid week">
      ${S.training.plan.map((p, i) => `
        <section class="card plan-day ${hasPlan(p) ? '' : 'rest'} ${i === t ? 'today' : ''}" data-act="planEdit" data-day="${i}">
          <div class="dname">${DAYS[i]}${i === t ? '<span class="pill" style="color:var(--red)">Dziś</span>' : ''}</div>
          <div class="pname">${hasPlan(p) ? esc(p.name || 'Trening') : 'Odpoczynek'}</div>
          ${p.exercises.map(planExLine).join('')}
          ${!hasPlan(p) ? '<div class="mini-add" style="margin-top:auto">Dodaj plan</div>' : ''}
        </section>`).join('')}
    </div>`;
}

/* ----- Edytor ćwiczeń (wspólny dla planu i dziennika) ----- */
let ED = null; // { mode: 'plan'|'log', ex: [...] }
function editorHTML() {
  if (!ED) return '';
  const cards = ED.ex.map((e, i) => ED.mode === 'plan' ? `
    <div class="ex-card">
      <div class="ex-card-head">
        <input data-ex="${i}" data-f="name" value="${esc(e.name)}" placeholder="Nazwa ćwiczenia" list="exNames">
        <button type="button" class="x-btn" data-act="exDel" data-ex="${i}" aria-label="Usuń ćwiczenie">${I.x}</button>
      </div>
      <div class="plan-row">
        <label>Serie<input data-ex="${i}" data-f="sets" type="number" min="0" value="${esc(e.sets)}"></label>
        <label>Powtórzenia<input data-ex="${i}" data-f="reps" value="${esc(e.reps)}" placeholder="np. 8-10"></label>
        <label>Ciężar (kg)<input data-ex="${i}" data-f="weight" type="number" step="0.5" min="0" value="${esc(e.weight)}"></label>
      </div>
    </div>` : `
    <div class="ex-card">
      <div class="ex-card-head">
        <input data-ex="${i}" data-f="name" value="${esc(e.name)}" placeholder="Nazwa ćwiczenia" list="exNames">
        <button type="button" class="x-btn" data-act="exDel" data-ex="${i}" aria-label="Usuń ćwiczenie">${I.x}</button>
      </div>
      <div class="sets">
        <div class="set-row head"><span>Seria</span><span>Powt.</span><span>kg</span><span></span></div>
        ${e.sets.map((s, j) => `
          <div class="set-row">
            <span class="idx">${j + 1}</span>
            <input data-ex="${i}" data-set="${j}" data-f="reps" type="number" min="0" value="${esc(s.reps)}" placeholder="0">
            <input data-ex="${i}" data-set="${j}" data-f="weight" type="number" step="0.5" min="0" value="${esc(s.weight)}" placeholder="0">
            <button type="button" class="x-btn" data-act="setDel" data-ex="${i}" data-set="${j}" aria-label="Usuń serię">${I.x}</button>
          </div>`).join('')}
      </div>
      <button type="button" class="mini-add" data-act="setAdd" data-ex="${i}">+ Dodaj serię</button>
    </div>`).join('');
  return `${cards}<button type="button" class="big-add" data-act="exAdd">${I.plus}Dodaj ćwiczenie</button>`;
}
function exNames() {
  const names = new Set();
  S.training.plan.forEach(p => p.exercises.forEach(e => e.name && names.add(e.name)));
  S.training.logs.forEach(l => l.exercises.forEach(e => e.name && names.add(e.name)));
  return `<datalist id="exNames">${[...names].map(n => `<option value="${esc(n)}">`).join('')}</datalist>`;
}
function rerenderEditor() { const c = $('#exEditor'); if (c) c.innerHTML = editorHTML(); }
function bindEditor(form) {
  form.addEventListener('input', e => {
    const el = e.target; if (!ED || el.dataset.ex === undefined) return;
    const ex = ED.ex[+el.dataset.ex]; if (!ex) return;
    if (el.dataset.set !== undefined) ex.sets[+el.dataset.set][el.dataset.f] = el.value;
    else ex[el.dataset.f] = el.value;
  });
}
const cleanEx = list => ED.mode === 'plan'
  ? list.filter(e => e.name.trim()).map(e => ({ name: e.name.trim(), sets: num(e.sets) || '', reps: String(e.reps || '').trim(), weight: num(e.weight) || '' }))
  : list.filter(e => e.name.trim() || e.sets.some(s => s.reps || s.weight)).map(e => ({
    name: e.name.trim() || 'Ćwiczenie',
    sets: e.sets.filter(s => s.reps !== '' || s.weight !== '').map(s => ({ reps: num(s.reps), weight: num(s.weight) })),
  }));

function planForm(day) {
  const p = S.training.plan[day];
  ED = { mode: 'plan', ex: p.exercises.map(e => ({ ...e })) };
  if (!ED.ex.length) ED.ex.push({ name: '', sets: 3, reps: '10', weight: '' });
  openSheet({
    title: DAYS[day],
    body: `
      <div class="group">${field('Nazwa treningu', `<input name="name" value="${esc(p.name)}" placeholder="np. Push, Nogi, Cardio" autofocus>`)}</div>
      <div class="section-label" style="margin-top:18px">Ćwiczenia</div>
      <div id="exEditor">${editorHTML()}</div>
      ${exNames()}
      ${hasPlan(p) ? `<button type="button" class="btn-danger" data-act="planClear" data-day="${day}">Ustaw dzień odpoczynku</button>` : ''}`,
    onMount: bindEditor,
    onSave(form) {
      S.training.plan[day] = { name: val(form, 'name'), exercises: cleanEx(ED.ex) };
      ED = null; commit(); toast('Zapisano plan');
    },
  });
}

function logForm(id, fromPlan) {
  const ex = S.training.logs.find(l => l.id === id);
  const date = ex ? ex.date : S.ui.trainDate;
  let w = ex ? structuredClone(ex) : { date, title: '', type: 'Siłowy', duration: '', note: '', exercises: [] };
  if (fromPlan) {
    const p = planOf(date);
    w.title = p.name; w.exercises = planToLog(p);
  }
  ED = { mode: 'log', ex: w.exercises.map(e => ({ name: e.name, sets: e.sets.map(s => ({ reps: s.reps ?? '', weight: s.weight ?? '' })) })) };
  const p = planOf(date);
  openSheet({
    title: ex ? 'Edytuj trening' : 'Nowy trening',
    body: `
      <div class="group">
        ${field('Data', `<input name="date" type="date" value="${w.date}">`)}
        ${field('Nazwa', `<input name="title" value="${esc(w.title)}" placeholder="np. Push / Bieg 5 km">`)}
        ${field('Rodzaj', `<select name="type">${WORKOUT_TYPES.map(t => `<option ${t === w.type ? 'selected' : ''}>${t}</option>`).join('')}</select>`)}
        ${field('Czas trwania', `<input name="duration" type="number" min="0" value="${w.duration}" placeholder="0">`, 'min')}
      </div>
      <div class="group"><label class="row block"><textarea name="note" rows="2" placeholder="Notatka (samopoczucie, dystans, tempo…)">${esc(w.note)}</textarea></label></div>
      <div class="section-label" style="margin-top:18px;display:flex;justify-content:space-between;align-items:center">
        <span>Ćwiczenia</span>
        ${hasPlan(p) && p.exercises.length ? `<button type="button" class="btn btn-plain" data-act="loadPlan" style="text-transform:none;font-size:14px">Wczytaj z planu (${esc(p.name || DAYS[weekdayIdx(date)])})</button>` : ''}
      </div>
      <div id="exEditor">${editorHTML()}</div>
      <div class="section-label" style="margin-top:18px">Przerwa między seriami</div>
      ${timerChips()}
      ${exNames()}
      ${ex ? `<button type="button" class="btn-danger" data-act="logDel" data-id="${ex.id}">Usuń trening</button>` : ''}`,
    onMount: bindEditor,
    onSave(form) {
      const data = {
        date: val(form, 'date') || date, title: val(form, 'title'), type: form.elements.type.value,
        duration: num(val(form, 'duration')), note: val(form, 'note'), exercises: cleanEx(ED.ex),
      };
      let lid = ex && ex.id;
      if (ex) Object.assign(ex, data); else { lid = uid(); S.training.logs.push({ id: lid, created: Date.now(), ...data }); }
      S.ui.trainDate = data.date; S.ui.calMonth = data.date.slice(0, 7);
      ED = null; commit(); toast(ex ? 'Zapisano trening' : 'Dodano trening');
      prToast(lid);
    },
  });
}
function planToLog(p) {
  return p.exercises.map(e => ({ name: e.name, sets: Array.from({ length: Math.max(1, num(e.sets) || 1) }, () => ({ reps: parseInt(e.reps) || '', weight: e.weight || '' })) }));
}

/* =========================================================
   USTAWIENIA
   ========================================================= */
function settingsSheet() {
  const counts = `${S.finance.tx.length} transakcji · ${S.finance.loans.length} kredytów · ${Object.values(S.diet.days).reduce((s, d) => s + d.length, 0)} pozycji w diecie · ${S.training.logs.length} treningów`;
  openSheet({
    title: 'Ustawienia',
    body: `
      <div class="section-label">Kopia zapasowa</div>
      <div class="group">
        <button type="button" class="btn-row" data-act="export">Eksportuj dane (JSON)</button>
        <button type="button" class="btn-row" data-act="import">Importuj dane z pliku…</button>
      </div>
      <p class="hint sync-line"><span class="sync-dot ${sync.status === 'on' ? 'on' : sync.status === 'error' || sync.status === 'slow' ? 'err' : ''}"></span>${{
        on: 'Dane są zapisywane w Twoim prywatnym miejscu w chmurze i widać je na każdym urządzeniu, na którym otworzysz ten link.',
        loading: 'Łączenie z chmurą…',
        slow: 'Brak połączenia z chmurą. Zmiany zostaną na tym urządzeniu.',
        error: 'Synchronizacja niedostępna. Zmiany zapisują się na tym urządzeniu — zrób eksport.',
        local: 'Dane są zapisywane tylko w tej przeglądarce na tym urządzeniu — są tylko Twoje. Rób czasem eksport, żeby ich nie stracić.',
      }[sync.status]}</p>
      <div class="section-label" style="margin-top:18px">Ikona na ekranie głównym</div>
      <div class="group howto">
        <div class="row block"><b>iPhone (Safari)</b><br>Otwórz link w Safari → przycisk <b>Udostępnij</b> (kwadrat ze strzałką) → <b>Do ekranu początkowego</b> → Dodaj.</div>
        <div class="row block"><b>Android (Chrome)</b><br>Otwórz link w Chrome → menu <b>⋮</b> → <b>Dodaj do ekranu głównego</b> → Dodaj.</div>
      </div>
      <p class="hint">Vilo otworzy się wtedy jednym dotknięciem, jak zwykła aplikacja. Musisz być zalogowany do claude.ai w tej przeglądarce.</p>
      <div class="section-label" style="margin-top:18px">Dane</div>
      <div class="group">
        <button type="button" class="btn-row" data-act="sample">Wczytaj przykładowe dane</button>
        <button type="button" class="btn-row red" data-act="wipe">Usuń wszystkie dane</button>
      </div>
      <p class="hint">${counts}</p>`,
  });
}
async function exportData() {
  const json = JSON.stringify(S, null, 2), filename = `moje-centrum-${today()}.json`;
  let dl = null;
  try { dl = window.claude && typeof window.claude.use === 'function' ? await window.claude.use('downloads') : null; } catch { }
  if (dl) {
    try { await dl.save({ filename, data: json }); toast('Zapisano kopię zapasową'); }
    catch { toast('Plik nie został zapisany'); }
    return;
  }
  const blob = new Blob([json], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = `moje-centrum-${today()}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast('Wyeksportowano dane');
}
$('#importFile').addEventListener('change', e => {
  const file = e.target.files[0]; if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const obj = JSON.parse(r.result);
      if (!obj || !obj.finance || !obj.diet || !obj.training) throw new Error('format');
      S = merge(defaults(), obj); closeSheet(); commit(); toast('Zaimportowano dane');
    } catch { toast('Nieprawidłowy plik kopii zapasowej'); }
    e.target.value = '';
  };
  r.readAsText(file);
});

function sampleData() {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const st = defaults();
  st.ui = { ...S.ui };
  const cur = monthKey(new Date()), t = today();
  for (let i = 5; i >= 0; i--) {
    const m = addMonths(cur, -i);
    const day = n => `${m}-${pad(n)}`;
    const add = (type, amount, category, d, note) => { if (day(d) <= t) st.finance.tx.push({ id: uid(), created: d, type, amount: Math.round(amount * 100) / 100, category, date: day(d), note }); };
    if (rnd() > 0.6) add('income', 400 + Math.round(rnd() * 900), 'Premia', 25, 'Premia kwartalna');
    add('expense', 280 + rnd() * 120, 'Rachunki', 12, 'Prąd i internet');
    add('expense', 2150, 'Kredyty', 5, 'Rata: Kredyt hipoteczny');
    for (let k = 0; k < 6; k++) add('expense', 60 + rnd() * 180, 'Jedzenie', 1 + Math.floor(rnd() * 27), ['Biedronka', 'Lidl', 'Żabka', 'Restauracja'][k % 4]);
    add('expense', 180 + rnd() * 120, 'Paliwo', 8, 'Orlen');
    add('expense', 150 + rnd() * 120, 'Paliwo', 22, 'BP');
    add('expense', 17.99 * (6 + Math.floor(rnd() * 8)), 'Papierosy', 6, 'Kilka paczek');
    add('expense', 17.99 * (4 + Math.floor(rnd() * 6)), 'Papierosy', 19, 'Kilka paczek');
    add('expense', 60 + rnd() * 60, 'Transport', 3, 'Bilet miesięczny');
    add('expense', 60 + rnd() * 200, 'Rozrywka', 18, 'Kino i wyjście');
    add('expense', 49.99, 'Subskrypcje', 15, 'Streaming');
    if (rnd() > 0.5) add('expense', 150 + rnd() * 350, 'Zakupy', 21, 'Ubrania');
    if (rnd() > 0.6) add('expense', 90 + rnd() * 150, 'Zdrowie', 14, 'Apteka');
  }
  const first = addMonths(cur, -5);
  st.finance.recurring = [
    { id: uid(), type: 'income', name: 'Pensja — umowa o pracę', amount: 9800, category: 'Wynagrodzenie', day: 10, start: first, active: true, posted: [] },
    { id: uid(), type: 'expense', name: 'Czynsz', amount: 2100, category: 'Mieszkanie', day: 2, start: first, active: true, posted: [] },
  ];
  st.finance.budgets = [
    { id: uid(), name: 'Jedzenie', amount: 1200 },
    { id: uid(), name: 'Paliwo', amount: 500 },
    { id: uid(), name: 'Papierosy', amount: 350 },
    { id: uid(), name: 'Rozrywka', amount: 300 },
  ];
  st.finance.loans = [
    { id: uid(), name: 'Kredyt hipoteczny', total: 380000, remaining: 312450, installment: 2150, rate: 7.2, payDay: 5 },
    { id: uid(), name: 'Samochód', total: 60000, remaining: 21800, installment: 1250, rate: 9.9, payDay: 15 },
  ];
  const food = (name, kcal, p, f, c, portion = '') => ({ id: uid(), name, kcal, p, f, c, portion });
  st.diet.foods = [
    food('Płatki owsiane', 379, 13.2, 6.5, 60, 60), food('Skyr naturalny', 63, 11, 0.2, 4, 150),
    food('Banan', 89, 1.1, 0.3, 23, 120), food('Pierś z kurczaka', 110, 23, 1.5, 0, 200),
    food('Ryż biały (suchy)', 350, 7, 0.6, 78, 80), food('Brokuł', 34, 2.8, 0.4, 7, 150),
    food('Jajko', 143, 12.6, 9.9, 0.7, 60), food('Oliwa z oliwek', 884, 0, 100, 0, 10),
    food('Chleb żytni', 240, 6, 1.5, 48, 40), food('Łosoś', 208, 20, 13, 0, 150),
  ];
  const fd = n => st.diet.foods.find(f => f.name === n);
  const entry = (meal, n, g, eaten) => { const f = fd(n), k = g / 100; return { id: uid(), meal, name: f.name, g, foodId: f.id, p: r1(f.p * k), f: r1(f.f * k), c: r1(f.c * k), kcal: Math.round(f.kcal * k), eaten }; };
  for (let i = -2; i <= 1; i++) {
    const d = addDays(t, i), e = i < 0;
    st.diet.days[d] = [
      entry('Śniadanie', 'Płatki owsiane', 70, e || i === 0), entry('Śniadanie', 'Skyr naturalny', 150, e || i === 0), entry('Śniadanie', 'Banan', 120, e || i === 0),
      entry('Obiad', 'Pierś z kurczaka', 200, e), entry('Obiad', 'Ryż biały (suchy)', 90, e), entry('Obiad', 'Brokuł', 150, e), entry('Obiad', 'Oliwa z oliwek', 10, e),
      entry('Kolacja', i % 2 ? 'Łosoś' : 'Jajko', i % 2 ? 150 : 180, e), entry('Kolacja', 'Chleb żytni', 80, e),
    ];
  }
  const P = (name, ex) => ({ name, exercises: ex.map(([n, s, r, w]) => ({ name: n, sets: s, reps: r, weight: w })) });
  st.training.plan = [
    P('Push', [['Wyciskanie sztangi leżąc', 4, '6-8', 80], ['Wyciskanie hantli skos', 3, '10', 28], ['Wyciskanie żołnierskie', 3, '8', 45], ['Pompki na poręczach', 3, '12', '']]),
    P('', []),
    P('Pull', [['Martwy ciąg', 4, '5', 120], ['Podciąganie', 4, '8', ''], ['Wiosłowanie sztangą', 3, '10', 60], ['Uginanie ramion', 3, '12', 14]]),
    P('', []),
    P('Nogi', [['Przysiad ze sztangą', 4, '6-8', 100], ['Wykroki', 3, '10', 20], ['Prostowanie nóg', 3, '12', 50], ['Wspięcia na palce', 4, '15', 60]]),
    P('Cardio', [['Bieg', 1, '5 km', '']]),
    P('', []),
  ];
  for (let i = 35; i >= 1; i--) {
    const d = addDays(t, -i), p = st.training.plan[weekdayIdx(d)];
    if (!p.name || rnd() < 0.15) continue;
    const cardio = p.name === 'Cardio';
    st.training.logs.push({
      id: uid(), created: i, date: d, title: p.name, type: cardio ? 'Bieganie' : 'Siłowy', duration: cardio ? 28 + Math.round(rnd() * 8) : 55 + Math.round(rnd() * 25),
      note: cardio ? `5 km · tempo ${5 + Math.round(rnd() * 3) / 10}'/km` : '',
      exercises: cardio ? [] : p.exercises.map(e => ({ name: e.name, sets: Array.from({ length: e.sets }, () => ({ reps: parseInt(e.reps) || 10, weight: e.weight ? e.weight + Math.round((35 - i) / 10) * 2.5 : 0 })) })),
    });
  }
  return st;
}

/* =========================================================
   DODATKI: cele oszczędnościowe, porównania, zestawy, waga, woda,
   rekordy, postęp ćwiczeń, timer przerwy, ekran „Dziś”
   ========================================================= */
const IC = {
  today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/></svg>',
  drop: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.7c-.3 0-.6.1-.8.4C9.4 5.4 5.5 10.4 5.5 14a6.5 6.5 0 0 0 13 0c0-3.6-3.9-8.6-5.7-10.9-.2-.3-.5-.4-.8-.4z"/></svg>',
  timer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2M9.5 2.5h5"/></svg>',
  trophy: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 3h10v2h3v3a4 4 0 0 1-4 4h-.3A5 5 0 0 1 13 14.9V18h3v3H8v-3h3v-3.1A5 5 0 0 1 8.3 12H8a4 4 0 0 1-4-4V5h3V3zm0 4H6v1a2 2 0 0 0 1 1.7V7zm10 0v2.7A2 2 0 0 0 18 8V7h-1z"/></svg>',
};

/* ----- Wykres liniowy (waga, postęp ćwiczeń) ----- */
function lineChart(pts, { unit = '', color = 'var(--blue)', goal = null } = {}) {
  if (pts.length < 2) return '';
  const W = 600, H = 190, L = 44, R = 12, T = 14, B = 26;
  const ys = pts.map(p => p.y).concat(goal != null ? [goal] : []);
  let lo = Math.min(...ys), hi = Math.max(...ys);
  if (hi - lo < 1) { lo -= 1; hi += 1; }
  const pad = (hi - lo) * 0.12; lo -= pad; hi += pad;
  const x = i => L + i * (W - L - R) / (pts.length - 1);
  const y = v => T + (hi - v) / (hi - lo) * (H - T - B);
  const ticks = [lo + pad, (lo + hi) / 2, hi - pad];
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.y).toFixed(1)}`).join(' ');
  const area = `${path} L${x(pts.length - 1).toFixed(1)} ${H - B} L${L} ${H - B} Z`;
  const step = Math.max(1, Math.ceil(pts.length / 5));
  return `<svg class="line-chart" viewBox="0 0 ${W} ${H}" role="img" preserveAspectRatio="none">
    ${ticks.map(t => `<line x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}" style="stroke:var(--sep)" stroke-width="1"/>
      <text x="${L - 8}" y="${y(t) + 4}" text-anchor="end" style="fill:var(--label-3)" font-size="11">${NUM.format(r1(t))}</text>`).join('')}
    ${goal != null ? `<line x1="${L}" x2="${W - R}" y1="${y(goal)}" y2="${y(goal)}" style="stroke:var(--green)" stroke-dasharray="5 5" stroke-width="1.5"/>` : ''}
    <path d="${area}" style="fill:${color};opacity:.10"/>
    <path d="${path}" fill="none" style="stroke:${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
    ${pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.y)}" r="3.5" style="fill:${color}"><title>${esc(p.label)}: ${NUM.format(p.y)} ${unit}</title></circle>`).join('')}
    ${pts.map((p, i) => i % step === 0 || i === pts.length - 1 ? `<text x="${x(i)}" y="${H - 6}" text-anchor="middle" style="fill:var(--label-3)" font-size="11">${esc(p.short)}</text>` : '').join('')}
  </svg>`;
}
const shortDate = s => { const d = parseISO(s); return `${d.getDate()}.${pad(d.getMonth() + 1)}`; };

/* ----- 1. Cele oszczędnościowe ----- */
function monthsLeft(deadline) {
  if (!deadline) return null;
  const [y, m] = deadline.split('-').map(Number), n = new Date();
  return Math.max(0, (y - n.getFullYear()) * 12 + (m - 1 - n.getMonth()) + 1);
}
function savingsCard() {
  const G = S.finance.savings || [];
  return `
    <section class="card">
      <div class="card-head">
        <h2>Cele oszczędnościowe</h2>
        <button class="btn btn-tinted" data-act="savAdd">${I.plus}Cel</button>
      </div>
      ${G.length ? `<div>${G.map(g => {
        const t = num(g.target), s = num(g.saved), pct = t ? Math.min(100, s / t * 100) : 0, done = s >= t && t > 0;
        const ml = monthsLeft(g.deadline), left = Math.max(0, t - s);
        const tip = done ? 'Cel osiągnięty 🎉' : ml === null ? `Brakuje ${money(left)}` : ml === 0 ? `Termin minął · brakuje ${money(left)}` : `Odkładaj ${money(Math.ceil(left / ml))} / mies. (${plural(ml, 'miesiąc', 'miesiące', 'miesięcy')})`;
        return `
        <div class="budget" data-act="savEdit" data-id="${g.id}">
          <div class="budget-top"><b><i style="background:var(--teal)"></i>${esc(g.name)}</b><span><strong>${money(s)}</strong> / ${PLN0.format(t)}</span></div>
          <div class="progress"><span style="width:${pct}%;background:${done ? 'var(--green)' : 'var(--teal)'}"></span></div>
          <div class="sub">${Math.round(pct)}% · ${tip}</div>
        </div>`;
      }).join('')}</div>`
      : empty('Brak celów', 'Ustal, na co odkładasz — np. „Wakacje 5000 zł” — i śledź postęp.')}
    </section>`;
}
function savForm(id) {
  const ex = (S.finance.savings || []).find(g => g.id === id);
  const g = ex || { name: '', target: '', saved: 0, deadline: '' };
  openSheet({
    title: ex ? g.name : 'Nowy cel',
    body: `
      ${ex ? `
      <div class="section-label">Wpłata na cel</div>
      <div class="group">
        ${field('Kwota', `<input name="dep" type="number" step="0.01" min="0" inputmode="decimal" placeholder="0,00" autofocus>`, 'zł')}
        <label class="row"><span>Zapisz jako wydatek</span><input type="checkbox" class="switch" name="asTx"></label>
      </div>
      <p class="hint">Kwota doda się do odłożonych. Z włączonym przełącznikiem zapisze się też w transakcjach (kategoria „Oszczędności”).</p>
      <div class="section-label" style="margin-top:18px">Cel</div>` : ''}
      <div class="group">
        ${field('Nazwa', `<input name="name" value="${esc(g.name)}" placeholder="np. Wakacje" ${ex ? '' : 'autofocus'}>`)}
        ${field('Kwota celu', `<input name="target" type="number" step="1" min="0" inputmode="decimal" value="${g.target}" placeholder="0">`, 'zł')}
        ${field('Już odłożone', `<input name="saved" type="number" step="0.01" min="0" inputmode="decimal" value="${g.saved}">`, 'zł')}
        ${field('Termin', `<input name="deadline" type="month" value="${g.deadline || ''}">`)}
      </div>
      ${ex ? `<button type="button" class="btn-danger" data-act="savDel" data-id="${g.id}">Usuń cel</button>` : ''}`,
    onSave(form) {
      const name = val(form, 'name'), target = num(val(form, 'target'));
      if (!name) { invalid(form.elements.name); return false; }
      if (!(target > 0)) { invalid(form.elements.target); return false; }
      const dep = form.elements.dep ? num(val(form, 'dep')) : 0;
      const data = { name, target, saved: Math.round((num(val(form, 'saved')) + dep) * 100) / 100, deadline: val(form, 'deadline') };
      if (!S.finance.savings) S.finance.savings = [];
      if (ex) Object.assign(ex, data); else S.finance.savings.push({ id: uid(), ...data });
      if (dep > 0 && form.elements.asTx && form.elements.asTx.checked) {
        S.finance.tx.push({ id: uid(), created: Date.now(), type: 'expense', amount: dep, category: 'Oszczędności', date: today(), note: `Cel: ${name}` });
      }
      commit();
      toast(dep > 0 ? (data.saved >= target ? `🎉 Cel „${name}” osiągnięty!` : `Wpłacono ${money(dep)}`) : 'Zapisano cel');
    },
  });
}

/* ----- 2. Ostrzeżenia budżetów ----- */
function budgetStatus(m) {
  const tx = S.finance.tx.filter(t => t.type === 'expense' && t.date.startsWith(m));
  return (S.finance.budgets || []).map(b => {
    const spent = sum(tx.filter(t => (t.category || '').toLowerCase() === b.name.toLowerCase()), 'amount');
    const p = num(b.amount);
    return { b, spent, plan: p, pct: p ? spent / p : 0 };
  });
}
function budgetAlert(t) {
  if (t.type !== 'expense') return;
  const st = budgetStatus(t.date.slice(0, 7)).find(x => x.b.name.toLowerCase() === (t.category || '').toLowerCase());
  if (!st || !st.plan) return;
  if (st.pct > 1) setTimeout(() => toast(`⚠️ ${st.b.name}: budżet przekroczony o ${money(st.spent - st.plan)}`), 2100);
  else if (st.pct >= 0.8) setTimeout(() => toast(`⚠️ ${st.b.name}: wykorzystano ${Math.round(st.pct * 100)}% budżetu`), 2100);
}

/* ----- 3. Porównanie z poprzednim miesiącem ----- */
function monthTotals(m) {
  const tx = S.finance.tx.filter(t => t.date.startsWith(m));
  return { inc: sum(tx.filter(t => t.type === 'income'), 'amount'), exp: sum(tx.filter(t => t.type === 'expense'), 'amount'), n: tx.length };
}
function deltaText(cur, prev, m, goodWhenUp) {
  if (!prev) return '';
  const d = (cur - prev) / prev * 100;
  if (Math.abs(d) < 0.5) return `<span style="color:var(--label-2)">bez zmian vs ${fmtMonthShort(addMonths(m, -1))}</span>`;
  const good = goodWhenUp ? d > 0 : d < 0;
  return `<span style="color:var(--${good ? 'green' : 'red'});font-weight:600">${d > 0 ? '▲' : '▼'} ${Math.abs(Math.round(d))}%</span> vs ${fmtMonthShort(addMonths(m, -1))}`;
}

/* ----- 4. Zestawy posiłków ----- */
function setSaveForm(meal) {
  const items = (S.diet.days[S.ui.dietDate] || []).filter(i => i.meal === meal);
  if (!items.length) return toast('Ten posiłek jest pusty');
  const t = totals(items);
  openSheet({
    title: 'Zapisz zestaw',
    body: `
      <div class="group">${field('Nazwa', `<input name="name" value="Moje ${esc(meal.toLowerCase())}" autofocus>`)}</div>
      <p class="hint">${plural(items.length, 'produkt', 'produkty', 'produktów')} · ${Math.round(t.kcal)} kcal · B ${Math.round(t.p)} · T ${Math.round(t.f)} · W ${Math.round(t.c)}</p>`,
    onSave(form) {
      const name = val(form, 'name');
      if (!name) { invalid(form.elements.name); return false; }
      if (!S.diet.sets) S.diet.sets = [];
      S.diet.sets.push({ id: uid(), name, items: items.map(({ id, eaten, meal: _m, ...rest }) => rest) });
      commit(); toast(`Zapisano zestaw „${name}”`);
    },
  });
}
function setPickSheet(meal) {
  const sets = S.diet.sets || [];
  openSheet({
    title: `Zestaw → ${meal}`,
    body: sets.length ? `<div class="group">${sets.map(s => {
      const t = totals(s.items);
      return `<div class="item no-icon set-row" data-act="mealSetApply" data-id="${s.id}" data-meal="${esc(meal)}">
        <div class="main"><div class="t">${esc(s.name)}</div><div class="d">${s.items.map(i => esc(i.name)).join(', ')}</div></div>
        <div class="amt">${Math.round(t.kcal)} <span style="color:var(--label-2);font-weight:400">kcal</span></div>
        <button type="button" class="icon-x" data-act="mealSetDel" data-id="${s.id}" aria-label="Usuń zestaw">${I.x}</button>
      </div>`;
    }).join('')}</div><p class="hint">Kliknij zestaw, aby dodać wszystkie jego produkty.</p>`
      : empty('Brak zestawów', 'Dodaj produkty do posiłku i kliknij „Zapisz zestaw”.'),
    hideSave: true,
  });
}

/* ----- 5 i 6. Waga i woda ----- */
function weightCard() {
  const W = S.diet.weights || {}, d = S.ui.dietDate;
  const dates = Object.keys(W).filter(k => num(W[k]) > 0).sort();
  const lastD = dates.filter(k => k <= d).pop();
  const cur = lastD ? num(W[lastD]) : null;
  const ago = n => { const t = addDays(d, -n); const k = dates.filter(x => x <= t).pop(); return k ? num(W[k]) : null; };
  const w7 = ago(7), w30 = ago(30), goal = num(S.diet.goals.weight) || null;
  const dl = (a, b) => a == null || b == null ? '—' : `${a - b > 0 ? '+' : ''}${NUM.format(r1(a - b))} kg`;
  const pts = dates.slice(-30).map(k => ({ y: num(W[k]), label: fmtDate(k), short: shortDate(k) }));
  return `
    <section class="card">
      <div class="card-head">
        <h2>Waga</h2>
        <button class="btn btn-tinted" data-act="weightAdd" data-date="${d}">${I.plus}${W[d] ? 'Zmień' : 'Wpisz'}</button>
      </div>
      ${cur != null ? `
        <div class="mini-stats">
          <div><b>${NUM.format(cur)} kg</b><span>${lastD === d ? relDay(d) : fmtDate(lastD)}</span></div>
          <div><b>${dl(cur, w7)}</b><span>7 dni</span></div>
          <div><b>${dl(cur, w30)}</b><span>30 dni</span></div>
          ${goal ? `<div><b>${dl(cur, goal).replace('+', '')}</b><span>do celu ${NUM.format(goal)} kg</span></div>` : ''}
        </div>
        ${pts.length >= 2 ? lineChart(pts, { unit: 'kg', color: 'var(--purple)', goal }) : '<p class="hint">Wpisuj wagę regularnie, a pojawi się wykres.</p>'}`
      : empty('Brak pomiarów', 'Wpisz dzisiejszą wagę, aby śledzić zmiany.')}
    </section>`;
}
function weightForm(date) {
  const d = date || S.ui.dietDate, W = S.diet.weights || {};
  openSheet({
    title: 'Waga',
    body: `
      <div class="group">
        ${field('Data', `<input name="date" type="date" value="${d}">`)}
        ${field('Waga', `<input name="kg" type="number" step="0.1" min="0" inputmode="decimal" value="${W[d] || ''}" placeholder="0,0" autofocus>`, 'kg')}
        ${field('Waga docelowa', `<input name="goal" type="number" step="0.1" min="0" inputmode="decimal" value="${S.diet.goals.weight || ''}" placeholder="opcjonalnie">`, 'kg')}
      </div>
      <p class="hint">Najlepiej ważyć się rano, na czczo. Puste pole usuwa pomiar z tego dnia.</p>`,
    onSave(form) {
      const date = val(form, 'date') || d, kg = num(val(form, 'kg'));
      if (!S.diet.weights) S.diet.weights = {};
      if (kg > 0) S.diet.weights[date] = r1(kg); else delete S.diet.weights[date];
      S.diet.goals.weight = num(val(form, 'goal')) || '';
      commit(); toast(kg > 0 ? `Zapisano ${NUM.format(r1(kg))} kg` : 'Usunięto pomiar');
    },
  });
}
function waterCard(d = S.ui.dietDate) {
  const ml = num((S.diet.water || {})[d]), goal = num(S.diet.goals.water) || 2500;
  const glasses = Math.max(8, Math.ceil(goal / 250)), full = Math.floor(ml / 250);
  return `
    <section class="card">
      <div class="card-head">
        <h2>Woda</h2>
        <span class="meta"><b style="color:var(--label)">${NUM.format(ml / 1000)} l</b> / ${NUM.format(goal / 1000)} l</span>
      </div>
      <div class="glasses">${Array.from({ length: glasses }, (_, i) => `<span class="${i < full ? 'on' : ''}">${IC.drop}</span>`).join('')}</div>
      <div class="progress" style="margin-top:12px"><span style="width:${Math.min(100, ml / goal * 100)}%;background:var(--teal)"></span></div>
      <div class="water-btns">
        <button class="btn btn-gray" data-act="water" data-ml="-250" data-date="${d}" aria-label="Odejmij szklankę">−</button>
        <button class="btn btn-tinted" data-act="water" data-ml="250" data-date="${d}">+ Szklanka</button>
        <button class="btn btn-tinted" data-act="water" data-ml="500" data-date="${d}">+ 0,5 l</button>
      </div>
    </section>`;
}

/* ----- 7 i 8. Rekordy i postęp ćwiczeń ----- */
const exKey = n => String(n || '').trim().toLowerCase();
function exStats() {
  const logs = [...S.training.logs].sort((a, b) => a.date.localeCompare(b.date) || (a.created || 0) - (b.created || 0));
  const best = {}, prEvents = new Set(), series = {};
  for (const w of logs) {
    for (const e of w.exercises || []) {
      const k = exKey(e.name); if (!k) continue;
      let top = null;
      for (const s of e.sets || []) { const wt = num(s.weight); if (wt > 0 && (!top || wt > top.w || (wt === top.w && num(s.reps) > top.r))) top = { w: wt, r: num(s.reps) }; }
      if (!top) continue;
      (series[k] ||= { name: e.name.trim(), pts: [] }).pts.push({ date: w.date, y: top.w, reps: top.r });
      const b = best[k];
      if (b && (top.w > b.w || (top.w === b.w && top.r > b.r))) prEvents.add(w.id + '|' + k);
      if (!b || top.w > b.w || (top.w === b.w && top.r > b.r)) best[k] = { name: e.name.trim(), w: top.w, r: top.r, date: w.date };
    }
  }
  return { best, prEvents, series };
}
function recordsCard(st) {
  const list = Object.values(st.best).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
  return `
    <section class="card">
      <div class="card-head"><h2>Rekordy osobiste</h2><span class="meta">${Object.keys(st.best).length} ćwiczeń</span></div>
      ${list.length ? `<div class="list">${list.map(b => `
        <div class="item no-icon">
          <div class="main"><div class="t">${esc(b.name)}</div><div class="d">${fmtDate(b.date)}</div></div>
          <div class="amt"><span class="pr-ic">${IC.trophy}</span>${NUM.format(b.w)} kg${b.r ? ` <span style="color:var(--label-2);font-weight:400">× ${b.r}</span>` : ''}</div>
        </div>`).join('')}</div>` : empty('Brak rekordów', 'Zapisuj ciężary w seriach, a najlepsze wyniki pojawią się tutaj.')}
    </section>`;
}
function progressCard(st) {
  const keys = Object.keys(st.series).filter(k => st.series[k].pts.length >= 1).sort((a, b) => st.series[b].pts.length - st.series[a].pts.length);
  if (!keys.length) return `<section class="card"><div class="card-head"><h2>Postęp ćwiczenia</h2></div>${empty('Brak danych', 'Wykres pojawi się po zapisaniu treningów z ciężarami.')}</section>`;
  const k = keys.includes(S.ui.prEx) ? S.ui.prEx : keys[0];
  const s = st.series[k], pts = s.pts.slice(-20).map(p => ({ y: p.y, label: `${fmtDate(p.date)} (${p.reps || '–'} powt.)`, short: shortDate(p.date) }));
  const first = s.pts[0].y, last = s.pts[s.pts.length - 1].y;
  return `
    <section class="card">
      <div class="card-head">
        <h2>Postęp ćwiczenia</h2>
        <select class="btn btn-gray ex-pick" data-change="prEx" aria-label="Ćwiczenie">${keys.map(x => `<option value="${esc(x)}" ${x === k ? 'selected' : ''}>${esc(st.series[x].name)}</option>`).join('')}</select>
      </div>
      ${pts.length >= 2 ? lineChart(pts, { unit: 'kg', color: 'var(--orange)' }) : '<p class="hint">Potrzebne są co najmniej 2 treningi z tym ćwiczeniem.</p>'}
      <p class="hint">${s.pts.length} ${s.pts.length === 1 ? 'sesja' : 'sesji'} · najcięższa seria: ${NUM.format(st.best[k].w)} kg${pts.length >= 2 ? ` · zmiana od początku: <b style="color:var(--${last >= first ? 'green' : 'red'})">${last - first >= 0 ? '+' : ''}${NUM.format(r1(last - first))} kg</b>` : ''}</p>
    </section>`;
}
function prToast(logId) {
  const st = exStats();
  const hits = [...st.prEvents].filter(e => e.startsWith(logId + '|')).map(e => st.best[e.split('|')[1]]).filter(Boolean);
  if (hits.length) setTimeout(() => toast(`🏆 Nowy rekord: ${hits.map(b => `${b.name} ${NUM.format(b.w)} kg`).join(', ')}`), 2100);
}

/* ----- 9. Timer przerwy ----- */
const TIMER = { end: 0, total: 0, iv: null };
function timerEl() {
  let el = $('#restTimer');
  if (!el) {
    el = document.createElement('div');
    el.id = 'restTimer'; el.className = 'rest-timer'; el.hidden = true;
    el.innerHTML = `<span class="rt-ic">${IC.timer}</span><b class="rt-t">0:00</b>
      <button type="button" data-act="timerAdd" data-s="15">+15 s</button>
      <button type="button" data-act="timerStop" aria-label="Zatrzymaj">${I.x}</button>
      <i class="rt-bar"></i>`;
    document.body.appendChild(el);
  }
  return el;
}
function beep() {
  try {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const ctx = beep.ctx || (beep.ctx = new A());
    [0, 0.25, 0.5].forEach(o => {
      const os = ctx.createOscillator(), g = ctx.createGain();
      os.frequency.value = 880; g.gain.setValueAtTime(0.0001, ctx.currentTime + o);
      g.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + o + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + o + 0.2);
      os.connect(g).connect(ctx.destination); os.start(ctx.currentTime + o); os.stop(ctx.currentTime + o + 0.22);
    });
  } catch { }
}
function timerTick() {
  const el = timerEl(), left = Math.max(0, TIMER.end - Date.now());
  const s = Math.ceil(left / 1000);
  el.querySelector('.rt-t').textContent = `${Math.floor(s / 60)}:${pad(s % 60)}`;
  el.querySelector('.rt-bar').style.width = `${TIMER.total ? (1 - left / TIMER.total) * 100 : 0}%`;
  if (left <= 0) {
    clearInterval(TIMER.iv); TIMER.iv = null;
    el.classList.add('done'); beep();
    try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch { }
    toast('Koniec przerwy — następna seria! 💪');
    setTimeout(() => { if (!TIMER.iv) { el.hidden = true; el.classList.remove('done'); } }, 4000);
  }
}
function timerStart(sec) {
  TIMER.total = sec * 1000; TIMER.end = Date.now() + TIMER.total;
  const el = timerEl(); el.hidden = false; el.classList.remove('done');
  beep.ctx && beep.ctx.resume && beep.ctx.resume();
  if (!beep.ctx) { try { const A = window.AudioContext || window.webkitAudioContext; if (A) beep.ctx = new A(); } catch { } }
  clearInterval(TIMER.iv); TIMER.iv = setInterval(timerTick, 250); timerTick();
}
const timerChips = () => `<div class="timer-chips">${[45, 60, 90, 120, 180].map(s => `<button type="button" class="btn btn-gray" data-act="timerStart" data-s="${s}">${s < 60 ? `${s} s` : `${Math.floor(s / 60)}:${pad(s % 60)}`}</button>`).join('')}</div>`;
function timerCard() {
  return `
    <section class="card">
      <div class="card-head"><h2>Timer przerwy</h2><span class="meta">między seriami</span></div>
      ${timerChips()}
      <p class="hint">Timer odlicza na dole ekranu także podczas wpisywania treningu. Na koniec usłyszysz sygnał.</p>
    </section>`;
}

/* ----- 10. Ekran „Dziś” ----- */
function renderToday() {
  const t = today(), m = t.slice(0, 7);
  const mt = monthTotals(m), bal = mt.inc - mt.exp;
  const spentToday = sum(S.finance.tx.filter(x => x.date === t && x.type === 'expense'), 'amount');
  const items = S.diet.days[t] || [], eaten = totals(items.filter(i => i.eaten)), G = S.diet.goals;
  const ml = num((S.diet.water || {})[t]), wGoal = num(G.water) || 2500;
  const logs = S.training.logs.filter(l => l.date === t), plan = planOf(t);
  const warn = budgetStatus(m).filter(x => x.plan && x.pct >= 0.8).sort((a, b) => b.pct - a.pct);
  const upcoming = (S.finance.recurring || []).filter(r => recActiveIn(r, m) && !(r.posted || []).includes(m))
    .map(r => ({ r, date: recDate(r, m) })).filter(x => x.date >= t && x.date <= addDays(t, 7)).sort((a, b) => a.date.localeCompare(b.date));
  const goal = (S.finance.savings || []).filter(g => num(g.saved) < num(g.target))[0];
  const kRest = num(G.kcal) - eaten.kcal;

  return `
    ${titleBar('Dziś', fmtDay(t))}
    <div class="grid stats">
      ${stat('Wydane dziś', money(spentToday), '', `${S.finance.tx.filter(x => x.date === t).length} transakcji dziś`, 'var(--red)')}
      ${stat('Saldo miesiąca', money(bal), bal >= 0 ? 'pos' : 'neg', fmtMonth(m), 'var(--green)')}
      ${stat('Kalorie', `${NUM.format(Math.round(eaten.kcal))}`, '', kRest >= 0 ? `zostało ${NUM.format(Math.round(kRest))} z ${NUM.format(num(G.kcal))} kcal` : `ponad cel o ${NUM.format(Math.round(-kRest))} kcal`, 'var(--pink)')}
      ${stat('Woda', `${NUM.format(ml / 1000)} l`, '', `cel ${NUM.format(wGoal / 1000)} l`, 'var(--teal)')}
    </div>
    <div class="grid two">
      <section class="card">
        <div class="card-head"><h2>Jedzenie</h2><button class="btn btn-tinted" data-act="todayFood">${I.plus}Dodaj</button></div>
        <div class="rings-card small">
          <div class="rings">${ringsSVG(eaten, G)}</div>
          <div class="macro-rows">${['p', 'f', 'c'].map(k => `
            <div class="macro-row"><div class="name"><i style="background:${MACRO[k].color}"></i>${MACRO[k].label}</div>
            <div class="val">${Math.round(eaten[k])} <small>/ ${num(G[k])} g</small></div>
            <div class="progress"><span style="width:${G[k] ? Math.min(100, eaten[k] / G[k] * 100) : 0}%;background:${MACRO[k].color}"></span></div></div>`).join('')}
          </div>
        </div>
        <div class="water-btns" style="margin-top:14px">
          <button class="btn btn-tinted" data-act="water" data-ml="250" data-date="${t}">${IC.drop} + Szklanka wody</button>
          <button class="btn btn-gray" data-act="todayWeight">Wpisz wagę</button>
        </div>
      </section>
      <section class="card">
        <div class="card-head"><h2>Trening</h2><button class="btn btn-tinted" data-act="todayTrain">${logs.length ? 'Zobacz' : I.plus + 'Dodaj'}</button></div>
        ${logs.length ? logs.map(workoutCard).join('')
          : hasPlan(plan) ? `
          <div class="workout" data-act="todayFromPlan" style="border:1px dashed var(--label-3);background:transparent">
            <div class="workout-top"><b>${esc(plan.name || 'Plan')}</b><span class="pill blue">Na dziś</span></div>
            ${plan.exercises.slice(0, 5).map(planExLine).join('')}
            <div class="mini-add">Rozpocznij z planu →</div>
          </div>` : empty('Dzień odpoczynku', 'Brak planu na dziś. Regeneracja też się liczy.')}
      </section>
    </div>
    <div class="grid two">
      <section class="card">
        <div class="card-head"><h2>Pieniądze</h2><button class="btn btn-tinted" data-act="todayTx">${I.plus}Wydatek</button></div>
        ${warn.length ? warn.map(x => `
          <div class="budget" data-act="tab" data-tab="finance">
            <div class="budget-top"><b><i style="background:${x.pct > 1 ? 'var(--red)' : 'var(--orange)'}"></i>${esc(x.b.name)}</b><span><strong>${money(x.spent)}</strong> / ${PLN0.format(x.plan)}</span></div>
            <div class="progress"><span style="width:${Math.min(100, x.pct * 100)}%;background:${x.pct > 1 ? 'var(--red)' : 'var(--orange)'}"></span></div>
            <div class="sub ${x.pct > 1 ? 'over' : 'warn'}">${x.pct > 1 ? `Przekroczono o ${money(x.spent - x.plan)}` : `Wykorzystano ${Math.round(x.pct * 100)}% — zostało ${money(x.plan - x.spent)}`}</div>
          </div>`).join('') : '<p class="ok-line">✓ Wszystkie budżety poniżej 80%</p>'}
        ${upcoming.length ? `<div class="section-label" style="margin-top:14px">Najbliższe 7 dni</div><div class="list">${upcoming.map(x => `
          <div class="item no-icon"><div class="main"><div class="t">${esc(x.r.name)}</div><div class="d">${relDay(x.date)}</div></div>
          <div class="amt ${x.r.type === 'income' ? 'pos' : ''}">${x.r.type === 'income' ? '+' : '−'}${money(num(x.r.amount))}</div></div>`).join('')}</div>` : ''}
        ${goal ? `<div class="section-label" style="margin-top:14px">Cel oszczędnościowy</div>
          <div class="budget" data-act="savEdit" data-id="${goal.id}">
            <div class="budget-top"><b><i style="background:var(--teal)"></i>${esc(goal.name)}</b><span><strong>${money(num(goal.saved))}</strong> / ${PLN0.format(num(goal.target))}</span></div>
            <div class="progress"><span style="width:${Math.min(100, num(goal.saved) / num(goal.target) * 100)}%;background:var(--teal)"></span></div>
          </div>` : ''}
      </section>
      ${weightCardToday()}
    </div>`;
}
function defaultMeal() {
  const h = new Date().getHours();
  return h < 10 ? 'Śniadanie' : h < 12 ? 'II śniadanie' : h < 15 ? 'Obiad' : h < 17 ? 'Podwieczorek' : h < 21 ? 'Kolacja' : 'Przekąski';
}
function weightCardToday() {
  const keep = S.ui.dietDate; S.ui.dietDate = today();
  const html = weightCard(); S.ui.dietDate = keep; return html;
}

/* =========================================================
   RENDER + ZDARZENIA
   ========================================================= */
function render() {
  $$('.tab').forEach(t => { const on = t.dataset.tab === S.ui.tab; t.classList.toggle('active', on); t.setAttribute('aria-selected', on); });
  const fn = { today: renderToday, finance: renderFinance, diet: renderDiet, training: renderTraining }[S.ui.tab] || renderToday;
  $('#view').innerHTML = fn();
  document.title = `${{ today: 'Dziś', finance: 'Finanse', diet: 'Dieta', training: 'Trening' }[S.ui.tab] || 'Dziś'} · ${($('.brand') || {}).textContent || 'Vilo'}`;
}

const confirmDel = (msg, label) => askConfirm(msg, label);

const actions = {
  tab: d => { S.ui.tab = d.tab; commit(); $('#view').scrollTop = 0; },
  recAdd: () => recForm(),
  recEdit: d => recForm(d.id),
  recDel: async d => {
    if (!await confirmDel('Usunąć stałą pozycję? Transakcje już dopisane zostaną.')) return;
    S.finance.recurring = S.finance.recurring.filter(r => r.id !== d.id); closeSheet(); commit(); toast('Usunięto stałą pozycję');
  },
  budAdd: () => budgetForm(),
  budEdit: d => budgetForm(d.id),
  budDel: async d => {
    if (!await confirmDel('Usunąć ten budżet? Wydatki zostaną.')) return;
    S.finance.budgets = S.finance.budgets.filter(b => b.id !== d.id); closeSheet(); commit(); toast('Usunięto budżet');
  },
  seg: d => { setPath(d.path, d.val); commit(); },
  savAdd: () => savForm(),
  savEdit: d => savForm(d.id),
  savDel: async d => {
    if (!await confirmDel('Usunąć ten cel? Transakcje zostaną.')) return;
    S.finance.savings = S.finance.savings.filter(g => g.id !== d.id); closeSheet(); commit(); toast('Usunięto cel');
  },
  mealSetSave: d => setSaveForm(d.meal),
  mealSetPick: d => setPickSheet(d.meal),
  mealSetApply: d => {
    const s = (S.diet.sets || []).find(x => x.id === d.id); if (!s) return;
    const day = S.ui.dietDate, eaten = day <= today();
    S.diet.days[day] = [...(S.diet.days[day] || []), ...s.items.map(i => ({ ...i, id: uid(), meal: d.meal, eaten }))];
    closeSheet(); commit(); toast(`Dodano zestaw „${s.name}”`);
  },
  mealSetDel: async d => {
    const s = (S.diet.sets || []).find(x => x.id === d.id); if (!s) return;
    if (!await confirmDel(`Usunąć zestaw „${s.name}”?`)) return;
    S.diet.sets = S.diet.sets.filter(x => x.id !== d.id); save();
    const meal = sheetCfg && sheetCfg.title.split('→ ')[1];
    if (meal) setPickSheet(meal); render(); toast('Usunięto zestaw');
  },
  weightAdd: d => weightForm(d.date),
  water: d => {
    if (!S.diet.water) S.diet.water = {};
    const day = d.date || S.ui.dietDate;
    const v = Math.max(0, num(S.diet.water[day]) + num(d.ml));
    if (v) S.diet.water[day] = v; else delete S.diet.water[day];
    commit();
    const goal = num(S.diet.goals.water) || 2500;
    if (num(d.ml) > 0 && v >= goal && v - num(d.ml) < goal) toast('💧 Cel nawodnienia osiągnięty!');
    if(!__vwsync)pushWaterToGrind(day);
  },
  timerStart: d => timerStart(+d.s),
  timerAdd: d => { TIMER.end += +d.s * 1000; TIMER.total += +d.s * 1000; if (!TIMER.iv) timerStart(Math.ceil((TIMER.end - Date.now()) / 1000)); else timerTick(); },
  timerStop: () => { clearInterval(TIMER.iv); TIMER.iv = null; timerEl().hidden = true; },
  todayFood: () => { S.ui.dietDate = today(); itemForm(null, defaultMeal()); },
  todayWeight: () => weightForm(today()),
  todayTx: () => txForm(),
  todayTrain: () => { S.ui.trainDate = today(); S.ui.calMonth = today().slice(0, 7); S.ui.trainView = 'log'; S.ui.tab = 'training'; commit(); $('#view').scrollTop = 0; },
  todayFromPlan: () => { S.ui.trainDate = today(); logForm(null, true); },
  settings: () => settingsSheet(),

  month: d => { S.ui.month = addMonths(S.ui.month, +d.dir); commit(); },
  txAdd: () => txForm(),
  txEdit: d => txForm(d.id),
  txDel: async d => { if (!await confirmDel('Usunąć tę transakcję?')) return; S.finance.tx = S.finance.tx.filter(t => t.id !== d.id); closeSheet(); commit(); toast('Usunięto'); },
  loanAdd: () => loanForm(),
  loanEdit: d => loanForm(d.id),
  loanDel: async d => { if (!await confirmDel('Usunąć ten kredyt? Historia wpłat w transakcjach zostanie.')) return; S.finance.loans = S.finance.loans.filter(l => l.id !== d.id); closeSheet(); commit(); toast('Usunięto kredyt'); },
  loanPay: d => {
    const l = S.finance.loans.find(x => x.id === d.id); if (!l) return;
    const amt = Math.min(num(l.installment) || l.remaining, l.remaining);
    if (amt <= 0) return;
    l.remaining = Math.round((l.remaining - amt) * 100) / 100;
    const t = today();
    S.finance.tx.push({ id: uid(), created: Date.now(), type: 'expense', amount: amt, category: 'Kredyty', date: t, note: `Rata: ${l.name}` });
    S.ui.month = t.slice(0, 7);
    commit(); toast(l.remaining <= 0 ? `🎉 ${l.name} spłacony!` : `Zapisano ratę ${money(amt)}`);
  },

  dietDay: d => { S.ui.dietDate = addDays(S.ui.dietDate, +d.dir); commit(); },
  dietToday: () => { S.ui.dietDate = today(); commit(); },
  goals: () => goalsForm(),
  itemAdd: d => itemForm(null, d.meal),
  itemEdit: d => itemForm(d.id),
  itemToggle: d => { const it = (S.diet.days[S.ui.dietDate] || []).find(i => i.id === d.id); if (it) { it.eaten = !it.eaten; commit(); } },
  itemDel: d => { S.diet.days[S.ui.dietDate] = (S.diet.days[S.ui.dietDate] || []).filter(i => i.id !== d.id); closeSheet(); commit(); toast('Usunięto'); },
  dietCopy: () => {
    const d = S.ui.dietDate, prev = S.diet.days[addDays(d, -1)] || [];
    if (!prev.length) return toast('Poprzedni dzień jest pusty');
    const future = d > today();
    S.diet.days[d] = [...(S.diet.days[d] || []), ...prev.map(i => ({ ...i, id: uid(), eaten: future ? false : false }))];
    commit(); toast(`Skopiowano ${prev.length} pozycji jako plan`);
  },
  dietClear: async () => { if (!await confirmDel('Usunąć wszystkie pozycje z tego dnia?')) return; delete S.diet.days[S.ui.dietDate]; commit(); },
  foodAdd: () => foodForm(),
  foodEdit: d => foodForm(d.id),
  foodDel: d => { S.diet.foods = S.diet.foods.filter(f => f.id !== d.id); closeSheet(); commit(); toast('Usunięto produkt'); },

  calMonth: d => { S.ui.calMonth = addMonths(S.ui.calMonth, +d.dir); commit(); },
  calPick: d => { S.ui.trainDate = d.date; if (!d.date.startsWith(S.ui.calMonth)) S.ui.calMonth = d.date.slice(0, 7); commit(); },
  logPick: d => { S.ui.trainDate = d.date; S.ui.calMonth = d.date.slice(0, 7); commit(); $('#view').scrollTo({ top: 0, behavior: 'smooth' }); },
  logAdd: () => logForm(),
  logFromPlan: () => logForm(null, true),
  logEdit: d => logForm(d.id),
  logDel: async d => { if (!await confirmDel('Usunąć ten trening?')) return; S.training.logs = S.training.logs.filter(l => l.id !== d.id); ED = null; closeSheet(); commit(); toast('Usunięto trening'); },
  loadPlan: () => {
    const form = $('#sheetForm'); const date = val(form, 'date') || S.ui.trainDate; const p = planOf(date);
    if (!hasPlan(p)) return toast('Brak planu na ten dzień tygodnia');
    ED.ex = planToLog(p);
    if (!form.elements.title.value) form.elements.title.value = p.name;
    rerenderEditor();
  },
  planEdit: d => planForm(+d.day),
  planClear: d => { S.training.plan[+d.day] = { name: '', exercises: [] }; ED = null; closeSheet(); commit(); toast('Ustawiono odpoczynek'); },
  exAdd: () => { ED.ex.push(ED.mode === 'plan' ? { name: '', sets: 3, reps: '10', weight: '' } : { name: '', sets: [{ reps: '', weight: '' }] }); rerenderEditor(); const ins = $$('#exEditor .ex-card-head input'); ins.length && ins[ins.length - 1].focus(); },
  exDel: d => { ED.ex.splice(+d.ex, 1); rerenderEditor(); },
  setAdd: d => { const e = ED.ex[+d.ex]; const last = e.sets[e.sets.length - 1]; e.sets.push(last ? { ...last } : { reps: '', weight: '' }); rerenderEditor(); },
  setDel: d => { ED.ex[+d.ex].sets.splice(+d.set, 1); rerenderEditor(); },

  export: () => exportData(),
  import: () => $('#importFile').click(),
  sample: async () => {
    if (hasData(S) && !await confirmDel('Przykładowe dane zastąpią Twoje obecne dane. Kontynuować?', 'Zastąp')) return;
    S = sampleData(); applyRecurring(); closeSheet(); commit(); toast('Wczytano przykładowe dane');
  },
  wipe: async () => {
    if (!await confirmDel('Na pewno usunąć WSZYSTKIE dane? Tej operacji nie można cofnąć.', 'Usuń wszystko')) return;
    const tab = S.ui.tab; S = defaults(); S.ui.tab = tab; closeSheet(); commit(); toast('Usunięto wszystkie dane');
  },
};

document.addEventListener('click', e => {
  if (e.target.closest('[data-close]')) { e.preventDefault(); ED = null; closeSheet(); return; }
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const fn = actions[el.dataset.act];
  if (!fn) return;
  e.preventDefault(); e.stopPropagation();
  fn(el.dataset, el);
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.change === 'dietPick' && el.value) { S.ui.dietDate = el.value; commit(); }
  if (el.dataset.change === 'prEx') { S.ui.prEx = el.value; commit(); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && sheetCfg && !$('#alert-root').classList.contains('open')) { ED = null; closeSheet(); }
});

// Dolny pasek zakładek na telefonie (kopia zakładek z górnego paska)
{
  const tb = document.createElement('nav');
  tb.className = 'tabbar';
  tb.setAttribute('aria-label', 'Zakładki');
  tb.innerHTML = $('.nav .tabs').innerHTML;
  $('#view').after(tb);
}

if (applyRecurring()) save();
render();
initSync();
// Gdy aplikacja jest długo otwarta (np. przez północ), dopisz zaległe stałe pozycje
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && applyRecurring()) commit();
});

window.viloGo = t => { S.ui.tab = t; save(); render(); const _v=document.getElementById('view'); if(_v)_v.scrollTop = 0; };
window.viloSettings = () => settingsSheet();


/* ===== Szybki wpis do diety (GRIND) ===== */
const FOODDB=[
 /* ===== rozszerzona baza (na 100 g / 100 ml; u = waga sztuki/porcji; d = napój; w = woda) ===== */
 {n:['jajko','jajka','jaja','jajo'],m:[143,13,10,1],u:60},
 {n:['jajecznica'],m:[180,11,14,1],u:150},
 {n:['jajko sadzone','sadzone'],m:[196,14,15,1],u:60},
 {n:['omlet'],m:[154,11,11,1],u:150},
 {n:['banan','banany'],m:[90,1.1,0.3,23],u:120},
 {n:['jabłko','jablko','jabłka'],m:[52,0.3,0.2,14],u:180},
 {n:['skyr','skyr piątnica','skyr naturalny'],m:[63,11,0.2,4],u:150},
 /* --- napoje --- */
 {n:['woda','woda mineralna','woda gazowana','żywiec zdrój','kropla beskidu','cisowianka','muszynianka','nałęczowianka'],m:[0,0,0,0],u:500,d:1,w:1},
 {n:['tymbark','tymbark jabłko mięta','tymbark jabłko-mięta','tymbark pomarańcza','tymbark multiwitamina','tymbark czerwone owoce','napój tymbark'],m:[44,0.1,0,10.6],u:500,d:1},
 {n:['tymbark kartonik','kartonik'],m:[44,0.1,0,10.6],u:200,d:1},
 {n:['kubuś','kubus','kubuś marchew'],m:[50,0.3,0,12],u:300,d:1},
 {n:['sok','hortex','sok pomarańczowy','sok jabłkowy','sok multiwitamina','fortuna'],m:[45,0.4,0,10.5],u:250,d:1},
 {n:['coca cola','coca-cola','cola','koka kola','pepsi'],m:[42,0,0,10.6],u:500,d:1},
 {n:['cola zero','coca cola zero','coca-cola zero','pepsi max','pepsi zero','cola light'],m:[0.3,0,0,0],u:500,d:1},
 {n:['fanta','mirinda','oranżada','oranzada'],m:[38,0,0,9.1],u:500,d:1},
 {n:['sprite','7up','7 up'],m:[20,0,0,4.8],u:500,d:1},
 {n:['red bull','redbull','redbul'],m:[46,0,0,11],u:250,d:1},
 {n:['red bull sugarfree','red bull zero','redbull zero'],m:[3,0,0,0],u:250,d:1},
 {n:['monster','monster energy','monster mango'],m:[47,0,0,11],u:500,d:1},
 {n:['monster ultra','monster zero','monster white'],m:[1,0,0,0.9],u:500,d:1},
 {n:['tiger','tiger energy','black energy','energetyk','energy drink','burn','rockstar','dzik'],m:[45,0,0,11],u:250,d:1},
 {n:['oshee','izotonik','isotonic','powerade','gatorade'],m:[24,0,0,6],u:500,d:1},
 {n:['lipton','ice tea','nestea','herbata mrożona','fuzetea','fuze tea'],m:[19,0,0,4.6],u:500,d:1},
 {n:['kawa','kawa czarna','espresso','americano'],m:[2,0.1,0,0.3],u:250,d:1},
 {n:['kawa z mlekiem','latte','cafe latte','flat white'],m:[55,3,2.8,4.5],u:300,d:1},
 {n:['cappuccino','kapuczino'],m:[45,2.5,2.3,3.8],u:200,d:1},
 {n:['kawa mrożona','frappe','frappuccino'],m:[80,2,3,12],u:300,d:1},
 {n:['herbata','herbata zielona','herbata czarna','mięta'],m:[1,0,0,0.2],u:250,d:1},
 {n:['herbata z cukrem'],m:[16,0,0,4],u:250,d:1},
 {n:['kakao','gorąca czekolada','goraca czekolada'],m:[80,3.5,3,10],u:250,d:1},
 {n:['mleko','mleko łaciate'],m:[50,3.4,2,4.8],u:250,d:1},
 {n:['mleko 3,2%','mleko 3,2','mleko 3.2','mleko pełne'],m:[60,3.2,3.2,4.7],u:250,d:1},
 {n:['mleko 2%','mleko 2'],m:[50,3.3,2,4.8],u:250,d:1},
 {n:['mleko 0,5%','mleko 0,5','mleko 0.5','mleko chude'],m:[37,3.4,0.5,4.9],u:250,d:1},
 {n:['mleko owsiane','napój owsiany','mleko roślinne','mleko migdałowe','alpro'],m:[45,0.6,1.5,7],u:250,d:1},
 {n:['mleko sojowe','napój sojowy'],m:[39,3.3,1.8,2.5],u:250,d:1},
 {n:['jogurt pitny','jogurt do picia'],m:[75,3,1.5,12],u:250,d:1},
 {n:['skyr pitny'],m:[60,9,0.5,5],u:300,d:1},
 {n:['piwo','piwko','browar','tyskie','żubr','zubr','lech','harnaś','harnas','perła','perla','warka','okocim','kozel','żywiec piwo','heineken','carlsberg','desperados','tatra','książęce','ksiazece'],m:[43,0.4,0,3.4],u:500,d:1},
 {n:['piwo bezalkoholowe','piwo 0','piwo 0%','bezalkoholowe'],m:[24,0.3,0,5.5],u:500,d:1},
 {n:['radler','piwo smakowe','somersby','cydr'],m:[42,0.3,0,8],u:500,d:1},
 {n:['wino','wino czerwone','wino białe','wino różowe','prosecco'],m:[83,0.1,0,2.6],u:150,d:1},
 {n:['wódka','wodka','czysta','shot'],m:[231,0,0,0],u:50,d:1},
 {n:['whisky','whiskey','jack daniels','jameson','rum','gin','jägermeister','jager'],m:[250,0,0,1],u:40,d:1},
 /* --- nabiał --- */
 {n:['actimel'],m:[75,2.8,1.6,11.6],u:100},
 {n:['danio','serek danio'],m:[100,7,2.6,13],u:140},
 {n:['monte'],m:[175,3.6,10.8,16],u:100},
 {n:['jogobella','jogurt owocowy','bakoma','jogurt bakoma','jogurt truskawkowy','fantasia'],m:[95,3,2.6,15],u:150},
 {n:['jogurt grecki','jogurt typu greckiego'],m:[125,4,10,4],u:150},
 {n:['serek wiejski','serek ziarnisty','twarożek ziarnisty'],m:[97,11,5,2],u:200},
 {n:['serek wiejski lekki'],m:[70,12,2,2.5],u:200},
 {n:['serek homogenizowany','homogenizowany','deser','deserek'],m:[140,7,5,16],u:150},
 {n:['almette','serek kremowy','philadelphia','serek śmietankowy','twarożek kremowy'],m:[230,6,21,4]},
 {n:['feta','ser feta','ser sałatkowy','favita','ser typu feta'],m:[260,15,21,2]},
 {n:['gouda','edam','ser gouda','plaster sera','plastry sera'],m:[356,25,27,2]},
 {n:['ser pleśniowy','camembert','brie','lazur'],m:[310,20,25,0.5]},
 {n:['parmezan','grana padano'],m:[400,33,29,3]},
 {n:['śmietana','smietana','śmietana 18'],m:[184,2.5,18,3.6]},
 {n:['śmietana 12','śmietanka','śmietanka do kawy'],m:[133,2.7,12,4]},
 {n:['bita śmietana','śmietana w sprayu'],m:[260,2,24,10]},
 /* --- słodycze i przekąski --- */
 {n:['snickers'],m:[488,8.6,23.8,60.5],u:50},
 {n:['mars'],m:[449,4.2,17,70],u:51},
 {n:['twix'],m:[495,4.7,24,64],u:50},
 {n:['bounty'],m:[487,3.7,26,58],u:57},
 {n:['kitkat','kit kat'],m:[518,6.5,26,63],u:41},
 {n:['prince polo','princepolo'],m:[523,6,28,62],u:35},
 {n:['grześki','grzeski'],m:[512,7,26,62],u:36},
 {n:['princessa','pryncesa'],m:[520,6,29,58],u:37},
 {n:['lion'],m:[482,5,22,66],u:42},
 {n:['knoppers'],m:[545,9,32,53],u:25},
 {n:['kinder bueno','bueno'],m:[572,8.6,37,49.5],u:43},
 {n:['kinder','kinder czekoladka','czekoladka'],m:[566,8.7,35,53.5],u:12.5},
 {n:['kinder niespodzianka','jajko niespodzianka'],m:[560,8,35,53],u:20},
 {n:['milka','czekolada','czekolada mleczna','wedel','wawel','alpen gold','tabliczka czekolady'],m:[530,6.3,29,58],u:100},
 {n:['czekolada gorzka','gorzka czekolada'],m:[560,8,40,35],u:100},
 {n:['michałki','michalki','krówki','krowki','cukierki'],m:[480,4,20,72],u:12},
 {n:['delicje','delicje szampańskie','jaffa'],m:[368,3.5,7.5,70],u:12},
 {n:['oreo'],m:[476,5.3,20,68],u:11},
 {n:['leibniz','herbatniki','petitki','ciastka maślane'],m:[440,8,11,74],u:8},
 {n:['ciastka','ciasteczka','markizy','hit'],m:[480,6,21,66],u:15},
 {n:['haribo','żelki','zelki','misie'],m:[343,6.9,0.5,77]},
 {n:['baton proteinowy','baton białkowy','protein bar','baton proteinowy go on'],m:[360,30,12,35],u:55},
 {n:['baton','baton czekoladowy'],m:[480,6,22,62],u:50},
 {n:['baton musli','baton zbożowy','corny'],m:[420,6,14,66],u:25},
 {n:['pączek','paczek','pączki'],m:[400,6,18,52],u:75},
 {n:['drożdżówka','drozdzowka','jagodzianka'],m:[360,7,13,53],u:90},
 {n:['croissant','rogalik','rogal'],m:[406,8,21,45],u:60},
 {n:['ciasto','placek','babka'],m:[380,5,18,50]},
 {n:['sernik'],m:[320,7,20,28]},
 {n:['szarlotka'],m:[280,3,12,40]},
 {n:['gofr','gofry','gofer'],m:[300,6,13,40],u:80},
 {n:['lody','lód','loda','gałka lodów'],m:[210,3.5,11,24]},
 {n:['magnum'],m:[323,4,20,30],u:79},
 {n:['nutella','krem czekoladowy','nutela'],m:[539,6.3,31,57.5]},
 {n:['chipsy','lays',"lay's",'crunchips','chio','star chips','chipsy ziemniaczane'],m:[536,6.5,32,52]},
 {n:['pringles'],m:[534,5,32,55]},
 {n:['paluszki','paluszki solone','lajkonik'],m:[380,10,4.5,75]},
 {n:['popcorn'],m:[480,8,25,55]},
 {n:['orzeszki ziemne','orzeszki','orzeszki solone','felix'],m:[600,26,49,14]},
 {n:['pistacje'],m:[570,21,46,28]},
 {n:['nerkowce'],m:[580,18,46,30]},
 {n:['chrupki','chrupki kukurydziane','flips'],m:[450,8,15,72]},
 {n:['krakersy','precelki'],m:[440,9,14,70]},
 /* --- pieczywo i zboża --- */
 {n:['kromka','kromka chleba','kromki'],m:[250,8,2,48],u:35},
 {n:['bułka','bulka','bułka pszenna','kajzerka','bułki'],m:[276,9,3,54],u:55},
 {n:['grahamka','bułka grahamka','bułka pełnoziarnista'],m:[250,10,3,46],u:60},
 {n:['tortilla','wrap','placek tortilla'],m:[310,8.5,7,52],u:60},
 {n:['bagietka'],m:[270,9,1.5,55]},
 {n:['chleb tostowy','tost','tosty'],m:[270,8,4,50],u:25},
 {n:['bułka do hamburgera','bułka burger'],m:[280,9,4.5,50],u:60},
 {n:['płatki kukurydziane','corn flakes','płatki śniadaniowe'],m:[378,7,1,84]},
 {n:['cini minis','płatki czekoladowe','nesquik płatki','chocapic','miodowe kółeczka','lion płatki'],m:[400,6.5,8,75]},
 {n:['musli','granola'],m:[440,9,16,62]},
 {n:['wafle ryżowe','wafel ryżowy'],m:[387,8,3,81],u:9},
 {n:['pieczywo chrupkie','wasa'],m:[340,10,2,65],u:10},
 {n:['kasza manna','manna','kaszka'],m:[350,10,1,74]},
 {n:['kasza jaglana','jaglana'],m:[350,11,3,70]},
 {n:['kasza bulgur','bulgur'],m:[340,12,1.5,69]},
 {n:['kuskus','kus kus'],m:[360,12,1.5,72]},
 {n:['quinoa','komosa'],m:[370,14,6,64]},
 {n:['ryż brązowy','ryz brazowy'],m:[360,7.5,2.7,76]},
 {n:['makaron pełnoziarnisty'],m:[350,13,2.5,65]},
 {n:['mąka','maka','mąka pszenna'],m:[350,10,1,72]},
 /* --- mięso, wędliny, ryby --- */
 {n:['parówki','parowki','parówka','parowka','berlinki','parówki berlinki'],m:[245,12,21,2],u:40},
 {n:['kabanosy','kabanos','tarczyński','tarczynski'],m:[390,27,30,2],u:25},
 {n:['salami','pepperoni','chorizo'],m:[450,22,40,1]},
 {n:['pasztet'],m:[290,11,25,5]},
 {n:['kaszanka','kiszka'],m:[250,9,16,17]},
 {n:['polędwica','poledwica','wędlina','wedlina','szynka drobiowa','szynka z indyka'],m:[110,19,3,2]},
 {n:['kurczak panierowany','strips','stripsy','pierś panierowana'],m:[250,18,13,15]},
 {n:['udko','udka','udko z kurczaka','podudzie'],m:[210,18,15,0]},
 {n:['skrzydełka','skrzydelka','hot wings'],m:[290,23,20,5]},
 {n:['karkówka','karkowka'],m:[270,17,22,0]},
 {n:['golonka'],m:[290,22,22,0]},
 {n:['żeberka','zeberka'],m:[300,17,26,0]},
 {n:['wieprzowina'],m:[240,20,17,0]},
 {n:['mielone drobiowe','mięso mielone drobiowe','mielony indyk'],m:[150,18,8,0]},
 {n:['dorsz','mintaj','morszczuk','ryba biała','tilapia'],m:[80,18,0.7,0]},
 {n:['śledź','sledz','śledzie'],m:[210,16,15,2]},
 {n:['sardynki'],m:[210,24,12,0]},
 {n:['krewetki'],m:[100,20,1.5,1]},
 {n:['tuńczyk w oleju','tunczyk w oleju'],m:[190,25,10,0]},
 {n:['makrela','makrela wędzona'],m:[230,19,17,0]},
 /* --- dania i fast food --- */
 {n:['kebab','kebs','kebab w bułce','kebab w picie','döner','doner'],m:[215,11,9,22],u:400},
 {n:['kebab box','kebab na talerzu','kebab talerz'],m:[180,10,9,15],u:500},
 {n:['rollo','kebab rollo','durum','kebab rollo'],m:[220,11,9,24],u:400},
 {n:['pizza','pizzy','kawałek pizzy','pizza pepperoni','pizza margherita','pizza capricciosa'],m:[266,11,10,33],u:125},
 {n:['frytki','frytki z maka','frytki mcdonalds'],m:[312,3.4,15,41],u:115},
 {n:['big mac','bigmac'],m:[251,12,13,20],u:219},
 {n:['mcchicken','mc chicken'],m:[250,10,12,26],u:170},
 {n:['burger','hamburger','cheeseburger','wieśmac','wiesmac','mcroyal','whopper'],m:[260,13,12,25],u:200},
 {n:['nuggetsy','nuggets','mcnuggets','nugetsy'],m:[296,15,18,18],u:17},
 {n:['twister','zinger','kfc'],m:[230,10,10,24],u:250},
 {n:['zapiekanka'],m:[230,9,9,28],u:300},
 {n:['hot dog','hotdog','hot-dog'],m:[270,10,14,27],u:150},
 {n:['pierogi','pierogi ruskie','pieróg','pierog'],m:[200,6,6,30],u:40},
 {n:['pierogi z mięsem','pierogi z miesem'],m:[220,9,8,28],u:40},
 {n:['pierogi z serem','pierogi leniwe','leniwe'],m:[210,9,6,30],u:40},
 {n:['gołąbki','golabki','gołąbek','golabek'],m:[120,6,5,12],u:200},
 {n:['bigos'],m:[110,6,7,5]},
 {n:['schabowy','kotlet schabowy','schabowe'],m:[280,20,17,12],u:150},
 {n:['kotlet mielony','mielony','mielone kotlety'],m:[270,14,20,9],u:120},
 {n:['de volaille','devolay','kotlet de volaille'],m:[300,18,20,12],u:180},
 {n:['kurczak smażony','filet smażony'],m:[200,27,9,2]},
 {n:['rosół','rosol'],m:[30,2,1.5,2],u:300,d:1},
 {n:['żurek','zurek'],m:[70,3,4,6],u:350,d:1},
 {n:['pomidorowa','zupa pomidorowa'],m:[50,1.5,2,7],u:350,d:1},
 {n:['barszcz','barszcz czerwony','barszcz biały'],m:[25,0.6,0.2,5],u:300,d:1},
 {n:['ogórkowa','zupa ogórkowa'],m:[45,1.3,2.3,5],u:350,d:1},
 {n:['grochówka','grochowka'],m:[90,5,4,9],u:350,d:1},
 {n:['krupnik','zupa jarzynowa','jarzynowa'],m:[45,1.5,1.5,6],u:350,d:1},
 {n:['zupa','zupka'],m:[45,1.5,2,5],u:350,d:1},
 {n:['zupka chińska','vifon','kurczak vifon','instant noodles'],m:[450,9,19,60],u:65},
 {n:['naleśniki','nalesniki','naleśnik','nalesnik'],m:[190,7,7,24],u:100},
 {n:['placki ziemniaczane','placki'],m:[210,4,11,24],u:70},
 {n:['kopytka'],m:[160,4,1.5,33]},
 {n:['pyzy','kluski śląskie','kluski','kluski slaskie'],m:[170,3,1,37]},
 {n:['sushi','maki','nigiri'],m:[150,6,2,28],u:30},
 {n:['spaghetti','spaghetti bolognese','bolognese'],m:[150,7,5,19]},
 {n:['lasagne','lazania','lasania'],m:[160,8,8,14]},
 {n:['kurczak z ryżem','ryż z kurczakiem'],m:[150,12,4,16]},
 {n:['sałatka','salatka','surówka','surowka'],m:[70,1.5,5,6]},
 {n:['sałatka grecka','salatka grecka'],m:[110,3.5,9,4]},
 {n:['sałatka cezar','cezar'],m:[150,9,10,6]},
 {n:['tortilla z kurczakiem','wrap z kurczakiem'],m:[200,11,8,22],u:250},
 /* --- owoce i warzywa --- */
 {n:['gruszka'],m:[57,0.4,0.1,15],u:170},
 {n:['pomarańcza','pomarancza'],m:[47,0.9,0.1,12],u:200},
 {n:['mandarynka','mandarynki'],m:[53,0.8,0.3,13],u:70},
 {n:['kiwi'],m:[61,1.1,0.5,15],u:75},
 {n:['truskawki','truskawka'],m:[32,0.7,0.3,7.7]},
 {n:['borówki','borowki','jagody'],m:[57,0.7,0.3,14]},
 {n:['maliny'],m:[52,1.2,0.7,12]},
 {n:['winogrona','winogrono'],m:[69,0.7,0.2,18]},
 {n:['arbuz'],m:[30,0.6,0.2,8]},
 {n:['ananas'],m:[50,0.5,0.1,13]},
 {n:['mango'],m:[60,0.8,0.4,15],u:250},
 {n:['brzoskwinia','nektarynka'],m:[39,0.9,0.3,10],u:150},
 {n:['śliwki','sliwki','śliwka'],m:[46,0.7,0.3,11]},
 {n:['cytryna','limonka'],m:[29,1.1,0.3,9],u:100},
 {n:['daktyle'],m:[282,2.5,0.4,75]},
 {n:['rodzynki','żurawina suszona'],m:[299,3,0.5,79]},
 {n:['ogórek kiszony','kiszony','ogórki kiszone'],m:[12,0.5,0.1,2],u:70},
 {n:['kapusta kiszona'],m:[19,1,0.1,4]},
 {n:['kapusta'],m:[25,1.3,0.1,6]},
 {n:['kalafior'],m:[25,1.9,0.3,5]},
 {n:['cukinia'],m:[17,1.2,0.3,3]},
 {n:['fasola','fasolka','fasola czerwona'],m:[127,8.7,0.5,22]},
 {n:['fasolka szparagowa'],m:[31,1.8,0.2,7]},
 {n:['ciecierzyca','cieciorka'],m:[164,9,2.6,27]},
 {n:['soczewica'],m:[116,9,0.4,20]},
 {n:['kukurydza'],m:[96,3.4,1.5,21]},
 {n:['groszek'],m:[81,5.4,0.4,14]},
 {n:['buraki','burak','buraczki'],m:[43,1.6,0.2,10]},
 {n:['czosnek'],m:[149,6,0.5,33]},
 {n:['oliwki'],m:[115,0.8,11,6]},
 {n:['batat','bataty'],m:[86,1.6,0.1,20]},
 {n:['frytki z piekarnika','ziemniaki pieczone','ćwiartki ziemniaczane'],m:[150,2.5,5,24]},
 /* --- sosy, dodatki, suplementy --- */
 {n:['ketchup','pudliszki','heinz'],m:[100,1.2,0.2,23]},
 {n:['majonez','kielecki','winiary majonez'],m:[700,1,76,2]},
 {n:['musztarda'],m:[100,6,5,7]},
 {n:['sos czosnkowy','czosnkowy'],m:[400,1.5,40,8]},
 {n:['sos pomidorowy','passata','koncentrat'],m:[35,1.5,0.2,7]},
 {n:['sos słodko-kwaśny','sos slodko kwasny','sos barbecue','bbq'],m:[150,0.8,0.5,35]},
 {n:['hummus'],m:[250,7,18,14]},
 {n:['masło klarowane','ghee'],m:[900,0,100,0]},
 {n:['gainer'],m:[380,20,4,70]},
 {n:['kazeina'],m:[360,80,2,6]},
 {n:['kreatyna'],m:[0,0,0,0]},
 {n:['ryba panierowana','ryba','paluszki rybne','filet rybny','stek rybny'],m:[162,13,6.4,13]},
 {n:['ryż ugotowany','ryz gotowany','ryż gotowany'],m:[130,2.4,0.3,28]},
 {n:['ryż biały','ryż','ryz'],m:[350,7,0.7,78]},
 {n:['kasza gryczana','kasza'],m:[340,13,3.4,62]},
 {n:['makaron ugotowany'],m:[158,5.8,0.9,31]},
 {n:['makaron'],m:[360,12,1.5,75]},
 {n:['ziemniaki','ziemniak','puree'],m:[77,2,0.1,17]},
 {n:['płatki owsiane','owsianka','owies'],m:[370,13,7,60]},
 {n:['chleb żytni'],m:[250,8,1.5,48]},
 {n:['chleb','bułka','pieczywo'],m:[265,9,3.3,49]},
 {n:['pierś z kurczaka','kurczak','piers','filet z kurczaka'],m:[165,31,3.6,0]},
 {n:['indyk','pierś z indyka'],m:[155,29,3,0]},
 {n:['wołowina','mięso mielone','mielone'],m:[250,26,17,0]},
 {n:['schab'],m:[240,22,16,0]},
 {n:['szynka'],m:[110,18,4,1]},
 {n:['kiełbasa'],m:[300,12,27,1]},
 {n:['boczek'],m:[540,9,53,0]},
 {n:['łosoś','losos'],m:[208,20,13,0]},
 {n:['tuńczyk','tunczyk'],m:[110,25,1,0]},
 {n:['jajko','jajka','jaja','jajecznica'],m:[143,13,10,1]},
 {n:['skyr'],m:[63,11,0.2,4]},
 {n:['twaróg','twarog','ser biały'],m:[110,18,0.5,3.5]},
 {n:['jogurt naturalny','jogurt'],m:[60,3.5,3.2,4.7]},
 {n:['kefir','maślanka'],m:[52,3.4,2,4]},
 {n:['mleko'],m:[50,3.4,1.5,4.8]},
 {n:['ser żółty','ser zolty','ser'],m:[350,25,27,1.3]},
 {n:['mozzarella'],m:[280,22,22,1]},
 {n:['masło orzechowe','maslo orzechowe'],m:[600,25,50,20]},
 {n:['masło','maslo'],m:[735,0.9,81,0.7]},
 {n:['oliwa','olej'],m:[884,0,100,0]},
 {n:['orzechy','migdały','migdaly'],m:[620,15,55,20]},
 {n:['awokado'],m:[160,2,15,9]},
 {n:['marchewka','marchew'],m:[41,0.9,0.2,10]},
 {n:['brokuł','brokul'],m:[34,2.8,0.4,7]},
 {n:['pomidor','pomidory'],m:[18,0.9,0.2,3.9]},
 {n:['ogórek','ogorek'],m:[15,0.7,0.1,3.6]},
 {n:['cebula'],m:[40,1.1,0.1,9]},
 {n:['papryka'],m:[31,1,0.3,6]},
 {n:['sałata','salata','mix sałat'],m:[15,1.4,0.2,2.9]},
 {n:['szpinak'],m:[23,2.9,0.4,3.6]},
 {n:['pieczarki','grzyby'],m:[22,3.1,0.3,3.3]},
 {n:['banan'],m:[90,1.1,0.3,23]},
 {n:['jabłko','jablko'],m:[52,0.3,0.2,14]},
 {n:['ryż basmati'],m:[350,7,0.7,78]},
 {n:['odżywka białkowa','odzywka bialkowa','białko','bialko','whey','wpc'],m:[380,80,6,8]},
 {n:['miód','miod'],m:[320,0.3,0,80]},
 {n:['cukier'],m:[400,0,0,100]},
 {n:['dżem','dzem'],m:[250,0.5,0,60]},
 {n:['koperek','natka','pietruszka'],m:[36,3,0.8,6]},
];
function dqNorm(s){return String(s).toLowerCase().replace(/ł/g,'l').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();}
function dqFind(name){const q=dqNorm(name);if(!q)return null;let best=null,bs=-1;
  const user=(S.diet.foods||[]).filter(f=>f&&f.name).map(f=>({n:[f.name],m:[num(f.kcal),num(f.p),num(f.f),num(f.c)],u:num(f.portion)||0,d:f.unit==='ml'?1:0,user:1}));
  for(const f of user.concat(FOODDB)){for(const a of f.n){const na=dqNorm(a);if(!na)continue;let sc=-1;
    if(q===na)sc=1000+na.length;else if(q.includes(na))sc=na.length;else if(q.length>=4&&na.startsWith(q))sc=q.length-0.5;
    if(sc>bs){best=f;bs=sc;}}}return best;}
window.dietQuick=function(){
  const el=document.getElementById('dietQ');if(!el)return;const raw=el.value.trim();if(!raw)return;
  const day=S.ui.dietDate,eaten=day<=today(),meal=defaultMeal();
  const chunks=raw.split(/,(?!\d)|[\n;]+/).map(s=>s.trim()).filter(Boolean);
  let added=0,waterMl=0;const unknown=[];
  const QRE=/(\d+(?:[.,]\d+)?)(?![.,]?\d)(?!\s*%)\s*(kg|gramów|gramow|gramy|gram|gr|g|ml|litry|litrów|litr|l|sztuki|sztuk|szt|x)?(?![a-ząćęłńóśźż])/gi;
  for(const ch of chunks){
    const all=[...ch.matchAll(QRE)];const mm=all.length?all[all.length-1]:null;
    let name=mm?(ch.slice(0,mm.index)+' '+ch.slice(mm.index+mm[0].length)):ch;name=name.replace(/\s+/g,' ').trim()||ch;
    const f=dqFind(name);
    if(!f){unknown.push(name);continue;}
    const n=mm?parseFloat(mm[1].replace(',','.')):null,unit=(mm&&mm[2]||'').toLowerCase();
    let grams,pieces=0;
    if(n==null){if(f.u){pieces=1;grams=f.u;}else grams=100;}
    else if(unit==='kg'||unit==='l'||unit.startsWith('litr'))grams=n*1000;
    else if(unit==='x'||unit.startsWith('szt')){pieces=n;grams=n*(f.u||100);}
    else if(!unit&&f.u&&n<=10){pieces=n;grams=n*f.u;}
    else grams=n;
    if(f.w){waterMl+=grams;added++;continue;}
    const k=grams/100,uLbl=f.d?'ml':'g',nm=f.n[0].charAt(0).toUpperCase()+f.n[0].slice(1);
    const label=pieces?(nm+' ×'+(Math.round(pieces*10)/10)+' ('+Math.round(grams)+' '+uLbl+')'):(nm+' '+Math.round(grams)+' '+uLbl);
    S.diet.days[day]=S.diet.days[day]||[];
    S.diet.days[day].push({id:uid(),name:label,g:grams,qty:'',unit:'g',kcal:Math.round(f.m[0]*k),p:r1(f.m[1]*k),f:r1(f.m[2]*k),c:r1(f.m[3]*k),meal:meal,eaten:eaten,foodId:''});
    added++;
  }
  el.value='';
  save();render();if(waterMl){try{if(window.parent&&window.parent!==window)window.parent.postMessage({__viloWaterAdd:1,date:day,ml:waterMl},'*');}catch(e){}}
  toast(added?('Dodano '+added+(waterMl?' (w tym '+Math.round(waterMl)+' ml wody do GRIND)':'')+' do: '+meal+(unknown.length?' · nie znam: '+unknown.join(', '):'')):('Nie rozpoznałem: '+unknown.join(', ')));
};

function gEnter(){const v=document.getElementById('view');if(!v)return;[...v.children].forEach((c,i)=>c.style.setProperty('--gi',Math.min(i,10)));v.classList.remove('g-enter');void v.offsetWidth;v.classList.add('g-enter');clearTimeout(window.__ge);window.__ge=setTimeout(()=>v.classList.remove('g-enter'),900);}


/* ===== Szybki wpis wydatkow (Finanse) ===== */
const FINCATS=[
 ['Jedzenie',['kebab','pizza','burger','mcdonald','kfc','obiad','kolacja','sniadanie','jedzenie','biedronka','lidl','zabka','auchan','kaufland','lunch','restauracja','sushi','spozywcze','zakupy spozywcze']],
 ['Paliwo',['paliwo','orlen','bp','shell','lotos','tankowanie','benzyna','diesel','ron95','ron98','circle k','moya','amic']],
 ['Papierosy',['papierosy','fajki','szlugi','gilzy','tyton','tyton','marlboro','l&m','chesterfield']],
 ['Transport',['bilet','autobus','bus','pkp','pociag','uber','bolt','taxi','parking','mandat','komunikacja','metro','tramwaj']],
 ['Rachunki',['prad','gaz','woda','czynsz','internet','telefon','rachunek','rachunki','abonament telefon','smieci']],
 ['Subskrypcje',['netflix','spotify','youtube','hbo','disney','max','subskrypcja','chatgpt','claude','canva','icloud','xbox','playstation','ps plus']],
 ['Rozrywka',['kino','cs','gra','steam','impreza','piwo','alko','alkohol','bar','klub','wodka','monster','energetyk','siloranka','koncert','bilety']],
 ['Zdrowie',['apteka','lek','leki','lekarz','dentysta','witaminy','odzywka','bialko','kreatyna','fizjo','badania']],
 ['Zakupy',['ubrania','buty','zalando','allegro','amazon','sklep','czesci','sinsay','reserved','house','hm','zara','elektronika']],
 ['Mieszkanie',['meble','remont','ikea','castorama','leroy','obi','wyposazenie']],
 ['Kredyty',['rata','kredyt','pozyczka','leasing']],
];
function finCatOf(note){const n=dqNorm(note);for(const[cat,kws]of FINCATS){if(kws.some(w=>n.includes(w)))return cat;}return 'Inne';}
function finIncomeCat(note){const n=dqNorm(note);if(/wyplat|wynagrodz|pensj|pracy/.test(n))return 'Wynagrodzenie';if(/premi|bonus/.test(n))return 'Premia';if(/sprzeda|olx|vinted|sprzedaz/.test(n))return 'Sprzedaz';if(/zwrot|oddal|refund/.test(n))return 'Zwrot';return 'Inne';}
window.finQuick=function(){
  const el=document.getElementById('finQ');if(!el)return;const raw=el.value.trim();if(!raw)return;
  const chunks=raw.split(/[,\n;]+/).map(s=>s.trim()).filter(Boolean);let added=0,bad=0;const t=today();
  for(const ch of chunks){
    const mm=ch.match(/([+\-]?)\s*(\d+(?:[.,]\d+)?)/);
    if(!mm){bad++;continue;}
    const amount=parseFloat(mm[2].replace(',','.'));if(!amount){bad++;continue;}
    const income=mm[1]==='+';
    let note=ch.replace(mm[0],'').replace(/\b(zl|zed|pln)\b/ig,'').trim();if(!note)note=income?'Wplyw':'Wydatek';
    const category=income?finIncomeCat(note):finCatOf(note);
    S.finance.tx.push({id:uid(),created:Date.now(),type:income?'income':'expense',amount:Math.round(amount*100)/100,category,date:t,note:note.charAt(0).toUpperCase()+note.slice(1)});
    added++;
  }
  if(added)S.ui.month=t.slice(0,7);
  save();render();
  toast(added?('Dodano '+added+(bad?' · '+bad+' bez kwoty':'')):'Podaj kwote, np. kebab 15');
};

/* ===== Tygodniowka: kalorie i bialko w skali tygodnia ===== */
function weeklyDiet(){
  const G=S.diet.goals,gk=num(G.kcal)||2500,gp=num(G.p)||150;
  const t=today(),idx=weekdayIdx(t),mon=addDays(t,-idx),sun=addDays(mon,6);
  let kcal=0,prot=0;
  for(let i=0;i<7;i++){const ds=addDays(mon,i);if(ds>t)break;const it=(S.diet.days[ds]||[]).filter(x=>x.eaten);kcal+=it.reduce((a,x)=>a+num(x.kcal),0);prot+=it.reduce((a,x)=>a+num(x.p),0);}
  kcal=Math.round(kcal);prot=Math.round(prot);
  const wbK=gk*7,wbP=gp*7,leftK=wbK-kcal,leftP=wbP-prot,daysLeft=7-idx,perDay=daysLeft>0?Math.round(leftK/daysLeft):0,over=leftK<0;
  const bars=[...Array(7)].map((_,i)=>{const ds=addDays(mon,i),it=(S.diet.days[ds]||[]).filter(x=>x.eaten),dk=it.reduce((a,x)=>a+num(x.kcal),0),h=Math.min(100,gk?dk/gk*100:0),fut=ds>t,td=ds===t;
    return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:5px;height:100%;justify-content:flex-end"><span style="display:block;width:100%;border-radius:6px;min-height:3px;height:'+h.toFixed(0)+'%;background:'+(fut?'rgba(127,127,127,.14)':td?'linear-gradient(var(--g-acc2),var(--g-acc))':'color-mix(in srgb,var(--g-acc) 50%,transparent)')+'"></span><small style="font-size:9px;color:var(--label-2)">'+DAYS_SHORT[i]+'</small></div>';}).join('');
  const dd=s=>parseISO(s).getDate();
  return '<section class="card">'
   +'<div class="card-head"><h2>Tydzień · kalorie</h2><span class="meta">'+dd(mon)+'–'+dd(sun)+' · shuflowanie</span></div>'
   +'<div style="display:flex;gap:22px;flex-wrap:wrap;align-items:flex-end">'
   +'<div><div style="font-family:\'Bebas Neue\',Impact,sans-serif;font-size:46px;line-height:.9;color:'+(over?'var(--red)':'var(--label)')+'">'+kcal+'<span style="font-size:20px;color:var(--label-2)"> / '+wbK+'</span></div><div style="color:var(--label-2);font-size:12px">kcal w tym tygodniu</div></div>'
   +'<div><div style="font-family:\'Bebas Neue\',Impact,sans-serif;font-size:34px;line-height:.9;color:var(--g-acc)">'+(over?'+'+Math.abs(leftK):leftK)+'</div><div style="color:var(--label-2);font-size:12px">'+(over?'ponad budżet':'zostało w tygodniu')+'</div></div>'
   +((daysLeft>0&&!over)?'<div><div style="font-family:\'Bebas Neue\',Impact,sans-serif;font-size:34px;line-height:.9">'+perDay+'</div><div style="color:var(--label-2);font-size:12px">dziennie do niedzieli ('+daysLeft+' dni)</div></div>':'')
   +'</div>'
   +'<div style="height:10px;background:rgba(127,127,127,.15);border-radius:99px;overflow:hidden;margin:14px 0 2px"><span style="display:block;height:100%;width:'+Math.min(100,wbK?kcal/wbK*100:0).toFixed(1)+'%;background:linear-gradient(90deg,var(--g-acc),var(--g-acc2));border-radius:99px"></span></div>'
   +'<div style="display:flex;gap:6px;align-items:flex-end;height:58px;margin-top:14px">'+bars+'</div>'
   +'<div style="color:var(--label-2);font-size:13px;margin-top:10px">Białko w tygodniu: <b style="color:var(--label)">'+prot+' / '+wbP+' g</b>'+(leftP>0?' · zostało '+leftP+' g':'')+'</div>'
   +'</section>';
}

/* --- synchronizacja wody z GRIND (szklanki<->ml, 250ml/szklanka) --- */
function pushWaterToGrind(day){try{if(window.parent&&window.parent!==window)window.parent.postMessage({__viloWater:1,date:day,ml:num((S.diet.water||{})[day])},'*');}catch(e){}}
window.addEventListener('message',e=>{const m=e.data;if(!m||typeof m!=='object'||!m.__grindWater)return;__vwsync=true;try{if(!S.diet.water)S.diet.water={};if(+m.ml>0)S.diet.water[m.date]=+m.ml;else delete S.diet.water[m.date];commit();}finally{__vwsync=false;}});


/* --- płynne animacje: liczone klatka w klatkę (rAF, 60 fps) — działa gładko też w Safari na iOS --- */
let __animKey=null;
const __ez=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
function __tween(el,from,to,dur,delay,apply){
  const id=el.__tw=(el.__tw||0)+1;apply(from);
  const t0=performance.now()+(delay||0);
  const f=now=>{if(el.__tw!==id||!el.isConnected)return;const p=Math.max(0,Math.min(1,(now-t0)/dur));apply(from+(to-from)*__ez(p));if(p<1)requestAnimationFrame(f);};
  requestAnimationFrame(f);
}
const __viloRenderBase=render;
render=function(){
  const key=()=>(S.ui&&S.ui.tab)+'|'+(S.ui&&S.ui.dietDate||'')+'|'+(S.ui&&S.ui.month||'')+'|'+(S.finance&&S.finance.chart||'');
  const v0=document.getElementById('view'),same=__animKey===key();
  const WSEL='.progress span,.split span',RSEL='.ring-fg,.pie g circle';
  const dash=e=>parseFloat(String(e.style.strokeDasharray||e.getAttribute('stroke-dasharray')||'0').split(/[ ,]+/)[0])||0;
  let oldW=[],oldR=[],oldH=[],oldN=[],oldO=[];
  if(v0&&same){oldW=[...v0.querySelectorAll(WSEL)].map(e=>parseFloat(e.style.width));oldR=[...v0.querySelectorAll(RSEL)].map(dash);oldH=[...v0.querySelectorAll('.bar-r')].map(e=>parseFloat(e.getAttribute('height'))||0);oldO=[...v0.querySelectorAll('.pie g circle')].map(e=>parseFloat(e.style.strokeDashoffset||e.getAttribute('stroke-dashoffset'))||0);oldN=[...v0.querySelectorAll('.stat .v')].map(e=>e.dataset.final||e.textContent);}
  const out=__viloRenderBase.apply(this,arguments);
  __animKey=key();
  const nv=document.getElementById('view');if(!nv)return out;
  const D=1300;
  /* paski postępu */
  [...nv.querySelectorAll(WSEL)].forEach((e,i)=>{const w=e.style.width;if(!w||!/%$/.test(w))return;const to=parseFloat(w),from=(same&&oldW[i]!=null&&!isNaN(oldW[i]))?oldW[i]:0;if(Math.abs(from-to)<.05)return;
    e.style.transition='none';__tween(e,from,to,D,0,x=>{e.style.width=x.toFixed(2)+'%';});});
  /* pierścienie diety + wykres kołowy */
  [...nv.querySelectorAll('.ring-fg')].forEach((e,i)=>{const a=String(e.getAttribute('stroke-dasharray')||'0 1').split(/[ ,]+/),to=parseFloat(a[0])||0,C=a[1]||'1',from=(same&&oldR[i]!=null)?oldR[i]:0;if(Math.abs(from-to)<.05)return;
    e.style.transition='none';__tween(e,from,to,D,i*90,x=>{e.style.strokeDasharray=x.toFixed(2)+' '+C;});});
  const nRing=nv.querySelectorAll('.ring-fg').length;
  [...nv.querySelectorAll('.pie g circle')].forEach((e,j)=>{const i=nRing+j,a=String(e.getAttribute('stroke-dasharray')||'0 1').split(/[ ,]+/),to=parseFloat(a[0])||0,C=a[1]||'1',oTo=parseFloat(e.getAttribute('stroke-dashoffset'))||0;
    const from=(same&&oldR[i]!=null)?oldR[i]:0,oFrom=(same&&oldO[j]!=null)?oldO[j]:0;if(Math.abs(from-to)<.05&&Math.abs(oFrom-oTo)<.05)return;
    e.style.transition='none';__tween(e,0,1,D,same?0:j*90,q=>{e.style.strokeDasharray=(from+(to-from)*q).toFixed(2)+' '+C;e.style.strokeDashoffset=(oFrom+(oTo-oFrom)*q).toFixed(2);});});
  /* słupki */
  [...nv.querySelectorAll('.bar-r')].forEach((e,i)=>{const h=parseFloat(e.getAttribute('height'))||0,y=parseFloat(e.getAttribute('y'))||0,base=y+h,o=(same&&oldH[i]!=null)?oldH[i]:0;if(Math.abs(o-h)<.05)return;
    __tween(e,o,h,D,i*60,x=>{e.setAttribute('height',x.toFixed(2));e.setAttribute('y',(base-x).toFixed(2));});});
  /* kwoty: płynne odliczanie */
  [...nv.querySelectorAll('.stat .v')].forEach((e,i)=>{const fin=e.textContent,m=fin.match(/-?\d[\d\s\u00a0\u202f]*(?:,\d+)?/);if(!m)return;
    const parse=t=>{const q=(t||'').match(/-?\d[\d\s\u00a0\u202f]*(?:,\d+)?/);return q?parseFloat(q[0].replace(/[\s\u00a0\u202f]/g,'').replace(',','.')):0;};
    const to=parse(fin),from=(same&&oldN[i]!=null)?parse(oldN[i]):0;e.dataset.final=fin;if(from===to)return;
    const dec=(m[0].split(',')[1]||'').length,fmt=x=>{const s=Math.abs(x).toLocaleString('pl-PL',{minimumFractionDigits:dec,maximumFractionDigits:dec});return (x<0?'-':'')+s;};
    e.animate([{transform:'translateY(.4em)',opacity:.3},{transform:'none',opacity:1}],{duration:600,easing:'cubic-bezier(.2,.8,.2,1)'});
    __tween(e,from,to,D,0,x=>{e.textContent=fin.slice(0,m.index)+fmt(x)+fin.slice(m.index+m[0].length);});
    setTimeout(()=>{if(e.isConnected&&e.dataset.final===fin)e.textContent=fin;},D+60);});
  return out;
};
