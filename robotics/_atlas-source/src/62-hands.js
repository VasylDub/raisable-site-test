/* ---------- Dexterous hands: stage panel, picker and the page below ---------- */
const H = Object.fromEntries(HANDS.map(h => [h.id, h]));
const HKIND = { sold: ['Можна купити', 'You can buy'], open: ['Відкриті креслення', 'Open designs'], inhouse: ['Роблять для своїх роботів', 'Made for their own robots'] };
const HPART = {
  touch: { n: ['Сенсори дотику', 'Touch pads'], d: ['Кажуть, де палець торкнувся предмета, як сильно тисне і чи предмет вислизає. Без них робот тримає наосліп і зазвичай стискає занадто сильно.', 'They tell where the finger met the object, how hard it presses and whether the object slips. Without them the robot holds blindly and usually squeezes too hard.'] },
  links: { n: ['Фаланги', 'Finger links'], d: ['Жорсткі частини пальця. Чим вони тонші, тим легше пролізти в тісне місце, але тим менше місця для мотора й дротів.', 'The rigid pieces of a finger. The thinner they are, the easier it is to reach into tight places, and the less room is left for motors and wires.'] },
  joints: { n: ['Суглоби', 'Joints'], d: ['Кожен суглоб, яким керують окремо, це одна активна ступінь свободи. Решта рухається слідом за сусідом.', 'Each joint that is driven on its own is one active degree of freedom. The rest follow their neighbour.'] },
  trans: { n: ['Передача', 'Transmission'], d: ['', ''] },
  motors: { n: ['Мотори', 'Motors'], d: ['', ''] },
  palm: { n: ['Долоня', 'Palm'], d: ['Тут сходяться плата, дроти й кріплення пальців. Від форми долоні залежить, чи дістане великий палець до мізинця.', 'The board, wires and finger mounts meet here. The palm’s shape decides whether the thumb reaches the little finger.'] },
  wrist: { n: ['Зап’ясток', 'Wrist'], d: ['З’єднує кисть із рукою робота. Перед покупкою перевір фланець, живлення й протокол: саме на них інтеграція застрягає найчастіше.', 'Joins the hand to the robot arm. Before buying, check the flange, power and protocol: integration gets stuck on these most often.'] },
};
const GRASP = {
  open: [['Розкрита', 'Open'], ['Кисть у спокої. Подивись, де стоять мотори і скільки пальців може рухатися.', 'The hand at rest. Look where the motors sit and how many fingers can move.']],
  power: [['Силовий', 'Power'], ['Уся долоня обіймає предмет: пляшка, ручка інструмента. Потрібна сила, точність майже не важлива.', 'The whole palm wraps the object: a bottle, a tool handle. Needs force, precision hardly matters.']],
  pinch: [['Щипок', 'Pinch'], ['Два кінчики пальців: монета, гвинтик, край пакета. Тут вирішує дотик, бо помилка в міліметр означає, що предмет впав.', 'Two fingertips: a coin, a small screw, the edge of a bag. Touch decides here, since a one-millimetre error drops the object.']],
  tripod: [['Три пальці', 'Tripod'], ['Так тримають ручку або викрутку. Предмет можна нахиляти самими пальцями, без руху зап’ястка.', 'How a pen or a screwdriver is held. The object can be tilted by the fingers alone, without moving the wrist.']],
  key: [['Ключ', 'Key'], ['Великий палець притискає річ до боку вказівного. Щоб повернути ключ, треба тримати міцно й не дати йому провернутися.', 'The thumb presses the item against the side of the index finger. To turn a key you must hold it firmly and keep it from rotating.']],
  hook: [['Гачок', 'Hook'], ['Пальці тримають вагу, а великий відпочиває: сумка, відро. Важливо, чи кисть тримає без струму, інакше мотори гріються.', 'Fingers carry the weight and the thumb rests: a bag, a bucket. It matters whether the hand holds without current, or the motors overheat.']],
};
const handKeys = id => { const b = build('h', id); return Object.keys(HPART).filter(k => b.anchor[k]); };
const graspBar = () => `<div class="grasps" data-keep="gr" role="group" aria-label="${L('Хват', 'Grasp')}">${Object.entries(GRASP).map(([k, g]) => `<button data-a="grasp" data-v="${k}" aria-pressed="${S.grasp === k}">${X(g[0])}</button>`).join('')}</div>`;
const graspNote = () => `<h2>${X(GRASP[S.grasp][0])}</h2><p>${X(GRASP[S.grasp][1])}</p>`;
const usdOr = h => h.price ? '$' + num(h.price, 0) : h.kind === 'sold' ? L('За запитом', 'On request') : h.kind === 'open' ? L('Збираєш сам', 'Build it yourself') : L('Не продають', 'Not for sale');
function handPicker(bt) {
  return Object.entries(HKIND).map(([k, n]) => { const a = HANDS.filter(h => h.kind === k); return a.length ? `<section style="flex-grow:${a.length}"><h2>${X(n)}</h2><div>${a.map(h => bt('h', h.id, esc(HANDS.filter(o => o.maker === h.maker).length > 1 ? h.name.replace(' Dexterous', '').replace('Shadow DEX', 'DEX') : h.maker), h.id === S.hand, 'hand')).join('')}</div></section>` : ''; }).join('');
}
const dval = h => DRIVES.find(d => d.k === h.drive);
function handPanel() {
  const h = H[S.hand], d = dval(h);
  if (S.hp) {
    const k = S.hp, t = k === 'trans' ? d && d.how : k === 'motors' ? !h.motors ? ['Компанія не каже, де стоять мотори, тут показано типовий варіант.', 'The company does not say where the motors sit, a typical layout is shown.'] : (h.motors === 'forearm' ? ['Стоять у передпліччі. Пальці легкі й тонкі, зате кисть довша і її важче поставити на звичайну руку.', 'They sit in the forearm. Fingers stay light and thin, but the hand is longer and harder to mount on an ordinary arm.'] : ['Стоять у самій кисті. Її легко прикрутити до будь-якої руки, але мотори займають місце, гріються й додають ваги.', 'They sit in the hand itself. It bolts onto any arm easily, but the motors take space, get hot and add weight.']) : HPART[k].d;
    return `<button class="back" data-a="part" data-v="">← ${X(h.name)}</button><section class="stack"><h2>${X(k === 'trans' && d ? d.n : HPART[k].n)}</h2><p>${X(t)}</p>${k === 'trans' && d ? `<p><b>${L('Плюс.', 'Upside.')}</b> ${X(d.plus)}</p><p><b>${L('Мінус.', 'Downside.')}</b> ${X(d.minus)}</p>` : ''}${k === 'touch' && h.touchNote ? `<p>${X(h.touchNote)}</p>` : ''}</section>
    <section><h2>${L('Що порівняти', 'Compare with')}</h2><ul class="rows">${HANDS.filter(o => o !== h && (k === 'trans' ? o.drive === h.drive : k === 'touch' ? o.fig.touch : k === 'motors' ? o.motors === h.motors : false)).slice(0, 6).map(o => `<li><a class="r" href="#hands-${o.id}"><i class="dot ext"></i><b>${X(o.name)}</b><em>${esc(o.maker)}</em></a></li>`).join('') || `<li class="mut" style="padding:10px 4px">${L('Обери іншу кисть унизу.', 'Pick another hand below.')}</li>`}</ul></section>`;
  }
  const f = [[L('Активних рухів', 'Driven joints'), h.active], [L('Усього рухів', 'Total joints'), h.dof], [L('Пальців', 'Fingers'), h.fingers], [L('Сила кінчика', 'Fingertip force'), h.tipN && num(h.tipN) + ' N'], [L('Тримає', 'Holds'), h.loadKg && num(h.loadKg) + L(' кг', ' kg')], [L('Важить', 'Weighs'), h.massG && num(h.massG / 1000, 2) + L(' кг', ' kg')]].filter(x => x[1]);
  return `<section class="stack">${who1(X(h.name), `${esc(h.maker)}, ${esc(h.hq.split(' / ')[0])}`)}<p class="big">${usdOr(h)}</p>${h.priceNote ? `<p class="mut">${X(h.priceNote)}</p>` : ''}<p>${X(h.edge)}</p></section>
  <section class="stack" id="gnote" aria-live="polite">${graspNote()}</section>
  <section><h2>${L('У цифрах', 'In numbers')}</h2><dl class="facts">${f.map(([n, v]) => `<div><dt>${n}</dt><dd>${v}</dd></div>`).join('')}</dl></section>
  <section><dl class="def">${d ? `<dt>${L('Як рухає пальцями', 'How it moves the fingers')}</dt><dd>${X(d.n)}. ${X(d.short || d.how)}</dd>` : ''}${h.touchNote ? `<dt>${L('Що відчуває', 'What it feels')}</dt><dd>${X(h.touchNote)}</dd>` : ''}${h.life ? `<dt>${L('Ресурс', 'Lifetime')}</dt><dd>${X(h.life)}</dd>` : ''}${h.used ? `<dt>${L('Хто використовує', 'Who uses it')}</dt><dd>${X(h.used)}</dd>` : ''}</dl><p class="sm" style="margin-top:12px;display:flex;gap:18px">${h.kind === 'inhouse' ? '' : src(h.buy, L('Де купити', 'Where to buy'))}${src(h.src)}</p></section>
  <div class="btns" style="margin:0"><button class="btn" data-a="down">${L('Порівняти всі кисті', 'Compare all hands')}</button><a class="btn alt" href="#startup-4">${L('Бюджет стартапу в цьому шарі', 'Startup budget for this layer')}</a></div>
  <p class="mut sm">${L('Фігуру зібрано з цифр виробника: кількість пальців, тип передачі, місце моторів і датчики. Зовнішність умовна, а чого виробник не публікує, показано типово.', 'The figure is built from the maker’s numbers: finger count, transmission, motor position and sensors. The looks are generic, and whatever the maker does not publish is shown in a typical form.')}</p>`;
}
