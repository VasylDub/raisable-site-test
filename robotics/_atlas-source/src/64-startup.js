/* ---------- Startup: what it takes to build a company in each layer ---------- */
const SV = [['map', 'Карта', 'Map'], ['money', 'Бюджет', 'Budget'], ['buy', 'Де купувати', 'Where to buy'], ['sell', 'Кому продавати', 'Who to sell to'], ['fund', 'Інвестори', 'Investors'], ['rivals', 'Хто вже є', 'Who is there']];
const CATS = { ...Object.fromEntries(CATALOG.map(i => [i.id, i])), ...REF }, LN = i => X(LAYERS[i].n), usd = v => '$' + num(v, 0);
const big = v => v >= 9.95e5 ? '$' + num(v / 1e6, v >= 9.95e6 ? 1 : 2) + L(' млн', 'M') : v >= 1e4 ? '$' + num(v / 1e3, 0) + L(' тис.', 'k') : usd(v);
const li = q => `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(q)}`;

/* ---------- money ---------- */
/* a row: k P pay | O running | C equipment | D deposit, n name, a first month, b last month (0 = to the end), q quantity, r price, c catalogue id */
/* who can work outside the US: code anywhere, hands only next to the lab, the rest stays with customers and investors */
const roleOf = (l, en) => /Founders|CEO|co-founders|Enterprise sales|Field engineer/.test(en) || (l === 13 && /Integration/.test(en)) ? 'stay' : /Electronics/.test(en) ? 'board' : /Mechanical|Mechatronics|echnician|Operators|lead|artist/.test(en) ? 'hands' : 'code';
const isLab = en => /Workshop rent|Space, sq ft|Property costs|Utilities and|deposit|Coworking/i.test(en), heads = o => o.q >= 100 ? o.q / 160 : o.q;
function rows(l, place = S.place) {
  const ed = S.own[l] || {}, out = place === 'out', lab = out && !OUT.keep.includes(l), fix = o => Object.assign(o, ed[o.i]);
  const a = BUDGET[l].rows.map((r, i) => { const en = r[1][1], o = fix({ k: r[0], n: r[1], a: r[2], b: r[3], q: r[4], r: r[5], c: r[6], i }); if (o.k === 'P') o.role = roleOf(l, en); else if (isLab(en)) o.lab = en; return o; });
  if (!out) return a;
  const stay = a.filter(o => o.role === 'stay' && !/Field/.test(o.n[1])).reduce((s, o) => s + heads(o), 0), sq = a.find(o => /sq ft/.test(o.lab)), add = [];
  for (const o of a) {
    if (o.role && o.role !== 'stay') { o.out = 1; o.r = +(o.r * OUT.pay[o.role]).toFixed(o.q >= 100 ? 2 : 0); o.c = { code: 'oCode', board: 'oBoard', hands: 'oHands' }[o.role]; }
    else if (/Coworking/.test(o.lab)) { const n = Math.max(0, o.q - stay); o.q = o.q - n; add.push(fix({ k: 'O', n: ['Місця в коворкінгу за кордоном', 'Coworking desks abroad'], a: 1, b: 0, q: n, r: OUT.desk, c: 'oDesk', i: 'desk', lab: 'x', out: 1 })); }
    else if (o.lab && lab) { o.out = 1; if (/sq ft/.test(o.lab)) { o.r = OUT.lab; o.c = 'oLab'; } else o.r = /deposit/i.test(o.lab) ? Math.ceil(sq.q * OUT.lab * 3 / 100) * 100 : Math.round(o.r * OUT.util); }
  }
  const P = a.filter(o => o.out && o.k === 'P'), qm = Array.from({ length: 18 }, (_, i) => P.reduce((s, o) => s + (i + 1 >= o.a && (!o.b || i < o.b) ? heads(o) : 0), 0)), sh = OUT.ship[l], bs = OUT.base[l];
  if (lab && sq) add.push(fix({ k: 'O', n: ['Місця в коворкінгу в США', 'Coworking desks in the US'], a: 1, b: 0, q: stay, r: OUT.deskUS, i: 'desk', lab: 'x' }));
  if (bs) add.push(fix({ k: 'O', n: ['Складання для пілота в США, кв. футів', 'Pilot assembly space in the US, sq ft'], a: bs[0], b: 0, q: bs[1], r: OUT.labUS, c: 'rent', i: 'base', lab: 'x' }));
  add.push({ k: 'O', n: ['Сервіс найму за кордоном, людей', 'Hiring service abroad, people'], a: Math.max(1, qm.findIndex(Boolean) + 1), b: 0, q: Math.max(...qm.slice(0, S.hz)), qm, r: OUT.hire, c: 'oHire', i: 'hire', x: 1 });
  add.push(fix({ k: 'O', n: ['Поїздки між командами', 'Trips between the teams'], a: 1, b: 0, q: 1, r: lab && sq ? 2500 : 1500, i: 'trip', x: 1 }));
  if (sh) add.push(fix({ k: 'O', n: ['Доставка прототипів у США', 'Freight for prototypes to the US'], a: sh[0], b: sh[0], q: 1, r: sh[1], i: 'ship', x: 1 }));
  add.push(fix({ k: 'O', n: ['Юристи: договори й права на розробку за кордоном', 'Lawyers: contracts and IP abroad'], a: 1, b: 1, q: 1, r: OUT.law, i: 'law', x: 1 }));
  return [...a, ...add];
}
function money(l, place = S.place) {
  const hz = S.hz, m = Array.from({ length: hz }, () => ({ P: 0, O: 0, C: 0, D: 0 })), rs = rows(l, place);
  for (const r of rs) { const e = Math.min(hz, r.b || hz); r.sum = 0; for (let i = r.a - 1; i < e; i++) { const v = (r.qm ? r.qm[i] : r.q) * r.r * (r.k === 'P' ? 1.22 : 1); m[i][r.k] += v; r.sum += v; } }
  const t = k => m.reduce((a, x) => a + x[k], 0), P = t('P'), O = t('O'), C = t('C'), D = t('D'), res = (P + O + C) * .15; let cum = 0;
  for (const x of m) { x.t = x.P + x.O + x.C + x.D; x.cum = cum += x.t; }
  return { m, rs, P, O, C, D, res, all: cum, need: cum + res, burn: (P + O) / hz };
}
/* the same budget twice, line by line: everything in the US and with R&D outside */
const pct = v => `${v < 0 ? '−' : '+'}${Math.abs(Math.round(v * 100))}%`, less = l => { const u = money(l, 'us').need, o = money(l, 'out').need; return { u, o, d: u - o, p: (o - u) / u }; };
const names = a => { const m = new Map(); for (const o of a) { const k = X(o.n).replace(/, (годин|hours)$/, ''); m.set(k, (m.get(k) || 0) + heads(o)); } return [...m].map(([n, q]) => n + (Math.round(q) > 1 ? ` (${Math.round(q)})` : '')).join(', '); };
function cmpView(l) {
  const u = money(l, 'us'), o = money(l, 'out'), add = (d, f) => d.rs.filter(f).reduce((s, r) => s + r.sum, 0), act = r => r.k === 'P' && r.a <= S.hz, mv = o.rs.filter(r => r.out && act(r)), st = o.rs.filter(r => !r.out && act(r)), keep = OUT.keep.includes(l), sq = o.rs.find(r => /sq ft/.test(r.lab)), ds = o.rs.find(r => r.i === 'desk'), w = less(l);
  const mvU = add(u, r => r.role && r.role !== 'stay'), mvO = add(o, r => r.out && r.k === 'P'), stU = add(u, r => r.role === 'stay'), lbU = add(u, r => r.lab), lbO = add(o, r => r.lab), xO = add(o, r => r.x);
  const row = (n, why, a, b, c = '') => `<tr${c ? ` class="${c}"` : ''}><th>${n}${why ? `<small>${why}</small>` : ''}</th><td>${a ? big(a) : '0'}</td><td>${big(b)}</td></tr>`;
  const labWhy = keep ? L('Лишається в США: роботи працюють у клієнтів тут.', 'Stays in the US: the robots work at customers here.') : sq ? L(`${num(sq.q, 0)} кв. футів за кордоном і ${ds.q} місця в коворкінгу в США.`, `${num(sq.q, 0)} sq ft abroad and ${ds.q} coworking desks in the US.`) + (OUT.base[l] ? L(' З 7-го місяця ще площа в США, де складають візки для пілота.', ' From month 7 there is also space in the US to assemble the pilot vehicles.') : '') : L(`${ds.q} місця в коворкінгу за кордоном, решта в США.`, `${ds.q} coworking desks abroad, the rest in the US.`);
  const lost = [
    [L('Гранти SBIR і STTR', 'SBIR and STTR grants'), L('Усі дослідження за ними мають іти в США.', 'All the research they pay for has to be done in the US.'), 'https://seedfund.nsf.gov/solicitation-eligibility/', 'NSF'],
    [L('Податки', 'Taxes'), L('Розробку в США можна списати одразу, а закордонну за 15 років.', 'R&D done in the US can be deducted at once, R&D done abroad over 15 years.'), 'https://taxnews.ey.com/news/2025-1914-irs-issues-guidance-on-obbba-elections-and-method-changes-for-research-or-experimental-expenditures', 'EY'],
    ...(OUT.mobile.includes(l) ? [[L('Продаж мобільних роботів', 'Selling mobile robots'), L('З 28 липня 2026 року нові моделі, важчі за 2 кг, без дозволу FCC не продати, а зробленим за кордоном його не дають. Складати треба у США, і понад 65% вартості деталей мають бути американські. Винятки дають окремо.', 'Since 28 July 2026 a new model over 2 kg made abroad gets no FCC approval, so it cannot be sold. It has to be built in the US, with more than 65% of the parts cost from the US. Exceptions are granted case by case.'), 'https://www.mofo.com/resources/insights/260903-foreign-produced-technology-in-the-crosshairs', 'Morrison Foerster']] : [])];
  return `<section class="cmp"><h2>${w.d > 0 ? L(`R&D за межами США дешевше на ${big(w.d)}`, `R&D outside the US costs ${big(w.d)} less`) : L('R&D за межами США тут не дешевше', 'R&D outside the US is not cheaper here')}</h2>
    <table class="cm"><thead><tr><th>${L(`За ${S.hz} місяців`, `Over ${S.hz} months`)}</th><th>${L('Усе в США', 'All in the US')}</th><th>${L('R&D за межами США', 'R&D outside the US')}</th></tr></thead><tbody>
    ${row(L('Працюють за кордоном', 'Work abroad'), names(mv), mvU, mvO)}
    ${row(sq ? L('Лабораторія й офіс', 'Lab and office') : L('Офіс', 'Office'), labWhy, lbU, lbO)}
    ${row(L('Лишаються в США', 'Stay in the US'), names(st), stU, stU)}
    ${row(L('Додаткові витрати', 'Extra costs'), L(`Сервіс найму, поїздки${OUT.ship[l] ? ', доставка прототипів' : ''}, юристи.`, `Hiring service, trips${OUT.ship[l] ? ', freight for prototypes' : ''}, lawyers.`), 0, xO)}
    ${row(L('Решта й резерв', 'The rest and the reserve'), L('Обладнання, хмара, програми, 15% запасу.', 'Equipment, cloud, tools, a 15% reserve.'), u.need - mvU - lbU - stU, o.need - mvO - lbO - stU - xO)}
    ${row(L('Разом', 'Total'), '', u.need, o.need, 'sum')}</tbody></table>
    <h3>${L('Що при цьому втрачаєш', 'What you give up')}</h3><ul class="lose">${lost.map(x => `<li><b>${x[0]}</b><p>${x[1]} ${src(x[2], x[3])}</p></li>`).join('')}</ul></section>`;
}
/* the rule behind the numbers, once for all layers */
function outRule() {
  return `<section class="rule"><h2>${L('Хто може працювати за межами США', 'Who can work outside the US')}</h2><div class="three who3">
    <article><h3>${L('Ті, хто пише код', 'People who write code')}</h3><p>${L('Програмісти роботів, інженери з навчання моделей, симуляції та хмари. Їм потрібні ноутбук і сервери, тож місце не важливе.', 'Robotics software, robot learning, simulation and cloud engineers. They need a laptop and servers, so the place does not matter.')}</p></article>
    <article><h3>${L('Ті, хто працює із залізом, разом із лабораторією', 'People who work with hardware, together with the lab')}</h3><p>${L('Механіки, електронники, техніки й оператори мають бути поруч із роботом. Тому переїжджає вся майстерня з обладнанням.', 'Mechanical and electronics engineers, technicians and operators have to be next to the robot. So the whole workshop moves with the equipment.')}</p></article>
    <article><h3>${L('Лишаються в США', 'Those who stay in the US')}</h3><p>${L('Засновники, продавець та інженер у клієнта: тут інвестори, покупці й самі об’єкти. В інспекції та інтеграції лишається і майстерня.', 'Founders, sales and the engineer at the customer: investors, buyers and sites are here. In inspection and integration the workshop stays too.')}</p></article></div></section>`;
}
/* where every pay number comes from, and why the same person costs less elsewhere */
const RSRC = { code: ['rs', 'oCode'], board: ['ee', 'oBoard'], hands: ['usHands', 'oHands'] }, ONCOST = 1.22;
const RSHOW = ['Robotics software engineer', 'Robot learning engineer', 'Electronics engineer', 'Mechanical engineer', 'Technician, hours', 'Operators who show the robot tasks'];
function rateRows(l) {
  const m = new Map();
  for (const i of l ? [l] : Object.keys(BUDGET)) for (const r of BUDGET[i].rows) if (r[0] === 'P') {
    const en = r[1][1], role = roleOf(+i, en), k = role === 'stay' ? 'stay' : en, o = m.get(k) || m.set(k, { role, names: new Map(), lo: r[5], hi: r[5], hour: r[4] >= 100, c: r[6] }).get(k);
    o.names.set(en, r[1]); o.lo = Math.min(o.lo, r[5]); o.hi = Math.max(o.hi, r[5]);
  }
  const a = [...m].filter(([k]) => l || k === 'stay' || RSHOW.includes(k)), at = k => k === 'stay' ? 99 : (RSHOW.indexOf(k) + 1 || 50);
  return a.sort((x, y) => at(x[0]) - at(y[0])).map(x => x[1]);
}
function ratesView(l = 0) {
  const c = CATS, span = (o, f) => { const p = v => o.hour ? '$' + (v * f).toFixed(2).replace('.', L(',', '.')) : usd(Math.round(v * f / 10) * 10); return o.lo === o.hi ? p(o.lo) : `${p(o.lo)}–${p(o.hi).slice(1)}`; };
  const row = (n, why, us, out, sh) => `<tr><th>${n}${why ? `<small>${why}</small>` : ''}</th><td>${us}</td><td>${out}<small>${sh}</small></td></tr>`;
  const rs = rateRows(l), lab = BUDGET[l || 9].rows.some(r => /sq ft/.test(r[1][1])) && !OUT.keep.includes(l), out = rs.filter(o => o.role !== 'stay');
  const per = o => o.hour ? L('за годину', 'per hour') : L('на місяць', 'per month'), nm = o => [...o.names.values()].map(n => X(n).replace(/, (годин|hours)$/, '')).join(', ');
  const cut = v => `−${Math.round((1 - v) * 100)}%`, same = L('без змін', 'no change');
  const body = rs.map(o => o.role === 'stay'
    ? row(l ? nm(o) : L('Засновники, продавець, інженер у клієнта', 'Founders, sales, engineer at the customer'), L('На місяць. Лишаються в США.', 'Per month. They stay in the US.'), span(o, 1), span(o, 1), same)
    : row(nm(o), `${per(o).replace(/^./, q => q.toUpperCase())}. ${o.c ? src(c[o.c].src, c[o.c].maker) : L('Ставка США: оцінка', 'US rate: estimate')}, ${src(c[RSRC[o.role][1]].src, c[RSRC[o.role][1]].maker)}`, span(o, 1), span(o, OUT.pay[o.role]), cut(OUT.pay[o.role]))).join('')
    + (lab ? row(L('Майстерня, кв. фут', 'Workshop, sq ft'), `${L('На місяць', 'Per month')}. ${src(c.rent.src, c.rent.maker)}, ${src(c.oLab.src, c.oLab.maker)}`, '$' + num(2.71, 2), '$' + num(OUT.lab, 2), cut(OUT.lab / 2.71)) : '');
  /* one person, all in */
  const us = 12333, pl = Math.round(us * OUT.pay.code), U = Math.round(us * ONCOST), W = Math.round(pl * ONCOST + OUT.hire), tot = l ? [less(l).p] : Object.keys(LAYERS).map(i => less(+i).p), lo = Math.round(Math.max(...tot) * -100), hi = Math.round(Math.min(...tot) * -100), top = OUT.range.at(-1)[1];
  return `<section class="rates" id="rates"><h2>${L('Як ми рахуємо ставки R&D', 'How we count R&D rates')}</h2>
    <p class="lead">${L('За межами США беремо ціни Польщі: вона посередині між Індією та Великою Британією. Та сама людина там коштує на 43–62% менше, бо нижчі зарплати на ринку.', 'Outside the US we use prices from Poland, which sits in the middle between India and the UK. The same person costs 43–62% less there, because market pay is lower.')}</p>
    <table class="cm rt"><thead><tr><th>${L('Хто або що', 'Who or what')}</th><th>${L('У США', 'In the US')}</th><th>${L('За межами США', 'Outside the US')}</th></tr></thead><tbody>${body}</tbody></table>
    <div class="three who3"><article><h3>${L('Чому ставка нижча', 'Why the rate is lower')}</h3><p>${L(`Старший програміст роботів у Варшаві отримує $84 900 на рік, у США беремо $148 000. Розробник електроніки: $47 700 проти $125 000. Для механіків, техніків та операторів узяли вартість години праці в промисловості: €18,20 проти $48,92 (${src(c.usHands.src, c.usHands.maker)}). Податки тут ні до чого: в обох випадках додаємо 22%.`, `A senior robotics programmer earns $84,900 a year in Warsaw, and for the US we use $148,000. An embedded developer: $47,700 against $125,000. For mechanical engineers, technicians and operators we took the cost of an hour of work in industry: €18.20 against $48.92 (${src(c.usHands.src, c.usHands.maker)}). Taxes are not the reason: we add 22% in both cases.`)}</p></article>
    <article><h3>${L('Приклад: програміст роботів', 'Example: a robotics programmer')}</h3><p>${L(`У США ${usd(us)} зарплати і 22% податків та соцпакета, разом ${usd(U)} на місяць. У Польщі ${usd(pl)}, ті самі 22% і ${usd(OUT.hire)} за сервіс найму, разом ${usd(W)}. Різниця ${usd(U - W)} на місяць, або ${Math.round((1 - W / U) * 100)}%.`, `In the US ${usd(us)} of pay plus 22% for taxes and benefits, ${usd(U)} a month in total. In Poland ${usd(pl)}, the same 22% and ${usd(OUT.hire)} for a hiring service, ${usd(W)} in total. The difference is ${usd(U - W)} a month, or ${Math.round((1 - W / U) * 100)}%.`)}</p></article>
    <article><h3>${L('Чому весь бюджет дешевшає менше', 'Why the whole budget drops less')}</h3><p>${L(`Засновники, продажі, обладнання і хмара коштують однаково всюди. До того ж додаються сервіс найму, поїздки, юристи й доставка прототипів. Тому за ${S.hz} місяців ${l ? `бюджет цього шару менший на ${hi}%` : `бюджет менший на ${lo}–${hi}%, залежно від шару`}.`, `Founders, sales, equipment and cloud cost the same everywhere. A hiring service, trips, lawyers and freight for prototypes come on top. So over ${S.hz} months ${l ? `the budget of this layer is ${hi}% lower` : `the budget is ${lo}–${hi}% lower, depending on the layer`}.`)}</p></article></div>
    ${l ? `<p class="mut sm" style="margin-top:18px">${L('Ставки для всіх шарів і порівняння країн', 'Rates for all layers and a comparison of countries')}: <a href="#startup" data-a="torates">${L('бюджет стартапу', 'startup budget')}</a></p>` : `<div class="pays"><div><h3>${L('Розробник електроніки в інших країнах, США = 100%', 'An embedded developer in other countries, US = 100%')}</h3><ul>${OUT.range.map(([n, v]) => `<li${v === 38 ? ' class="on"' : ''}><span>${X(n)}</span><i style="--w:${v / top * 100}%"></i><b>${v}%</b></li>`).join('')}</ul></div>
    <p>${L('Обереш Індію, буде ще дешевше, Велику Британію чи Німеччину, дорожче. Це орієнтир для плану: перед наймом перевір зарплати у своєму місті.', 'India would be cheaper still, the UK or Germany more expensive. Treat it as a guide for planning, and check pay in your city before you hire.')} ${src('https://survey.stackoverflow.co/2025/work', 'Stack Overflow')}</p></div>`}</section>`;
}
/* a line under the switch that leads to the rates */
const ratesLink = () => `<button class="lnk rl" data-a="rates">${L('Як ми рахуємо ставки', 'How we count the rates')}</button>`;
const KIND = { P: ['Команда', 'Team'], O: ['Щомісячні витрати', 'Running costs'], C: ['Обладнання', 'Equipment'], D: ['Депозит', 'Deposit'] };
const colW = () => desk() ? Math.min(610, (document.documentElement.clientWidth - 92) * .53) : CW();
function moneyChart(d) {
  const W = colW(), HH = 250, l = 54, b = 26, t = 12, n = d.m.length, top = Math.max(...d.m.map(x => x.t)), step = [2e4, 5e4, 1e5, 2e5, 5e5, 1e6, 2e6].find(s => top / s <= 4.2) || 5e6, mx = Math.ceil(top / step) * step, y = v => t + (HH - t - b) * (1 - v / mx), bw = (W - l) / n;
  let g = ''; for (let v = 0; v <= mx; v += step) g += `<line x1="${l}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text x="${l - 8}" y="${y(v) + 4}" text-anchor="end">${v ? num(v / 1e3, 0) + L(' тис.', 'k') : 0}</text>`;
  const cols = d.m.map((x, i) => { let base = 0; const w = Math.min(34, bw - 8), X0 = l + i * bw + (bw - w) / 2; const seg = ['P', 'O', 'C', 'D'].filter(k => x[k] > 0).map(k => { const y1 = y(base), y0 = y(base += x[k]); return `<rect class="k${k}" x="${X0}" y="${y0}" width="${w}" height="${Math.max(1, y1 - y0 - 2)}"/>`; }).join('');
    return `<g class="col" tabindex="0" data-tip="${esc(`${L('Місяць', 'Month')} ${i + 1}|${['P', 'O', 'C', 'D'].filter(k => x[k] > 0).map(k => `${T(KIND[k])}: ${usd(x[k])}`).join('|')}|${L('Разом із початку', 'Total so far')}: ${usd(x.cum)}`)}"><rect class="hit" x="${l + i * bw}" y="${t}" width="${bw}" height="${HH - t - b}"/>${seg}<text x="${X0 + w / 2}" y="${HH - 8}" text-anchor="middle">${i + 1}</text></g>`; }).join('');
  return `<div class="mchart"><div class="mkey" style="margin:0 0 10px">${['P', 'O', 'C', 'D'].filter(k => d[k] > 0).map(k => `<span><b class="sw k${k}"></b>${X(KIND[k])}</span>`).join('')}</div><svg width="${W}" height="${HH}" viewBox="0 0 ${W} ${HH}" role="img" aria-label="${L('Витрати за місяцями', 'Spending by month')}">${g}${cols}</svg><div class="tip" hidden></div></div>`;
}
function moneyView(l) {
  const b = BUDGET[l], d = money(l), ed = S.own[l] && Object.keys(S.own[l]).length;
  const tb = k => { const a = d.rs.filter(r => r.k === k); if (!a.length) return ''; const open = S.openK.includes(k);
    return `<section class="acc"><button data-a="fold" data-v="${k}" aria-expanded="${open}"><b>${X(KIND[k])}</b><span data-t="${k}">${big(d[k])}</span></button>${open ? `<ul class="bud">${a.map(r => { const c = r.c && CATS[r.c], once = r.b === r.a; return `<li><div><b>${X(r.n)}${r.out ? ` <em class="badge">${L('за межами США', 'outside the US')}</em>` : ''}</b><span class="mut sm">${once ? L(`місяць ${r.a}`, `month ${r.a}`) : L(`місяці ${r.a}–${Math.min(S.hz, r.b || S.hz)}`, `months ${r.a}–${Math.min(S.hz, r.b || S.hz)}`)}${c ? `. ${src(c.src || c.buy, esc(c.maker))}` : `. ${L('Оцінка', 'Estimate')}`}</span></div><label><input type="number" min="0" step="any" inputmode="decimal" id="q${r.i}" data-r="${r.i}" data-f="q" value="${r.q}" ${r.qm ? 'disabled' : ''} aria-label="${L('Кількість', 'Quantity')}: ${X(r.n)}"></label><i>×</i><label><input type="number" min="0" step="any" inputmode="decimal" id="r${r.i}" data-r="${r.i}" data-f="r" value="${r.r}" ${r.out && r.k === 'P' ? 'disabled' : ''} aria-label="${L('Ціна', 'Price')}: ${X(r.n)}"></label><output data-s="${r.i}">${usd(r.sum)}</output></li>`; }).join('')}</ul>` : ''}</section>`; };
  return `<div class="two money"><div><p class="lead" style="margin-top:0">${X(b.s)}</p>
    <div class="ctl">${segHz()}${segPlace()}${ratesLink()}</div>
    <div id="mchart">${moneyChart(d)}</div>
    <ol class="mile">${b.mile.map(q => `<li><b>${X(q[0])}</b><span>${X(q[1])}</span></li>`).join('')}</ol></div>
    <aside><div id="kpi">${kpi(d)}</div></aside></div>
    ${S.place === 'out' ? cmpView(l) : ''}
    <div style="margin-top:34px"><h2>${L('З чого складається сума', 'What the sum is made of')}</h2><p class="mut" style="margin:8px 0 14px">${L('Відкрий групу й поміняй кількість або ціну, усе перерахується.', 'Open a group and change a quantity or a price, and everything is recalculated.')} <button class="lnk" id="undo" data-a="reset" data-v="${l}" ${ed ? '' : 'hidden'}>${L('Повернути початкові числа', 'Restore the original numbers')}</button></p>${['P', 'C', 'O', 'D'].map(tb).join('')}
    <p class="mut sm" style="margin-top:14px">${L('Зарплати це середня базова ставка в США. У районі Сан-Франциско закладай на 25% більше, і сильні люди чекають ще й на частку в компанії. До зарплат додано 22% податків і соцпакета. Резерв 15% рахується від усіх витрат, крім депозиту. Рядки з назвою продавця мають ціну з каталогу, рядки «Оцінка» це припущення, його варто уточнити комерційною пропозицією.', 'Pay is the average US base salary. In the Bay Area plan for 25% more, and strong people also expect shares. Pay includes 22% for taxes and benefits. The 15% reserve is counted on all spending except the deposit. Rows naming a seller use a catalogue price. Rows marked “Estimate” are an assumption to be checked with a quote.')}</p></div>
    ${ratesView(l)}`;
}
const kpi = d => { const w = S.sl && S.place === 'out' ? less(S.sl) : null; return `<p class="mut">${L(`Щоб прожити ${S.hz} місяців, потрібно`, `To run for ${S.hz} months you need`)}</p><p class="sum">${big(d.need)}</p>${w ? `<p class="vs">${L(`Усе в США коштувало б ${big(w.u)}`, `All in the US would cost ${big(w.u)}`)} <b>${pct(w.p)}</b></p>` : ''}
  <dl class="kpi">${[['P', d.P], ['O', d.O], ['C', d.C], ['D', d.D]].filter(x => x[1]).map(([k, v]) => `<div><dt><b class="sw k${k}"></b>${X(KIND[k])}</dt><dd>${big(v)}</dd></div>`).join('')}<div><dt>${L('Резерв 15%', '15% reserve')}</dt><dd>${big(d.res)}</dd></div></dl>
  <p>${L(`OPEX у середньому ${big(d.burn)} на місяць, CAPEX ${big(d.C)} за весь час.`, `OPEX averages ${big(d.burn)} a month, CAPEX is ${big(d.C)} over the whole period.`)}</p>`; };

/* ---------- screens ---------- */
const segHz = () => `<div class="seg" role="group" aria-label="${L('Скільки місяців', 'How many months')}">${[6, 12, 18].map(m => `<button data-a="hz" data-v="${m}" aria-pressed="${S.hz === m}">${m} ${L('міс.', 'mo')}</button>`).join('')}</div>`;
const segPlace = () => `<div class="seg" role="group" aria-label="${L('Де працює команда', 'Where the team works')}"><button data-a="place" data-v="us" aria-pressed="${S.place === 'us'}">${L('Усе в США', 'All in the US')}</button><button data-a="place" data-v="out" aria-pressed="${S.place === 'out'}">${L('R&D за межами США', 'R&D outside the US')}</button></div>`;
const fundersOf = l => INVESTORS.filter(v => v.layers.includes(l)), rivalsOf = l => COMPANIES.filter(c => c[2] === l), goodsOf = l => CATALOG.filter(i => BUDGET[l].cats.includes(i.cat)), needOf = l => money(l).need;
/* one line under every tab, so the numbers are seen before the tab is opened */
const FACT = {
  map: () => L('уся схема', 'whole picture'), money: l => L(`${big(needOf(l))}, ${S.hz} міс.`, `${big(needOf(l))}, ${S.hz} mo`),
  buy: l => { const n = goodsOf(l).length; return `${n} ${L(plural(n, 'товар', 'товари', 'товарів'), 'products')}`; }, sell: l => { const n = SALES[l].sell.length; return `${n} ${L(plural(n, 'тип', 'типи', 'типів') + ' покупців', 'buyer types')}`; },
  fund: l => { const n = fundersOf(l).length; return `${n} ${L(plural(n, 'інвестор', 'інвестори', 'інвесторів'), n === 1 ? 'investor' : 'investors')}`; }, rivals: l => { const n = rivalsOf(l).length; return `${n} ${L(plural(n, 'компанія', 'компанії', 'компаній'), 'companies')}`; },
};
function startup() {
  const l = S.sl;
  if (!l) return stands() + `<div class="in">${overview()}</div>`;
  const V = { map: mapView, money: moneyView, buy: buyView, sell: sellView, fund: fundView, rivals: rivalsView }[S.sv];
  return `<div class="band"><div class="in" style="padding-bottom:0"><div class="sth"><img src="${layPic('l' + l)}" width="240" height="180" alt=""><div><h1>${L('Запустити стартап у шарі', 'Start a company in')} ${L('«', '“')}${LN(l)}${L('»', '”')}</h1><p class="lead">${X(LAYERS[l].d)}</p></div></div>
    <div class="svs six" data-keep="svs" role="group">${SV.map(v => `<button data-a="sv" data-v="${v[0]}" aria-pressed="${S.sv === v[0]}"><b>${L(v[1], v[2])}</b><small data-fact="${v[0]}">${FACT[v[0]](l)}</small></button>`).join('')}</div></div></div><div class="in" id="mdetail">${V(l)}</div>`;
}
/* the way in: 13 layers stand on columns, and a column is as tall as the money it takes. The scale is one for 6, 12 and 18 months */
const TALL = 4.7e6;
function stands() {
  const a = Object.keys(LAYERS).map(i => [+i, needOf(+i)]).sort((p, q) => p[1] - q[1]);
  return `<div class="band stands"><div class="in"><div class="sth0"><div><h1>${L('Скільки коштує запустити стартап', 'What it costs to start a company')}</h1><p class="lead">${L(`Обери шар і побачиш бюджет, де що купувати, кому продавати, хто інвестує і хто вже є на ринку. Колона показує, скільки грошей треба команді на ${S.hz} місяців, без виручки. Це оцінка.`, `Pick a layer to see the budget, where to buy, who to sell to, who invests and who is already there. The column shows how much money a team needs for ${S.hz} months with no revenue. This is an estimate.`)}</p></div><div class="ctl">${segHz()}${segPlace()}${ratesLink()}</div></div>
    <div class="peds">${a.map(([i, v]) => `<a class="ped" href="#startup-${i}" data-i="${i}" style="--h:${(v / TALL).toFixed(4)}"><img src="${layPic('l' + i)}" width="240" height="180" alt=""><i></i><b>${big(v)}</b><span>${LN(i)}</span></a>`).join('')}</div></div></div>`;
}
/* the columns grow and change places instead of jumping */
function regrow(fn) {
  const read = () => new Map([...document.querySelectorAll('.ped')].map(e => { const b = e.getBoundingClientRect(), c = e.querySelector('i').getBoundingClientRect(); return [e.dataset.i, [b.left, b.bottom, c.width, c.height]]; })), was = read();
  fn(); if (reduced || !was.size) return;
  const now = read(), o = { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' };
  for (const e of document.querySelectorAll('.ped')) { const p = was.get(e.dataset.i), q = now.get(e.dataset.i); if (!p || !q) continue; e.animate([{ transform: `translate(${p[0] - q[0]}px,${p[1] - q[1]}px)` }, { transform: 'none' }], o); e.querySelector('i').animate([{ width: p[2] + 'px', height: p[3] + 'px' }, { width: q[2] + 'px', height: q[3] + 'px' }], o); }
}
function overview() {
  const o = S.place === 'out';
  const a = Object.keys(LAYERS).map(i => ({ i: +i, d: money(+i), f: fundersOf(+i).length })).sort((x, y) => x.d.need - y.d.need);
  return `${leanDoor()}${o ? outRule() : ''}<h2>${L('Те саме в цифрах', 'The same in numbers')}</h2>
  <div class="scroll" data-keep="ov" tabindex="0"><table class="ov nums"><thead><tr><th>${L('Шар', 'Layer')}</th><th>${L('Разом із резервом', 'Total with reserve')}</th>${o ? `<th>${L('Проти США', 'Against the US')}</th>` : ''}<th>${L('Обладнання', 'Equipment')}</th><th>${L('На місяць', 'Per month')}</th><th>${L('До першої угоди', 'To the first sale')}</th><th>${L('Інвесторів', 'Investors')}</th></tr></thead><tbody>${a.map(({ i, d, f }) => `<tr><th><a href="#startup-${i}">${LN(i)}</a></th><td><b>${big(d.need)}</b></td>${o ? `<td>${pct(less(i).p)}</td>` : ''}<td>${big(d.C)}</td><td>${big(d.burn)}</td><td>${cyc(i)}</td><td><a href="#startup-${i}-fund">${f}</a></td></tr>`).join('')}</tbody></table></div>
  ${ratesView()}
  <a class="wide1" href="#investors"><img src="${layPic('n-investors')}" width="200" height="150" alt=""><span><b>${L('Хто дає гроші на такі стартапи', 'Who funds startups like these')}</b>${L(`${INVESTORS.length} інвесторів і шари, у які вони вкладають`, `${INVESTORS.length} investors and the layers they back`)}</span></a>`;
}
function rivalsView(l) {
  const a = rivalsOf(l);
  return `<h2>${L(`${a.length} компаній у цьому шарі`, `${a.length} companies in this layer`)}</h2><p class="lead">${L('Хтось із них конкурент, хтось партнер або перший клієнт. Дивись, що саме вони продають, і шукай проміжок між ними.', 'Some are competitors, some are partners or a first customer. Look at what exactly they sell and search for the space between them.')}</p>${tbl(COCOLS, a.map(coRow), 'co')}`;
}
