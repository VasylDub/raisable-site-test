/* ---------- Lean start: a first test bench for a few hundred dollars ---------- */
const LE = Object.fromEntries(LEAN.map(x => [x.id, x]));
const lcost = x => x.free ? L('Безкоштовно', 'Free') : x.price ? '$' + num(x.price, x.price < 100 && x.price % 1 ? 2 : 0) + (x.per ? ' ' + X(x.per) : '') : x.eur ? '€' + num(x.eur, x.eur < 100 && x.eur % 1 ? 2 : 0) : L('Залежить від деталей', 'Depends on parts');
const llinks = x => `<p class="lk">${src(x.url, x.repo ? L('Код і креслення', 'Code and designs') : L('Сторінка', 'Page'))}${x.buy && x.buy !== x.url ? src(x.buy, L('Купити', 'Buy')) : ''}${x.src && x.src !== x.url && x.src !== x.buy ? src(x.src, x.free ? L('Джерело', 'Source') : L('Звідки ціна', 'Price source')) : ''}</p>`;
/* may a company earn money with it */
const LUSE = { yes: ['Можна в продукті', 'Allowed in a product'], no: ['Лише для досліджень', 'Research only'], ask: ['Перевір умови', 'Check the terms'] };
const luse = x => x.use ? `<p><span class="badge ${x.use === 'yes' ? 'ext' : ''}">${X(LUSE[x.use])}</span></p>` : '';
const LCOL = {
  hw: [['Що це', 'What it is', 24], ['Ціна', 'Price', 18], ['Що можна перевірити', 'What you can test', 34], ['Креслення й магазин', 'Designs and shop']],
  sw: [['Назва', 'Name', 22], ['Для чого', 'What it is for', 34], ['Умови', 'Terms', 20], ['Посилання', 'Links']],
};
const lrow = {
  hw: x => [`<h3>${X(x.n)}</h3><p class="mut">${X(x.maker)}</p>`, `<p class="big">${lcost(x)}</p>${x.covers ? `<p class="mut sm">${X(x.covers)}</p>` : ''}`, `<p>${X(x.what)}</p>${x.fact ? `<p class="mut sm">${X(x.fact)}</p>` : ''}`, llinks(x)],
  sw: x => [`<h3>${X(x.n)}</h3><p class="mut">${X(x.maker)}</p>`, `<p>${X(x.what)}</p>${x.fact ? `<p class="mut sm">${X(x.fact)}</p>` : ''}`, `${luse(x)}${x.lic ? `<p class="mut sm">${X(x.lic)}</p>` : ''}${!x.free && x.price ? `<p><b>${lcost(x)}</b></p>` : ''}`, llinks(x)],
};
const setSum = s => s.items.reduce((a, [id, q]) => a + (LE[id].price || 0) * (q || 1), s.extra ? s.extra[1] : 0);
function lean() {
  const kit = ([id, q]) => { const x = LE[id]; return `<li><a href="${esc(x.buy || x.url)}" target="_blank" rel="noopener">${X(x.n)}${q > 1 ? ' × ' + q : ''}</a><span>${x.free ? L('безкоштовно', 'free') : '$' + num(x.price * (q || 1), 0)}</span></li>`; };
  return band(L('Почни за кілька сотень доларів', 'Start for a few hundred dollars'), L('Перший дослід можна зробити вдома: креслення, моделі й дані відкриті, платиш лише за деталі. Ось три набори, з яких можна почати.', 'You can run a first test at home. Designs, models and data are open, so you only pay for parts. Here are three sets to begin with.'),
    `<div class="kits">${LEANSETS.map(s => `<section><h2>${X(s.n)}</h2><p class="sum">$${num(setSum(s), 0)}</p><p>${X(s.why)}</p><ul>${s.items.map(kit).join('')}${s.extra ? `<li><a href="${esc(s.extra[2])}" target="_blank" rel="noopener">${X(s.extra[0])}</a><span>$${num(s.extra[1], 0)}</span></li>` : ''}</ul><h3>${L('Перший дослід', 'First test')}</h3><p>${X(s.first)}</p></section>`).join('')}</div><p class="mut sm kn">${X(LEANNOTE)}</p>`)
  + `<div class="in lean"><nav class="lj" aria-label="${L('На цій сторінці', 'On this page')}">${LEANG.map(g => `<a href="#lean-${g.k}">${X(g.s)}</a>`).join('')}</nav>${LEANG.map(g => { const a = LEAN.filter(x => g.g.includes(x.g)); return `<section id="lean-${g.k}"><h2>${X(g.n)} <span class="cnt">${a.length}</span></h2><p class="lead">${X(g.d)}</p>${tbl(LCOL[g.t], a.map(lrow[g.t]), 'ln')}</section>`; }).join('')}
    <p class="mut sm" style="margin-top:24px">${L('Ціни перевірено 23 грудня 2026, без податку й доставки. Ліцензії коротко переказано, перед продажем продукту прочитай їх повністю.', 'Prices checked 23 December 2026, without tax and shipping. Licences are summarised here, so read the full text before you sell a product.')}</p>
    <a class="wide1" href="#startup"><img src="${layPic('n-budget')}" width="200" height="150" alt=""><span><b>${L('Коли дослід вийшов: бюджет команди', 'Once the test works: the team budget')}</b>${L('Скільки грошей треба на 6, 12 і 18 місяців у кожному шарі', 'How much money each layer takes for 6, 12 and 18 months')}</span></a></div>`;
}
/* the same door from other pages */
const leanDoor = () => `<a class="wide1 dl" href="#lean"><img src="${layPic('n-lean')}" width="200" height="150" alt=""><span><b>${L('Дешевий старт', 'Lean start')}</b>${L(`Відкриті креслення, моделі й дані. Перший набір коштує $${num(setSum(LEANSETS[0]), 0)}`, `Open designs, models and data. The first set costs $${num(setSum(LEANSETS[0]), 0)}`)}</span></a>`;
