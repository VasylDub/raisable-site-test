/* ---------- Suppliers, companies, contracts ---------- */
/* a robot part -> the list of companies that make it */
const MKEY = { payload: 'eyes', gripper: 'hands', linear: 'rotary' }, mkey = k => MARKET[k] ? k : MARKET[MKEY[k]] ? MKEY[k] : null;
const suggest = (t, uk, en) => SITE ? `<button class="btn alt" data-a="suggest" data-v="${t}">${L(uk, en)}</button>` : '';
function marketCard(k, title, makers) {
  const m = mkey(k), c = PARTS[k] && C[PARTS[k].comp], names = makers || (c ? c.makers : m ? MARKET[m].rows.slice(0, 6).map(r => r.n) : []);
  if (!m && !names.length) return '';
  return `<section><h2>${title}</h2><div class="chips">${names.map(coChip).join('')}</div>${m ? `<div class="btns"><a class="btn" href="#companies-${m}">${X(MARKET[m].n)}: ${L('де купити', 'where to buy')} (${MARKET[m].rows.length})</a>${k === 'rotary' ? `<a class="btn alt" href="#companies-angle">${X(MARKET.angle.n)} (${MARKET.angle.rows.length})</a>` : ''}</div>` : ''}</section>`;
}
/* which senses a robot has: the sensor, where it sits, who makes it */
function senses() {
  return `<h2 style="margin-top:52px">${L('Які датчики треба роботу', 'Which sensors a robot needs')}</h2>${tbl([['Що робить', 'What it does', 22], ['Датчик', 'Sensor', 24], ['Де стоїть', 'Where it sits', 22], ['Хто робить', 'Who makes it']], SENSES.map(q => [`<b class="cob">${X(q.n)}</b>`, q.pc ? `<a href="#parts-${q.pc}">${X(q.d)}</a>` : X(q.d), X(q.at), `<div class="chips">${q.who.map(coChip).join('')}${q.mk ? `<a class="more" href="#companies-${q.mk}">${L('Усі', 'All')} ${MARKET[q.mk].rows.length}</a>` : ''}</div>`]))}`;
}
/* TDK: every sensor it sells for robots, where it already works and what has ended */
function tdkPage() {
  const money = i => i.price ? '$' + num(i.price, i.price < 100 ? 2 : 0) : L('За запитом', 'On request');
  return band(L('Датчики TDK для роботів', 'TDK sensors for robots'), L('Японська компанія робить п’ять із восьми чуттів робота: рівновагу, кут суглоба, звук, тепло й висоту. Чипи з відкритою ціною коштують від $2 до $23.', 'This Japanese company covers five of a robot’s eight senses: balance, joint angle, sound, heat and height. Chips with a public price cost $2 to $23.'),
    `${partChips()}<div class="btns"><a class="btn" href="#parts-encoder">${L('Датчик кута у 3D', 'Angle sensor in 3D')}</a><a class="btn alt" href="#parts-imu">${L('Датчик руху у 3D', 'Motion sensor in 3D')}</a><a class="btn alt" href="${TDK.contact}" target="_blank" rel="noopener">${L('Написати продавцям TDK', 'Write to TDK sales')}</a></div>`)
  + `<div class="in"><h2>${L('Що вони роблять і куди це ставлять', 'What they make and where it goes')}</h2>${tbl([['Датчик', 'Sensor', 18], ['Що робить', 'What it does', 31], ['Де в роботі', 'Where in the robot', 21], ['Ціна', 'Price', 17], ['Посилання', 'Links']], TDK.items.map(i => [`<b class="cob">${esc(i.n)}</b><p class="mut sm">${X(i.k)}, ${esc(i.brand)}</p>`, X(i.what), X(i.at), `<p class="big">${money(i)}</p>${i.pn ? `<p class="mut sm">${X(i.pn)}</p>` : ''}`, `<p class="lk">${i.buy ? src(i.buy, L('Купити', 'Buy')) : ''}${i.src !== i.buy ? src(i.src, L('Опис', 'Details')) : ''}</p>`]), 'tk')}
  <h2 style="margin-top:44px">${L('Де вони вже стоять', 'Where they already work')} <span class="cnt">${TDK.used.length}</span></h2>${tbl([['Робот або плата', 'Robot or board', 26], ['Що саме', 'What exactly', 50], ['Звідки це відомо', 'How we know']], TDK.used.map(u => [`<b class="cob">${X(u[0])}</b>`, X(u[1]), `<p class="mut sm">${YES(u[2])}${u[3] ? ', ' + date(u[3]) : ''}. ${src(u[4])}</p>`]))}
  <div class="two" style="margin-top:44px"><section class="stack"><h2>${L('Чого вже не замовляти', 'What not to design in')}</h2>${TDK.ended.map(e => `<div><b>${X(e[0])}</b><p>${X(e[1])} ${src(e[2])}</p></div>`).join('')}</section>
  <section class="stack"><h2>${L('Що сталося у 2026', 'What happened in 2026')}</h2>${TDK.news.map(n => `<div><p class="mut sm">${date(n[0])}</p><p>${X(n[1])} ${src(n[2])}</p></div>`).join('')}</section></div>
  <h2 style="margin-top:44px">${L('TDK ще й інвестує', 'TDK also invests')}</h2><p class="lead">${L('Фонд TDK Ventures вклав в Agility Robotics, ANYbotics, Starship та EdgeCortix. Інвестиція не означає, що всередині цих роботів датчики TDK.', 'TDK Ventures backed Agility Robotics, ANYbotics, Starship and EdgeCortix. An investment does not mean TDK sensors are inside those robots.')}</p><div class="btns"><a class="btn" href="#startup">${L('Хто ще інвестує в роботів', 'Who else invests in robots')}</a>${suggest('company', 'Додати виробника', 'Add a maker')}</div>
  <p class="mut sm" style="margin-top:18px">${L('Ціни перевірено 23 грудня 2026 в LCSC, без податку й доставки. Датчика дотику з власним артикулом у TDK ми не знайшли.', 'Prices checked 23 December 2026 at LCSC, without tax and shipping. We did not find a TDK touch sensor with its own part number.')}</p></div>`;
}

/* ---------- suppliers: twelve robots, then what startups buy ---------- */
const COLS = [['eyes', ['eyes', 'payload']], ['lidar', ['lidar']], ['compute', ['compute']], ['rotary', ['rotary', 'drive'], ['Суглоби, рушій', 'Joints, drive']], ['hands', ['hands', 'gripper'], ['Кисті, захват', 'Hands, gripper']], ['touch', ['touch']], ['imu', ['imu']], ['battery', ['battery']], ['shell', ['shell']], ['radio', ['radio']]];
const mname = r => esc(r.name.replace(' + 2F-85', ''));
/* on a phone: choose a part, see it in every robot */
function partSwitch() {
  const c = COLS.find(c => c[0] === S.mp), rs = ORDER.map(id => R[id]).map(r => [r, c[1].find(k => r.parts[k])]);
  return `<div class="narrow"><div class="strip" data-keep="mps" role="group" aria-label="${L('Деталь', 'Part')}">${COLS.map(q => `<button data-a="mp" data-v="${q[0]}" aria-pressed="${S.mp === q[0]}">${X(q[2] || PARTS[q[0]].n)}</button>`).join('')}</div>
    <ul class="rows sw-l">${rs.filter(q => q[1]).map(([r, k]) => `<li><a class="r" href="#robots-${r.id}-${k}"><i class="dot ${kind(r.parts[k])}"></i><b>${mname(r)}</b><em>${said(r.parts[k])}</em></a></li>`).join('')}</ul>
    ${rs.some(q => !q[1]) ? `<p class="mut sm" style="margin-top:10px">${L('Такої деталі немає в', 'Robots without this part')}: ${rs.filter(q => !q[1]).map(q => mname(q[0])).join(', ')}.</p>` : ''}
    <div class="btns"><a class="btn" href="#companies-${mkey(c[0]) || ''}">${L('Хто ще таке робить', 'Who else makes these')}</a></div></div>`;
}
function suppliers() {
  const all = ROBOTS.flatMap(r => Object.values(r.parts)), un = all.filter(p => !p.s).length, nv = ROBOTS.map(r => r.parts.compute).filter(p => p && /NVIDIA/.test(p.s)), nr = nv.filter(p => p.c !== 'c').length, nc = nv.length - nr;
  const cell = (r, [key, ks]) => {
    const k = ks.find(k => r.parts[k]); if (!k) return '<td class="na"></td>';
    const p = r.parts[k], m = mkey(k);
    if (!p.s) return `<td><a class="mute" href="#${m ? 'companies-' + m : `robots-${r.id}-${k}`}" title="${X(PARTS[k].n)}: ${L('хто таке робить', 'who makes these')}">${L('не знайдено', 'not found')}</a></td>`;
    return `<td><a class="${kind(p)} ${p.c === 'c' ? '' : 'rep'}" href="#robots-${r.id}-${k}" title="${X(PARTS[k].n)}">${p.s === 'own' ? L('сам', 'in-house') : esc(p.s)}</a></td>`;
  };
  const mod = r => { const m = r.model; return `<td><a class="${m.own === 'none' ? '' : 'own'}" href="#${m.ids.length ? 'models-' + m.ids[0] : 'robots-' + r.id}">${m.own === 'none' ? L('немає своєї', 'none') : m.own === 'mixed' ? L('своя + Google', 'own + Google') : m.ids.length ? L('своя', 'own') : L('свій софт', 'own software')}</a></td>`; };
  return band(L(`Хто постачає деталі для 12 роботів`, `Who supplies the parts of 12 robots`),
    L(`Комп’ютер NVIDIA підтверджено у ${nc} роботах із 12. Ще для ${nr} про нього пише преса або він відомий з іншої версії. Для ${un} деталей з ${all.length} ми не знайшли публічної назви постачальника. Натисни на деталь, щоб побачити, хто її робить і де таку купити.`, `An NVIDIA computer is confirmed in ${nc} of the 12 robots. For ${nr} more it is reported by press or known from another version. For ${un} of ${all.length} parts we found no public supplier name. Click a part to see who makes it and where to buy one.`),
    `${partSwitch()}<div class="scroll wideonly" data-keep="mx" tabindex="0"><table class="mx"><thead><tr><th>${L('Робот', 'Robot')}</th><th>${L('AI-модель', 'AI model')}</th>${COLS.map(c => `<th><a href="#companies-${c[0]}">${X(c[2] || PARTS[c[0]].n)}</a></th>`).join('')}</tr></thead><tbody>${ORDER.map(id => `<tr><th><a href="#robots-${id}">${mname(R[id])}</a></th>${mod(R[id])}${COLS.map(c => cell(R[id], c)).join('')}</tr>`).join('')}</tbody></table></div>
    <div class="mkey wideonly"><span><i class="dot own"></i>${L('робить сам', 'in-house')}</span><span><i class="dot ext"></i>${L('названий постачальник', 'named supplier')}</span><span><u class="dotu">${L('підкреслено', 'underlined')}</u> ${L('пише преса або відомо про іншу версію', 'reported by press, or known from another version')}</span><span>${L('порожньо: такої деталі в роботі немає', 'blank: the robot has no such part')}</span></div>`)
  + `<div class="in">${buys()}</div>`;
}
const BCAT = { compute: ['Комп’ютери й чипи', 'Computers and chips'], cloud: ['Хмара', 'Cloud'], sim: ['Симуляція', 'Simulation'], model: ['Готові моделі', 'Ready models'], data: ['Дані', 'Data'], body: ['Роботи й руки', 'Robots and arms'], motor: ['Мотори', 'Motors'], hand: ['Захвати', 'Grippers'], camera: ['Камери', 'Cameras'], lidar: ['Лідари', 'Lidar'], battery: ['Батареї', 'Batteries'], factory: ['Виробництво', 'Manufacturing'], network: ['Зв’язок', 'Connectivity'], other: ['Інше', 'Other'] };
const YES = s => s === 'confirmed' || s === 'c' ? L('підтверджено', 'confirmed') : L('пише преса', 'press report');
function buys() {
  const n = {}; for (const b of BUYS) for (const f of new Set(b.items.map(i => i.g || i.f))) n[f] = (n[f] || 0) + 1;
  const top = Object.entries(n).sort((a, b) => b[1] - a[1]), cats = Object.keys(BCAT).filter(k => BUYS.some(b => b.items.some(i => i.c === k)));
  const list = BUYS.map(b => ({ ...b, items: b.items.filter(i => !S.bc || i.c === S.bc) })).filter(b => b.items.length);
  const cols = [['Стартап', 'Startup', 22], ['Що купує', 'What it buys', 26], ['У кого', 'From whom', 20], ['Звідки це відомо', 'How we know']];
  return `<h2>${L('Що купують провідні стартапи й у кого', 'What leading startups buy, and from whom')}</h2><p class="lead">${L(`${BUYS.length} стартапів. Найчастіше платять ${top[0][0]}: так роблять ${top[0][1]} з них. Далі йдуть ${top.slice(1, 4).filter(x => x[1] > 1).map(x => `${x[0]} (${x[1]})`).join(', ')}.`, `${BUYS.length} startups. ${top[0][0]} is paid most often, by ${top[0][1]} of them, followed by ${top.slice(1, 4).filter(x => x[1] > 1).map(x => `${x[0]} (${x[1]})`).join(', ')}.`)}</p>
  <div class="cats lite" role="group" aria-label="${L('Що купують', 'What they buy')}">${['', ...cats].map(k => `<button data-a="bc" data-v="${k}" aria-pressed="${S.bc === k}">${k ? X(BCAT[k]) : L('Усе', 'Everything')}</button>`).join('')}</div>
  <table class="gt buys">${thead(cols)}<tbody>${list.map(b => b.items.map((i, j) => `<tr class="${j ? '' : 'first'}">${j ? '' : td(cols[0], `${CO.has(b.n) ? `<button class="cob" data-a="co" data-v="${esc(b.n)}">${esc(b.n)}</button>` : `<b class="cob">${esc(b.n)}</b>`}<p class="mut sm">${X(b.what)}</p>`, ` rowspan="${b.items.length}"`)}${td(cols[1], `<p>${X(i.i)}</p>`)}${td(cols[2], `<b>${esc(i.f)}</b>`)}${td(cols[3], `<p>${i.t ? X(i.t) : ''}</p><p class="mut sm">${YES(i.s)}${i.d ? ', ' + date(i.d) : ''}. ${src(i.u)}</p>`)}</tr>`).join('')).join('')}</tbody></table>
  <div class="btns">${suggest('company', 'Додати стартап або постачальника', 'Add a startup or supplier')}</div>`;
}

/* ---------- companies ---------- */
const SLAYER = { factory: 10, lab: 10, warehouse: 11, home: 9, plant: 12, street: 12, air: 12 };
const NICK = { 'Mobile Industrial Robots (Teradyne)': 'MiR', 'Figure AI': 'Figure', '1X Technologies': '1X', 'Sunday Robotics': 'Sunday' };
/* makers from the sector scenes and the hand list, one entry per company */
const MAKERS = (() => {
  const m = {}, add = (k, hq, layer, h, n, what, url, st) => { k = NICK[k] || k; const o = m[k] ||= { n: k, hq, layer, items: [], what, url, st }; o.items.push([h, n]); };
  for (const p in SECTORS) for (const x of SECTORS[p]) add(x.maker, x.hq, SLAYER[p], `robots-${p}-${x.id}`, x.n, x.does, x.src, STATUS[x.st]);
  for (const h of HANDS) add(h.maker, h.hq, 4, `hands-${h.id}`, h.name, h.edge, h.src);
  return m;
})();
const in3D = k => MAKERS[k] ? MAKERS[k].items.filter((x, i, a) => a.findIndex(y => T(y[1]) === T(x[1])) === i).map(([h, n]) => `<a class="sm" href="#${h}">${X(n)}</a>`).join(', ') : '';
const MORE = Object.values(MAKERS).filter(m => !CO.has(m.n));
const INMARKET = (() => { const o = {}; for (const k in MARKET) for (const r of MARKET[k].rows) (o[r.n] ||= []).push(k); return o; })();
const COCOLS = [['Компанія', 'Company', 19], ['Що робить', 'What it makes', 25], ['Де вже працює', 'Customers and deployments', 29], ['Останній раунд', 'Latest round', 17], ['Посилання', 'Links']];
const KD = { contract: ['Контракт', 'Contract'], deployment: ['Працює', 'Deployed'], pilot: ['Пілот', 'Pilot'], intent: ['Намір', 'Intent'], partner: ['Співпраця', 'Joint project'], ended: ['Завершено', 'Ended'] };
const kd = k => `<span class="badge ${k === 'deployment' ? 'own' : k === 'contract' ? 'ext' : ''}">${X(KD[k])}</span>`;
/* the date is the month of the page that shows the status. A robot at work before 2025 may be gone by now, so the row says that nothing newer was found */
const aged = x => x.k === 'deployment' && (x.d || '') < '2025', when = x => (date(x.d) || L('на сторінці немає дати', 'no date on the page')) + (aged(x) ? `, <span class="nw">${L('новішого підтвердження не знайдено', 'nothing newer found')}</span>` : '');
const cash = v => v >= 1000 ? '$' + num(v / 1000, 2) + L(' млрд', 'B') : '$' + num(v, 1) + L(' млн', 'M');
const many = x => /, /.test(T(x)), backed = r => r.owner ? `${L('Власник', 'Owner')}: ${X(r.owner)}` : r.lead ? `${many(r.lead) ? L('Інвестори', 'Investors') : L('Інвестор', 'Investor')}: ${X(r.lead)}` : r.inv ? `${L('Серед інвесторів', 'Backers include')}: ${X(r.inv)}` : '';
const listed = r => r && /IPO/.test(T(r.n)) && +(r.date || '').slice(0, 4) < 2016;
const roundC = r => { if (!r) return `<p class="mut sm nd">${L('Публічних даних не знайдено', 'No public data found')}</p>`; if (listed(r)) return `<p><b>${L('Публічна компанія', 'Public company')}</b></p><p class="mut sm">${L('на біржі з', 'listed since')} ${r.date.slice(0, 4)}. ${src(r.src)}</p>`; const w = [r.usd ? X(r.n) : '', date(r.date)].filter(Boolean).join(', '), b = backed(r).replace(/Y Combinator/g, 'Y&nbsp;Combinator'); return `<p><b>${r.usd ? cash(r.usd) : X(r.n)}</b></p>${w || !b ? `<p class="mut sm">${w ? w + '. ' : ''}${src(r.src)}</p>` : ''}${b ? `<p class="sm">${b}. ${r.isrc ? src(r.isrc) : w ? '' : src(r.src)}</p>` : ''}`; };
const inM = n => INMARKET[n] ? `<p class="sm">${INMARKET[n].map(k => `<a href="#companies-${k}">${X(MARKET[k].n)}</a>`).join(', ')}</p>` : '';
/* the first city is the head office; a company with offices in two cities shows both */
const mapId = n => n.replace(/ \(.*\)$/, '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const cities = (s, n) => { const [a, ...b] = String(s || '').split(' / '); return a ? `<p class="mut sm">${b.length ? `<b>${esc(a)}</b>, ${L('головний офіс', 'head office')}<br>${b.map(esc).join('<br>')}` : esc(a)}</p>${SPOT[n] ? `<p class="sm"><a href="#map-${mapId(n)}">${L('На мапі', 'On the map')}</a></p>` : ''}` : ''; };
const coRow = c => {
  const v = CODATA[c[0]] || {}, d = v.dep || [];
  return [`<b class="cob">${esc(c[0])}</b>${cities(v.hq || c[1], c[0])}${v.note ? `<p class="sm">${X(v.note)} ${src(v.noteSrc)}</p>` : ''}`,
    `<p><b class="w5">${X(c[3])}.</b> ${X(c[4])}</p><p class="sm"><a href="#layers-${c[2]}">${X(LAYERS[c[2]].n)}</a></p>${MAKERS[c[0]] ? `<p class="mut sm">${L('У 3D', 'In 3D')}: ${in3D(c[0])}</p>` : ''}${inM(c[0])}${c[0] === 'TDK' ? `<p class="sm"><a href="#companies-tdk">${L('Усі датчики TDK з цінами', 'All TDK sensors with prices')}</a></p>` : ''}`,
    d.length ? d.slice(0, 2).map(x => `<p class="dp"><b>${X(x.b)}</b>${x.n ? `, ${X(x.n)}` : ''}<span class="mut sm">${X(KD[x.k])}, ${when(x)}. ${srcs(x)}</span></p>`).join('') : `<p class="mut sm nd">${L('Названих клієнтів не знайдено', 'No named customers found')}</p>`,
    roundC(v.round), `<p class="lk">${src(c[7], c[7] === c[8] ? L('Джерело', 'Source') : L('Сайт', 'Website'))}</p>`];
};
const MKCOLS = [['Компанія', 'Company', 22], ['Робот або кисть у 3D', 'Robot or hand in 3D', 24], ['Що робить', 'What it does', 32], ['Стан', 'Status', 12], ['Посилання', 'Links']];
const mkRow = m => [`<b class="cob">${esc(m.n)}</b>${cities(m.hq, m.n)}`, `<p>${in3D(m.n)}</p><p class="sm"><a href="#layers-${m.layer}">${X(LAYERS[m.layer].n)}</a></p>`, X(m.what), m.st ? X(m.st) : '', `<p class="lk">${src(m.url, L('Джерело', 'Source'))}</p>`];
const PMCOLS = [['Хто робить', 'Who makes it', 18], ['Що саме', 'What exactly', 24], ['У чиїх роботах стоїть', 'Whose robots use it', 24], ['Приклад і ціна', 'Example and price', 18], ['Де купити й кого питати', 'Where to buy and who to ask']];
const pmRow = r => [`<b class="cob">${esc(r.n)}</b>${cities(r.hq, r.n)}${r.pg ? `<p class="sm"><a href="#${r.pg}">${L('Усі датчики', 'All sensors from')} ${esc(r.n)}</a></p>` : ''}`, X(r.what),
  r.robots && r.robots.length ? r.robots.slice(0, 4).map(q => `<p class="dp"><b>${esc(q[0])}</b>${q[1] ? `<span class="sm">${X(q[1])}</span>` : ''}<span class="mut sm">${YES(q[3])}${q[4] ? ', ' + date(q[4]) : ''}. ${src(q[2])}</span></p>`).join('') : r.use ? `<p>${X(r.use)}</p>` : `<p class="mut sm">${L('Публічно не названо', 'Not named publicly')}</p>`,
  r.ex ? `<p>${X(r.ex)}</p><p class="big">${r.price ? '$' + num(r.price, r.price < 100 ? 2 : 0) : r.eur ? '€' + num(r.eur, r.eur < 100 ? 2 : 0) : r.np ? L('Дивіться на сайті', 'See the site') : L('За запитом', 'On request')}</p>${r.pn ? `<p class="mut sm">${X(r.pn)}</p>` : ''}` : '',
  `<p>${r.ask ? X(r.ask) : ''}</p>${r.small ? `<p class="sm">${L('Продають і малими партіями', 'Sells small quantities')}</p>` : ''}<p class="lk">${r.buy ? src(r.buy, L('Купити або написати', 'Buy or write')) : ''}${r.src && r.src !== r.buy ? src(r.src) : ''}</p>`];
const partChips = () => `<div class="cats pk" role="group" aria-label="${L('Деталь', 'Part')}"><button data-a="cp" data-v="" aria-pressed="${!S.cp}">${L('Усі компанії', 'All companies')}</button>${Object.keys(MARKET).map(k => `<button data-a="cp" data-v="${k}" aria-pressed="${S.cp === k}">${X(MARKET[k].n)} <small>${MARKET[k].rows.length}</small></button>`).join('')}</div>`;
const coTotal = () => new Set([...CO, ...MORE.map(m => m.n), ...Object.keys(INMARKET)]).size;
function companies() {
  if (S.cp === 'tdk') return tdkPage();
  if (S.cp) return partMarket(S.cp);
  const n = coTotal();
  return band(L(`${n} ${plural(n, 'компанія', 'компанії', 'компаній')}`, `${n} companies`), L('Обери деталь, щоб побачити, хто її робить і де її купити. Або шукай за назвою, продуктом чи містом.', 'Pick a part to see who makes it and where to buy it. Or search by name, product or city.'),
    `${partChips()}<div class="find"><input id="q" type="search" value="${esc(S.q)}" placeholder="${L('Назва, продукт, місто, клієнт', 'Name, product, city, customer')}" aria-label="${L('Пошук компанії', 'Search companies')}"><select id="cl" aria-label="${L('Шар', 'Layer')}"><option value="0">${L('Усі шари', 'All layers')}</option>${Object.entries(LAYERS).map(([i, l]) => `<option value="${i}" ${+i === S.cl ? 'selected' : ''}>${X(l.n)}</option>`).join('')}</select><select id="cs" aria-label="${L('Порядок', 'Order')}">${[['new', 'Нові раунди', 'Newest rounds'], ['big', 'Найбільші раунди', 'Largest rounds'], ['az', 'За абеткою', 'A to Z']].map(([v, a, b]) => `<option value="${v}" ${v === S.cs ? 'selected' : ''}>${L(a, b)}</option>`).join('')}</select>${suggest('company', 'Додати компанію', 'Add your company')}</div>`)
  + `<div class="in" id="colist">${coList()}</div>`;
}
function partMarket(k) {
  const m = MARKET[k], gs = m.groups || [['', null]], P = PARTS[k], c = C[P ? P.comp : m.comp], rb = ROBOTS.filter(r => [k, ...Object.keys(MKEY).filter(x => MKEY[x] === k)].some(x => r.parts[x]));
  return band(X(m.h), X(m.d), partChips() + `<div class="btns">${c ? `<a class="btn" href="#parts-${c.id}">${L('Подивитись зсередини', 'Look inside')}</a>` : ''}${suggest('company', 'Додати виробника', 'Add a maker')}</div>`)
  + `<div class="in">${m.guide ? `<h2>${L('Що знати, перш ніж купувати', 'What to know before you buy')}</h2><dl class="gd">${m.guide.map(g => `<div><dt>${X(g[0])}</dt><dd>${X(g[1])} ${src(g[2])}</dd></div>`).join('')}</dl>` : ''}
  ${gs.map(([g, t, d]) => { const a = m.rows.filter(r => !g || r.g === g); return a.length ? `${t ? `<h2 style="margin-top:44px">${X(t)} <span class="cnt">${a.length}</span></h2>${d ? `<p class="lead">${X(d)}</p>` : ''}` : ''}${tbl(PMCOLS, a.map(pmRow), 'pm')}` : ''; }).join('')}
  ${m.known ? `<h2 style="margin-top:44px">${L('Чия батарея в якому роботі', 'Whose battery is in which robot')} <span class="cnt">${m.known.length}</span></h2>${tbl([['Робот', 'Robot', 22], ['Хто постачає', 'Who supplies it', 26], ['Що відомо', 'What is known']], m.known.map(r => [`<b class="cob">${esc(r[0])}</b><p class="mut sm">${esc(r[1])}</p>`, r[2] ? `<b>${esc(r[2])}</b><p class="mut sm">${YES(r[3])}</p>` : `<span class="mut">${L('не названо', 'not named')}</span>`, `${X(r[4])} ${src(r[5])}`]))}` : rb.length ? `<h2 style="margin-top:44px">${L('Що відомо про 12 роботів', 'What is known about the 12 robots')}</h2>${tbl([['Робот', 'Robot', 22], ['Хто постачає', 'Who supplies it', 26], ['Що про це відомо', 'What is known']], rb.map(r => { const x = [k, ...Object.keys(MKEY)].find(q => r.parts[q] && mkey(q) === k), p = r.parts[x]; return [`<a class="cob" href="#robots-${r.id}-${x}">${mname(r)}</a>`, `<span class="nw"><i class="dot ${kind(p)}"></i> ${esc(supplier(p))}</span>${p.c === 'o' ? `<p class="mut sm">${L('відомо про іншу версію', 'another version')}</p>` : p.s && p.c === 'r' ? `<p class="mut sm">${L('пише преса', 'press report')}</p>` : ''}`, `${X(p.w)} ${srcs(p)}`]; }))}` : ''}
  <p class="mut sm" style="margin-top:18px">${L('Ціни перевірено 23 грудня 2026, без податку й доставки. Якщо клієнта не названо, це не означає, що його немає.', 'Prices checked 23 December 2026, without tax and shipping. No named customer does not mean there is none.')}</p></div>`;
}
function coList() {
  const q = S.q.trim().toLowerCase(), hit = COMPANIES.filter(c => (!S.cl || c[2] === S.cl) && (!q || (c.slice(0, 5).flat(2).join(' ') + JSON.stringify(CODATA[c[0]] || '') + (MAKERS[c[0]] ? MAKERS[c[0]].items.flat(2).join(' ') : '')).toLowerCase().includes(q)));
  const more = MORE.filter(m => (!S.cl || m.layer === S.cl) && (!q || [m.n, m.hq, m.items, m.what].flat(3).join(' ').toLowerCase().includes(q)));
  const parts = S.cl ? [] : Object.entries(MARKET).flatMap(([k, m]) => m.rows.filter(r => !CO.has(r.n) && !MAKERS[r.n] && (!q || [r.n, r.hq, r.what, r.ex, m.n, (r.robots || []).map(x => x[0])].flat(3).join(' ').toLowerCase().includes(q))).map(r => [k, r]));
  const seen = {}; for (const [k, r] of parts) (seen[r.n] ||= { r, ks: [] }).ks.push(k);
  const pa = Object.values(seen), top = (a, b) => (b.toLowerCase() === q) - (a.toLowerCase() === q);
  const rd = c => { const r = (CODATA[c[0]] || {}).round; return r && !listed(r) ? r : {}; };
  if (S.cs === 'az') hit.sort((a, b) => a[0].localeCompare(b[0])); else if (S.cs === 'big') hit.sort((a, b) => (rd(b).usd || 0) - (rd(a).usd || 0)); else hit.sort((a, b) => (rd(b).date || '').localeCompare(rd(a).date || ''));
  if (q) { hit.sort((a, b) => top(a[0], b[0])); more.sort((a, b) => top(a.n, b.n)); pa.sort((a, b) => top(a.r.n, b.r.n)); }
  const n = hit.length + more.length + pa.length, cut = S.cm < n && hit.length > S.cm;
  const A = hit.length ? tbl(COCOLS, (cut ? hit.slice(0, S.cm) : hit).map(coRow), 'co') + (cut ? `<div class="btns"><button class="btn" data-a="coall">${L(`Показати всі ${n}`, `Show all ${n}`)}</button></div>` : '') : '';
  const B = !cut && more.length ? `<h2 class="cosub">${L('Роблять роботів і кисті', 'Makers of robots and hands')} <span class="cnt">${more.length}</span></h2>${tbl(MKCOLS, more.map(mkRow), 'co')}` : '';
  const P = !cut && pa.length ? `<h2 class="cosub">${L('Роблять деталі', 'Makers of parts')} <span class="cnt">${pa.length}</span></h2>${tbl([['Компанія', 'Company', 22], ['Деталі', 'Parts', 20], ['Що саме', 'What exactly', 42], ['Посилання', 'Links']], pa.map(({ r, ks }) => [`<b class="cob">${esc(r.n)}</b>${cities(r.hq, r.n)}`, [...new Set(ks)].map(k => `<a href="#companies-${k}">${X(MARKET[k].n)}</a>`).join(', '), X(r.what), `<p class="lk">${src(r.buy, L('Купити або написати', 'Buy or write'))}</p>`]), 'co')}` : '';
  const exact = q && (more.some(m => m.n.toLowerCase() === q) ? B + A + P : pa.some(p => p.r.n.toLowerCase() === q) ? P + A + B : '');
  return `<p class="mut" aria-live="polite">${n ? cut ? L(`Показано ${S.cm} з ${n}`, `Showing ${S.cm} of ${n}`) : L(`${n} ${plural(n, 'компанія', 'компанії', 'компаній')}`, `${n} ${n === 1 ? 'company' : 'companies'}`) : L('Нічого не знайшлося. Спробуй коротше слово або обери «Усі шари».', 'Nothing found. Try a shorter word or choose “All layers”.')}</p>${exact || A + B + P}`;
}

/* ---------- contracts and deployments ---------- */
const ALLDEP = Object.entries(CODATA).flatMap(([s, v]) => (v.dep || []).filter(x => !x.o).map(x => ({ s, l: (COMPANIES.find(c => c[0] === s) || [])[2], ...x }))).sort((a, b) => (b.d || '').localeCompare(a.d || ''));
function contracts() {
  const cnt = k => ALLDEP.filter(x => (!k || x.k === k) && (!S.clay || x.l === S.clay)).length, a = ALLDEP.filter(x => (!S.ck || x.k === S.ck) && (!S.clay || x.l === S.clay)), sh = a.slice(0, S.cn);
  const cols = [['Компанія', 'Company', 17], ['Клієнт або партнер', 'Customer or partner', 17], ['Що саме', 'What exactly', 29], ['Масштаб', 'Scale', 14], ['Стан', 'Status', 12], ['Коли', 'When']];
  return band(L('Контракти й впровадження', 'Contracts and deployments'), L(`${ALLDEP.length} записів із джерелами: хто з робототехнічних компаній що продав, кому і в якому масштабі.`, `${ALLDEP.length} entries with sources: which robotics company sold what, to whom and at what scale.`),
    `<ul class="tops">${TOPDEALS.map(t => `<li><b>${X(t[0])}</b><p>${X(t[1])} ${src(t[2])}</p></li>`).join('')}</ul>`)
  + `<div class="in"><div class="ctl2 one"><div class="cats" role="group" aria-label="${L('Стан', 'Status')}">${['', ...Object.keys(KD)].map(k => `<button data-a="ck" data-v="${k}" aria-pressed="${S.ck === k}">${k ? X(KD[k]) : L('Усі', 'All')} <small>${cnt(k)}</small></button>`).join('')}</div>
    <select id="clay" aria-label="${L('Шар', 'Layer')}"><option value="0">${L('Усі шари', 'All layers')}</option>${Object.entries(LAYERS).map(([i, l]) => `<option value="${i}" ${+i === S.clay ? 'selected' : ''}>${X(l.n)}</option>`).join('')}</select>${suggest('contract', 'Додати контракт', 'Add a contract')}</div>
  <p class="foot">${L('<b>Контракт</b>: підписана угода або оголошене замовлення. <b>Працює</b>: система вже щодня робить роботу в клієнта. <b>Пілот</b>: обмежене випробування. <b>Намір</b>: клієнт хоче купити (меморандум, лист про наміри, передзамовлення), але твердого замовлення немає. <b>Співпраця</b>: спільна розробка без продажу. <b>Завершено</b>: робота скінчилася, клієнт перейшов на іншу систему або закрив цей бізнес. Масштаб узято з джерела, тире означає, що його не назвали. Дата показує місяць джерела. Хмарні контракти, не пов’язані з роботами, сюди не входять.', '<b>Contract</b>: a signed deal or an announced order. <b>Deployed</b>: the system already does daily work for the customer. <b>Pilot</b>: a limited trial. <b>Intent</b>: the customer wants to buy (a memorandum, a letter of intent, a preorder), but there is no firm order. <b>Joint project</b>: shared development, not a sale. <b>Ended</b>: the job is done, or the customer moved to another system or closed that business. Scale comes from the source, a dash means it was not named. The date is the month of the source. Cloud contracts that have nothing to do with robots are left out.')}</p>
  ${sh.length ? tbl(cols, sh.map(x => [`<button class="cob" data-a="co" data-v="${esc(x.s)}">${esc(x.s)}</button><p class="mut sm">${x.l ? X(LAYERS[x.l].n) : ''}</p>`, `<b>${X(x.b)}</b>`, X(x.w), x.n ? `<b>${X(x.n)}</b>` : '<span class="nd">–</span>', kd(x.k), `<p>${date(x.d) || L('немає дати', 'No date')}</p>${aged(x) ? `<p class="mut sm">${L('новішого підтвердження не знайдено', 'nothing newer found')}</p>` : ''}<p class="sm">${srcs(x)}</p>`]), 'ct') : `<p class="mut">${L('Тут поки нічого не зібрано.', 'Nothing collected here yet.')}</p>`}
  ${a.length > sh.length ? `<div class="btns"><button class="btn" data-a="more">${L(`Показати всі ${a.length}`, `Show all ${a.length}`)}</button></div>` : ''}</div>`;
}
