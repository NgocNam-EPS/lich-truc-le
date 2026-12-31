/* ===== Lõi dữ liệu: đơn vị, ngày giờ, giờ làm thêm, kiểm tra, xuất mẫu ===== */
const PX = [
  { id: 'cc-pm', dept: 'PXSCC-PM', short: 'PXSCC PM', name: 'PXSC Cơ - Nhiệt Phú Mỹ', full: 'PHÂN XƯỞNG SỬA CHỮA CƠ - NHIỆT PHÚ MỸ', area: 'PM', kind: 'CC', groups: ['tại Phân xưởng', 'tại NMNĐ Phú Mỹ 3', 'tại NMNĐ Phú Mỹ 2.2'] },
  { id: 'cd-pm', dept: 'PXSCĐ-PM', short: 'PXSCĐ PM', name: 'PXSC Điện - Tự động Phú Mỹ', full: 'PHÂN XƯỞNG SỬA CHỮA ĐIỆN - TỰ ĐỘNG PHÚ MỸ', area: 'PM', kind: 'CĐ', groups: ['tại Phân xưởng', 'tại NMNĐ Phú Mỹ 3', 'tại NMNĐ Phú Mỹ 2.2'] },
  { id: 'cc-vt', dept: 'PXSCC-VT', short: 'PXSCC VT', name: 'PXSC Cơ - Nhiệt Vĩnh Tân', full: 'PHÂN XƯỞNG SỬA CHỮA CƠ - NHIỆT VĨNH TÂN', area: 'VT', kind: 'CC', groups: ['tại NMNĐ VT2', 'tại NMNĐ VT4'] },
  { id: 'cd-vt', dept: 'PXSCĐ-VT', short: 'PXSCĐ VT', name: 'PXSC Điện - Tự động Vĩnh Tân', full: 'PHÂN XƯỞNG SỬA CHỮA ĐIỆN - TỰ ĐỘNG VĨNH TÂN', area: 'VT', kind: 'CĐ', groups: ['tại Vĩnh Tân 2', 'tại Vĩnh Tân 4'] },
  { id: 'cc-md', dept: 'PXSCC-MD', short: 'PXSCC MD', name: 'PXSC Cơ - Nhiệt Mông Dương', full: 'PHÂN XƯỞNG SỬA CHỮA CƠ - NHIỆT MÔNG DƯƠNG', area: 'MD', kind: 'CC', groups: [''] },
  { id: 'cd-md', dept: 'PXSCĐ-MD', short: 'PXSCĐ MD', name: 'PXSC Điện - Tự động Mông Dương', full: 'PHÂN XƯỞNG SỬA CHỮA ĐIỆN - TỰ ĐỘNG MÔNG DƯƠNG', area: 'MD', kind: 'CĐ', groups: [''] },
  { id: 'gc-ph', dept: 'PX GC-PH', short: 'PX GC-PH', name: 'PX Gia công - Phục hồi', full: 'PHÂN XƯỞNG GIA CÔNG - PHỤC HỒI', area: 'GC', kind: 'GC', groups: ['tại Phú Mỹ', 'tại Vĩnh Tân', 'tại Mông Dương'] }
];
const PXI = Object.fromEntries(PX.map(p => [p.id, p]));
const KINDS = { eps: 'Nhân sự EPS', sctx: 'Ca SCTX', thue: 'Thuê ngoài', os: 'Outsource' };
const PRJ_TYPES = { SCL: 'Sửa chữa lớn', SXK: 'Sản xuất khác', SCTX: 'Sửa chữa thường xuyên' };
function prjOn(ctx, sid, date) { return (ctx.projects || []).filter(p => p.from && p.from <= date && (!p.to || p.to >= date) && (p.members || []).some(m => m.sid === sid)); }
function prjStatus(p, today) { if (p.from && today < p.from) return 'sap'; if (p.to && today > p.to) return 'xong'; return 'dang'; }
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

function toStaff(raw) { return raw.map(r => ({ id: r[0], name: r[1], year: r[2], gender: r[3], title: r[4], dept: r[5], cat: r[6] })); }
const pd = s => new Date(s + 'T00:00:00Z');
const iso = d => d.toISOString().slice(0, 10);
const dmy = s => { const [y, m, d] = s.split('-'); return `${d}/${m}/${y}`; };
const dm = s => { const [, m, d] = s.split('-'); return `${d}/${m}`; };
const nextDay = s => { const d = pd(s); d.setUTCDate(d.getUTCDate() + 1); return iso(d); };
const wdNum = s => pd(s).getUTCDay();
const wdShort = s => { const n = wdNum(s); return n === 0 ? 'CN' : 'Thứ ' + (n + 1); };
const wdLong = s => { const n = wdNum(s); return n === 0 ? 'Chủ nhật' : 'Thứ ' + (n + 1); };
/* Âm lịch Việt Nam (thuật toán Hồ Ngọc Đức, múi giờ +7) – dùng để chú thích ngày Tết Nguyên đán */
const LUNAR = (() => {
  const INT = Math.floor, PI = Math.PI, TZ = 7;
  const jd = (dd, mm, yy) => { const a = INT((14 - mm) / 12), y = yy + 4800 - a, m = mm + 12 * a - 3; let j = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045; if (j < 2299161) j = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083; return j; };
  const newMoon = k => { const T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180; let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3; Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3, Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3, F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M) - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr) - 0.0004 * Math.sin(dr * 3 * Mpr) + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr)) - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M)) - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr)) + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    const dt = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3 : -0.000278 + 0.000265 * T + 0.000262 * T2; return Jd1 + C1 - dt; };
  const nm = k => INT(newMoon(k) + 0.5 + TZ / 24);
  const sunLon = jdn => { const T = (jdn - 2451545.5 - TZ / 24) / 36525, T2 = T * T, dr = PI / 180, M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2, L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    let DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M) + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M); let L = (L0 + DL) * dr; L = L - PI * 2 * INT(L / (PI * 2)); return INT(L / PI * 6); };
  const m11 = yy => { const off = jd(31, 12, yy) - 2415021; const k = INT(off / 29.530588853); let n = nm(k); if (sunLon(n) >= 9) n = nm(k - 1); return n; };
  const leapOff = a11 => { const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5); let last, i = 1, arc = sunLon(nm(k + i)); do { last = arc; i++; arc = sunLon(nm(k + i)); } while (arc !== last && i < 14); return i - 1; };
  function solar2lunar(dd, mm, yy) {
    const dn = jd(dd, mm, yy), k = INT((dn - 2415021.076998695) / 29.530588853); let ms = nm(k + 1); if (ms > dn) ms = nm(k);
    let a11 = m11(yy), b11 = a11, ly; if (a11 >= ms) { ly = yy; a11 = m11(yy - 1); } else { ly = yy + 1; b11 = m11(yy + 1); }
    const day = dn - ms + 1, diff = INT((ms - a11) / 29); let leap = 0, month = diff + 11;
    if (b11 - a11 > 365) { const lo = leapOff(a11); if (diff >= lo) { month = diff + 10; if (diff === lo) leap = 1; } }
    if (month > 12) month -= 12; if (month >= 11 && diff < 4) ly -= 1;
    const nextMs = (() => { let n = nm(k + 2); if (nm(k + 1) > dn) n = nm(k + 1); return n; })();
    return { day, month, year: ly, leap, len: nextMs - ms };
  }
  return { of: iso => { const [y, m, d] = iso.split('-').map(Number); return solar2lunar(d, m, y); } };
})();
const isTetHol = H => /nguy[eê]n\s*đ[aá]n|t[eế]t\s*[aâ]m/i.test((H && H.name) || '');
function lunarText(iso) {
  const l = LUNAR.of(iso); const mName = { 1: 'Giêng', 12: 'Chạp', 11: 'Một' }[l.month] || String(l.month);
  if (l.month === 1 && !l.leap && l.day <= 10) return `Mùng ${l.day} Tết`;
  if (l.month === 12 && !l.leap) { const last = (() => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 1); const n = LUNAR.of(d.toISOString().slice(0, 10)); return n.month === 1 && n.day === 1; })(); return `${l.day} tháng Chạp${last ? ' – Giao thừa' : ''}`; }
  return `${l.day} tháng ${mName}${l.leap ? ' (nhuận)' : ''} âm lịch`;
}
const amNote = (iso, H) => isTetHol(H) ? ` (${lunarText(iso)})` : '';
const dayLong = s => { const [y, m, d] = s.split('-'); return `${wdShort(s)}, ngày ${d} tháng ${m} năm ${y}`; };
const caList = day => [day.ca1 && 'c1', day.ca2 && 'c2'].filter(Boolean);
const caName = c => c === 'c1' ? 'Ca 1' : 'Ca 2';
const caTime = c => c === 'c1' ? '07h00 – 19h00 · 12 giờ' : '19h00 – 07h00 sáng hôm sau · 12 giờ';
const caLabel = c => c === 'c1' ? 'Ca ngày (Ca 1)' : 'Ca đêm (Ca 2)';
const rkey = (date, c, g) => `${date}|${c}|${g}`;
const uid = p => p + Math.random().toString(36).slice(2, 9);
const normName = s => String(s || '').normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase();

function defaultUnit(pxid) {
  return { px: pxid, status: 'draft', note: '', groups: PXI[pxid].groups.slice(), canbo: {}, roster: {}, follow: {}, tc: {}, hd: {}, ot: {}, congxa: pxid === 'gc-ph' ? defaultCongXa() : null, signer: { title: 'QUẢN ĐỐC', name: '' }, updatedAt: 0 };
}
function defaultCongXa() {
  return { sections: [
    { id: 's1', title: 'Trực phục vụ Lãnh đạo Tổng Công ty', type: 'mark', rows: [] },
    { id: 's2', title: 'Trực phục vụ Công tác đột xuất tại VP.TCT (Trực tại VP.TCT)', type: 'mark', rows: [] },
    { id: 's3', title: 'Trực phục vụ Lãnh đạo Công ty EPS', type: 'mark', rows: [] },
    { id: 's4', title: 'Trực phục vụ Lãnh đạo Công ty OPS', type: 'mark', rows: [] },
    { id: 's5', title: 'Trực phục vụ công tác PCCC tại NMĐ PM2.2 và trực phục vụ công tác xe chuyên dùng', type: 'shift', rows: [{ ca: 'Ca1', cells: {} }, { ca: 'Ca2', cells: {} }] },
    { id: 's6', title: 'Trực phục vụ công tác PCCC tại NMĐ PM3 và trực phục vụ công tác xe chuyên dùng', type: 'shift', rows: [{ ca: 'Ca1', cells: {} }, { ca: 'Ca2', cells: {} }] }
  ] };
}
/* 11/2026: PXSCC PM, PXSCĐ PM trực tại Phân xưởng, NMNĐ Phú Mỹ 3, NMNĐ Phú Mỹ 2.2.
   Bố cục cũ ([''], 2 hoặc 3 vị trí kiểu cũ): dồn toàn bộ người đã nhập vào vị trí "tại Phân xưởng". */
function pmGroups(x, pxid) {
  const g = x.groups.join('|'); const OLD = ['', 'tại NMNĐ Phú Mỹ 3|tại NMNĐ Phú Mỹ 2.2', 'tại NMNĐ Phú Mỹ 3|tại NMNĐ Phú Mỹ 2.2|tại Phân xưởng'];
  if (!OLD.includes(g)) return;
  ['roster', 'follow'].forEach(f => { const src = x[f] || {}, out = {};
    Object.keys(src).forEach(k => { const [d, c] = k.split('|'); const nk = rkey(d, c, 0);
      if (f === 'roster') out[nk] = (out[nk] || []).concat(src[k] || []); else out[nk] = out[nk] || src[k]; });
    x[f] = out; });
  Object.keys(x.follow).forEach(k => { if ((x.roster[k] || []).length) delete x.follow[k]; });
  x.groups = PXI[pxid].groups.slice();
}
function normUnit(u, pxid) { const d = defaultUnit(pxid); const x = Object.assign(d, u || {}); ['canbo', 'roster', 'follow', 'tc', 'hd', 'ot'].forEach(k => x[k] = x[k] || {}); if (!x.groups || !x.groups.length) x.groups = PXI[pxid].groups.slice(); if (pxid === 'cc-pm' || pxid === 'cd-pm') pmGroups(x, pxid); if (pxid === 'gc-ph' && !x.congxa) x.congxa = defaultCongXa(); if (!x.signer) x.signer = { title: 'QUẢN ĐỐC', name: '' }; return x; }

/* ===== Hiển thị một người ===== */
function personName(e, ctx) { if (e.sid && ctx.idx.get(e.sid)) return ctx.idx.get(e.sid).name; return e.name || ''; }
function personPhone(e, ctx) { return e.phone || (e.sid && ctx.phones[e.sid]) || ''; }
function personTag(e) {
  const t = []; if (e.nt) t.push('(NT)'); if (e.k === 'sctx') t.push('(Ca SCTX)'); if (e.k === 'thue') t.push('(Thuê ngoài)'); if (e.k === 'os' && e.trade) t.push(`(${e.trade})`); if (e.dp) t.push('(DP)');
  return t.join(' ');
}
function personLine(e, n, ctx, withPhone) {
  const ph = personPhone(e, ctx); const tag = personTag(e);
  return `${n ? n + '. ' : ''}${personName(e, ctx)}${tag ? ' ' + tag : ''}${ph && (withPhone || e.nt) ? '\nSĐT: ' + ph : ''}`;
}
const ntFirst = arr => arr.slice().sort((a, b) => (b.nt ? 1 : 0) - (a.nt ? 1 : 0));

/* ===== Giờ trực lễ và giờ làm thêm ===== */
/* Giờ làm thêm tính cho mỗi ca trực 12 giờ: mặc định 10,5 giờ; ca đêm đầu tiên của dịp lễ: 2,5 giờ */
function otHours(org) { const h = (org && org.hours) || {}; const n = (v, d) => (v === '' || v == null || isNaN(+v)) ? d : +v; const ca = n(h.otCa, 10.5); return { ca, first: n(h.otFirst, 2.5), canbo: n(h.otCanbo, ca), phone: n(h.phoneNight, 0) }; }
function shiftOt(H, day, c, org) { const o = otHours(org); return (c === 'c2' && H.days.length && day.date === H.days[0].date) ? o.first : o.ca; }
const fh = v => v == null || v === '' ? '–' : String(Math.round(+v * 100) / 100).replace('.', ',');
function dutyMap(u, H, org) {
  const o = otHours(org); const m = new Map();
  const add = (sid, h, label) => { if (!sid) return; const x = m.get(sid) || { h: 0, items: [] }; x.h += h; x.items.push(`${label}: ${fh(h)} giờ`); m.set(sid, x); };
  H.days.forEach(day => {
    caList(day).forEach(c => (u.groups || ['']).forEach((g, gi) => ((u.roster || {})[rkey(day.date, c, gi)] || []).forEach(e => {
      if (e.k === 'eps' && e.sid) add(e.sid, shiftOt(H, day, c, org), `${dm(day.date)} ${caName(c)}`);
    })));
    const cb = (u.canbo || {})[day.date];
    if (cb) { if (day.ca1 && o.canbo) add(cb, o.canbo, `${dm(day.date)} cán bộ trực ca ngày`); if (day.ca2 && o.phone) add(cb, o.phone, `${dm(day.date)} trực điện thoại đêm`); }
  });
  return m;
}
/* Nhân sự thuê ngoài/outsource trong lịch ca trực: số ca, số giờ (không tính vào giới hạn làm thêm) */
function outsideRows(u, H, org) {
  const hc = +((org.hours || {}).ca) || 12; const m = new Map();
  H.days.forEach(day => caList(day).forEach(c => (u.groups || []).forEach((g, gi) => ((u.roster || {})[rkey(day.date, c, gi)] || []).forEach(e => {
    if (e.k !== 'thue' && e.k !== 'os') return; const k = normName(e.name); if (!k) return;
    const x = m.get(k) || { name: e.name, k: e.k, trade: e.trade || '', company: e.company || '', phone: e.phone || '', n: 0, h: 0, items: [] };
    x.n++; x.h += hc; x.items.push(`${dm(day.date)} ${c === 'c1' ? 'ca ngày' : 'ca đêm'}${g ? ' ' + g : ''}`); m.set(k, x);
  }))));
  return [...m.values()].sort((a, b) => b.h - a.h);
}
function peopleOf(u, H) {
  const s = new Set();
  H.days.forEach(day => { caList(day).forEach(c => (u.groups || []).forEach((g, gi) => ((u.roster || {})[rkey(day.date, c, gi)] || []).forEach(e => e.k === 'eps' && e.sid && s.add(e.sid))));
    if ((u.canbo || {})[day.date]) s.add(u.canbo[day.date]);
    ['tc', 'hd'].forEach(k => (((u[k] || {})[day.date]) || []).forEach(e => e.k === 'eps' && e.sid && s.add(e.sid))); });
  return [...s];
}
function otRows(u, H, ctx) {
  const lim = ctx.org.limits || { month: 40, year: 300 }; const duty = dutyMap(u, H, ctx.org);
  return peopleOf(u, H).map(sid => {
    const s = ctx.idx.get(sid) || { name: sid, title: '', dept: '' }; const o = (u.ot || {})[sid] || {}; const d = duty.get(sid) || { h: 0, items: [] };
    const num = v => (v === '' || v == null || isNaN(+v)) ? null : +v;
    const m = num(o.m), y = num(o.y), x = num(o.x) || 0;
    const totM = m == null ? null : m + d.h + x, totY = y == null ? null : y + d.h + x;
    let level = 'ok';
    if ((totM != null && totM > lim.month) || (totY != null && totY > lim.year)) level = 'over'; else if (m == null || y == null) level = 'missing'; else if (totM >= lim.month * 0.8 || totY >= lim.year * 0.9) level = 'near';
    return { sid, s, duty: d.h, items: d.items, m, y, x, totM, totY, level, note: o.note || '' };
  }).sort((a, b) => (b.totY || 0) - (a.totY || 0));
}

/* ===== Kiểm tra đủ dữ liệu trước khi gửi duyệt ===== */
/* Vị trí trực không bắt buộc: để trống vẫn gửi duyệt được (NMNĐ Phú Mỹ 3, NMNĐ Phú Mỹ 2.2) */
const optGroup = g => /Phú Mỹ (3|2\.2)\b/.test(g || '');
/* Người nhập là Thuê ngoài/Outsource nhưng họ tên trùng nhân sự EPS (thường là Ca SCTX nhập nhầm loại) */
function staffByName(ctx) { if (!ctx._byName) { const m = new Map(); ctx.idx.forEach(s => { const k = normName(s.name); if (!m.has(k)) m.set(k, []); m.get(k).push(s); }); ctx._byName = m; } return ctx._byName; }
function extNameHits(u, H, ctx) {
  const by = staffByName(ctx); const dept = (PXI[u.px] || {}).dept; const hits = []; const days = new Set(H.days.map(d => d.date));
  [['roster', 'Lịch ca'], ['tc', 'Tăng cường'], ['hd', 'Huy động']].forEach(([kind, lb]) => Object.entries(u[kind] || {}).forEach(([key, list]) => {
    const d = key.split('|')[0]; if (!days.has(d)) return;
    (list || []).forEach((e, i) => { if (e.sid || (e.k !== 'thue' && e.k !== 'os')) return; const l = by.get(normName(e.name)); if (!l || !l.length) return;
      const own = l.filter(s => s.dept === dept); const pick = own.length === 1 ? own[0] : l.length === 1 ? l[0] : null;
      const [, c, gi] = key.split('|'); hits.push({ kind, key, i, e, cands: l, pick, where: `${lb} ${c ? caName(c) + ' ' : ''}${dmy(d)}${gi != null && u.groups[+gi] ? ' ' + u.groups[+gi] : ''}` }); }); }));
  return hits;
}
function checkUnit(u, H, ctx) {
  const err = [], warn = []; const p = PXI[u.px];
  H.days.forEach(day => {
    const perCa = {};
    caList(day).forEach(c => u.groups.forEach((g, gi) => {
      const k = rkey(day.date, c, gi); const list = (u.roster[k] || []).filter(e => e.k !== 'os');
      const where = `${caName(c)} ${dmy(day.date)}${g ? ' ' + g : ''}`;
      if (!list.length && !u.follow[k] && !optGroup(g)) err.push(`Chưa có người trực ${where}`);
      if (list.length && !list.some(e => e.nt)) warn.push(`Chưa chọn nhóm trưởng (NT) ${where}`);
      list.forEach(e => { if (e.sid) { perCa[e.sid] = perCa[e.sid] || new Set(); perCa[e.sid].add(c); } });
    }));
    Object.keys(perCa).forEach(sid => prjOn(ctx, sid, day.date).forEach(pj => warn.push(`${(ctx.idx.get(sid) || {}).name || sid} đang tham gia công trình ${pj.type} "${pj.name}" ngày ${dmy(day.date)}`)));
    Object.entries(perCa).forEach(([sid, set]) => { if (set.size > 1) warn.push(`${(ctx.idx.get(sid) || {}).name || sid} trực cả 2 ca ngày ${dmy(day.date)} (24 giờ liên tục)`); });
    if (!u.canbo[day.date]) warn.push(`Chưa chọn cán bộ phân xưởng trực ngày ${dmy(day.date)}`);
  });
  extNameHits(u, H, ctx).forEach(x => warn.push(`${x.where}: "${x.e.name}" đang nhập là ${KINDS[x.e.k]} nhưng trùng tên nhân sự EPS${x.pick ? ` (${x.pick.id} · ${x.pick.dept})` : ''}; nếu là người Ca SCTX hoặc nhân sự EPS hãy xóa và thêm lại đúng loại`));
  const rows = otRows(u, H, ctx);
  const miss = rows.filter(r => r.m == null || r.y == null); if (miss.length) err.push(`${miss.length} người chưa nhập giờ làm thêm lũy kế (tháng và năm)`);
  const over = rows.filter(r => r.level === 'over'); if (over.length) warn.push(`${over.length} người vượt giới hạn giờ làm thêm`);
  return { err, warn, rows };
}

/* ===== Xuất các mẫu Excel ===== */
const F = { n: { font: {} }, b: { font: { b: true } } };
const BOX = { border: 'thin', wrap: true, v: 'top' };
const CENTER = { h: 'center', v: 'center', wrap: true };
function head3(ws, org, col, toCol) {
  const L = org.company || ['TỔNG CÔNG TY PHÁT ĐIỆN 3', 'CÔNG TY DỊCH VỤ SỬA CHỮA', 'CÁC NHÀ MÁY ĐIỆN EVNGENCO3'];
  L.forEach((t, i) => ws.merge(i + 1, col, i + 1, toCol || col, t, { font: { b: i > 0, sz: 13 }, h: 'center', v: 'center' }));
}
function signBlock(ws, r, c1, c2, signer, extra) {
  const st = { font: { b: true }, h: 'center', v: 'center', wrap: true };
  let rr = r; if (extra) { ws.merge(rr, c1, rr, c2, extra, { font: { i: true }, h: 'center', v: 'center' }); rr++; }
  ws.merge(rr, c1, rr, c2, (signer && signer.title) || 'GIÁM ĐỐC', st); ws.height(rr, (signer && signer.title || '').includes('\n') ? 36 : 20);
  ws.height(rr + 1, 20); ws.height(rr + 2, 20); ws.height(rr + 3, 20);
  ws.merge(rr + 4, c1, rr + 4, c2, (signer && signer.name) || '', st);
  return rr + 5;
}
function holTitle(H) { return (H.title || H.name).toUpperCase(); }

/* --- DK01: Lịch trực Công ty --- */
function buildDK01(H, units, ctx) {
  const wb = new XW.Book(); const ws = wb.sheet('LICH TRUC', { cols: [2.4, 50, 52, 52, 56, 52], landscape: true, paper: 8 });
  const lastC = 6; head3(ws, ctx.org, 2);
  ws.merge(5, 2, 5, lastC, `LỊCH TRỰC CÔNG TY EPS CAO ĐIỂM TRONG DỊP ${holTitle(H)}`, { font: { b: true, sz: 16 }, h: 'center', v: 'center', wrap: true }); ws.height(5, 26);
  const hdr = ['Trực Lãnh đạo và Cán bộ EPS', 'Phân xưởng Gia công - Phục hồi', 'Các phân xưởng sửa chữa Phú Mỹ', 'Các phân xưởng Sửa chữa Vĩnh Tân', 'Phân xưởng Sửa chữa Mông Dương'];
  hdr.forEach((t, i) => ws.set(7, i + 2, t, { font: { b: true }, border: 'thin', h: 'center', v: 'center', wrap: true })); ws.height(7, 36);
  let r = 8;
  const U = id => units[id];
  const caHead = (day, c) => !day.ca1 ? 'Trực từ 19h00 giao ca đến 07h00 ngày hôm sau' : (c === 'c1' ? 'Trực ca 1: từ 07h00 giao ca đến 19h00' : 'Trực ca 2: từ 19h00 giao ca đến 07h00 ngày hôm sau');
  const pxBlock = (lines, pid, num, day, labelFn) => {
    const u = U(pid); const p = PXI[pid]; lines.push({ t: `${ROMAN[num]}. ${p.kind === 'CC' ? 'PXSC Cơ - Nhiệt' : 'PXSC Điện - Tự Động'}:`, b: true });
    caList(day).forEach(c => {
      lines.push({ t: caHead(day, c), i: true });
      const os = [];
      u.groups.forEach((g, gi) => {
        const k = rkey(day.date, c, gi); const list = ntFirst((u.roster[k] || []).filter(e => e.k !== 'os'));
        os.push(...(u.roster[k] || []).filter(e => e.k === 'os'));
        if (u.groups.length > 1 || g) lines.push({ t: `${p.kind === 'CC' ? 'PXSC Cơ - Nhiệt' : 'PXSC Điện - Tự động'} ${g}`, b: true });
        if (!list.length) lines.push({ t: u.follow[k] ? 'Theo lịch trực tăng cường' : '-' });
        list.forEach((e, i) => lines.push({ t: personLine(e, i + 1, ctx) }));
      });
      if (os.length) { lines.push({ t: 'Outsource', b: true }); os.forEach((e, i) => lines.push({ t: personLine(e, i + 1, ctx, true) })); }
      lines.push({ t: '' });
    });
  };
  H.days.forEach(day => {
    const start = day.ca1 ? '07h00' : '19h00';
    ws.merge(r, 2, r, lastC, `${dayLong(day.date)}${amNote(day.date, H)} (từ ${start} ngày ${dmy(day.date)} đến 07h00 ngày ${dmy(nextDay(day.date))})`, { font: { b: true }, fill: 'FFFF00', border: 'thin', v: 'center' }); ws.height(r, 22); r++;
    const cols = [[], [], [], [], []];
    // Cột 1: Lãnh đạo, cán bộ
    const L = (H.lead || {})[day.date] || {}; const c0 = cols[0];
    const who = (sid, lines) => { const s = sid && ctx.idx.get(sid); if (!s) { lines.push({ t: '-' }); return; } lines.push({ t: s.name, b: true }); lines.push({ t: 'Chức vụ: ' + ((ctx.org.titles || {})[sid] || s.title) }); lines.push({ t: 'SĐT: ' + (ctx.phones[sid] || '') }); };
    const mode = (place) => day.ca1 ? `- Ca ngày: trực tại ${place} từ 07h00 đến 19h00.\n- Ca đêm: trực điện thoại từ xa từ 19h00 đến 07h00 sáng hôm sau.` : 'Trực điện thoại từ xa từ 19h00 đến 07h00 sáng hôm sau.';
    c0.push({ t: 'I. Lãnh đạo EPS:', b: true }, { t: mode('Văn Phòng EPS'), i: true }); who(L.ld, c0); c0.push({ t: '' });
    c0.push({ t: 'II. Cán bộ Các Phòng EPS:', b: true }, { t: mode('Văn Phòng EPS'), i: true }); who(L.cb, c0); c0.push({ t: '' });
    c0.push({ t: 'III. Cán bộ Các Phân xưởng:', b: true }, { t: mode('Phân Xưởng'), i: true });
    let n = 0; ['cc-pm', 'cd-pm', 'cc-vt', 'cd-vt', 'cc-md', 'cd-md', 'gc-ph'].forEach(pid => { const sid = U(pid).canbo[day.date]; if (!sid) return; n++; c0.push({ t: `${n}. ${PXI[pid].name}:`, b: true }); who(sid, c0); c0.push({ t: '' }); });
    if (!n) c0.push({ t: '-' });
    // Cột 2: GC-PH
    const g = U('gc-ph'); const c1 = cols[1];
    g.groups.forEach((grp, gi) => {
      c1.push({ t: `${ROMAN[gi]}. Trực công tác Gia công phục hồi ${grp}`, b: true });
      caList(day).forEach(c => {
        const k = rkey(day.date, c, gi); const list = ntFirst((g.roster[k] || []).filter(e => e.k !== 'os')); const os = (g.roster[k] || []).filter(e => e.k === 'os');
        c1.push({ t: caHead(day, c), i: true });
        if (!list.length) c1.push({ t: g.follow[k] || !os.length ? 'Theo lịch trực tăng cường' : '-' });
        list.forEach((e, i) => c1.push({ t: personLine(e, i + 1, ctx) }));
        if (os.length) { c1.push({ t: 'Outsource', b: true }); os.forEach((e, i) => c1.push({ t: personLine(e, i + 1, ctx, true) })); }
      });
      c1.push({ t: '' });
    });
    pxBlock(cols[2], 'cc-pm', 0, day); pxBlock(cols[2], 'cd-pm', 1, day);
    pxBlock(cols[3], 'cc-vt', 0, day); pxBlock(cols[3], 'cd-vt', 1, day);
    pxBlock(cols[4], 'cc-md', 0, day); pxBlock(cols[4], 'cd-md', 1, day);
    const nmax = Math.max(...cols.map(c => c.length));
    for (let i = 0; i < nmax; i++) {
      cols.forEach((col, j) => { const ln = col[i] || { t: '' };
        ws.set(r, j + 2, ln.t, { font: { b: !!ln.b, i: !!ln.i }, wrap: true, border: { l: 'thin', r: 'thin', b: i === nmax - 1 ? 'thin' : null }, v: 'top' }); });
      r++;
    }
  });
  r++;
  ws.set(r++, 2, 'Ghi chú: ', { font: { b: true, i: true } });
  (H.notes || []).forEach(t => { ws.merge(r, 2, r, lastC, t, { font: { i: true }, wrap: true }); r++; });
  r++;
  const top = r; ws.set(r++, 2, 'Nơi nhận:', { font: { b: true, i: true } });
  (H.recipients || []).forEach(t => ws.set(r++, 2, t, { font: { sz: 12 } }));
  signBlock(ws, top, 5, 6, H.signer);
  ws.autoHeights(); return wb;
}

/* --- DK02: Trực tăng cường & huy động đột xuất --- */
function buildDK02(H, units, ctx) {
  const wb = new XW.Book();
  [['tc', 'Danh sach truc tang cuong', 'DANH SÁCH NHÂN SỰ TRỰC TĂNG CƯỜNG TẠI CÁC ĐƠN VỊ'], ['hd', 'Danh sach huy dong dot xuat', 'DANH SÁCH NHÂN SỰ TRỰC HUY ĐỘNG ĐỘT XUẤT TẠI CÁC ĐƠN VỊ']].forEach(([key, sname, title]) => {
    const D = H.days; const nC = D.length; const lastC = 2 + nC;
    const ws = wb.sheet(sname, { cols: [2, 15, ...D.map(() => 26)], landscape: true });
    head3(ws, ctx.org, 2, 3);
    ws.merge(5, 2, 5, lastC, `${title}\nTRONG DỊP ${holTitle(H)}`, { font: { b: true, sz: 14 }, h: 'center', v: 'center', wrap: true }); ws.height(5, 40);
    const hs = { font: { b: true }, border: 'thin', h: 'center', v: 'center', wrap: true };
    let r = 7;
    ws.set(r, 2, 'Ngày:', hs); D.forEach((d, i) => ws.set(r, 3 + i, `${dmy(d.date)} (${wdShort(d.date)})`, hs)); r++;
    ws.set(r, 2, 'Từ:', hs); D.forEach((d, i) => ws.set(r, 3 + i, `${d.ca1 ? '07h00' : '19h00'} ${dmy(d.date)}`, { border: 'thin', h: 'center', v: 'center' })); r++;
    ws.set(r, 2, 'Đến:', hs); D.forEach((d, i) => ws.set(r, 3 + i, `07h00 ${dmy(nextDay(d.date))}`, { border: 'thin', h: 'center', v: 'center' })); r++;
    const cell = { border: 'thin', wrap: true, v: 'center', h: 'center' };
    const rowsFor = (lists, labelFn) => {
      const n = Math.max(1, ...lists.map(l => l.length));
      for (let i = 0; i < n; i++) { ws.set(r, 2, labelFn(i), { border: 'thin', h: 'center', v: 'center', wrap: true });
        lists.forEach((l, j) => ws.set(r, 3 + j, l[i] ? personLine(l[i], 0, ctx, true) : '', cell)); r++; }
    };
    PX.forEach((p, pi) => {
      const u = units[p.id];
      ws.merge(r, 2, r, lastC, `${ROMAN[pi]}. ${p.full}`, { font: { b: true }, border: 'thin', v: 'center' }); r++;
      if (p.id === 'gc-ph') {
        u.groups.forEach((grp, gi) => {
          ws.merge(r, 2, r, lastC, `${gi + 1}. ${grp.charAt(0).toUpperCase() + grp.slice(1)}`, { font: { b: true, i: true }, border: 'thin' }); r++;
          [['c1', 'a. Trực ca 1: từ 07h00 đến 19h00'], ['c2', 'b. Trực ca 2: từ 19h00 đến 07h00 ngày hôm sau']].forEach(([c, lab]) => {
            ws.merge(r, 2, r, lastC, lab, { font: { i: true }, border: 'thin' }); r++;
            rowsFor(D.map(d => ntFirst((u[key][d.date] || []).filter(e => (e.g || 0) === gi && (e.c || 'c2') === c))), i => String(i + 1));
          });
        });
      } else {
        rowsFor(D.map(d => ntFirst((u[key][d.date] || []).filter(e => e.k !== 'os'))), i => String(i + 1));
        const os = D.map(d => (u[key][d.date] || []).filter(e => e.k === 'os'));
        if (os.some(l => l.length)) rowsFor(os, i => 'Outsource ' + (i + 1));
      }
    });
    r++;
    ws.merge(r, 2, r, lastC, 'Ghi chú: Các nhân viên Nhóm trực tăng cường luôn đảm bảo điện thoại liên lạc thông suốt 24/24 và trực từ xa tại khu QLVHSC. Phải đảm bảo có mặt trong vòng 30 phút từ khi được huy động tăng cường.', { font: { i: true }, wrap: true }); r += 2;
    signBlock(ws, r, Math.max(3, lastC - 1), lastC, H.signer);
    ws.autoHeights();
  });
  return wb;
}

function repStats(h, units) {
  const ks = shiftKeys(h); const per = ks.map(k => ({ k, done: 0, run: 0, inc: 0 })); const px = {}; const items = {};
  PX.forEach(p => { px[p.id] = { id: p.id, total: 0, done: 0, run: 0, shifts: 0 }; });
  ks.forEach((k, i) => PX.forEach(p => { const r = repOf(units[p.id], k); const ws = (r.works || []).filter(w => w.t);
    if (ws.length || r.inc || r.atv) px[p.id].shifts++;
    if (r.inc) per[i].inc++;
    ws.forEach(w => { if (w.st === 'run') per[i].run++; else per[i].done++;
      const id = p.id + '|' + normName(w.t); const it = items[id] = items[id] || { px: p.id, t: w.t, loc: w.loc, first: i, last: i, n: 0, st: w.st, note: w.note };
      it.last = i; it.n++; it.st = w.st; it.note = w.note || it.note; it.loc = w.loc || it.loc; }); }));
  Object.values(items).forEach(it => { const o = px[it.px]; o.total++; if (it.st === 'run') o.run++; else o.done++; });
  return { ks, per, px: PX.map(p => px[p.id]), items: Object.values(items) };
}

/* ===== Báo cáo tổng kết cả dịp lễ (nội bộ) ===== */
const SUM_PXC = ['#0A6656', '#2F6FB5', '#C2701E', '#7A4FB0', '#B23A5B', '#4E8F2E', '#8A6D3B'];
function svgChart(rows, o) {
  /* rows: [{ label, parts: [{ v, c, n }] }]; o.mode 'stack' (xếp chồng) | 'group' (cạnh nhau); o.pct: trục %; o.legend: [[màu, tên]] */
  const x = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const F = 'font-family="Arial, Helvetica, sans-serif"';
  const W = o.w || 900, Hh = o.h || 360, legH = o.legend ? 30 : 6, top = legH + 18, bot = 52, left = 46, right = 12;
  const grp = o.mode === 'group'; const tots = rows.map(r => grp ? Math.max(0, ...r.parts.map(p => p.v)) : r.parts.reduce((a, p) => a + p.v, 0));
  let tmax = o.pct ? 100 : Math.max(1, ...tots); let step = o.pct ? 20 : Math.max(1, Math.ceil(tmax / 5)); if (!o.pct) { const m = [1, 2, 5, 10, 20, 25, 50, 100].find(s => s >= step) || step; step = m; tmax = step * Math.ceil(tmax / step); }
  const y = v => top + (Hh - top - bot) * (1 - v / tmax); const gx = (W - left - right) / Math.max(1, rows.length);
  let g = `<rect width="${W}" height="${Hh}" fill="#ffffff"/>`;
  if (o.legend) { let lx = left; o.legend.forEach(([c, n]) => { g += `<rect x="${lx}" y="8" width="13" height="13" rx="2" fill="${c}"/><text x="${lx + 18}" y="19" font-size="13" ${F} fill="#333">${x(n)}</text>`; lx += 34 + String(n).length * 8; }); }
  for (let v = 0; v <= tmax; v += step) g += `<line x1="${left}" x2="${W - right}" y1="${y(v)}" y2="${y(v)}" stroke="#e1e4e3"/><text x="${left - 7}" y="${y(v) + 4}" text-anchor="end" font-size="12" ${F} fill="#666">${v}${o.pct ? '%' : ''}</text>`;
  g += `<line x1="${left}" x2="${W - right}" y1="${y(0)}" y2="${y(0)}" stroke="#999"/>`;
  rows.forEach((r, i) => { const cx = left + gx * i + gx / 2;
    if (grp) { const n = r.parts.length; const bw = Math.min(30, gx * 0.78 / n); r.parts.forEach((p, j) => { const bx = cx - bw * n / 2 + j * bw; const y1 = y(p.v);
        g += `<rect x="${bx + 1}" y="${y1}" width="${bw - 2}" height="${Math.max(0, y(0) - y1)}" rx="2" fill="${p.c}"/>`;
        if (p.lab != null) g += `<text x="${bx + bw / 2}" y="${y1 - 4}" text-anchor="middle" font-size="11" ${F} font-weight="700" fill="#333">${x(p.lab)}</text>`; }); }
    else { const bw = Math.min(44, gx * 0.6); let acc = 0;
      r.parts.forEach(p => { if (!p.v) return; const y1 = y(acc + p.v), y0 = y(acc); g += `<rect x="${cx - bw / 2}" y="${y1}" width="${bw}" height="${Math.max(0, y0 - y1 - (y0 - y1 > 2 ? 1 : 0))}" fill="${p.c}"/>`;
        if (o.inner && y0 - y1 >= 14) g += `<text x="${cx}" y="${(y0 + y1) / 2 + 4}" text-anchor="middle" font-size="10.5" ${F} fill="#fff">${p.v}</text>`; acc += p.v; });
      g += `<text x="${cx}" y="${y(acc) - 5}" text-anchor="middle" font-size="12.5" ${F} font-weight="700" fill="#222">${acc}</text>`; }
    String(r.label).split('\n').forEach((l, li) => { g += `<text x="${cx}" y="${Hh - bot + 17 + li * 15}" text-anchor="middle" font-size="12" ${F} fill="#333">${x(l)}</text>`; }); });
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}">${g}</svg>`, w: W, h: Hh };
}
function sumData(H, units, ctx) {
  const ks = shiftKeys(H); const st = repStats(H, units);
  const ppl = PX.map(p => { const u = units[p.id]; const per = ks.map(k => { const [d, c] = k.split('|'); let n = 0, os = 0; (u.groups || []).forEach((g, gi) => ((u.roster || {})[rkey(d, c, gi)] || []).forEach(e => { n++; if (e.k === 'os' || e.k === 'thue') os++; })); return { n, os }; });
    const eps = new Set(), ext = new Set(); H.days.forEach(day => caList(day).forEach(c => (u.groups || []).forEach((g, gi) => ((u.roster || {})[rkey(day.date, c, gi)] || []).forEach(e => { if (e.k === 'eps' || e.k === 'sctx') eps.add(e.sid || normName(e.name)); else ext.add(normName(e.name)); }))));
    const ot = otRows(u, H, ctx); return { p, per, slots: per.reduce((a, q) => a + q.n, 0), eps: eps.size, ext: ext.size, otH: ot.reduce((a, r) => a + (r.duty || 0), 0), over: ot.filter(r => r.level === 'over').length }; });
  const incs = [], atvs = []; ks.forEach(k => PX.forEach(p => { const r = repOf(units[p.id], k); if ((r.inc || '').trim()) incs.push({ p, k, t: r.inc.trim() }); if ((r.atv || '').trim()) atvs.push({ p, k, t: r.atv.trim() }); }));
  return { ks, st, ppl, incs, atvs };
}
function sumCharts(H, units, ctx, D) {
  D = D || sumData(H, units, ctx); const { ks, st, ppl } = D; const C = { done: '#1F7A4D', run: '#D08A12', cov: '#2F6FB5' };
  const sl = k => { const [d, c] = k.split('|'); return `${dm(d)}\n${c === 'c1' ? 'Ngày' : 'Đêm'}`; };
  const wide = Math.max(900, ks.length * 62 + 80);
  return [
    Object.assign({ id: 1, title: 'Biểu đồ 1. Số người trực của từng phân xưởng theo ca' }, svgChart(ks.map((k, i) => ({ label: sl(k), parts: ppl.map((x, j) => ({ v: x.per[i].n, c: SUM_PXC[j] })) })), { w: wide, legend: PX.map((p, j) => [SUM_PXC[j], p.short]), inner: true })),
    Object.assign({ id: 2, title: 'Biểu đồ 2. Công tác sửa chữa trong ca trực theo phân xưởng' }, svgChart(st.px.map(p => ({ label: PXI[p.id].short.replace(' ', '\n'), parts: [{ v: p.done, c: C.done }, { v: p.run, c: C.run }] })), { legend: [[C.done, 'Hoàn thành'], [C.run, 'Đang thực hiện / tồn']], inner: true })),
    Object.assign({ id: 3, title: 'Biểu đồ 3. Số công tác báo cáo theo từng ca trực' }, svgChart(st.per.map(p => ({ label: sl(p.k), parts: [{ v: p.done, c: C.done }, { v: p.run, c: C.run }] })), { w: wide, legend: [[C.done, 'Hoàn thành'], [C.run, 'Đang thực hiện']], inner: true })),
    Object.assign({ id: 4, title: 'Biểu đồ 4. Đánh giá từng phân xưởng: tỷ lệ ca có báo cáo và tỷ lệ công tác hoàn thành' }, svgChart(st.px.map(p => { const cov = Math.round(p.shifts / Math.max(1, ks.length) * 100), done = p.total ? Math.round(p.done / p.total * 100) : 0;
      return { label: PXI[p.id].short.replace(' ', '\n'), parts: [{ v: cov, c: C.cov, lab: cov + '%' }, { v: done, c: C.done, lab: p.total ? done + '%' : '–' }] }; }), { mode: 'group', pct: true, legend: [[C.cov, 'Tỷ lệ ca có báo cáo'], [C.done, 'Tỷ lệ công tác hoàn thành']] }))
  ];
}
function buildSumDoc(H, units, ctx, W, o) {
  W = W || DW; o = o || {}; const P = W.P, T = W.T; const cfg = repCfg(units, H); const D = o.data || sumData(H, units, ctx); const { ks, st, ppl, incs, atvs } = D;
  const charts = o.charts || sumCharts(H, units, ctx, D); const USE = 9354; const pw = pc => { const s = pc.reduce((a, b) => a + b, 0); const w = pc.map(p => Math.round(p / s * USE)); w[w.length - 1] += USE - w.reduce((a, b) => a + b, 0); return w; };
  const first = H.days[0], last = H.days[H.days.length - 1]; const span = `từ ${first.ca1 === false ? '19h00' : '07h00'} ngày ${dmy(first.date)} đến 07h00 ngày ${dmy(nextIso(last.date))}`;
  const now = new Date(); const fh2 = v => (Math.round(v * 10) / 10).toString().replace('.', ',');
  const chart = id => { const c = charts.find(x => x.id === id); return (o.img ? o.img(c) : '') + P(c.title, { al: 'center', i: true, sz: 12, after: 160 }); };
  const head = (t, cells) => [cells.map(c => ({ t: c, b: true, al: 'center', fill: 'E8F1EE' }))];
  let b = '';
  b += T([[{ t: [{ t: 'CÔNG TY DỊCH VỤ SỬA CHỮA\nCÁC NHÀ MÁY ĐIỆN EVNGENCO3\n', b: true, sz: 12 }, { t: 'PHÒNG KỸ THUẬT - AN TOÀN', b: true, sz: 12 }], al: 'center' },
    { t: [{ t: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\n', b: true, sz: 12 }, { t: 'Độc lập - Tự do - Hạnh phúc\n\n', b: true, sz: 13 }, { t: `${cfg.place}, ngày ${now.getDate()} tháng ${now.getMonth() + 1} năm ${now.getFullYear()}`, i: true }], al: 'center' }]], pw([42, 58]), { noBorder: true });
  b += P('BÁO CÁO TỔNG KẾT', { al: 'center', b: true, sz: 14, before: 240, after: 0 }) + P('Đánh giá công tác trực lễ, sửa chữa trong ca trực', { al: 'center', b: true, after: 0 }) + P(`trong dịp ${cfg.title}`, { al: 'center', b: true, after: 0 }) + P(`(${span})`, { al: 'center', i: true, after: 240 });
  // I. Tình hình chung
  const slots = ppl.reduce((a, x) => a + x.slots, 0), eps = ppl.reduce((a, x) => a + x.eps, 0), ext = ppl.reduce((a, x) => a + x.ext, 0), otH = ppl.reduce((a, x) => a + x.otH, 0), over = ppl.reduce((a, x) => a + x.over, 0);
  const tot = st.items.length, done = st.items.filter(i => i.st !== 'run').length, run = tot - done; const repd = st.px.reduce((a, p) => a + p.shifts, 0);
  b += P('I. TÌNH HÌNH CHUNG', { b: true, keep: true, before: 120 });
  b += P(`Dịp ${cfg.title} có ${H.days.length} ngày với ${ks.length} ca trực (ca ngày 07h00–19h00, ca đêm 19h00–07h00). Các phân xưởng đã bố trí tổng cộng ${slots} lượt người trực ca, gồm ${eps} nhân sự EPS (kể cả Ca SCTX) và ${ext} người thuê ngoài/outsource; tổng giờ làm thêm trực lễ của nhân sự EPS là ${fh2(otH)} giờ${over ? `, có ${over} người vượt giới hạn giờ làm thêm` : ''}.`, { first: 567, after: 120 });
  b += T([...head('', ['Phân xưởng', 'Lượt trực ca', 'Nhân sự EPS (người)', 'Thuê ngoài/ outsource (người)', 'Giờ làm thêm (giờ)', 'Vượt giới hạn (người)']),
    ...ppl.map(x => [{ t: x.p.short, b: true }, { t: String(x.slots), al: 'center' }, { t: String(x.eps), al: 'center' }, { t: String(x.ext), al: 'center' }, { t: fh2(x.otH), al: 'center' }, { t: String(x.over), al: 'center' }]),
    [{ t: 'Cộng', b: true }, { t: String(slots), al: 'center', b: true }, { t: String(eps), al: 'center', b: true }, { t: String(ext), al: 'center', b: true }, { t: fh2(otH), al: 'center', b: true }, { t: String(over), al: 'center', b: true }]], pw([22, 14, 16, 18, 16, 14]), { head: 1, sz: 12 });
  b += P('', { after: 120 }) + chart(1);
  // II. Kết quả công tác
  b += P('II. KẾT QUẢ CÔNG TÁC SỬA CHỮA TRONG CA TRỰC', { b: true, keep: true, before: 120 });
  b += P(`Các phân xưởng đã báo cáo ${repd}/${ks.length * PX.length} lượt ca trực (${Math.round(repd / Math.max(1, ks.length * PX.length) * 100)}%). Tổng số công tác sửa chữa đã thực hiện trong các ca trực: ${tot} công tác, trong đó hoàn thành ${done}${tot ? ` (${Math.round(done / tot * 100)}%)` : ''}, đang thực hiện/tồn ${run}. Có ${incs.length} lượt báo cáo bất thường, sự cố và ${atvs.length} lượt ghi nhận về AT-VSLĐ, PCCN. Chi tiết công tác còn tồn tại Phụ lục 1, bất thường và sự cố tại Phụ lục 2, công tác đã hoàn thành tại Phụ lục 3.`, { first: 567, after: 120 });
  b += T([...head('', ['Phân xưởng', 'Ca có báo cáo', 'Công tác', 'Hoàn thành', 'Đang thực hiện/ tồn', 'Tỷ lệ hoàn thành', 'Bất thường, sự cố (lượt)']),
    ...st.px.map(p => [{ t: PXI[p.id].short, b: true }, { t: `${p.shifts}/${ks.length}`, al: 'center' }, { t: String(p.total), al: 'center' }, { t: String(p.done), al: 'center' }, { t: String(p.run), al: 'center' }, { t: p.total ? Math.round(p.done / p.total * 100) + '%' : '–', al: 'center' }, { t: String(incs.filter(i => i.p.id === p.id).length), al: 'center' }])], pw([20, 13, 12, 13, 14, 14, 14]), { head: 1, sz: 12 });
  b += P('', { after: 120 }) + chart(2) + chart(3);
  // III. Đánh giá từng phân xưởng
  b += P('III. ĐÁNH GIÁ TỪNG PHÂN XƯỞNG', { b: true, keep: true, before: 120 }) + chart(4);
  st.px.forEach((p, i) => { const x = ppl.find(q => q.p.id === p.id); const cov = p.shifts / Math.max(1, ks.length); const pc = p.total ? p.done / p.total : null; const ni = incs.filter(q => q.p.id === p.id).length;
    const notes = []; if (cov >= 1) notes.push('báo cáo đầy đủ các ca trực'); else notes.push(`còn ${ks.length - p.shifts} ca chưa có báo cáo`);
    if (pc != null) notes.push(pc >= 0.8 ? 'hoàn thành tốt các công tác trong ca' : 'còn nhiều công tác chưa hoàn thành, cần theo dõi chuyển tiếp'); if (ni) notes.push(`đã xử lý ${ni} lượt bất thường, sự cố`); if (x.over) notes.push(`${x.over} người vượt giới hạn giờ làm thêm, cần lưu ý bố trí luân phiên`);
    b += P([{ t: `${i + 1}. ${PXI[p.id].name}: `, b: true }, `bố trí ${x.slots} lượt trực ca (${x.eps} nhân sự EPS${x.ext ? `, ${x.ext} thuê ngoài/outsource` : ''}); báo cáo ${p.shifts}/${ks.length} ca; thực hiện ${p.total} công tác, hoàn thành ${p.done}${p.total ? ` (${Math.round(pc * 100)}%)` : ''}, đang thực hiện/tồn ${p.run}. `, { t: 'Nhận xét: ', i: true }, { t: notes.join('; ') + '.', i: true }], { ind: 284, after: 80 }); });
  // IV. Bất thường, sự cố (tóm tắt; chi tiết ở Phụ lục 2)
  const short = t => { const one = t.replace(/\s+/g, ' '); return one.length > 160 ? one.slice(0, 157).replace(/\s+\S*$/, '') + '…' : one; };
  b += P('IV. BẤT THƯỜNG, SỰ CỐ TRONG DỊP LỄ', { b: true, keep: true, before: 120 });
  b += incs.length ? P(`Có ${incs.length} lượt báo cáo bất thường, sự cố; diễn biến và quá trình xử lý chi tiết tại Phụ lục 2.`, { first: 567, after: 60 }) + incs.map((i, n) => P([{ t: `${n + 1}. ${i.p.short} (${shiftLabel(i.k)}): `, b: true }, short(i.t)], { ind: 284, after: 60 })).join('') : P('- Không ghi nhận bất thường, sự cố.', { ind: 284 });
  b += P('V. CÔNG TÁC AT-VSLĐ, PCCN', { b: true, keep: true, before: 120 });
  b += atvs.length ? atvs.map(i => P([{ t: `- ${i.p.short} (${shiftLabel(i.k)}): `, b: true }, i.t], { ind: 284, after: 60 })).join('') : P('- Công tác AT-VSLĐ, PCCN được đảm bảo, không xảy ra tai nạn lao động, cháy nổ.', { ind: 284 });
  const back = st.items.filter(i => i.st === 'run'), dn = st.items.filter(i => i.st !== 'run');
  b += P('VI. CÔNG TÁC CÒN TỒN, CHUYỂN TIẾP SAU DỊP LỄ', { b: true, keep: true, before: 120 });
  b += back.length ? P(`Còn ${back.length} công tác đang thực hiện/tồn, chuyển tiếp sau dịp lễ: ${st.px.filter(p => p.run).map(p => `${PXI[p.id].short} ${p.run}`).join('; ')}. Chi tiết từng công tác tại Phụ lục 1.`, { first: 567 }) : P('- Không có công tác tồn.', { ind: 284 });
  b += P('VII. KIẾN NGHỊ, ĐỀ XUẤT', { b: true, keep: true, before: 120 }) + P('- …………………………………………………………………………………………', { ind: 284 }) + P('- …………………………………………………………………………………………', { ind: 284, after: 240 });
  b += T([[{ t: [{ t: 'Nơi nhận:\n', b: true, i: true, sz: 12 }, { t: '- Giám đốc (b/c);\n- Các Phó Giám đốc (b/c);\n- Các Phòng, Phân xưởng;\n- Lưu: VT, KT-AT.', sz: 11 }], al: 'left', va: 'top' }, { t: [{ t: 'PHÒNG KỸ THUẬT - AN TOÀN\n\n\n\n\n', b: true }, { t: cfg.reporter || '', b: true }], al: 'center', va: 'top' }]], pw([50, 50]), { noBorder: true });
  // ===== PHỤ LỤC =====
  const PB = W === DW ? '<w:p><w:r><w:br w:type="page"/></w:r></w:p>' : '<div style="border-top:2px dashed #999;margin:18pt 0 10pt"></div>';
  const appx = (n, t) => PB + P(`PHỤ LỤC ${n}`, { al: 'center', b: true, sz: 14, after: 0 }) + P(t, { al: 'center', b: true, after: 0 }) + P(`(Kèm theo Báo cáo tổng kết công tác trực ${cfg.title})`, { al: 'center', i: true, after: 160 });
  const hd = cells => cells.map(c => ({ t: c, b: true, al: 'center', fill: 'E8F1EE' }));
  const grpRows = (list, ncol, rowFn) => { const out = []; let n = 0; PX.forEach(p => { const l = list.filter(i => i.px === p.id); if (!l.length) return;
    out.push([{ t: `${PXI[p.id].name} (${l.length})`, b: true, span: ncol, fill: 'F5F5F5' }]); l.forEach(i => out.push(rowFn(i, ++n))); }); return out; };
  const caRange = i => i.first === i.last ? shiftLabel(st.ks[i.first]) : `${shiftLabel(st.ks[i.first])} → ${shiftLabel(st.ks[i.last])}`;
  // Phụ lục 1: công tác tồn
  b += appx(1, 'CHI TIẾT CÔNG TÁC CÒN TỒN, CHUYỂN TIẾP SAU DỊP LỄ');
  b += back.length ? T([hd(['Stt', 'Nội dung công tác', 'Vị trí/ thiết bị', 'Theo dõi qua các ca', 'Số ca', 'Tình trạng, hướng xử lý']),
    ...grpRows(back, 6, (i, n) => [{ t: String(n), al: 'center' }, i.t, i.loc || '', caRange(i), { t: String(i.last - i.first + 1), al: 'center' }, i.note || 'Đang thực hiện, chuyển tiếp ca sau'])], pw([6, 34, 14, 20, 7, 19]), { head: 1, sz: 11 }) : P('Không có công tác tồn.', { al: 'center', i: true });
  // Phụ lục 2: bất thường, sự cố
  b += appx(2, 'CHI TIẾT BẤT THƯỜNG, SỰ CỐ VÀ QUÁ TRÌNH XỬ LÝ');
  b += incs.length ? T([hd(['Stt', 'Phân xưởng', 'Ca trực', 'Diễn biến, nguyên nhân và quá trình xử lý']), ...incs.map((i, n) => [{ t: String(n + 1), al: 'center', va: 'top' }, { t: i.p.short, va: 'top' }, { t: shiftLabel(i.k), va: 'top' }, { t: i.t, va: 'top', al: 'both' }])], pw([6, 13, 13, 68]), { head: 1, sz: 11 }) : P('Không ghi nhận bất thường, sự cố.', { al: 'center', i: true });
  // Phụ lục 3: công tác đã hoàn thành
  b += appx(3, 'DANH SÁCH CÔNG TÁC SỬA CHỮA ĐÃ HOÀN THÀNH TRONG CÁC CA TRỰC');
  b += dn.length ? T([hd(['Stt', 'Nội dung công tác', 'Vị trí/ thiết bị', 'Thực hiện trong ca', 'Ghi chú']),
    ...grpRows(dn, 5, (i, n) => [{ t: String(n), al: 'center' }, i.t, i.loc || '', caRange(i), i.note || ''])], pw([6, 40, 15, 22, 17]), { head: 1, sz: 11 }) : P('Chưa có công tác hoàn thành được báo cáo.', { al: 'center', i: true });
  return W === DW ? W.doc(b, { images: (o.images || []) }) : W.doc(b);
}
/* --- PL01: Danh sách nhân sự trực gửi từng Đơn vị phát điện --- */
const PL_DEST = {
  pm: { name: 'Công ty Nhiệt điện Phú Mỹ', file: 'CTNĐ Phu My', px: [['cc-pm', g => /phân xưởng/i.test(g)], ['cd-pm', g => /phân xưởng/i.test(g)], ['gc-ph', g => /phú mỹ/i.test(g)]] },
  ops: { name: 'Trung tâm OPS (Nhà máy nhiệt điện Phú Mỹ 3, Phú Mỹ 2.2)', file: 'OPS (PM3, PM2.2)', px: [['cc-pm', g => /phú mỹ (3|2\.2)/i.test(g)], ['cd-pm', g => /phú mỹ (3|2\.2)/i.test(g)]] },
  vt2: { name: 'Công ty Nhiệt điện Vĩnh Tân (Nhà máy nhiệt điện Vĩnh Tân 2)', file: 'CTNĐ Vinh Tan 2', px: [['cc-vt', g => /(vt|vĩnh tân )2/i.test(g)], ['cd-vt', g => /(vt|vĩnh tân )2/i.test(g)], ['gc-ph', g => /vĩnh tân/i.test(g)]] },
  md: { name: 'Công ty Nhiệt điện Mông Dương (Nhà máy nhiệt điện Mông Dương 1)', file: 'CTNĐ Mong Duong 1', px: [['cc-md', () => true], ['cd-md', () => true], ['gc-ph', g => /mông dương/i.test(g)]] },
  vt4: { name: 'Nhà máy nhiệt điện Vĩnh Tân 4', file: 'NMNĐ Vinh Tan 4', px: [['cc-vt', g => /(vt|vĩnh tân )4/i.test(g)], ['cd-vt', g => /(vt|vĩnh tân )4/i.test(g)]] }
};
function buildPL01(H, units, ctx, dest) {
  const DS = PL_DEST[dest]; const D = H.days; const nC = D.length; const lastC = 1 + nC;
  const wb = new XW.Book(); const ws = wb.sheet('Lich truc ' + dest.toUpperCase(), { cols: [16.5, ...D.map(() => nC > 4 ? 30 : 39)], landscape: true });
  ws.merge(1, 1, 1, 2, ((ctx.org.company || [])[0]) || 'TỔNG CÔNG TY PHÁT ĐIỆN 3', { font: { sz: 13 }, h: 'center', v: 'center' });
  ws.merge(2, 1, 2, 2, ((ctx.org.company || [])[1]) || 'CÔNG TY DỊCH VỤ SỬA CHỮA', { font: { b: true, sz: 13 }, h: 'center', v: 'center' });
  ws.merge(3, 1, 3, 2, ((ctx.org.company || [])[2]) || 'CÁC NHÀ MÁY ĐIỆN EVNGENCO3', { font: { b: true, sz: 13 }, h: 'center', v: 'center' });
  const first = D[0], last = D[D.length - 1]; const span = `từ ${first.ca1 ? '07h00' : '19h00'} ngày ${dmy(first.date)} đến 07h00 ngày ${dmy(nextDay(last.date))}`;
  ws.merge(5, 1, 5, lastC, `LỊCH TRỰC CÔNG TY EPS TRONG DỊP ${holTitle(H)}`, { font: { b: true, sz: 14 }, h: 'center', v: 'center', wrap: true }); ws.height(5, 24);
  ws.merge(6, 1, 6, lastC, `(Gửi ${DS.name})`, { font: { i: true, b: true }, h: 'center', v: 'center', wrap: true }); ws.height(6, 20);
  const hb = { font: { b: true }, border: 'thin', h: 'center', v: 'center', wrap: true }, hn = { border: 'thin', h: 'center', v: 'center', wrap: true };
  const lab = { border: 'thin', h: 'left', v: 'center', wrap: true }, sec = { font: { b: true }, border: 'thin', h: 'left', v: 'center', wrap: true }, sub = { font: { b: true, i: true }, border: 'thin', h: 'left', v: 'center', wrap: true };
  const cellN = { border: 'thin', v: 'top', wrap: true }, cellC = { border: 'thin', h: 'center', v: 'center', wrap: true }, cellB = { font: { b: true }, border: 'thin', h: 'center', v: 'center', wrap: true };
  let r = 8;
  ws.set(r, 1, '', hb); ws.merge(r, 2, r, lastC, `Lịch trực ${H.name}\n(${span})`, hb); ws.height(r, 40); r++;
  ws.set(r, 1, 'Ngày:', hb); D.forEach((d, i) => ws.set(r, 2 + i, `${dmy(d.date)} (${wdShort(d.date)})${amNote(d.date, H)}`, hb)); r++;
  ws.set(r, 1, 'Từ:', hb); D.forEach((d, i) => ws.set(r, 2 + i, `${d.ca1 ? '07h00' : '19h00'} ${dmy(d.date)}`, hn)); r++;
  ws.set(r, 1, 'Đến:', hb); D.forEach((d, i) => ws.set(r, 2 + i, `07h00 ${dmy(nextDay(d.date))}`, hn)); r++;
  const band = (t, st) => { ws.merge(r, 1, r, lastC, t, st); r++; };
  const LETTER = 'ABCDEFGH';
  // A. Lãnh đạo, cán bộ
  band('A. LÃNH ĐẠO, CÁN BỘ EPS', sec);
  const who3 = sids => { const ss = sids.map(sid => sid && ctx.idx.get(sid));
    [['Họ và tên:', s => s ? s.name : '-', cellB], ['Chức vụ:', s => s ? ((ctx.org.titles || {})[s.id] || s.title || '') : '', cellC], ['Số ĐT:', s => s ? (ctx.phones[s.id] || '') : '', cellC]]
      .forEach(([l, f, st]) => { ws.set(r, 1, l, lab); ss.forEach((s, i) => ws.set(r, 2 + i, f(s), st)); r++; }); };
  const L = H.lead || {};
  band('I. Lãnh đạo EPS:', sec); who3(D.map(d => (L[d.date] || {}).ld));
  band('II. Cán bộ các Phòng EPS:', sec); who3(D.map(d => (L[d.date] || {}).cb));
  band('III. Cán bộ các Phân xưởng Sửa chữa:', sec);
  DS.px.forEach(([pid], k) => { const u = units[pid]; band(`${k + 1}. ${PXI[pid].name}`, sub); who3(D.map(d => (u.canbo || {})[d.date])); });
  // Các phân xưởng
  const line = (e, n) => personLine(e, n, ctx);
  const rowsFor = (lists, empty, numDot) => { const n = Math.max(1, ...lists.map(l => l ? l.length : 0));
    for (let i = 0; i < n; i++) { ws.set(r, 1, numDot ? (i + 1) + '.' : String(i + 1), cellC);
      lists.forEach((l, j) => ws.set(r, 2 + j, l == null ? '' : l.length ? (l[i] ? (numDot ? personLine(l[i], 0, ctx, true) : line(l[i], i + 1)) : '') : (i === 0 ? empty[j] : ''), numDot ? cellC : cellN)); r++; } };
  const CA = [['c1', 'Ca 1: 12h/ca, từ 07h00 đến 19h00'], ['c2', 'Ca 2: 12h/ca, từ 19h00 đến 07h00 ngày hôm sau']];
  DS.px.forEach(([pid, match], k) => {
    const u = units[pid], p = PXI[pid]; const gis = u.groups.map((g, gi) => [g, gi]).filter(([g]) => match(g || ''));
    band(`${LETTER[k + 1]}. ${p.full}`, sec);
    if (pid === 'gc-ph') {
      gis.forEach(([g, gi], gk) => {
        band(`I. Trực công tác Gia công Phục hồi ${g}`, sec);
        CA.forEach(([c, t], ci) => { band(`${ci + 1}. Trực ${t.charAt(0).toLowerCase() + t.slice(1)}`, lab);
          const lists = D.map(d => caList(d).includes(c) ? ntFirst(u.roster[rkey(d.date, c, gi)] || []) : null);
          rowsFor(lists, D.map(d => 'Theo lịch trực tăng cường'), false); });
        [['tc', 'II. Trực tăng cường tại Đơn vị'], ['hd', 'III. Trực huy động đột xuất']].forEach(([key, t]) => {
          const all = D.map(d => (u[key][d.date] || []).filter(e => (e.g || 0) === gi)); if (!all.some(l => l.length)) return;
          band(t, sec);
          CA.forEach(([c], ci) => { const lists = all.map(l => ntFirst(l.filter(e => (e.c || 'c2') === c))); if (!lists.some(l => l.length)) return;
            band(`${ci + 1}. ${g.charAt(0).toUpperCase() + g.slice(1)} ca ${c === 'c1' ? 'ngày' : 'đêm'}`, lab); rowsFor(lists, D.map(() => '-'), true); });
        });
      });
      return;
    }
    band('I. Trực ca:', sec);
    CA.forEach(([c, t], ci) => {
      if (!D.some(d => caList(d).includes(c))) return;
      band(`${ci + 1}. ${t}`, lab);
      gis.forEach(([g, gi]) => {
        if (gis.length > 1) band(`${p.kind === 'CC' ? 'PXSC Cơ - Nhiệt' : 'PXSC Điện - Tự động'} ${g}`, sub);
        const lists = D.map(d => caList(d).includes(c) ? ntFirst(u.roster[rkey(d.date, c, gi)] || []) : null);
        rowsFor(lists, D.map(d => (u.follow || {})[rkey(d.date, c, gi)] ? 'Theo lịch trực tăng cường' : '-'), false);
      });
    });
    [['tc', 'II. Trực tăng cường tại Đơn vị'], ['hd', 'III. Trực tăng cường, huy động đột xuất']].forEach(([key, t]) => {
      const lists = D.map(d => ntFirst(u[key][d.date] || [])); if (!lists.some(l => l.length)) return;
      band(t + ':', sec); rowsFor(lists, D.map(() => '-'), true);
    });
  });
  r++;
  ws.merge(r, 1, r, lastC, 'Ghi chú: (NT) là nhóm trưởng; (Ca SCTX) là nhân sự ca sửa chữa thường xuyên. Nhân sự trực tăng cường, huy động đột xuất luôn giữ liên lạc 24/24 và có mặt trong vòng 30 phút khi được huy động.', { font: { i: true }, wrap: true }); ws.height(r, 36);
  ws.autoHeights(); return wb;
}
/* --- DK03: Lịch phục vụ công xa (PX GC-PH) --- */
function buildDK03(H, units, ctx, wbIn) {
  const u = units['gc-ph']; const D = H.days; const lastC = 3 + D.length;
  const wb = wbIn || new XW.Book(); const ws = wb.sheet('Cong xa', { cols: [6, 24, 22, ...D.map(() => 14)], landscape: true });
  const half = Math.max(3, Math.floor(lastC / 2));
  ws.merge(1, 1, 1, 3, 'CÔNG TY DỊCH VỤ SỬA CHỮA CÁC\nNHÀ MÁY ĐIỆN EVNGENCO3', { font: { sz: 12 }, h: 'center', v: 'center', wrap: true });
  ws.merge(1, 4, 1, lastC, 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\nĐộc lập - Tự do - Hạnh phúc', { font: { b: true, sz: 12 }, h: 'center', v: 'center', wrap: true }); ws.height(1, 36);
  ws.merge(2, 1, 2, 3, 'PX GIA CÔNG - PHỤC HỒI', { font: { b: true, sz: 12 }, h: 'center' });
  ws.merge(3, 4, 3, lastC, `Phú Mỹ, ngày….tháng…..năm ${D.length ? D[0].date.slice(0, 4) : ''}`, { font: { i: true, sz: 12 }, h: 'center' });
  ws.merge(5, 1, 5, lastC, `LỊCH PHỤC VỤ CÔNG XA DỊP NGHỈ ${holTitle(H)}`, { font: { b: true, sz: 14 }, h: 'center', v: 'center', wrap: true }); ws.height(5, 26);
  let r = 7; const hs = { font: { b: true, sz: 12 }, border: 'thin', h: 'center', v: 'center', wrap: true }; const cs = { font: { sz: 12 }, border: 'thin', h: 'center', v: 'center', wrap: true }; const ls = { font: { sz: 12 }, border: 'thin', v: 'center', wrap: true };
  (u.congxa ? u.congxa.sections : []).forEach(sec => {
    ws.merge(r, 1, r, lastC, sec.title, { font: { b: true, i: true, sz: 12 }, v: 'center', wrap: true }); r++;
    if (sec.type === 'shift') {
      ws.set(r, 1, 'Ca', hs); ws.merge(r, 2, r, 3, 'Thời gian', hs); D.forEach((d, i) => ws.set(r, 4 + i, dmy(d.date), hs)); r++;
      sec.rows.forEach(row => { ws.set(r, 1, row.ca, cs); ws.merge(r, 2, r, 3, row.ca === 'Ca1' ? 'Từ 07h00 đến 19h00' : 'Từ 19h00 đến 07h00 hôm sau', ls);
        D.forEach((d, i) => { const e = (row.cells || {})[d.date]; ws.set(r, 4 + i, e && (e.name || e.sid) ? personLine(e, 0, ctx, true) : '', cs); }); r++; });
    } else {
      ws.set(r, 1, 'STT', hs); ws.set(r, 2, 'Họ và tên', hs); ws.set(r, 3, 'Phục vụ', hs); D.forEach((d, i) => ws.set(r, 4 + i, dmy(d.date), hs)); r++;
      if (!sec.rows.length) { ws.set(r, 1, '', cs); ws.set(r, 2, '', ls); ws.set(r, 3, '', ls); D.forEach((d, i) => ws.set(r, 4 + i, '', cs)); r++; }
      sec.rows.forEach((row, i) => {
        ws.set(r, 1, String(i + 1).padStart(2, '0'), cs); ws.set(r, 2, personLine(row, 0, ctx, true), ls); ws.set(r, 3, row.serve || '', ls);
        if (row.span) ws.merge(r, 4, r, lastC, row.span, cs); else D.forEach((d, j) => ws.set(r, 4 + j, ((row.marks || {})[d.date]) || '', cs));
        r++;
      });
    }
  });
  r++;
  ws.merge(r, 1, r, lastC, 'GHI CHÚ:\n  -   T: Là trực 24/24 giờ (thời gian bắt đầu 07 giờ 00 phút ngày trực đến 07 giờ 00 phút ngày hôm sau).\n  -   Ca 1:  Trực từ 7h00 đến 19h00.\n  -   Ca 2:  Trực từ 19h00 đến 07h00 ngày hôm sau.', { font: { i: true, sz: 12 }, wrap: true }); ws.height(r, 72); r += 2;
  signBlock(ws, r, Math.max(4, lastC - 2), lastC, u.signer);
  ws.autoHeights(18, 16); return wb;
}

/* --- DK06: Sơ đồ phối hợp --- */
function buildDK06(H, units, ctx) {
  const org = ctx.org; const wb = new XW.Book();
  const box = { border: 'thin', h: 'center', v: 'center', wrap: true, font: { sz: 12 } };
  const boxB = { border: 'thin', h: 'center', v: 'center', wrap: true, font: { b: true, sz: 12 } };
  // Sheet 1: Tổng quan
  { const W = 16; const ws = wb.sheet('Tong quan', { cols: Array.from({ length: W }, (_, i) => i % 4 === 0 ? 2 : 11), landscape: true });
    ws.merge(1, 1, 1, W, `SƠ ĐỒ TỔNG QUAN ĐIỀU PHỐI XỬ LÝ SỰ CỐ\nTRONG DỊP ${holTitle(H)}`, { font: { b: true, sz: 16 }, h: 'center', v: 'center', wrap: true }); ws.height(1, 44);
    const slot = (k, n) => { const span = Math.floor(W / n); const c1 = k * span + 2; return [c1, Math.min(W, c1 + span - 2)]; };
    const put = (r, k, n, top, body) => { const [a, b] = slot(k, n); ws.merge(r, a, r, b, top, boxB); if (body != null) ws.merge(r + 1, a, r + 1, b, body, box); };
    const gd = org.gd || {}; put(3, 1, 3, gd.role || 'GĐ\nChỉ đạo chung', gd.text || '');
    (org.pgd || []).forEach((x, i, a) => put(6, i, a.length, x.role, x.text));
    (org.groups || []).forEach((x, i, a) => put(9, i, a.length, x.role, (x.people || []).join('\n')));
    [['PXSCC PM', 'PXSCC VT', 'PXSCC MD'], ['PXSCĐ PM', 'PXSCĐ VT', 'PXSCĐ MD'], ['KV. MIỀN NAM', 'KV. MIỀN TRUNG', 'KV. MIỀN BẮC']].forEach((row, ri) => row.forEach((t, i) => { const [a, b] = slot(i, 3); ws.merge(12 + ri * 2, a, 12 + ri * 2, b, t, ri === 2 ? boxB : box); }));
    [3, 4, 6, 7, 9, 10].forEach(r => ws.height(r, r === 10 ? 110 : 44)); [12, 14, 16].forEach(r => ws.height(r, 24));
  }
  // Sheet 2: Sơ đồ lịch trực
  { const order = ['cc-pm', 'cd-pm', 'gc-ph', 'cd-vt', 'cc-vt', 'cc-md', 'cd-md']; const lastC = 2 + order.length;
    const ws = wb.sheet('So do Lich truc', { cols: [13, 7, ...order.map(() => 24)], landscape: true, paper: 8 });
    ws.merge(1, 1, 1, lastC, `SƠ ĐỒ NHÂN SỰ CHỦ CHỐT TRONG DỊP ${holTitle(H)}`, { font: { b: true, sz: 16 }, h: 'center', v: 'center', wrap: true }); ws.height(1, 30);
    const gd = org.gd || {}; ws.merge(3, 4, 3, 6, gd.text || '', boxB); ws.height(3, 36);
    const top = org.sodoTop || []; const per = Math.max(1, Math.floor(order.length / Math.max(1, top.length)));
    top.forEach((t, i) => { const a = 3 + i * per; ws.merge(5, a, 5, Math.min(lastC, a + per - 1), t, box); }); ws.height(5, 36);
    if (org.sodoKT) { ws.merge(7, 4, 7, 6, org.sodoKT, box); ws.height(7, 66); }
    let r = 9; order.forEach((id, i) => ws.set(r, 3 + i, PXI[id].short, boxB)); ws.height(r, 22); r++;
    const keys = order.map(id => ((org.key || {})[id] || [])); const nk = Math.max(1, ...keys.map(k => k.length));
    for (let i = 0; i < nk; i++) { ws.set(r, 1, '', {}); order.forEach((id, j) => ws.set(r, 3 + j, keys[j][i] || '', box)); r++; }
    r++;
    ws.set(r, 1, 'Ngày', boxB); ws.set(r, 2, 'Ca', boxB); order.forEach((id, i) => ws.set(r, 3 + i, PXI[id].short, boxB)); r++;
    H.days.forEach(day => {
      ws.merge(r, 1, r + 1, 1, `${wdLong(day.date)}\n${dmy(day.date)}`, boxB);
      ['c1', 'c2'].forEach((c, ci) => {
        ws.set(r + ci, 2, caName(c), boxB);
        order.forEach((id, j) => {
          const u = units[id]; let txt = '-';
          if (day[c === 'c1' ? 'ca1' : 'ca2']) {
            const parts = u.groups.map((g, gi) => {
              const k = rkey(day.date, c, gi); const list = ntFirst((u.roster[k] || []).filter(e => e.k !== 'os'));
              let e = list[0]; if (e && !e.nt && list.find(x => x.nt)) e = list.find(x => x.nt);
              if (!e) { const t = ((u.tc || {})[day.date] || []).filter(x => (id !== 'gc-ph') || ((x.g || 0) === gi && (x.c || 'c2') === c)); if (t[0]) e = Object.assign({}, t[0], { dp: true, nt: false }); }
              const line = e ? personLine(Object.assign({}, e), 0, ctx, true) : '-';
              return u.groups.length > 1 ? `${gi + 1}. ${id === 'gc-ph' ? 'KV ' + g.replace(/^tại /, '') : g.replace(/^tại /, '')}\n${line}` : line;
            });
            txt = parts.join('\n');
          }
          ws.set(r + ci, 3 + j, txt, box);
        });
      });
      r += 2;
    });
    ws.autoHeights(20, 16);
  }
  return wb;
}

/* --- Bảng tổng hợp giờ làm thêm --- */
function buildOT(H, units, ctx) {
  const wb = new XW.Book(); const ws = wb.sheet('Gio lam them', { cols: [6, 26, 12, 30, 12, 10, 11, 11, 11, 12, 12, 16], landscape: true });
  const lim = ctx.org.limits || { month: 40, year: 300 }; const last = 12;
  head3(ws, ctx.org, 1, 4);
  ws.merge(5, 1, 5, last, `TỔNG HỢP GIỜ LÀM THÊM NHÂN SỰ TRỰC ${holTitle(H)}`, { font: { b: true, sz: 14 }, h: 'center', v: 'center', wrap: true });
  ws.merge(6, 1, 6, last, `Giới hạn: ${lim.month} giờ/tháng, ${lim.year} giờ/năm. Chỉ tính nhân sự EPS. Mỗi ca trực 12 giờ (ca ngày 07h00–19h00, ca đêm 19h00–07h00) tính ${fh(otHours(ctx.org).ca)} giờ làm thêm; ca đêm đầu tiên tính ${fh(otHours(ctx.org).first)} giờ. Không tính Ca SCTX và người thuê ngoài.`, { font: { i: true, sz: 12 }, h: 'center' });
  const hs = { font: { b: true, sz: 12 }, border: 'thin', h: 'center', v: 'center', wrap: true };
  ['STT', 'Họ và tên', 'Số hiệu', 'Chức danh', 'Đơn vị', 'Giờ làm thêm dịp lễ', 'Lũy kế tháng', 'Lũy kế năm', 'Phát sinh khác', 'Tổng tháng', 'Tổng năm', 'Ghi chú'].forEach((t, i) => ws.set(8, i + 1, t, hs)); ws.height(8, 34);
  let r = 9, n = 0; const cs = { font: { sz: 12 }, border: 'thin', v: 'center', wrap: true }; const ns = { font: { sz: 12 }, border: 'thin', v: 'center', h: 'right' };
  PX.forEach(p => otRows(units[p.id], H, ctx).forEach(x => {
    n++; const warn = x.level === 'over' ? 'VƯỢT GIỚI HẠN' : x.level === 'missing' ? 'Thiếu số liệu' : '';
    const vs = x.level === 'over' ? { font: { sz: 12, b: true, color: 'C00000' }, border: 'thin', v: 'center', h: 'right' } : ns;
    [n, x.s.name, x.sid, x.s.title, p.short, x.duty, x.m ?? '', x.y ?? '', x.x || 0, x.totM ?? '', x.totY ?? '', [warn, x.note].filter(Boolean).join('. ')].forEach((v, i) =>
      ws.set(r, i + 1, v, i >= 5 && i <= 10 ? (i >= 9 ? vs : ns) : (i === 0 ? { font: { sz: 12 }, border: 'thin', h: 'center', v: 'center' } : cs)));
    r++;
  }));
  ws.autoHeights(18, 16); return wb;
}

/* --- Lịch trực riêng của một phân xưởng --- */
function buildPX(H, units, ctx, px) {
  const u = units[px], p = PXI[px], D = H.days; const wb = new XW.Book();
  const hs = { font: { b: true, sz: 12 }, border: 'thin', h: 'center', v: 'center', wrap: true };
  const cs = { font: { sz: 12 }, border: 'thin', v: 'center', wrap: true }; const cc = Object.assign({}, cs, { h: 'center' });
  const head = (ws, last, title) => {
    const w = ws.cols.slice(0, last); const tot = w.reduce((a, b) => a + b, 0); let acc = 0, sp = 1; for (let i = 0; i < last - 1; i++) { acc += w[i]; sp = i + 1; if (acc >= tot * 0.45) break; }
    ws.merge(1, 1, 1, sp, 'CÔNG TY DỊCH VỤ SỬA CHỮA CÁC\nNHÀ MÁY ĐIỆN EVNGENCO3', { font: { sz: 12 }, h: 'center', v: 'center', wrap: true }); ws.height(1, 36);
    ws.merge(2, 1, 2, sp, p.full, { font: { b: true, sz: 12 }, h: 'center', v: 'center', wrap: true }); ws.height(2, 34);
    ws.merge(1, sp + 1, 1, last, 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\nĐộc lập - Tự do - Hạnh phúc', { font: { b: true, sz: 12 }, h: 'center', v: 'center', wrap: true });
    ws.merge(2, sp + 1, 2, last, `………, ngày….tháng…..năm ${D.length ? D[0].date.slice(0, 4) : ''}`, { font: { i: true, sz: 12 }, h: 'center', v: 'center' });
    const lines = title.split('\n').reduce((a, l) => a + Math.max(1, Math.ceil(l.length * 1.25 / Math.max(10, tot))), 0);
    ws.merge(4, 1, 4, last, title, { font: { b: true, sz: 14 }, h: 'center', v: 'center', wrap: true }); ws.height(4, 22 * lines + 6);
  };
  const sign = (ws, r, last) => {
    ws.merge(r, 1, r, 3, 'NGƯỜI LẬP', { font: { b: true, sz: 12 }, h: 'center' });
    signBlock(ws, r, Math.max(5, last - 3), last, u.signer && u.signer.title ? u.signer : { title: 'QUẢN ĐỐC', name: '' });
  };
  // Sheet 1: lịch ca trực
  { const last = 9; const ws = wb.sheet('Lich ca truc', { cols: [12, 10, 15, 16, 5, 24, 30, 13, 15], landscape: true });
    head(ws, last, `LỊCH TRỰC CA CỦA ${p.full}\nTRONG DỊP ${holTitle(H)}`);
    let r = 6; ['Ngày', 'Ca', 'Thời gian', 'Vị trí', 'STT', 'Họ và tên', 'Chức danh', 'Ghi chú', 'Số điện thoại'].forEach((t, i) => ws.set(r, i + 1, t, hs)); ws.height(r, 30); r++;
    D.forEach(day => {
      const cb = u.canbo[day.date] && ctx.idx.get(u.canbo[day.date]);
      const r0 = r;
      caList(day).forEach(c => {
        const rc = r;
        u.groups.forEach((g, gi) => {
          const k = rkey(day.date, c, gi); const list = ntFirst(u.roster[k] || []); const rg = r;
          if (!list.length) { ws.set(r, 5, '', cc); ws.set(r, 6, u.follow[k] ? 'Theo lịch trực tăng cường' : '–', Object.assign({}, cs, { font: { sz: 12, i: true } })); [7, 8, 9].forEach(j => ws.set(r, j, '', cs)); r++; }
          list.forEach((e, i) => { const s = e.sid && ctx.idx.get(e.sid);
            ws.set(r, 5, i + 1, cc); ws.set(r, 6, personName(e, ctx) + (e.nt ? ' (NT)' : ''), Object.assign({}, cs, { font: { sz: 12, b: !!e.nt } }));
            ws.set(r, 7, s ? s.title : [e.company, e.trade].filter(Boolean).join(' · '), cs);
            ws.set(r, 8, e.k === 'eps' ? '' : KINDS[e.k], cc); ws.set(r, 9, personPhone(e, ctx), cc); r++; });
          ws.merge(rg, 4, r - 1, 4, g ? g.replace(/^tại /, '') : '', cc);
        });
        ws.merge(rc, 2, r - 1, 2, c === 'c1' ? 'Ca ngày\n(Ca 1)' : 'Ca đêm\n(Ca 2)', Object.assign({}, cc, { font: { sz: 12, b: true } }));
        ws.merge(rc, 3, r - 1, 3, c === 'c1' ? '07h00 – 19h00' : '19h00 – 07h00\nhôm sau', cc);
      });
      { ws.set(r, 2, '', cs); ws.merge(r, 2, r, 4, day.ca1 ? 'Cán bộ PX trực (ca ngày tại PX, ca đêm điện thoại)' : 'Cán bộ PX trực (điện thoại)', Object.assign({}, cs, { font: { sz: 12, i: true } }));
        ws.set(r, 5, '', cs); ws.set(r, 6, cb ? cb.name : '–', Object.assign({}, cs, { font: { sz: 12, b: true } })); ws.set(r, 7, cb ? cb.title : '', cs); ws.set(r, 8, '', cs); ws.set(r, 9, cb ? (ctx.phones[cb.id] || '') : '', cc); r++; }
      ws.merge(r0, 1, r - 1, 1, `${wdLong(day.date)}\n${dmy(day.date)}`, Object.assign({}, cc, { font: { sz: 12, b: true } }));
    });
    r++; ws.merge(r, 1, r, last, 'Ghi chú: Mỗi ca trực 12 giờ. NT: nhóm trưởng. Ca SCTX: ca sửa chữa thường xuyên. Nhóm trưởng báo cho Trưởng ca đương nhiệm số điện thoại liên hệ khi có công tác.', { font: { i: true, sz: 12 }, wrap: true }); r += 2;
    sign(ws, r, last); ws.autoHeights(18, 16); }
  // Sheet 2: tăng cường, huy động
  { const last = 2 + D.length; const ws = wb.sheet('Tang cuong - huy dong', { cols: [16, 8, ...D.map(() => 28)], landscape: true });
    head(ws, last, `DANH SÁCH TRỰC TĂNG CƯỜNG, HUY ĐỘNG ĐỘT XUẤT CỦA ${p.full}\nTRONG DỊP ${holTitle(H)}`);
    let r = 6; ws.set(r, 1, 'Danh sách', hs); ws.set(r, 2, 'STT', hs); D.forEach((d, i) => ws.set(r, 3 + i, `${dmy(d.date)} (${wdShort(d.date)})`, hs)); r++;
    [['tc', 'Trực tăng cường'], ['hd', 'Huy động đột xuất']].forEach(([k, lab]) => {
      const lists = D.map(d => ntFirst((u[k] || {})[d.date] || [])); const n = Math.max(1, ...lists.map(l => l.length)); const r0 = r;
      for (let i = 0; i < n; i++) { ws.set(r, 2, i + 1, cc); lists.forEach((l, j) => { const e = l[i];
        ws.set(r, 3 + j, e ? personLine(e, 0, ctx, true) + (px === 'gc-ph' && e ? `\n(${(u.groups[e.g || 0] || '').replace(/^tại /, 'KV ')}, ${caName(e.c || 'c2')})` : '') : '', cc); }); r++; }
      ws.merge(r0, 1, r - 1, 1, lab, Object.assign({}, cc, { font: { sz: 12, b: true } }));
    });
    r++; ws.merge(r, 1, r, last, 'Ghi chú: Nhân viên trực tăng cường luôn đảm bảo điện thoại liên lạc thông suốt 24/24, có mặt trong vòng 30 phút khi được huy động.', { font: { i: true, sz: 12 }, wrap: true }); r += 2;
    sign(ws, r, last); ws.autoHeights(18, 16); }
  // Sheet 3: giờ làm thêm
  { const last = 10; const ws = wb.sheet('Gio lam them', { cols: [6, 24, 28, 10, 11, 11, 11, 11, 11, 18], landscape: true }); const lim = ctx.org.limits || { month: 40, year: 300 };
    head(ws, last, `GIỜ LÀM THÊM CỦA NHÂN SỰ TRỰC LỄ – ${p.full}\nTRONG DỊP ${holTitle(H)}`);
    ws.merge(5, 1, 5, last, `Giới hạn ${lim.month} giờ/tháng, ${lim.year} giờ/năm. Mỗi ca trực 12 giờ tính ${fh(otHours(ctx.org).ca)} giờ làm thêm; ca đêm đầu tiên tính ${fh(otHours(ctx.org).first)} giờ. Không tính Ca SCTX và người thuê ngoài.`, { font: { i: true, sz: 12 }, h: 'center' });
    let r = 6; ['STT', 'Họ và tên', 'Chức danh', 'Giờ làm thêm dịp lễ', 'Lũy kế tháng', 'Lũy kế năm', 'Phát sinh khác', 'Tổng tháng', 'Tổng năm', 'Ghi chú'].forEach((t, i) => ws.set(r, i + 1, t, hs)); ws.height(r, 34); r++;
    otRows(u, H, ctx).forEach((x, i) => { const bad = x.level === 'over'; const ns = { font: { sz: 12, b: bad, color: bad ? 'C00000' : '000000' }, border: 'thin', v: 'center', h: 'right' };
      [i + 1, x.s.name, x.s.title, x.duty, x.m ?? '', x.y ?? '', x.x || 0, x.totM ?? '', x.totY ?? '', [bad ? 'Vượt giới hạn' : '', x.note].filter(Boolean).join('. ')].forEach((v, j) => ws.set(r, j + 1, v, j === 0 ? cc : j <= 2 || j === 9 ? cs : (j >= 7 && j <= 8 ? ns : Object.assign({}, cs, { h: 'right' })))); r++; });
    r++; sign(ws, r, last); ws.autoHeights(18, 16); }
  if (px === 'gc-ph') buildDK03(H, units, ctx, wb);
  return wb;
}

/* --- Danh sách nhân sự thực hiện các công trình --- */
function buildPRJ(ctx, pxFilter) {
  const wb = new XW.Book(); const last = 11;
  const ws = wb.sheet('Cong trinh', { cols: [5, 12, 30, 8, 18, 20, 5, 32, 11, 28, 14], landscape: true });
  const hs = { font: { b: true, sz: 12 }, border: 'thin', h: 'center', v: 'center', wrap: true };
  const cs = { font: { sz: 12 }, border: 'thin', v: 'center', wrap: true }; const cc = Object.assign({}, cs, { h: 'center' });
  head3(ws, ctx.org, 1, 4);
  ws.merge(1, 7, 1, last, 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM', { font: { b: true, sz: 12 }, h: 'center' });
  ws.merge(2, 7, 2, last, 'Độc lập - Tự do - Hạnh phúc', { font: { b: true, sz: 12 }, h: 'center' });
  const today = new Date(); const ymd = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}`;
  ws.merge(5, 1, 5, last, `DANH SÁCH NHÂN SỰ THỰC HIỆN CÁC CÔNG TRÌNH SCL, SXK, SCTX${pxFilter ? '\n' + PXI[pxFilter].full : ''}`, { font: { b: true, sz: 14 }, h: 'center', v: 'center', wrap: true }); ws.height(5, pxFilter ? 44 : 24);
  ws.merge(6, 1, 6, last, `(Cập nhật đến ngày ${ymd}. SCL: sửa chữa lớn; SXK: sản xuất khác; SCTX: sửa chữa thường xuyên)`, { font: { i: true, sz: 12 }, h: 'center' });
  let r = 8; ['STT', 'Phân xưởng', 'Tên công trình', 'Loại', 'Địa điểm', 'Thời gian thực hiện', 'TT', 'Họ và tên', 'Số hiệu', 'Chức danh / đơn vị', 'Số điện thoại'].forEach((t, i) => ws.set(r, i + 1, t, hs)); ws.height(r, 34); r++;
  const list = (ctx.projects || []).filter(p => !pxFilter || p.px === pxFilter).sort((a, b) => PX.findIndex(x => x.id === a.px) - PX.findIndex(x => x.id === b.px) || (a.from || '').localeCompare(b.from || ''));
  list.forEach((p, i) => {
    const ms = ntFirst(p.members || []); const r0 = r;
    if (!ms.length) { [7, 8, 9, 10, 11].forEach(j => ws.set(r, j, j === 8 ? '(chưa có nhân sự)' : '', j === 8 ? Object.assign({}, cs, { font: { sz: 12, i: true } }) : cs)); r++; }
    ms.forEach((m, j) => { const s = m.sid && ctx.idx.get(m.sid);
      ws.set(r, 7, j + 1, cc); ws.set(r, 8, personName(m, ctx) + (m.nt ? ' (Trưởng nhóm)' : ''), Object.assign({}, cs, { font: { sz: 12, b: !!m.nt } }));
      ws.set(r, 9, s ? s.id : '', cc); ws.set(r, 10, s ? s.title + (PXI[p.px] && s.dept !== PXI[p.px].dept ? ' (' + s.dept + ')' : '') : ['Thuê ngoài', m.company, m.trade].filter(Boolean).join(' · '), cs); ws.set(r, 11, personPhone(m, ctx), cc); r++; });
    ws.merge(r0, 1, r - 1, 1, i + 1, cc); ws.merge(r0, 2, r - 1, 2, (PXI[p.px] || {}).short || p.px, cc);
    ws.merge(r0, 3, r - 1, 3, p.name + (p.note ? '\n(' + p.note + ')' : ''), Object.assign({}, cs, { font: { sz: 12, b: true } }));
    ws.merge(r0, 4, r - 1, 4, p.type, cc); ws.merge(r0, 5, r - 1, 5, p.site || '', cc);
    ws.merge(r0, 6, r - 1, 6, `${p.from ? dmy(p.from) : '…'} – ${p.to ? dmy(p.to) : '…'}`, cc);
  });
  if (!list.length) { ws.merge(r, 1, r, last, 'Chưa có công trình.', Object.assign({}, cs, { font: { sz: 12, i: true } })); r++; }
  r++; signBlock(ws, r, last - 3, last, { title: pxFilter ? 'QUẢN ĐỐC' : 'PHÒNG KỸ THUẬT - AN TOÀN', name: '' });
  ws.autoHeights(18, 16); return wb;
}

/* ===== Báo cáo trực lễ hằng ngày (Word): bản gửi TCT và bản nội bộ EPS ===== */
const PLANTS = [
  { k: 'pm1', n: 'Phú Mỹ 1', a: 'PM', u: ['GT11', 'GT12', 'GT13', 'ST14'] }, { k: 'pm21', n: 'Phú Mỹ 2.1 & 2.1 mở rộng', a: 'PM', u: ['GT21', 'GT22', 'ST23', 'GT24', 'GT25', 'ST26'] },
  { k: 'pm22', n: 'Phú Mỹ 2.2', a: 'PM', u: ['GT1', 'GT2', 'ST3'] }, { k: 'pm3', n: 'Phú Mỹ 3', a: 'PM', u: ['GT31', 'GT32', 'ST33'] }, { k: 'pm4', n: 'Phú Mỹ 4', a: 'PM', u: ['GT41', 'GT42', 'ST43'] },
  { k: 'vt2', n: 'Vĩnh Tân 2', a: 'VT', u: ['S1', 'S2'] }, { k: 'dmt', n: 'ĐMT Vĩnh Tân 2', a: 'VT', other: true, u: [] },
  { k: 'vt4', n: 'Vĩnh Tân 4 và Vĩnh Tân 4 MR', a: 'VT', u: ['S1', 'S2', 'S3'] }, { k: 'md1', n: 'Mông Dương 1', a: 'MD', u: ['S1', 'S2'] }];
/* Trạng thái từng tổ máy (run: vận hành, sb: dự phòng, rep: sửa chữa); bản cũ chỉ có chuỗi thì dò tên tổ máy trong chuỗi */
function unitStates(pl, v) {
  if (v.units) return Object.assign({}, v.units);
  const o = {}; const has = (t, u) => new RegExp('(^|[^A-Z0-9])' + u + '(?![0-9])').test(String(t || '').toUpperCase());
  pl.u.forEach(u => { ['run', 'sb', 'rep'].forEach(f => { if (!o[u] && has(v[f], u)) o[u] = f; }); }); return o;
}
function unitStrings(pl, units, repNote) {
  const pick = f => pl.u.filter(u => units[u] === f).join(', ');
  const rep = pick('rep'); return { run: pick('run') || '-', sb: pick('sb') || '-', rep: rep ? rep + (repNote ? ' ' + repNote : '') : (repNote || '-') };
}
function repNoteOf(pl, v) { if (v.repNote != null) return v.repNote; const s = String(v.rep || ''); const m = s.match(/\(.*\)\s*$/s); return m ? m[0].replace(/\s+/g, ' ') : ''; }
const PFIELDS = [['run', 'Tổ máy vận hành'], ['sb', 'Tổ máy dự phòng'], ['rep', 'Tổ máy sửa chữa'], ['fault', 'Thiết bị, vị trí sự cố'], ['st', 'Trạm điện'], ['sec', 'Bảo vệ an ninh'], ['at', 'ATVSLĐ/ ATGT/ TNGT'], ['pc', 'PCCN']];
const plantDef = k => ({ run: k === 'dmt' ? 'Bình thường' : '-', sb: '-', rep: '-', fault: 'Không', st: 'Bình thường', sec: 'Tốt', at: 'Bình thường', pc: 'Bình thường' });
const repOf = (u, date) => ((u && u.rep) || {})[date] || {};
/* Giá trị một nhà máy trong ngày: lấy bản sửa sau cùng của các PX cùng khu vực; chưa nhập thì lấy ngày trước đó */
/* Báo cáo nhập theo từng ca trực: khóa "yyyy-mm-dd|c1" (ca ngày) hoặc "yyyy-mm-dd|c2" (ca đêm) */
const shiftKeys = H => H.days.flatMap(d => caList(d).map(c => `${d.date}|${c}`));
const dayKeys = (H, date) => { const d = H.days.find(x => x.date === date); return d ? caList(d).map(c => `${date}|${c}`) : []; };
const shiftLabel = key => { const [d, c] = key.split('|'); return `${c === 'c1' ? 'Ca ngày' : 'Ca đêm'} ${dm(d)}`; };
/* Giá trị một nhà máy tại một ca (hoặc cuối ngày nếu truyền ngày): lấy bản sửa sau cùng của các PX cùng khu vực; ca chưa nhập thì lấy ca trước */
/* Đợt trực liên tục: các ca nối tiếp nhau (cách 12 giờ). Ngày nghỉ không liền nhau (vd 25/12 rồi 31/12) bắt đầu đợt mới, báo cáo nhập lại từ đầu. */
const shiftT = key => { const [d, c] = key.split('|'); const [y, m, dd] = d.split('-').map(Number); return Date.UTC(y, m - 1, dd, c === 'c1' ? 7 : 19); };
function prevContig(H, key) { const all = shiftKeys(H); const i = all.indexOf(key); return i > 0 && shiftT(key) - shiftT(all[i - 1]) === 12 * 3600e3 ? all[i - 1] : null; }
function segKeys(H, key) { const out = [key]; let k = key; while ((k = prevContig(H, k))) out.push(k); return out; }
function plantVal(units, H, key, k) {
  const pl = PLANTS.find(p => p.k === k); const ids = PX.filter(p => p.area === pl.a).map(p => p.id);
  const all = shiftKeys(H); const end = key.includes('|') ? key : (dayKeys(H, key).slice(-1)[0] || key); const keys = all.includes(end) ? segKeys(H, end) : all.filter(x => x <= end).reverse();
  for (const d of keys) { let best = null, by = null; ids.forEach(id => { const e = (repOf(units[id], d).plants || {})[k]; if (e && (!best || (e.ts || 0) > (best.ts || 0))) { best = e; by = id; } }); if (best) return { v: Object.assign(plantDef(k), best), from: d, by }; }
  return { v: plantDef(k), from: null, by: null };
}
const nextIso = s => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); };
function repCfg(units, H) { const c = ((units.lead || {}).repCfg) || {}; return { ref: c.ref || '', reporter: c.reporter || '', place: c.place || 'Phú Mỹ', title: c.title || H.name || '' }; }
/* Nhóm công tác theo mẫu nội bộ */
function repSections(units) {
  const S = []; const w = id => (u => u ? u.groups : PXI[id].groups)(units[id]);
  S.push({ h: 'PXSC Cơ - Nhiệt Phú Mỹ', src: [['cc-pm', null]] }, { h: 'PXSC Điện - Tự động Phú Mỹ', src: [['cd-pm', null]] });
  [0, 1].forEach(g => S.push({ h: `02 PXSC VT tại NMNĐ ${g ? 'VT4' : 'VT2'}`, src: [['cc-vt', g], ['cd-vt', g]] }));
  S.push({ h: 'PXSC Cơ - Nhiệt Mông Dương', src: [['cc-md', null]] }, { h: 'PXSC Điện - Tự động Mông Dương', src: [['cd-md', null]] }, { h: 'PX Gia công - Phục hồi', src: [['gc-ph', null]] });
  return S;
}

const DW = (() => {
  const x = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
  const run = (t, o = {}) => { const pr = `${o.b ? '<w:b/>' : ''}${o.i ? '<w:i/>' : ''}${o.u ? '<w:u w:val="single"/>' : ''}${o.sz ? `<w:sz w:val="${o.sz * 2}"/><w:szCs w:val="${o.sz * 2}"/>` : ''}`;
    return String(t == null ? '' : t).split('\n').map((l, i) => `<w:r>${pr ? `<w:rPr>${pr}</w:rPr>` : ''}${i ? '<w:br/>' : ''}<w:t xml:space="preserve">${x(l)}</w:t></w:r>`).join(''); };
  const runs = (c, o) => Array.isArray(c) ? c.map(r => typeof r === 'string' ? run(r, o) : run(r.t, Object.assign({}, o, r))).join('') : run(c, o);
  const P = (c, o = {}) => `<w:p><w:pPr>${o.keep ? '<w:keepNext/>' : ''}<w:spacing w:before="${o.before || 0}" w:after="${o.after == null ? 60 : o.after}" w:line="${o.line || 264}" w:lineRule="auto"/>${o.ind ? `<w:ind w:left="${o.ind}"/>` : ''}${o.first ? `<w:ind w:firstLine="${o.first}"/>` : ''}<w:jc w:val="${o.al || 'both'}"/></w:pPr>${runs(c, o)}</w:p>`;
  const B = '<w:top w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:left w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:right w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:insideH w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:insideV w:val="single" w:sz="4" w:space="0" w:color="000000"/>';
  /* rows: [[cell, ...]], cell = chuỗi hoặc { t, b, i, al, span, fill, sz } ; o.head = số dòng tiêu đề lặp lại */
  function T(rows, widths, o = {}) {
    const tot = widths.reduce((a, b) => a + b, 0);
    const tr = (r, ri) => { let ci = 0; return `<w:tr>${ri < (o.head || 0) ? '<w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>' : '<w:trPr><w:cantSplit/></w:trPr>'}${r.map(c0 => { const c = typeof c0 === 'object' && c0 !== null && !Array.isArray(c0) ? c0 : { t: c0 }; const sp = c.span || 1;
      const w = widths.slice(ci, ci + sp).reduce((a, b) => a + b, 0); ci += sp;
      const paras = (Array.isArray(c.t) ? [c.t] : String(c.t == null ? '' : c.t).split('\n\n')).map(t => P(t, { al: c.al || o.al || 'left', b: c.b, i: c.i, sz: c.sz || o.sz, after: 0, line: 240 })).join('');
      return `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${sp > 1 ? `<w:gridSpan w:val="${sp}"/>` : ''}${c.fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${c.fill}"/>` : ''}<w:vAlign w:val="${c.va || 'center'}"/></w:tcPr>${paras}</w:tc>`; }).join('')}</w:tr>`; };
    return `<w:tbl><w:tblPr><w:tblW w:w="${tot}" w:type="dxa"/>${o.center ? '<w:jc w:val="center"/>' : ''}<w:tblBorders>${o.noBorder ? '' : B}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="30" w:type="dxa"/><w:left w:w="70" w:type="dxa"/><w:bottom w:w="30" w:type="dxa"/><w:right w:w="70" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${widths.map(w => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${rows.map(tr).join('')}</w:tbl>`;
  }
  /* Ảnh PNG chèn giữa dòng: id số, kích thước theo px (96 dpi), co theo bề rộng tối đa maxW (twip) */
  function IMG(id, wpx, hpx, maxW) { const emu = 9525; let w = wpx * emu, h = hpx * emu; const mx = (maxW || 9354) * 635; if (w > mx) { h = Math.round(h * mx / w); w = mx; }
    return `<w:p><w:pPr><w:keepNext/><w:spacing w:before="60" w:after="0"/><w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><wp:extent cx="${w}" cy="${h}"/><wp:docPr id="${id}" name="Bieu do ${id}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${id}" name="chart${id}.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rImg${id}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${w}" cy="${h}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`; }
  function doc(body, o = {}) {
    const W = o.landscape ? 16838 : 11906, Hh = o.landscape ? 11906 : 16838; const m = Object.assign({ t: 1000, b: 1000, l: 1418, r: 1134 }, o.m || {});
    const files = [
      { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>' },
      { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>' },
      { name: 'word/_rels/document.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' + (o.images || []).map(im => `<Relationship Id="rImg${im.id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/chart${im.id}.png"/>`).join('') + '</Relationships>' },
      { name: 'word/styles.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="26"/><w:szCs w:val="26"/><w:lang w:val="vi-VN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>' },
      { name: 'word/document.xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>${body}<w:sectPr><w:pgSz w:w="${W}" w:h="${Hh}"${o.landscape ? ' w:orient="landscape"' : ''}/><w:pgMar w:top="${m.t}" w:right="${m.r}" w:bottom="${m.b}" w:left="${m.l}" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>` }, ...(o.images || []).map(im => ({ name: `word/media/chart${im.id}.png`, data: im.data }))];
    return XW.zip(files);
  }
  return { P, T, doc, run, IMG };
})();

/* Bản HTML cùng giao diện với DW, dùng để xem trước báo cáo trên màn hình */
const DH = (() => {
  const x = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const st = o => `${o.b ? 'font-weight:700;' : ''}${o.i ? 'font-style:italic;' : ''}${o.u ? 'text-decoration:underline;' : ''}${o.sz ? `font-size:${o.sz}pt;` : ''}`;
  const run = (t, o = {}) => `<span style="${st(o)}">${x(t).replace(/\n/g, '<br>')}</span>`;
  const runs = (c, o) => Array.isArray(c) ? c.map(r => typeof r === 'string' ? run(r, o) : run(r.t, Object.assign({}, o, r))).join('') : run(c, o);
  const P = (c, o = {}) => `<p style="margin:${(o.before || 0) / 20}pt 0 ${(o.after == null ? 60 : o.after) / 20}pt;text-align:${o.al === 'both' || !o.al ? 'justify' : o.al};${o.ind ? `padding-left:${o.ind / 20}pt;` : ''}${o.first ? `text-indent:${o.first / 20}pt;` : ''}line-height:1.25">${runs(c, o) || '&nbsp;'}</p>`;
  function T(rows, widths, o = {}) { const tot = widths.reduce((a, b) => a + b, 0); const bd = o.noBorder ? 'none' : '1px solid #000';
    return `<table style="width:100%;border-collapse:collapse;table-layout:fixed;margin:2pt 0"><colgroup>${widths.map(w => `<col style="width:${(w / tot * 100).toFixed(2)}%">`).join('')}</colgroup>${rows.map(r => `<tr>${r.map(c0 => { const c = typeof c0 === 'object' && c0 !== null && !Array.isArray(c0) ? c0 : { t: c0 };
      const paras = (Array.isArray(c.t) ? [c.t] : String(c.t == null ? '' : c.t).split('\n\n')).map(t => P(t, { al: c.al || o.al || 'left', b: c.b, i: c.i, sz: c.sz || o.sz, after: 0 })).join('');
      return `<td ${c.span > 1 ? `colspan="${c.span}"` : ''} style="border:${bd};padding:1.5pt 3.5pt;vertical-align:${c.va === 'top' ? 'top' : 'middle'};${c.fill ? `background:#${c.fill};` : ''}">${paras}</td>`; }).join('')}</tr>`).join('')}</table>`; }
  const doc = body => `<div class="paper">${body}</div>`;
  return { P, T, doc };
})();

function buildRepDoc(kind, H, units, date, ctx, W, o) {
  W = W || DW; o = o || {}; const PXO = o.px; const one = PXO && o.keys && o.keys.length === 1;
  const cfg = repCfg(units, H); const P = W.P, T = W.T; const nd = nextIso(date); const [y, m, d] = nd.split('-');
  const day = H.days.find(x => x.date === date) || {}; const from = day.ca1 === false ? '19h00' : '07h00';
  const USE = 14287; const pw = pc => { const s = pc.reduce((a, b) => a + b, 0); const w = pc.map(p => Math.round(p / s * USE)); w[w.length - 1] += USE - w.reduce((a, b) => a + b, 0); return w; };
  const hdr = (l, r) => T([[{ t: l, al: 'center' }, { t: r, al: 'center' }]], pw([42, 58]), { noBorder: true });
  const plantTable = list => T([[...['Stt', 'Nhà máy', ...PFIELDS.map(f => kind === 'tct' && f[0] === 'fault' ? 'Thiết bị sự cố' : f[1])].map(t => ({ t, b: true, al: 'center', fill: 'F2F2F2' }))],
    ...list.map((p, i) => { const v = plantVal(units, H, endK, p.k).v; return [{ t: String(i + 1), al: 'center' }, { t: p.n, b: true }, ...PFIELDS.map(f => ({ t: v[f[0]] || '-', al: 'center' }))]; })], pw([4, 13, 12, 11, 11, 10, 10, 8, 11, 10]), { head: 1, sz: 12 });
  const ids = PXO ? [PXO] : PX.map(p => p.id);
  const DK = o.keys || dayKeys(H, date); const endK = o.keys ? DK[DK.length - 1] : date; const txt = f => ids.flatMap(id => DK.map(k => [PXI[id].name + (DK.length > 1 ? ` (${k.endsWith('c1') ? 'ca ngày' : 'ca đêm'})` : ''), (repOf(units[id], k)[f] || '').trim()])).filter(x => x[1]);
  const incs = txt('inc'), atvs = txt('atv');
  const lines = arr => arr.length ? arr.map(([n, t]) => P([{ t: `- ${n}: `, b: true }, t], { ind: 567 })).join('') : P('- Không có.', { ind: 567 });
  const endDate = one && DK[0].endsWith('c1') ? date : nd; const [y2, m2, d2] = endDate.split('-');
  const place = PXO ? ({ PM: 'Phú Mỹ', VT: 'Vĩnh Tân', MD: 'Mông Dương' }[PXI[PXO].area] || cfg.place) : cfg.place;
  const dateLine = `${place}, ngày ${PXO ? d2 : d} tháng ${PXO ? m2 : m} năm ${PXO ? y2 : y}`;
  let b = '';
  if (kind === 'tct') {
    b += hdr([{ t: 'TỔNG CÔNG TY PHÁT ĐIỆN 3\n', sz: 12 }, { t: 'CÔNG TY DỊCH VỤ SỬA CHỮA\nCÁC NHÀ MÁY ĐIỆN EVNGENCO3\n', b: true, sz: 12 }, { t: '\nSố: ………/BC-EPS', sz: 13 }],
      [{ t: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\n', b: true, sz: 12 }, { t: 'Độc lập - Tự do - Hạnh phúc\n\n', b: true, sz: 13 }, { t: dateLine, i: true }]);
    const span = one ? (DK[0].endsWith('c1') ? `(Ca ngày: từ 07h00 đến 19h00 ngày ${dmy(date)})` : `(Ca đêm: từ 19h00 ngày ${dmy(date)} đến 07h00 ngày ${dmy(nd)})`) : `(Từ ${from} ngày ${dmy(date)} đến 07h00 ngày ${dmy(nd)})`;
  b += P(one ? 'BÁO CÁO CA TRỰC' : 'BÁO CÁO', { al: 'center', b: true, sz: 14, before: 240, after: 0 }) + P('Về việc tình hình vận hành, bảo vệ an ninh, AT-VSLĐ, PCCN', { al: 'center', b: true, after: 0 }) + P(`trong thời gian nghỉ ${cfg.title}`, { al: 'center', b: true, after: 240 });
    b += P(`Thực hiện theo văn bản số ${cfg.ref || '……………'} về việc đảm bảo cung cấp điện trong thời gian nghỉ ${cfg.title}, Công ty Dịch vụ Sửa chữa các Nhà máy điện EVNGENCO3 (Công ty EPS) kính báo cáo Tổng Công ty Phát điện 3 tình hình thực hiện công tác vận hành, sự cố, bảo vệ an ninh, an toàn lao động, phòng chống cháy nổ trong thời gian nghỉ ${cfg.title} tại Công ty EPS ngày ${dmy(date)} như sau:`, { first: 567, after: 120 });
    const det = P('2. Chi tiết bất thường, sự cố: (chỉ nêu khi có bất thường, sự cố thiết bị, mất an ninh hay xảy ra vi phạm AT-VSLĐ, ATGT, TNGT, PCCN)', { i: true, ind: 284, before: 120 });
    b += P('I. Các đơn vị nhiệt điện', { b: true, keep: true }) + P('1. Tình hình chung', { b: true, i: true, ind: 284, keep: true }) + plantTable(PLANTS.filter(p => !p.other)) + det + lines(incs.concat(atvs));
    b += P('II. Các nhà máy điện khác', { b: true, keep: true, before: 120 }) + P('1. Tình hình chung', { b: true, i: true, ind: 284, keep: true }) + plantTable(PLANTS.filter(p => p.other)) + det + P('- Không có.', { ind: 567 });
    b += P('', { after: 120 }) + T([[{ t: [{ t: 'Nơi nhận:\n', b: true, i: true, sz: 12 }, { t: '- Ban AT, KT-SX/EVNGENCO3;\n- Ban GĐ/EPS;\n- Các PXSC;\n- Lưu: KT-AT.', sz: 11 }], va: 'top' }, { t: [{ t: 'PHÒNG KỸ THUẬT – AN TOÀN/EPS', b: true }], al: 'center', va: 'top' }]], pw([50, 50]), { noBorder: true });
    return W.doc(b, { landscape: true, m: { t: 993, b: 851, l: 1418, r: 1134 } });
  }
  b += hdr([{ t: 'CÔNG TY DỊCH VỤ SỬA CHỮA\nCÁC NHÀ MÁY ĐIỆN EVNGENCO3\n', sz: 12 }, { t: PXO ? PXI[PXO].name.toUpperCase() : 'CÁC ĐƠN VỊ', b: true, sz: 12 }],
    [{ t: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM\n', b: true, sz: 12 }, { t: 'Độc lập - Tự do - Hạnh phúc\n\n', b: true, sz: 13 }, { t: dateLine, i: true }]);
  const span = one ? (DK[0].endsWith('c1') ? `(Ca ngày: từ 07h00 đến 19h00 ngày ${dmy(date)})` : `(Ca đêm: từ 19h00 ngày ${dmy(date)} đến 07h00 ngày ${dmy(nd)})`) : `(Từ ${from} ngày ${dmy(date)} đến 07h00 ngày ${dmy(nd)})`;
  b += P(one ? 'BÁO CÁO CA TRỰC' : 'BÁO CÁO', { al: 'center', b: true, sz: 14, before: 240, after: 0 }) + P('Về tình hình bảo vệ an toàn, AT-VSLĐ, PCCN, sửa chữa và vận hành', { al: 'center', b: true, after: 0 }) + P(`dịp nghỉ ${cfg.title}`, { al: 'center', b: true, after: 0 }) + P(span, { al: 'center', i: true, after: 240 });
  const myPl = PXO ? PLANTS.filter(p => p.a === PXI[PXO].area) : PLANTS; let sn = 0; const sec = t => `${++sn}. ${t}`;
  if (myPl.length) b += P(sec('Tình hình chung:'), { b: true, keep: true }) + plantTable(myPl);
  b += P(sec('Chi tiết bất thường, sự cố: (chỉ nêu khi có bất thường, sự cố thiết bị)'), { b: true, before: 120 }) + lines(incs);
  b += P(sec('Chi tiết AT-VSLĐ, PCCN, ATGT-TNGT (chỉ nêu khi xảy ra vi phạm AT-VSLĐ, ATGT, TNGT PCCN)'), { b: true, before: 120 });
  const ok = atvs.length ? 'Xem ghi nhận bên dưới' : 'Đảm bảo';
  b += P('a. Tình hình AT-VSLĐ', { b: true, i: true, ind: 284 }) + P(`- Thiết bị: ${ok}`, { ind: 567 }) + P(`- Con người: ${ok}`, { ind: 567 }) + P(`- Biện pháp đã xử lý, giải quyết (nếu có): ${atvs.length ? '' : 'Không'}`, { ind: 567 }) + (atvs.length ? lines(atvs) : '');
  b += P('b. Tình hình PCCN', { b: true, i: true, ind: 284 }) + P('- Thiết bị: Đảm bảo', { ind: 567 }) + P('- Con người: Đảm bảo', { ind: 567 }) + P('- Biện pháp đã xử lý, giải quyết (nếu có): Không', { ind: 567 });
  b += P('c. Tình hình ATGT-TNGT', { b: true, i: true, ind: 284 }) + P('- Số vụ tai nạn giao thông xảy ra (nếu có): Không có', { ind: 567 });
  b += P(sec('Các công tác trong ca trực:'), { b: true, before: 120, keep: true });
  const rows = [['Stt', 'Nội dung công tác', 'Vị trí', 'Đang thực hiện', 'Hoàn thành', 'Ghi chú'].map(t => ({ t, b: true, al: 'center', fill: 'F2F2F2' }))];
  const secs = PXO ? repSections(units).filter(x => x.src.some(([id]) => id === PXO)).map(x => ({ h: x.h.replace('02 PXSC VT', PXI[PXO].name), src: x.src.filter(([id]) => id === PXO) })) : repSections(units);
  secs.forEach(sec => {
    const items = []; sec.src.forEach(([id, g]) => DK.flatMap(k => repOf(units[id], k).works || []).forEach(w => { if (!w.t) return; if (g != null && (w.g || 0) !== g) return; items.push(w); }));
    rows.push([{ t: sec.h, b: true, span: 6, fill: 'FAFAFA' }]);
    if (!items.length) rows.push([{ t: '', al: 'center' }, { t: 'Không có công tác phát sinh', i: true }, '', '', '', '']);
    items.forEach((w, i) => rows.push([{ t: String(i + 1), al: 'center' }, w.t, { t: w.loc || '', al: 'center' }, { t: w.st === 'run' ? 'X' : '', al: 'center' }, { t: w.st === 'run' ? '' : 'X', al: 'center' }, w.note || '']));
  });
  b += T(rows, pw([5, 46, 13, 9, 9, 18]), { head: 1, sz: 12 });
  b += P('', { after: 120 }) + T([[{ t: [{ t: 'Nơi nhận:\n', b: true, i: true, sz: 12 }, { t: PXO ? '- Lãnh đạo Phân xưởng;\n- Phòng KT-AT (để tổng hợp);\n- Lưu: PX.' : '- Ban Lãnh đạo;\n- Các Phòng/ Phân xưởng;\n- Lưu: P.KT-AT.', sz: 11 }], va: 'top' }, { t: [{ t: 'Người báo cáo', b: true }], al: 'center', va: 'top' }]], pw([50, 50]), { noBorder: true });
  return W.doc(b, { landscape: true, m: { t: 1440, b: 1134, l: 1440, r: 1440 } });
}

if (typeof module !== 'undefined') module.exports = { buildSumDoc, sumCharts, sumData, repStats, DW, DH, buildPL01, PL_DEST, LUNAR, lunarText, amNote, isTetHol, extNameHits, unitStates, unitStrings, shiftKeys, dayKeys, PLANTS, PFIELDS, plantVal, repOf, buildRepDoc, repSections, optGroup, otHours, shiftOt, fh, buildPRJ, prjOn, buildPX, outsideRows, PX, PXI, toStaff, defaultUnit, normUnit, dutyMap, otRows, checkUnit, buildDK01, buildDK02, buildDK03, buildDK06, buildOT, rkey, caList };
