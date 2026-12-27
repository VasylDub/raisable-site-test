/* ============================================================
   Robotics Industry Atlas: the two forms and page analytics.
   1. "Get in touch": a request from a corporate team, a startup or
      an investor. It uses the lead types the form relay already
      knows, so the person lands in the CRM like any other lead.
   2. "Suggest an edit": a company, a contract or a correction.
      Nothing a visitor sends appears on the page by itself: each
      suggestion goes to the review queue and a person checks it.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Config ---------- */
  var RELAY = 'https://script.google.com/macros/s/AKfycbzjXFmkOy9jGCG8TuO1PCh7ZhMrq96sFLHlHHGtcJlFB1MTqhiGZIcXWTTzpiPZoXm0aA/exec';
  var INBOX = 'https://formspree.io/f/mrewovpk';
  // The relay (v3.2 and later) turns a suggestion into a review task in ClickUp.
  // If it does not answer, the suggestion goes to the Formspree inbox.
  var MIN_FILL_MS = 4000;

  var params = new URLSearchParams(location.search);
  var DEMO = /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname) || location.protocol === 'file:' || params.get('demo') === '1';
  var $ = function (id) { return document.getElementById(id); };

  function track(name, data) {
    if (window.gtag && params.get('demo') !== '1') window.gtag('event', name, Object.assign({ track: 'robotics' }, data || {}));
    if (DEMO && window.console) console.debug('[analytics]', name, data || {});
  }

  /* ---------- Where the visitor is in the atlas ----------
     The closing card keeps its title and speaks to whoever reads this kind of page. */
  var CARD = {
    founder: 'We invite robotics founders to small events in Silicon Valley with corporate teams and investors. Tell us who you want to meet, and we will invite you when one fits.',
    investor: 'We invite investors to small events in Silicon Valley with robotics founders and corporate teams. Tell us who you want to meet, and we will invite you when one fits.',
    '': 'We run small robotics events in Silicon Valley, where founders, investors and corporate teams meet. Tell us who you want to meet, and we will invite you when one fits.'
  };
  var ROLE = { startup: 'founder', lean: 'founder', investors: 'investor' };
  var place = { tab: 'robots', hash: '', label: 'Robots' }, lastTab = '', lastItem = null, waiting = null;
  window.atlasView = function (tab, hash, label) {
    place = { tab: tab, hash: hash, label: label };
    if (tab !== lastTab) {
      lastTab = tab;
      $('ask-p').textContent = CARD[ROLE[tab] || ''];
      track('atlas_view', { atlas_tab: tab });
    }
    // what people open: a robot, a hand, a part, a layer, a company. An item counts when the address names it,
    // so the one a tab shows by default does not, and closing a part does not count its robot again
    var item = String(label), back = lastItem && lastItem.indexOf(item + ', ') === 0;
    if (item !== lastItem && !back && location.hash.indexOf('-') > 0) track('atlas_item_view', { atlas_tab: tab, atlas_item: item.slice(0, 100) });
    lastItem = item;
    if (waiting) { var f = waiting; waiting = null; f(); }
  };

  /* ---------- Validation, shared by both forms ---------- */
  function wrap(input) { return input.closest('.field'); }
  function clearError(input) {
    input.classList.remove('is-invalid'); input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby');
    var e = wrap(input).querySelector('.field-error'); if (e) e.remove();
  }
  function setError(input, msg) {
    clearError(input); input.classList.add('is-invalid'); input.setAttribute('aria-invalid', 'true');
    var p = document.createElement('p'); p.className = 'field-error'; p.id = input.id + '-err'; p.textContent = msg;
    input.setAttribute('aria-describedby', p.id); wrap(input).appendChild(p);
  }
  function groupError(box, msg) {
    var e = box.querySelector('.field-error'); if (e) e.remove();
    if (msg) { e = document.createElement('p'); e.className = 'field-error'; e.setAttribute('role', 'alert'); e.textContent = msg; box.appendChild(e); }
  }
  var EMPTY = { email: 'Add your email, so we can reply.', linkedin: 'Add your LinkedIn profile, so we know who is writing.', name: 'Add your name.', company: 'Add your company.', need: 'Tell us who you want to meet. One sentence is enough.' };
  var AGREE = 'Tick this box, so we can use your details to reply.';
  function check(input) {
    var v = input.value.trim(), how = input.getAttribute('data-validate');
    if (input.required && !v) { setError(input, EMPTY[input.name] || 'Fill this in, please.'); return false; }
    if (v && input.type === 'email' && !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(v)) { setError(input, 'Check the email address.'); return false; }
    if (v && (how === 'url' || how === 'linkedin')) {
      if (!/^https?:\/\//i.test(v)) v = 'https://' + v;
      if (how === 'linkedin' && !/^https?:\/\/([a-z0-9-]+\.)?linkedin\.com\/(in|company|pub|school)\/[^\s/?#]+/i.test(v)) { setError(input, 'Paste the link to your profile, like linkedin.com/in/your-name.'); return false; }
      if (how === 'url' && !/^https?:\/\/[^\s/]+\.[^\s/]{2,}/i.test(v)) { setError(input, 'Paste a full link, like company.com/news.'); return false; }
      input.value = v;
    }
    if (v && how === 'x') {
      var m = v.match(/^(?:https?:\/\/)?(?:www\.|mobile\.)?(?:x|twitter)\.com\/@?([A-Za-z0-9_]{1,15})(?:[/?#].*)?$/i) || v.match(/^@?([A-Za-z0-9_]{1,15})$/);
      if (!m) { setError(input, 'Type a handle, like @name, or leave it empty.'); return false; }
      input.value = '@' + m[1];
    }
    clearError(input); return true;
  }
  function agree(box, off) {
    groupError(wrap(box), off ? AGREE : '');
    if (off) { var e = wrap(box).querySelector('.field-error'); e.id = box.id + '-err'; box.setAttribute('aria-invalid', 'true'); box.setAttribute('aria-describedby', e.id); }
    else { box.setAttribute('aria-invalid', 'false'); box.removeAttribute('aria-describedby'); }
  }
  function checkAll(root) {
    var bad = null;
    root.querySelectorAll('input[type="text"]:not(.gotcha), input[type="email"], textarea').forEach(function (i) { if (!i.closest('[hidden]') && !check(i) && !bad) bad = i; });
    root.querySelectorAll('input[type="checkbox"][required]').forEach(function (i) { agree(i, !i.checked); if (!i.checked && !bad) bad = i; });
    return bad;
  }

  /* ---------- Sending ---------- */
  // The field nobody sees. Browsers used to put the company of a saved address into it, so it is read-only,
  // has a neutral name, and what a browser filled in does not count.
  function trapOf(form) {
    var t = form.elements.rb_check, auto = false;
    if (!t) return '';
    [':autofill', ':-webkit-autofill'].forEach(function (s) { try { auto = auto || t.matches(s); } catch (e) {} });
    return auto ? '' : t.value.trim();
  }
  function uuid() { return window.crypto && crypto.randomUUID ? crypto.randomUUID() : 'a-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10); }
  function utm() {
    var u = {}; ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(function (k) { u[k] = params.get(k) || ''; });
    if (!u.utm_source && !u.utm_campaign) { try { u = JSON.parse(sessionStorage.getItem('rsbl_rb_utm') || 'null') || u; } catch (e) {} }
    return u;
  }
  function inbox(d) {
    var fd = new FormData(); Object.keys(d).forEach(function (k) { if (k !== 'company_fax') fd.append(k, d[k]); });
    return fetch(INBOX, { method: 'POST', body: fd, headers: { Accept: 'application/json' } }).then(function (r) { if (!r.ok) throw new Error('inbox ' + r.status); });
  }
  function send(d) {
    if (DEMO) { window.__atlasLast = d; if (window.console) console.info('[atlas] preview, not sent', d); return new Promise(function (r) { setTimeout(r, 400); }); }
    // 30 seconds without an answer counts as no answer
    var stop = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (stop) stop.abort(); }, 30000);
    return fetch(RELAY, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d), signal: stop ? stop.signal : undefined })
      .then(function (r) { return r.json(); }).then(function (r) { clearTimeout(timer); if (!r.ok) throw new Error('relay'); }).catch(function () { clearTimeout(timer); return inbox(d); });
  }
  /* who they are stays for the next form in this visit, so nobody types it twice */
  var me = {}, KEEP = ['name', 'email', 'linkedin', 'x_handle', 'company'];
  function fill(form) { KEEP.forEach(function (k) { var el = form.elements[k]; if (el && me[k] && !el.value) el.value = me[k]; }); }

  /* ---------- One dialog: opening, closing, sending ---------- */
  function dialog(o) {
    var self = { modal: $(o.id + '-modal'), form: $(o.id + '-form'), done: $(o.id + '-done'), spot: place, openedAt: 0, startedAt: 0, sid: '', refilled: false };
    var modal = self.modal, form = self.form, done = self.done, trigger = null;
    self.close = function () { modal.close(); };
    self.show = function (btn, focus) {
      trigger = btn || document.activeElement; self.spot = place;
      // text that is already here before anyone typed: the browser put it back when the person returned to the page
      if (!self.startedAt && ['need', 'name', 'email'].some(function (k) { return form.elements[k] && form.elements[k].value; })) self.refilled = true;
      form.hidden = false; done.hidden = true; fill(form); if (!form.querySelector('[type="submit"]').disabled) form.querySelector('.form-status').textContent = '';
      if (!modal.open) modal.showModal();
      self.openedAt = Date.now(); modal.scrollTop = 0;
      if (focus) focus.focus({ preventScroll: true });
    };
    // a press that starts inside, like selecting text, must not close the dialog when it ends outside
    var pressed = null;
    modal.addEventListener('pointerdown', function (e) { pressed = e.target; });
    modal.addEventListener('click', function (e) { if ((e.target === modal && pressed === modal) || e.target.closest('[data-close]')) modal.close(); });
    modal.addEventListener('close', function () { if (trigger && trigger.isConnected) trigger.focus({ preventScroll: true }); trigger = null; });
    form.addEventListener('change', function (e) { if (e.target.name === 'consent' && e.target.checked) agree(e.target, false); });
    form.addEventListener('input', function (e) { self.sid = ''; if (e.isTrusted && !self.startedAt) self.startedAt = Date.now(); if (e.target.classList.contains('is-invalid')) clearError(e.target); });
    self.base = function () {
      return Object.assign({
        track: 'robotics', submission_id: self.sid = self.sid || uuid(), lead_status: 'complete', restored: me.email || self.refilled ? 'yes' : '',
        submitted_at: new Date().toISOString(), form_opened_at: new Date(self.startedAt || self.openedAt).toISOString(),
        page_url: location.href.split('#')[0].split('?')[0] + '#' + self.spot.hash, atlas_place: self.spot.label, referrer: document.referrer || ''
      }, utm());
    };
    function success(d) {
      form.hidden = true; done.hidden = false;
      done.querySelector('[data-to]').textContent = d.email; done.querySelector('[data-opted]').hidden = d.newsletter !== 'yes';
      done.querySelectorAll('[data-kinds]').forEach(function (p) { p.hidden = (p.getAttribute('data-kinds') === 'message') !== (d.kind === 'other'); });
      modal.scrollTop = 0; done.focus({ preventScroll: true });
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!o.ready()) return;
      var status = form.querySelector('.form-status'), btn = form.querySelector('[type="submit"]'), d = o.payload(self);
      status.textContent = ''; status.className = 'form-status';
      // A bot answers in a blink, or fills the hidden field: say thanks, send nothing. After 30 seconds the relay
      // decides. Someone who already sent a form is not a bot.
      var ms = Date.now() - (self.startedAt || self.openedAt);
      if (me.email) delete d.company_fax;
      else if ((ms < MIN_FILL_MS && !self.refilled) || (d.company_fax && ms < 31000)) { success(d); return; }
      btn.disabled = true; status.textContent = 'Sending…';
      send(d).then(function () {
        o.sent.forEach(function (n) { track(n, o.stats(d, self)); });
        KEEP.forEach(function (k) { if (d[k]) me[k] = d[k]; });
        form.reset(); self.startedAt = 0; self.sid = ''; self.refilled = false; status.textContent = ''; o.after(d); success(d);
      }).catch(function () {
        status.className = 'form-status err'; status.textContent = 'It did not go through. Your text is still here, so try again, or write to ops@raisable.vc.';
        track('form_error', { type: o.stats(d, self).type, reason: 'network' });
      }).then(function () { btn.disabled = false; if (modal.open && !form.hidden && document.activeElement === document.body) btn.focus({ preventScroll: true }); });
    });
    if (DEMO) form.querySelector('.fx-fine').insertAdjacentText('afterbegin', 'Preview: nothing is sent. ');
    return self;
  }
  function read(form, d) {
    var trap = trapOf(form); if (trap) d.company_fax = trap;
    new FormData(form).forEach(function (v, k) {
      if (k === 'rb_check') return;
      var el = form.elements[k], node = el.nodeType ? el : el[0]; if (node.closest('[hidden]')) return;
      v = typeof v === 'string' ? v.trim() : v; d[k] = d[k] && node.type === 'checkbox' ? d[k] + '; ' + v : v;
    });
    d.newsletter = d.newsletter === 'yes' ? 'yes' : 'no'; return d;
  }

  /* ---------- 1. Get in touch ---------- */
  // sample answers to "Who do you want to meet?", short enough for two lines on a phone
  var MEET = {
    corporate: ['Startups that automate truck unloading, for our logistics unit', 'Seed to Series B vision startups, for our venture arm', 'Humanoid makers ready for a paid pilot in our plant'],
    founder: ['We are looking for automotive CVCs to discuss a POC', 'We are ready to scale and want to talk with corporates', 'Seed investors who know robot hands'],
    investor: ['Seed-stage companies working on dexterous hands', 'Series A founders with paid warehouse deployments', 'Corporate teams that already run humanoid pilots'],
    other: ['Engineers who build robot hands', 'Founders who deploy robots in hospitals', 'Teams that open their robot data to researchers'],
    '': ['Seed-stage companies working on dexterous hands', 'We are looking for automotive CVCs to discuss a POC', 'Startups that automate truck unloading, for our logistics unit']
  };
  /* The empty field types the samples one after another, once, and rests on the last one.
     It stops when someone writes, and stands still for people who asked for less motion. */
  var typing = 0;
  function samples(el, list) {
    var i = 0, n = 0, back = false;
    clearTimeout(typing); el.placeholder = list[0];
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    typing = setTimeout(function tick() {
      if (el.value || !el.closest('dialog').open) { el.placeholder = list[i]; return; }
      n += back ? -1 : 1; el.placeholder = list[i].slice(0, n);
      var wait = back ? 16 : 42;
      if (!back && n >= list[i].length) { if (i === list.length - 1) return; back = true; wait = 1900; }
      else if (back && n <= 0) { back = false; i++; wait = 260; }
      typing = setTimeout(tick, wait);
    }, 300);
  }
  var ROLES = { corporate: 1, founder: 1, investor: 1, other: 1 };
  var askForm = $('ask-form');
  function role() { return askForm.elements.role.value; }
  function syncRole() {
    var r = role();
    askForm.querySelectorAll('[data-role]').forEach(function (b) { b.hidden = b.getAttribute('data-role') !== r; });
    samples($('ak-need'), MEET[r || '']);
  }
  var PICK = { founder: ['ak-stage', 'deployment_stage'], investor: ['ak-check', 'stage_focus'] };
  var ask = dialog({
    id: 'ask', sent: ['form_submit', 'generate_lead'],
    ready: function () {
      var r = role(), bad = null, p = PICK[r];
      groupError($('ak-role'), r ? '' : 'Choose one.'); if (!r) bad = askForm.querySelector('[name="role"]');
      if (p) { var none = !askForm.querySelector('[name="' + p[1] + '"]:checked'); groupError($(p[0]), none ? (p[1] === 'stage_focus' ? 'Choose at least one.' : 'Choose one.') : ''); if (none && !bad) bad = askForm.querySelector('[name="' + p[1] + '"]'); }
      var field = checkAll(askForm);
      if (!bad || (field && field.compareDocumentPosition(bad) & 4)) bad = field || bad; // the first one on the page
      if (bad) { bad.focus(); track('form_error', { type: 'atlas_ask' }); }
      return !bad;
    },
    payload: function (self) {
      var d = read(askForm, self.base()), r = d.role, need = d.need; delete d.role; delete d.need;
      d.type = r === 'other' ? 'corporate' : r; d.form_version = 'atlas-ask-v3'; d.wants_to_meet = need; d.form_variant = r === 'other' ? 'atlas-other' : 'atlas';
      d.heard_from = 'Robotics Industry Atlas';
      if (r === 'investor') d.fund_name = d.company;
      d.notes = '[Robotics Atlas] ' + (r === 'founder' ? 'startup' : r) + ' | wants to meet: ' + need + (d.deployment_stage ? ' | robots today: ' + d.deployment_stage : '') + ' | was reading: ' + d.atlas_place + ' | newsletter: ' + d.newsletter;
      return d;
    },
    stats: function (d, self) { return { type: 'atlas_ask_' + (d.form_variant === 'atlas-other' ? 'other' : d.type), atlas_tab: self.spot.tab }; },
    after: syncRole
  });
  function openAsk(from, btn, as) {
    var r = as || ROLE[place.tab] || '';
    if (r && !role()) askForm.elements.role.value = r;
    syncRole();
    ask.show(btn, r ? $('ak-need') : askForm.querySelector('[name="role"]:checked') || askForm.querySelector('[name="role"]'));
    track('atlas_ask_open', { cta: from, atlas_tab: ask.spot.tab });
  }
  askForm.addEventListener('change', function (e) {
    if (e.target.name === 'role') { syncRole(); groupError($('ak-role'), ''); }
    for (var k in PICK) if (e.target.name === PICK[k][1]) groupError($(PICK[k][0]), '');
  });

  /* ---------- 2. Suggest an edit ---------- */
  var TEXT = {
    company: ['Anything else we should know?', 'Customers, price, where to buy', false],
    contract: ['What is it, how big and since when?', '40 robots in two warehouses, March 2026', true],
    error: ['What is wrong, and what should it say?', 'The battery supplier is now another company', true],
    other: ['Your message', '', true]
  };
  var fixForm = $('fix-form'), steps = fixForm.querySelectorAll('[data-step]'), step = 1;
  function kind() { return fixForm.elements.kind.value; }
  function syncKind() {
    var k = kind(), t = TEXT[k];
    fixForm.querySelectorAll('[data-for]').forEach(function (b) { b.hidden = b.getAttribute('data-for') !== k; });
    $('fx-text-l').textContent = t[0]; $('fx-text').placeholder = t[1]; $('fx-text').required = t[2]; $('fx-text-o').hidden = t[2]; $('fx-text-r').hidden = !t[2];
    fixForm.querySelectorAll('.is-invalid').forEach(clearError);
  }
  function go(n, focus) {
    step = n;
    steps.forEach(function (s) { s.hidden = +s.getAttribute('data-step') !== n; });
    $('fx-n').textContent = 'Step ' + n + ' of 2';
    fixForm.querySelector('.fx-count').style.setProperty('--done', n * 50 + '%');
    fix.modal.scrollTop = 0;
    if (focus) focus.focus({ preventScroll: true });
  }
  var fix = dialog({
    id: 'fix', sent: ['atlas_suggest_submit'],
    ready: function () {
      if (step === 1) { next(); return false; }
      var bad = checkAll(steps[1]);
      if (bad) { bad.focus(); track('form_error', { type: 'atlas_' + kind(), step: 2 }); }
      return !bad;
    },
    payload: function (self) {
      steps[0].hidden = false; var d = read(fixForm, Object.assign(self.base(), { type: 'atlas', form_version: 'atlas-v4', review_status: 'needs review' })); steps[0].hidden = true;
      var name = { error: d.atlas_place, company: d.suggested_company, contract: d.seller + ' → ' + d.buyer, other: d.atlas_place }[d.kind];
      d.subject_name = name;
      if (d.suggested_company && d.suggested_company.toLowerCase() === d.company.toLowerCase()) d.website = d.suggested_website;
      d._subject = 'Atlas, ' + { error: 'fix a mistake', company: 'add a company', contract: 'add a project or contract', other: 'message' }[d.kind] + ': ' + name + ' (from ' + d.name + ', ' + d.company + ')';
      d.notes = '[Robotics Atlas] ' + d.kind + ' | ' + name + ' | ' + d.company + (d.org_type ? ' (' + d.org_type + ')' : '') + ' | ' + d.linkedin + (d.source_url ? ' | source: ' + d.source_url : '') + ' | newsletter: ' + d.newsletter;
      return d;
    },
    stats: function (d, self) { return { type: 'atlas_' + d.kind, atlas_tab: self.spot.tab, org_type: d.org_type || undefined }; },
    after: function (d) { offered = ''; fixForm.elements.org_type.value = d.org_type || ''; fixForm.elements.kind.value = d.kind; }
  });
  var sentFrom = '', offered = '';
  function openFix(k, btn) {
    fixForm.elements.kind.value = TEXT[k] ? k : 'company'; syncKind();
    if (sentFrom !== kind() + place.hash) fix.sid = ''; // another subject is another suggestion, even after a failed send
    sentFrom = kind() + place.hash; fix.show(btn);
    $('fx-where').textContent = fix.spot.label;
    go(1, fixForm.querySelector('input[name="kind"]:checked'));
    track('atlas_suggest_open', { type: 'atlas_' + kind(), atlas_tab: fix.spot.tab });
  }
  window.atlasSuggest = function (k) { openFix(k); };
  function next() {
    var bad = checkAll(steps[0]);
    if (bad) { bad.focus(); track('form_error', { type: 'atlas_' + kind(), step: 1 }); return; }
    // most people add their own company: offer its name, they can change it
    var co = fixForm.elements.company;
    if (!co.value || co.value === offered) co.value = offered = kind() === 'company' ? fixForm.elements.suggested_company.value : '';
    go(2, steps[1].querySelector('.form-title'));
    track('atlas_suggest_step', { type: 'atlas_' + kind(), step: 2 });
  }
  fixForm.addEventListener('change', function (e) { if (e.target.name === 'kind') syncKind(); });
  fixForm.querySelector('[data-back]').addEventListener('click', function () { go(1, fixForm.querySelector('input[name="kind"]:checked')); });
  fixForm.querySelector('[data-next]').addEventListener('click', next);
  fix.modal.querySelector('[data-another]').addEventListener('click', function () { openFix(kind()); });

  /* ---------- Buttons on the page ---------- */
  document.addEventListener('click', function (e) {
    var s = e.target.closest('[data-suggest]'), a = e.target.closest('[data-lead]'), j = e.target.closest('[data-jump]'), l = e.target.closest('[data-luma]');
    if (s) openFix(s.getAttribute('data-suggest'), s);
    if (a) { e.preventDefault(); openAsk(a.getAttribute('data-lead'), a); }
    if (j) { e.preventDefault(); $(j.getAttribute('data-jump')).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
    if (l) luma(l);
  });
  function luma(l) { var cta = 'atlas_' + l.getAttribute('data-luma'); track('luma_click', { cta: cta }); track('atlas_luma_click', { cta: cta, atlas_tab: place.tab }); }
  document.addEventListener('auxclick', function (e) { var l = e.button === 1 && e.target.closest('[data-luma]'); if (l) luma(l); });

  /* One "Get in touch" on the screen at a time: while the header or the closing card
     shows it, the sticky bar and the phone dock do not. */
  if (window.IntersectionObserver) {
    var seen = {}, watch = new IntersectionObserver(function (es) {
      es.forEach(function (e) { seen[e.target.id || e.target.className] = e.isIntersecting; });
      var off = Object.keys(seen).some(function (k) { return seen[k]; });
      $('dock').classList.toggle('away', off); document.body.classList.toggle('ask-away', off);
    }, { rootMargin: '0px 0px -70px 0px' });
    [$('nav'), $('suggest'), document.querySelector('.footer')].forEach(function (n) { watch.observe(n); });
  }

  syncKind(); syncRole();
  // "List your company" on the Robotics page leads here with ?add=company, other pages can use ?ask=corporate
  var add = params.get('add'), want = params.get('ask');
  if (Object.prototype.hasOwnProperty.call(TEXT, add || '') || Object.prototype.hasOwnProperty.call(ROLES, want || '')) {
    params.delete('add'); params.delete('ask');
    history.replaceState(null, '', location.pathname + (params.toString() ? '?' + params : '') + location.hash);
    // the form opens once the atlas knows which page this is, or without it if the atlas did not start
    waiting = function () { if (TEXT[add]) openFix(add); else openAsk('link', null, want); };
    setTimeout(function () { if (waiting) { var f = waiting; waiting = null; f(); } }, 3000);
  }
})();
