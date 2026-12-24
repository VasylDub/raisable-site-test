/* ---------- who backs a company when the latest round names no lead. inv = known backers, isrc = where it says so ---------- */
const BACKERS = {
  'AMI Labs': { lead: 'Cathay Innovation, Greycroft, Bezos Expeditions' },
  'Veeda AI': { inv: 'Khosla Ventures, Radical Ventures' },
  'General Intuition': { lead: 'Valor Equity Partners', src: 'https://siliconangle.com/2026/09/29/world-model-startup-general-intuition-closes-220m-investment/' },
  'Moonlake AI': { lead: 'AIX Ventures, Threshold, NVentures', src: 'https://techstartups.com/2025/10/01/moonlake-ai-launches-with-28m-to-let-anyone-build-interactive-game-worlds-in-minutes/' },
  'SpAItial': { lead: 'Earlybird', src: 'https://tech.eu/2025/05/27/spaitial-emerges-from-stealth-with-13m-seed-for-ai-native-3d-applications/' },
  'Shengshu': { inv: 'Alibaba Cloud' },
  'GigaAI': { inv: 'Fosun RZ Capital, Fortune Capital', isrc: 'https://www.sohu.com/a/1038929428_114778' },
  'Manifold AI': { inv: ['China Reform Fund, фонд Temasek', 'China Reform Fund, a Temasek fund'], isrc: 'https://news.pedaily.cn/202606/565342.shtml' },
  'Sharpa': { inv: 'Alibaba, Tencent, JD.com' },
  'PSYONIC': { inv: 'Lori Greiner, Daymond John, Kevin O’Leary', isrc: 'https://giesbusiness.illinois.edu/news/2024/02/28/iventure-alum-lands--1-million-shark-tank-investment-for-psyonic-and-ability-hand' },
};
for (const c of COMPANIES) {
  const v = CODATA[c[0]] ||= { hq: c[1], dep: [] }, b = BACKERS[c[0]];
  if (!v.round && c[5]) v.round = { n: Array.isArray(c[5]) ? c[5] : [c[5], c[5]], usd: null, date: null, src: c[8], ...(/M&A|division|stake/i.test(c[5][1]) ? { owner: c[6] } : { inv: c[6] }) };
  const r = v.round; if (!r) continue;
  if (b) Object.assign(r, b);
  else if (!r.lead && !r.inv && !r.owner && c[6] && !/public|\bIPO|SPAC|owned|bought|acquired/i.test(r.n[1])) { r.inv = c[6]; if (c[8] !== r.src) r.isrc = c[8]; }
}
