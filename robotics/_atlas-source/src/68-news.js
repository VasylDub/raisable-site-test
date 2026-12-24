/* ---------- News: what changed, why it matters, where it is written ---------- */
const NK = { money: ['Гроші', 'Money'], deal: ['Угоди', 'Deals'], model: ['Моделі', 'Models'], rule: ['Правила', 'Rules'] };
const MONTHS = [['січня', 'January'], ['лютого', 'February'], ['березня', 'March'], ['квітня', 'April'], ['травня', 'May'], ['червня', 'June'], ['липня', 'July'], ['серпня', 'August'], ['вересня', 'September'], ['жовтня', 'October'], ['листопада', 'November'], ['грудня', 'December']];
const day = s => `${+s.slice(8)} ${X(MONTHS[+s.slice(5, 7) - 1])}`;
const monday = s => { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); };
const newsItem = n => `<article><p class="when"><time datetime="${n.d}">${day(n.d)}</time><span class="badge">${X(NK[n.k])}</span></p>
  <div><h3>${X(n.t)}</h3><p>${X(n.w)}</p><p class="why"><b>${L('Чому це важливо', 'Why it matters')}</b>${X(n.y)}</p></div>
  <p class="nsrc"><a href="#layers-${n.l}">${X(LAYERS[n.l].n)}</a>${n.co.filter(c => CO.has(c)).map(c => `<button class="lnk" data-a="co" data-v="${esc(c)}">${esc(c)}</button>`).join('')}${src(n.src)}</p></article>`;
function news() {
  const a = NEWS.filter(n => !S.nk || n.k === S.nk), weeks = [...new Set(a.map(n => monday(n.d)))], cnt = k => NEWS.filter(n => !k || n.k === k).length;
  return band(L('Що нового в робототехніці', 'What is new in robotics'), L(`Коротко: що сталось і що це змінює для тих, хто будує, купує або інвестує. Кожна новина має джерело. Оновлено ${day(NEWS_DATE)} ${NEWS_DATE.slice(0, 4)}.`, `In short: what happened and what it changes for those who build, buy or invest. Every item has a source. Updated ${day(NEWS_DATE)} ${NEWS_DATE.slice(0, 4)}.`),
    `<div class="ctl2 nf"><div class="cats" role="group" aria-label="${L('Тема', 'Topic')}">${['', ...Object.keys(NK)].map(k => `<button data-a="nk" data-v="${k}" aria-pressed="${S.nk === k}">${k ? X(NK[k]) : L('Усі', 'All')} <small>${cnt(k)}</small></button>`).join('')}</div>${suggest('contract', 'Надіслати новину', 'Send us your news')}</div>`)
  + `<div class="in news">${weeks.map(w => `<section><h2>${L('Тиждень', 'Week of')} ${day(w)}</h2>${a.filter(n => monday(n.d) === w).map(newsItem).join('')}</section>`).join('')}</div>`;
}
PAGES.news = news;
ACT.nk = v => { S.nk = v; pageOnly(); };
/* three headlines on the first screen */
const newsRow = () => `<div class="lays-h nh"><div><h2>${L('Новини', 'News')}</h2></div><a class="btn alt" href="#news">${L('Усі новини', 'All news')}</a></div><div class="n3">${NEWS.filter(n => n.top).slice(0, 3).map(n => `<a href="${esc(n.src)}" target="_blank" rel="noopener"><small>${day(n.d)}, ${X(NK[n.k])}</small><b>${X(n.t)}</b></a>`).join('')}</div>`;
