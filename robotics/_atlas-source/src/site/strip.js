// Leaves only the English half of a source file. Usage: node --expose-internals strip.js in.js > out.js
const acorn = require('internal/deps/acorn/acorn/dist/acorn'), fs = require('fs');
const CY = /[\u0400-\u04ff]/;
/* an alternative in Ukrainian goes whole: /a|b/, not /a| /, which would match any space */
const regex = (out, n, odd, name) => { const q = new RegExp(out.slice(1, out.lastIndexOf('/')), n.regex.flags.replace('g', '')); if ([' ', 'a b'].some(t => q.test(t) && !new RegExp(n.regex.pattern, n.regex.flags.replace('g', '')).test(t))) odd.push(name + ': this pattern matches too much in English: ' + out); return out; };
module.exports = function strip(code, name = '') {
  const ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'script' }), odd = [];
  const kids = n => { const o = []; for (const k in n) { const v = n[k]; if (k === 'type') continue; if (Array.isArray(v)) v.forEach(x => x && x.type && o.push(x)); else if (v && typeof v === 'object' && v.type) o.push(v); } return o.sort((a, b) => a.start - b.start); };
  const has = n => CY.test(code.slice(n.start, n.end));
  /* prints a node, replacing parts of it */
  const pr = n => {
    if (n.type === 'CallExpression' && n.callee.name === 'L' && n.arguments.length === 2) return '(' + pr(n.arguments[1]) + ')';
    if (n.type === 'Literal' && has(n)) { if (n.regex) return regex(code.slice(n.start, n.end).replace(/\|[^|()\/]*[\u0400-\u04ff][^|()\/]*(?=[|)\/])/g, '').replace(/([(\/])[^|()\/]*[\u0400-\u04ff][^|()\/]*\|/g, '$1').replace(/\(\?!?[^()]*[\u0400-\u04ff][^()]*\)|\[[^\]]*[\u0400-\u04ff][^\]]*\]|[\u0400-\u04ff]+/g, ''), n, odd, name); const bar = typeof n.value === 'string' && /^[^|]+\|([^|\u0400-\u04ff]+)$/.exec(n.value); return bar ? JSON.stringify(bar[1]) : null; }  /* 'uk|en' in one string */
    if (n.type === 'TemplateElement' && has(n)) { odd.push(name + ': ' + code.slice(n.start, n.end).slice(0, 90)); return code.slice(n.start, n.end).replace(/[\u0400-\u04ff]+/g, ''); }
    let out = '', at = n.start;
    for (const k of kids(n)) {
      if (k.start < at) continue;                       /* shorthand properties repeat the same node */
      out += code.slice(at, k.start); let s = pr(k);
      if (s === null) { const inList = n.type === 'ArrayExpression' || n.type === 'CallExpression'; if (!inList) odd.push(name + ': ' + code.slice(n.start, n.end).slice(0, 110).replace(/\n/g, ' ')); s = inList ? '0' : "''"; }
      else if (k.type === 'TemplateLiteral' && (n.type === 'ArrayExpression' || n.type === 'CallExpression') && has(k) && k.quasis.some(q => CY.test(q.value.raw))) { odd.pop(); s = '0'; }
      out += s; at = k.end;
    }
    return out + code.slice(at, n.end);
  };
  let body = pr(ast); body = code.slice(0, ast.start) + body + code.slice(ast.end);
  body = body.replace(/\/\*[^*]*\*+(?:[^/*][^*]*\*+)*\//g, m => CY.test(m) ? '' : m);
  return [body, odd];
};
if (require.main === module) { const [b, o] = module.exports(fs.readFileSync(process.argv[2], 'utf8'), process.argv[2]); process.stdout.write(b); o.forEach(x => console.error(x)); }
