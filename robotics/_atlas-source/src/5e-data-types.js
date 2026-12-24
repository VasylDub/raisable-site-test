/* ---------- kinds of robot models: what goes in, what comes out, who makes them. Checked 23 Dec 2026 ----------
   role: think, act, dream, hold, all. who: [name, id of our model card or null] */
const ROLES = { think: ['Думає', 'Thinks'], act: ['Рухає', 'Moves'], dream: ['Уявляє', 'Imagines'], hold: ['Тримає рівновагу', 'Keeps balance'], all: ['Поєднує кілька', 'Does several'] };
const KINDS = [
  { id: 'vlm', role: 'think', n: 'VLM', full: 'Vision-Language Model', in: ['картинка, відео, текст', 'image, video, text'], out: ['текст', 'text'],
    d: ['Описує, що бачить, і відповідає на питання. Сама нічого не рухає, але часто стоїть в основі VLA.', 'Describes what it sees and answers questions. It moves nothing by itself, but a VLA is often built on top of one.'],
    who: [['NVIDIA Cosmos Reason'], ['Qwen3-VL']], src: 'https://www.nvidia.com/en-us/glossary/vision-language-models/' },
  { id: 'er', role: 'think', n: ['ER, планувальник', 'ER, planner'], full: 'Embodied Reasoning', in: ['відео, звук, текст', 'video, sound, text'], out: ['план і наступний крок', 'a plan and the next step'],
    d: ['Розбиває завдання на кроки, стежить за прогресом і передає рух іншій моделі.', 'Splits the task into steps, watches progress and hands the movement over to another model.'],
    who: [['Gemini Robotics ER 2', 'gemini']], src: 'https://blog.google/innovation-and-ai/models-and-research/google-deepmind/gemini-robotics-er-2/' },
  { id: 'vla', role: 'act', n: 'VLA', full: 'Vision-Language-Action', in: ['картинка, прохання, положення робота', 'image, request, robot position'], out: ['рух', 'movement'],
    d: ['Мовна модель із зором, яку довчили видавати рух. Добре розуміє слова, бо виросла з тексту й картинок.', 'A language model with vision, retrained to output movement. It understands words well because it grew out of text and images.'],
    who: [['Gemini Robotics 2.5', 'gemini'], ['OpenVLA', 'openvla'], ['Redwood', 'redwood']], src: 'https://arxiv.org/abs/2307.15818' },
  { id: 'lbm', role: 'act', n: 'LBM', full: 'Large Behavior Model', in: ['картинка, прохання, положення робота', 'image, request, robot position'], out: ['рух', 'movement'],
    d: ['Одна модель на багато завдань, навчена на показах руху, зазвичай не поверх мовної моделі. Назва від Toyota Research Institute, звідки вийшла Walden Robotics.', 'One model for many tasks, trained on demonstrations of movement, usually not on top of a language model. The name comes from Toyota Research Institute, where Walden Robotics spun out.'],
    who: [['LBM', 'lbm'], ['Sage', 'sage']], src: 'https://toyotaresearchinstitute.github.io/lbm1/' },
  { id: 'wam', role: 'act', n: 'WAM', full: 'World-Action Model', in: ['відео, прохання, положення робота', 'video, request, robot position'], out: ['рух і передбачене майбутнє', 'movement and a predicted future'],
    d: ['Модель світу, яка ще й керує. Виросла з відео, тож краще вгадує, що станеться з предметами, але перші були повільні: DreamZero треба 2,4 секунди на рішення. Новіші вже не відстають від VLA.', 'A world model that also acts. It grew out of video, so it is better at guessing what will happen to objects, but the first ones were slow: DreamZero needs 2.4 seconds per decision. Newer ones keep up with a VLA.'],
    who: [['GR00T 2', 'groot'], ['Dyna-2', 'dyna']], src: 'https://world-action-models.github.io/' },
  { id: 'wm', role: 'dream', n: ['Модель світу', 'World model'], full: 'World Model', in: ['картинка, відео або дія', 'image, video or an action'], out: ['що станеться далі: відео, 3D-сцена або стисле передбачення', 'what happens next: video, a 3D scene or a compact prediction'],
    d: ['Симулятор «а що, як». Команд моторам сама не видає: на ній вчать, перевіряють і планують. Із другою моделлю, яка перетворює відео на рух, може й вести робота, як 1XWM на NEO.', 'A “what if” simulator. It sends no motor commands by itself: it is used to train, test and plan. With a second model that turns video into movement it can also drive a robot, as 1XWM does on NEO.'],
    who: [['1XWM', 'redwood'], ['Genie'], ['Marble'], ['V-JEPA 2']], src: 'https://world-action-models.github.io/' },
  { id: 'wbc', role: 'hold', n: ['Контролер тіла', 'Whole-body controller'], full: 'Whole-Body Controller', in: ['кути суглобів і потрібний рух', 'joint angles and the wanted movement'], out: ['команда кожному мотору', 'a command for every motor'],
    d: ['Мала швидка мережа під усіма іншими. Не дає впасти, поки руки працюють.', 'A small fast network under all the others. It keeps the robot from falling while the hands work.'],
    who: [['Figure System 0', 'helix'], ['NVIDIA SONIC']], src: 'https://www.figure.ai/news/helix-02' },
  { id: 'omni', role: 'all', n: ['Omni-модель', 'Omni-model'], full: 'Omni-Modal Model', in: ['текст, картинка, звук, відео, іноді дія', 'text, image, sound, video, sometimes action'], out: ['те саме або частина з цього', 'the same or part of it'],
    d: ['Одна мережа для багатьох видів даних. Слово «omni» ще не означає, що вона керує роботом: FAR‑1 рухів поки не видає.', 'One network for many kinds of data. The word “omni” does not yet mean it controls a robot: FAR‑1 does not output movement so far.'],
    who: [['NVIDIA Cosmos 3'], ['FAR-1', 'rfm'], ['Qwen3-Omni']], src: 'https://www.nvidia.com/en-us/glossary/omni-model/' },
];
/* the three floors of one robot, the example is Figure Helix 02 */
const FLOORS = [
  { n: ['Думає', 'Thinks'], d: ['Розуміє сцену й слова, вирішує, що робити далі.', 'Understands the scene and the words, decides what to do next.'], k: ['VLM, ER', 'VLM, ER'], e: ['7–9 разів на секунду', '7–9 times a second'] },
  { n: ['Рухає', 'Moves'], d: ['Перетворює картинку на рух усього тіла.', 'Turns the image into movement of the whole body.'], k: ['VLA, LBM або WAM', 'VLA, LBM or WAM'], e: ['200 разів на секунду', '200 times a second'] },
  { n: ['Тримає рівновагу', 'Keeps balance'], d: ['Виконує рух і не дає впасти.', 'Carries the movement out and prevents a fall.'], k: ['Контролер тіла', 'Whole-body controller'], e: ['1 000 разів на секунду', '1,000 times a second'] },
];
const FLOORS_SRC = ['https://www.figure.ai/news/helix-02', 'https://www.figure.ai/news/helix'];
/* what people mix up */
const MIXED = [
  [['LBM це VLA?', 'Is an LBM a VLA?'], ['Спірно. Обидві беруть картинку й слова та видають рух, але LBM не виростає з мовної моделі. Самі автори описують її як велику дифузійну політику.', 'Debated. Both take images and words and output movement, but an LBM does not grow out of a language model. Its authors describe it as a large diffusion policy.'], 'https://toyotaresearchinstitute.github.io/lbm1/'],
  [['Чим модель світу відрізняється від WAM?', 'How does a world model differ from a WAM?'], ['Модель світу лише передбачає. WAM використовує це передбачення, щоб обрати рух.', 'A world model only predicts. A WAM uses the prediction to choose the movement.'], 'https://world-action-models.github.io/'],
  [['Дифузійна політика це окремий тип?', 'Is diffusion policy a separate kind?'], ['Ні, це спосіб отримати плавний рух. Він буває всередині VLA, LBM і WAM.', 'No, it is a way to get smooth movement. It can sit inside a VLA, an LBM or a WAM.'], 'https://diffusion-policy.cs.columbia.edu/'],
];
/* ---------- who builds world models. usd = all the money raised, in $M. last = [latest round $M or null, date, name]. Checked 23 Dec 2026 ---------- */
const WORLD = {
  top: [
    { n: 'Luma AI', hq: 'Palo Alto, CA', site: 'https://lumalabs.ai/', usd: 1060, last: [900, '2025-11', ['Раунд C', 'Series C'], 'HUMAIN'], p: ['Генеративне відео', 'Generative video'], d: ['Почала з відео, тепер іде до моделей світу. У червні 2026 відкрила лабораторію робототехніки.', 'Started with video and is moving to world models. Opened a robotics lab in June 2026.'], src: 'https://www.revenuememo.com/p/luma-ai-funding' },
    { n: 'AMI Labs', hq: 'Paris, FR', site: 'https://amilabs.xyz/', usd: 1030, last: [1030, '2026-03', ['Seed', 'Seed'], null], p: ['Модель світу на JEPA', 'JEPA world model'], d: ['Передбачає зміст, а не картинку. Засновник Ян Лекун. Продукту ще немає.', 'Predicts meaning, not pictures. Founded by Yann LeCun. No product yet.'], src: 'https://www.implicator.ai/yann-lecun-raises-1-billion-for-ami-labs-in-europes-largest-seed-round/' },
    { n: 'Shengshu', hq: 'Beijing, CN', site: 'https://www.vidu.com/', usd: 941, last: [500, '2026-07', ['Раунд C', 'Series C'], null], p: ['Vidu, Motus, Motubrain', 'Vidu, Motus, Motubrain'], d: ['Робить відеомодель Vidu. Motus передбачає й діє, Motubrain керує роботом.', 'Makes the Vidu video model. Motus predicts and acts, Motubrain controls a robot.'], src: 'https://multiples.vc/private-comps/shengshu-technology', src2: 'https://dealroom.co/news/137042-shengshu-raises-record-500m-series-c-for-chinas-world-model-push/' },
    { n: 'Runway', hq: 'New York, NY', site: 'https://runway.com/', usd: 860, last: [315, '2026-02', ['Раунд E', 'Series E'], 'General Atlantic'], p: ['GWM-1, Praxis-1', 'GWM-1, Praxis-1'], d: ['Почала з відео. GWM-1 створює інтерактивні світи, відкрита Praxis-1 керує роботами.', 'Started with video. GWM-1 builds interactive worlds, the open Praxis-1 controls robots.'], src: 'https://multiples.vc/private-comps/runway', src2: 'https://runway.com/product/praxis' },
    { n: 'VAST', hq: 'Beijing, CN', site: 'https://www.tripo3d.ai/', usd: 744, last: [446, '2026-09', ['Раунди B і B+', 'Series B and B+'], 'Matrix Partners China'], p: ['Tripo', 'Tripo'], d: ['Робить 3D-предмети й сцени з тексту або картинки для ігор, дизайну й симуляції.', 'Makes 3D objects and scenes from text or an image, for games, design and simulation.'], src: 'https://venturecapitaltracker.com/2026-vast-rmb3b-series-b-world-models' },
    { n: 'General Intuition', hq: 'New York, NY', site: 'https://www.generalintuition.com/', usd: 674, last: [220, '2026-09', ['Раунд без літери', 'Funding round'], null], p: ['MIRA', 'MIRA'], d: ['Вчить модель на записах відеоігор. MIRA створює світ, який не обривається за хвилину.', 'Trains on video game recordings. MIRA creates a world that does not break off after a minute.'], src: 'https://siliconangle.com/2026/09/29/world-model-startup-general-intuition-closes-220m-investment/', src2: 'https://techcrunch.com/2026/06/25/general-intuitions-2-3b-bet-that-video-games-can-train-ai-agents-for-the-real-world/' },
    { n: 'GigaAI', hq: 'Beijing, CN', site: 'https://gigaai.cc/', usd: 510, last: [146, '2026-06', ['Раунд B2', 'Series B2'], null], p: ['GigaWorld, GigaBrain, Maker', 'GigaWorld, GigaBrain, Maker'], d: ['Має й модель світу, і модель керування, і власних роботів. Готується до біржі в Гонконзі.', 'Has a world model, a control model and its own robots. Preparing to list in Hong Kong.'], src: 'https://www.163.com/dy/article/L2CCUVRU0511C4AA.html', src2: 'https://news.qq.com/rain/a/20260920A05QAM00' },
    { n: 'Decart', hq: 'San Francisco, CA', site: 'https://decart.ai/', usd: 453, last: [300, '2026-05', ['Раунд без літери', 'Funding round'], 'Radical Ventures'], p: ['Oasis, Lucy', 'Oasis, Lucy'], d: ['Світи й відео, які змінюються наживо. Amazon купує її оптимізацію для чипів, моделі світу в угоду не входять.', 'Worlds and video that change live. Amazon is buying its chip optimization; the world models are not part of the deal.'], src: 'https://sacra.com/c/decart/' },
    { n: 'Odyssey', hq: 'Palo Alto, CA', site: 'https://odyssey.systems/', usd: 337, last: [310, '2026-06', ['Раунд B', 'Series B'], 'Natural Capital'], p: ['Odyssey-3', 'Odyssey-3'], d: ['Відеосвіт, у якому можна діяти. Засновники прийшли з безпілотних авто.', 'A video world you can act in. The founders came from self-driving cars.'], src: 'https://techcrunch.com/2026/06/17/world-model-maker-odyssey-nabs-1-45b-valuation-backed-by-amazon-and-other-big-names/' },
    { n: 'Manifold AI', hq: 'Beijing, CN', site: 'https://www.manifoldai.cn/', usd: 146, last: [null, '2026-06', ['Раунд Pre-A', 'Pre-A round'], null], p: ['WorldScape', 'WorldScape'], d: ['Модель світу одразу для роботів: і їхати, і брати предмети.', 'A world model made for robots from the start: both driving around and handling objects.'], src: 'https://tech.ifeng.com/c/8u3OXIqS81B' },
  ],
  more: [
    { n: 'Embo', hq: 'San Francisco, CA', site: 'https://embo.com/', usd: 110, last: [110, '2026-11', ['Seed', 'Seed'], 'a16z'], p: ['Модель світу для гуманоїдів', 'World model for humanoids'], d: ['Гуманоїд вчиться в уявних сценаріях, потім на справжньому роботі.', 'A humanoid practises in imagined scenes, then on a real robot.'], src: 'https://embodiedwire.com/embo-110m-seed-world-models-humanoids' },
    { n: 'Veeda AI', hq: 'Toronto, CA', site: 'https://www.veeda.ai/', usd: 90, last: [90, '2026-06', ['Seed', 'Seed'], null], p: ['Модель світу для роботів', 'World model for robots'], d: ['Симульовані світи для роботів. Засновниця Саня Фідлер з NVIDIA.', 'Simulated worlds for robots. Founded by Sanja Fidler, formerly at NVIDIA.'], src: 'https://thelogic.co/news/exclusive/veeda-ai-sanja-fidler-nvidia/' },
    { n: 'Dream Labs', hq: 'San Francisco, CA', site: 'https://dreamlabs.ai/', usd: 90, last: [90, '2026-10', ['Seed', 'Seed'], 'B Capital'], p: ['Dream-1', 'Dream-1'], d: ['Модель, що має керувати роботом, якого раніше не бачила. Доступна через API.', 'A model meant to control a robot it has never seen. Available through an API.'], src: 'https://robotico.market/news/dream-labs-raises-90-million-and-launches-dream-1-a-foundation-model-for-robots' },
    { n: 'Moonlake AI', hq: 'San Francisco, CA', site: 'https://moonlakeai.com/', usd: 28, last: [28, '2025-10', ['Seed', 'Seed'], null], p: ['Інтерактивні симуляції', 'Interactive simulations'], d: ['Інтерактивні світи й симуляції, на яких вчать роботів.', 'Interactive worlds and simulations for training robots.'], src: 'https://moonlakeai.com/blog/introducing-moonlake-ai' },
    { n: 'SpAItial', hq: 'London, UK', site: 'https://spaitial.ai/', usd: 13, last: [13, '2025-05', ['Seed', 'Seed'], null], p: ['3D-світи', '3D worlds'], d: ['3D-сцени, які підкоряються фізиці. Команда з Мюнхена й Лондона.', '3D scenes that obey physics. The team is in Munich and London.'], src: 'https://tech.eu/2026/04/16/we-are-where-chatgpt-was-five-years-ago-says-european-3d-ai-foundation-model-startup-boss/' },
  ],
  /* robot and car makers whose world model serves their own product */
  own: [
    { n: 'Wayve', hq: 'London, UK', site: 'https://wayve.ai/', usd: 2500, last: [1200, '2026-02', ['Раунд D', 'Series D'], 'Eclipse, Balderton'], p: ['Водій для авто, GAIA-4', 'Car driver, GAIA-4'], d: ['GAIA-4 вигадує дорожні сцени, на яких перевіряють водія.', 'GAIA-4 generates road scenes to test the driver.'], src: 'https://getleadwave.io/dossier/wayve', src2: 'https://wayve.ai/thinking/gaia-4/', add: 1 },
    { n: 'Rhoda AI', usd: 450, d: ['FutureVision уявляє наступні кадри й за ними обирає рух.', 'FutureVision imagines the next frames and picks the movement from them.'], src: 'https://www.rhoda.ai/news/press-release' },
    { n: '1X', usd: 134, d: ['1XWM: уявляє відео завдання, потім рухає роботом NEO.', '1XWM imagines a video of the task, then moves the NEO robot.'], src: 'https://1x.tech/discover/1x-world-model-lab', src2: 'https://multiples.vc/private-comps/1x' },
  ],
  /* [company, model, what it does, weights open, source] */
  big: [
    ['Google DeepMind', 'Genie 4', ['Інтерактивні світи з тексту або картинки', 'Interactive worlds from text or an image'], 0, 'https://deepmind.google/models/genie/'],
    ['AMD (World Labs)', 'Marble, Atlas', ['3D-сцени, по яких можна ходити', '3D scenes you can walk through'], 0, 'https://ir.amd.com/news-events/press-releases/detail/1306/amd-completes-acquisition-of-world-labs'],
    ['NVIDIA', 'Cosmos 3', ['Створює сцени й передбачає дії для роботів', 'Creates scenes and predicts actions for robots'], 1, 'https://www.nvidia.com/en-us/ai/cosmos/'],
    ['Meta', 'V-JEPA 2.1', ['Передбачає зміст відео, а не картинку', 'Predicts the meaning of video, not the picture'], 1, 'https://github.com/facebookresearch/vjepa2'],
    ['Waymo', 'Waymo World Model', ['Рідкісні дорожні ситуації, на основі Genie 3', 'Rare road situations, built on Genie 3'], 0, 'https://waymo.com/blog/2026/02/the-waymo-world-model-a-new-frontier-for-autonomous-driving-simulation'],
    ['Tesla', 'World Simulator', ['Відео, на якому вчать і перевіряють авто. Показували і з Optimus', 'Video for training and testing cars. Also shown with Optimus'], 0, 'https://www.humanoidsdaily.com/news/tesla-ai-chief-details-unified-world-simulator-for-fsd-and-optimus'],
    ['Alibaba', 'Qwen-RobotWorld', ['Відео роботів за текстовою командою', 'Robot video from a text command'], 0, 'https://www.alibabacloud.com/blog/qwen-robotworld-boundless-worlds-for-embodied-agents_603268'],
    ['Ant Group', 'LingBot-World 2.0', ['Інтерактивні світи', 'Interactive worlds'], 1, 'https://github.com/Robbyant/lingbot-world-v2'],
    ['Tencent', 'HY-World 2.0', ['3D-світи', '3D worlds'], 1, 'https://github.com/Tencent-Hunyuan/HY-World-2.0'],
    ['ByteDance', 'Seed-World', ['Світи наживо, доступ за запрошенням', 'Live worlds, by invitation'], 0, 'https://www.tokenpost.com/news/technology/76358'],
    ['AgiBot', 'Genie Envisioner 2.0', ['Симулятор для навчання й перевірки роботів', 'Simulator for training and testing robots'], 0, 'https://www.agibot.com/article/231/detail/57.html'],
    ['Unitree', 'UnifoLM-WMA-0', ['Передбачає наслідок дії робота', 'Predicts the result of a robot action'], 1, 'https://github.com/unitreerobotics/unifolm-world-model-action'],
  ],
  /* names that sound close but do something else */
  near: [
    ['Memories.ai', ['Не модель світу, а візуальна пам’ять: зберігає побачене, щоб пристрій міг його згадати. Залучила $16 млн.', 'Not a world model but a visual memory: it stores what was seen so a device can recall it. Raised $16M.'], 'https://techcrunch.com/2026/03/16/memories-ai-is-building-the-visual-memory-layer-for-wearables-and-robotics'],
    ['RLWRLD', ['Читається «real world». Робить моделі, що керують руками роботів на заводах, а не моделі світу. Залучила близько $41 млн.', 'Reads as “real world”. It makes models that control robot hands in factories, not world models. Raised about $41M.'], 'https://www.rlwrld.ai/en/news/62'],
  ],
};
/* the same companies in the catalogue */
for (const w of [...WORLD.top, ...WORLD.more, ...WORLD.own.filter(x => x.add)]) if (!COMPANIES.some(c => c[0] === w.n)) {
  COMPANIES.push([w.n, w.hq, 7, w.p, w.d, [`$${w.usd} млн разом`, `$${w.usd >= 1000 ? (w.usd / 1000).toFixed(2).replace(/\.?0+$/, '') + 'B' : w.usd + 'M'} in total`], w.last[3] || '', w.site, w.src]);
  CODATA[w.n] ||= { hq: w.hq, round: { n: w.last[2], usd: w.last[0], date: w.last[1], lead: w.last[3], src: w.src2 && !/praxis|gaia/.test(w.src2) ? w.src2 : w.src }, dep: [] };
}
COMPANIES.push(['Memories.ai', 'San Francisco, CA', 7, ['Візуальна пам’ять', 'Visual memory'], WORLD.near[0][1], ['Seed $16M', 'Seed $16M'], 'Susa Ventures', 'https://memories.ai/', WORLD.near[0][2]]);
CODATA['Memories.ai'] ||= { hq: 'San Francisco, CA', round: { n: ['Seed і розширення', 'Seed and extension'], usd: 16, date: '2026-03', lead: 'Susa Ventures', src: WORLD.near[0][2] }, dep: [] };
