/* Eyes Closed for your own site. Runs inside the visitor's own tab and sends nothing anywhere.
   No innerHTML, style tags or outside files: strict sites block those.
   tester(window) opens the test. tester(null, code) only checks pasted code and returns the faults. */
export function tester(w, code) {
  const live = !code, d = live ? w.document : new DOMParser().parseFromString(code, 'text/html');
  if (live && w.__eyesClosed) { w.__eyesClosed(); return; }
  const css = (e, p) => w.getComputedStyle(e, p), tidy = (s) => (s || '').replace(/[\s\uE000-\uF8FF\u200B-\u200D\uFEFF]+/g, ' ').trim(); /* icon-font letters can't be said */
  const OFF = '[hidden],script,style,template,noscript,[style*="display:none" i],[style*="display: none" i]';
  const gone = (e) => live ? css(e).display === 'none' || css(e).visibility === 'hidden' : e.matches(OFF);
  const hidden = (e) => { if (e.closest('[aria-hidden=true],[inert],noscript')) return true; return live ? !e.checkVisibility({ visibilityProperty: true }) : !!e.closest(OFF); };
  const inner = (e) => {
    let s = [...e.childNodes].map((n) => n.nodeType === 3 ? n.textContent : n.nodeType !== 1 || n.getAttribute('aria-hidden') === 'true' || /^(SCRIPT|STYLE)$/.test(n.tagName) || gone(n) ? '' : tidy(n.getAttribute('aria-label')) || (n.tagName === 'IMG' ? n.alt : n.tagName.toLowerCase() === 'svg' ? n.querySelector('title')?.textContent || '' : inner(n))).join(' ');
    if (live && !tidy(s)) for (const p of ['::before', '::after']) { const c = css(e, p).content; if (/^"/.test(c)) s += c.split('" / "').pop().replace(/^"|"$/g, ''); }
    return s;
  };
  const nameOf = (e) => {
    const by = e.getAttribute('aria-labelledby'), root = e.getRootNode();
    const s = tidy(by ? by.split(/\s+/).map((i) => root.getElementById?.(i)?.textContent || '').join(' ') : '') || tidy(e.getAttribute('aria-label'));
    if (s) return s;
    if (e.matches('input,select,textarea')) return tidy([...(e.labels || [])].map(inner).join(' ')) || (/^(submit|reset)$/.test(e.type) ? e.value || e.type : e.type === 'button' ? e.value : e.type === 'image' ? tidy(e.alt) : '') || tidy(e.title) || tidy(e.placeholder);
    if (/^(combobox|textbox|searchbox)$/.test(e.getAttribute('role'))) return tidy(e.title) || tidy(e.getAttribute('aria-placeholder')); /* its text is what was chosen, not its label */
    return (e.tagName === 'IMG' ? tidy(e.alt) : tidy(inner(e))) || tidy(e.title);
  };
  const ROLES = { button: 'button', link: 'link', checkbox: 'checkbox', radio: 'radio button', tab: 'tab', menuitem: 'menu item', switch: 'switch', combobox: 'box to choose from', textbox: 'box to type in', searchbox: 'box to type in', heading: 'heading', img: 'image' };
  const roleOf = (e) => {
    const r = ROLES[e.getAttribute('role')], t = String(e.tagName).toUpperCase(); if (r) return r;
    if (t === 'A') return e.hasAttribute('href') ? 'link' : '';
    if (t === 'BUTTON' || t === 'SUMMARY') return 'button';
    if (t === 'SELECT') return 'box to choose from';
    if (t === 'TEXTAREA') return 'box to type in';
    if (t === 'INPUT') return e.type === 'hidden' ? '' : /^(submit|button|reset|image)$/.test(e.type) ? 'button' : e.type === 'radio' ? 'radio button' : e.type === 'checkbox' ? 'checkbox' : e.type === 'range' ? 'slider' : 'box to type in';
    return /^H[1-6]$/.test(t) ? 'heading' : t === 'IMG' ? 'image' : '';
  };
  const FILE = /\.(jpe?g|png|webp|gif|svg|avif)$|^(img|dsc|image)[_-]?\d+$/i;

  /* an open pop-up window blocks the rest of the page, for people and for us */
  const popup = () => live ? [...d.querySelectorAll('dialog:modal')].pop() : null;

  function scan() {
    const items = [], faults = [], add = (kind, e) => faults.push({ kind, e }), seen = [];
    (function walk(root) { for (const e of root.querySelectorAll('*')) { if (e.tagName === 'EYES-CLOSED') continue; seen.push(e); if (e.shadowRoot) walk(e.shadowRoot); } })(popup() || d.body);
    let inside = null;
    /* a form with a box named "closest" or "matches" hides those functions from us: skip that form, not the page */
    const look = (e) => {
      if (inside?.contains(e)) return;
      const role = roleOf(e);
      if (!role) {
        if (e.hasAttribute('onclick') && !e.hasAttribute('tabindex') && !e.querySelector('a,button,input') && !e.closest('a,button,label') && !/^(BODY|LABEL)$/.test(e.tagName) && !hidden(e)) add('mouse', e);
        const own = tidy([...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' '));
        if (/[\p{L}\p{N}]/u.test(own) && !/^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT|OPTION|TITLE|TEXT|LABEL|IFRAME)$/i.test(e.tagName) && !hidden(e)) {
          const whole = ![...e.querySelectorAll('*')].some((x) => roleOf(x) || !/^(SPAN|B|STRONG|EM|I|SMALL|SUP|SUB|U|S|BR|WBR|TIME|ABBR|CODE|MARK)$/.test(x.tagName));
          items.push({ e, name: (whole ? tidy(inner(e)) : own).slice(0, 160), role: '' }); if (whole) inside = e;
        }
        return;
      }
      if (hidden(e)) return;
      const name = nameOf(e);
      if (role === 'image') {
        if (/^(presentation|none)$/.test(e.getAttribute('role'))) return;
        if (!name && !e.hasAttribute('alt')) { add('noalt', e); items.push({ e, name: (/^(data|blob):/.test(e.getAttribute('src')) ? '' : e.getAttribute('src') || '').split(/[?#]/)[0].split('/').pop().replace(/\.\w+$/, '').slice(0, 40), role }); return; }
        if (FILE.test(name)) add('file', e);
        if (name) items.push({ e, name, role });
        return;
      }
      if (role === 'heading' && e.querySelector('a[href],button')) { if (!name) add('emptyhead', e); items.push({ e, name, role }); return; }
      inside = e;
      if (!name) add(role === 'heading' ? 'emptyhead' : role === 'button' ? 'button' : role === 'link' ? 'link' : 'field', e);
      items.push({ e, name, role });
    };
    for (const e of seen) try { look(e); } catch {}
    if (items.length && (live || /<body/i.test(code)) && !popup() && !items.some((i) => i.role === 'heading')) faults.push({ kind: 'nohead', e: null });
    return { items, faults };
  }

  /* what each fault means, in plain words, and the code that fixes it */
  const HELP = {
    button: ['Button with no name', 'The voice only says “button”. Nobody can tell what it does.', 'aria-label="Say what it does"'],
    link: ['Link with no name', 'The voice only says “link”. Nobody can tell where it goes.', 'aria-label="Say where it goes"'],
    field: ['Box with no label', 'The voice doesn’t say what to type or choose here.', 'aria-label="Say what goes here"'],
    noalt: ['Picture with no description', 'Some screen readers read out the file name instead. If the picture is only decoration, use alt="".', 'alt="Say what the picture shows"'],
    file: ['Picture that reads out a file name', 'The description is a file name, so it tells people nothing.', 'alt="Say what the picture shows"'],
    emptyhead: ['Empty heading', 'People jump from heading to heading. This one says nothing.', ''],
    nohead: ['No headings on the page', 'Many people move from heading to heading to find their place. This page has none.', ''],
    mouse: ['Only works with a mouse', 'The voice doesn’t say this can be pressed, and keys can’t reach it.', ''],
    silent: ['Nothing was said after pressing', 'The page changed, but only on screen. Someone listening can’t tell that anything happened.', '']
  };
  const SAFE = ['id', 'class', 'type', 'name', 'role', 'href', 'src', 'alt'];
  /* only the harmless parts of the tag, so nothing private is copied */
  const tag = (e, extra) => {
    const t = e.tagName.toLowerCase(), at = SAFE.filter((a) => e.hasAttribute(a) && !(extra && extra.startsWith(a + '='))).map((a) => `${a}="${tidy(e.getAttribute(a)).split(/[?#]/)[0].replace(/^data:.*/, 'data:…').slice(0, 60)}"`);
    if (extra) at.push(extra); const open = `<${[t, ...at].join(' ')}>`;
    return /^(img|input)$/.test(t) ? open : open + `…</${t}>`;
  };
  const fixOf = (g) => {
    const e = g.list[0], x = HELP[g.kind][2]; if (g.kind === 'nohead') return ['<div class="title">Your page title</div>', '<h1>Your page title</h1>'];
    if (g.kind === 'mouse') return [tag(e), '<button type="button">…</button>'];
    if (g.kind === 'emptyhead') return [tag(e).replace('…', ''), 'Add the words, or remove this heading.'];
    if (g.kind === 'silent') return ['', '<p role="status">Say what just changed</p>'];
    return [tag(e), tag(e, x)];
  };
  const group = (faults) => { const m = new Map(); for (const { kind, e } of faults) { const k = kind + (e ? e.tagName + '|' + (e.getAttribute('class') || '') : ''); if (!m.has(k)) m.set(k, { kind, list: [] }); m.get(k).list.push(e); } const o = Object.keys(HELP); return [...m.values()].sort((a, b) => o.indexOf(a.kind) - o.indexOf(b.kind)).map((g) => ({ ...g, title: HELP[g.kind][0], why: HELP[g.kind][1], fix: fixOf(g) })); };
  const brief = (gs, where) => `Please fix these accessibility problems on my website${where ? ' (' + where + ')' : ''}. A screen reader user can't use these parts. Don't change how the page looks. Where a name is needed, use words that say what the thing does, and ask me if you can't tell.\n\n` + gs.map((g, i) => `${i + 1}. ${g.title}${g.list.length > 1 ? ` (${g.list.length} like this)` : ''}\n${g.why}${g.fix[0] ? '\nNow: ' + g.fix[0] : ''}\nFix: ${g.fix[1]}`).join('\n\n') + '\n\nWhen you finish, tell me what you changed and list any names you were unsure about.';
  if (!live) { const s = scan(), gs = group(s.faults); return { items: s.items.length, groups: gs, brief: brief(gs, '') }; }

  /* ---------- the screen ---------- */
  const h = (t, p, ...kids) => { const e = d.createElement(t); for (const [k, v] of Object.entries(p || {})) k.startsWith('on') ? e[k] = v : e.setAttribute(k, v); e.append(...kids.flat().filter((x) => x != null)); return e; };
  const host = d.createElement('eyes-closed'), root = host.attachShadow({ mode: 'open' }), sheet = new w.CSSStyleSheet();
  const place = (s) => { host.style.cssText = ('all:initial;position:fixed;z-index:2147483647;' + s + ';').replace(/;/g, '!important;'); };
  sheet.replaceSync(`*{box-sizing:border-box;min-width:0;margin:0}:host{color-scheme:light}
.c,.r{font:18px/1.5 "Atkinson Hyperlegible Next",Verdana,sans-serif;color:#1b1b1b;height:100%;overflow:auto}
.c{background:#007f86;color:#fff;display:grid;grid-template-rows:auto 1fr auto;gap:16px;padding:20px clamp(18px,4vw,48px)}
button{font:inherit;font-weight:600;min-height:48px;padding:8px 20px;border:2px solid #007f86;border-radius:6px;background:#fff;color:#1b1b1b;cursor:pointer}button:hover{background:#edf7f7}
.c button{border-color:#fff}.go,.c .go{background:#ffc800;border-color:#ffc800}.go:hover{background:#ffd840}
:focus-visible{outline:4px solid #1257e0;outline-offset:3px}.c :focus-visible{outline-color:#fff}
.bar{display:flex;flex-wrap:wrap;gap:12px 20px;justify-content:space-between;align-items:center}
.mid{align-self:center;justify-self:center;max-width:46ch;display:grid;gap:18px}.mid h2{font-size:clamp(26px,4vw,40px);line-height:1.12;font-weight:800}
.cap{font-size:clamp(26px,4.4vw,46px);line-height:1.18;font-weight:600;text-align:center;overflow-wrap:anywhere}
.keys{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;width:min(820px,100%);justify-self:center}.keys button{min-height:68px;padding:8px 4px}
input{font:inherit;min-height:52px;padding:8px 14px;border:2px solid #fff;border-radius:6px;width:100%;background:#fff;color:#1b1b1b}
.r{background:#fff;border-left:4px solid #007f86;padding:20px;display:grid;gap:16px;align-content:start}.r h2{font-size:26px;line-height:1.15;font-weight:800}
.f{border-top:2px solid #bcd5d6;padding-top:16px;display:grid;gap:10px}.f h3{font-size:19px;line-height:1.25;font-weight:800}
.soft{color:#4a4a4a;font-size:16px}pre{font:14px/1.5 ui-monospace,Menlo,monospace;white-space:pre-wrap;overflow-wrap:anywhere;padding:10px 12px;border:2px solid #d3121f;border-radius:4px}pre::before{content:"Now";display:block;font:700 15px/1.4 Verdana,sans-serif;color:#d3121f;margin-bottom:4px}pre.ok{border-color:#2c7a0a}pre.ok::before{content:"Fix";color:#2c7a0a}
textarea{font:14px/1.5 ui-monospace,Menlo,monospace;width:100%;height:150px;padding:10px;border:2px solid #007f86;border-radius:6px}
.ring{position:fixed;border:4px solid #d3121f;border-radius:6px;box-shadow:0 0 0 3px #fff;pointer-events:none;display:none}
@media(max-width:560px){.keys{grid-template-columns:repeat(2,1fr)}}`);
  root.adoptedStyleSheets = [sheet];
  const synth = w.speechSynthesis, ac = new w.AbortController(), silent = [];
  let voice = true, mode = 'idle', items = [], at = -1, cap, box = null, ask = null, steps = 0, ringed = null, busy = false;
  const lift = () => { try { host.hidePopover(); } catch {} try { host.showPopover(); } catch {} };
  const dock = () => { const p = popup() || d.documentElement; if (host.parentNode === p) return; const f = root.activeElement; p.append(host); lift(); f?.focus(); };
  const ring = h('div', { class: 'ring' });
  const say = (t) => { if (cap) cap.textContent = t || '(silence)'; try { synth.cancel(); if (t && voice) { const u = new w.SpeechSynthesisUtterance(t); u.lang = d.documentElement.lang || 'en-US'; synth.speak(u); } } catch {} };
  const put = (...k) => root.replaceChildren(...k);
  const words = (i) => { const e = i.e, s = []; if (i.name) s.push(i.name); if (i.role) s.push(i.role); const on = e.checked ?? (e.getAttribute('aria-checked') === 'true'); if (/radio/.test(i.role)) s.push(on ? 'selected' : 'not selected'); if (/checkbox|switch/.test(i.role)) s.push(on ? 'on' : 'off'); if (/box to/.test(i.role) && e.type !== 'password') { const v = e.tagName === 'SELECT' ? e.selectedOptions[0]?.text : e.value; if (v) s.push(tidy(v)); } if (e.getAttribute('aria-expanded')) s.push(e.getAttribute('aria-expanded') === 'true' ? 'open' : 'closed'); if (e.disabled || e.getAttribute('aria-disabled') === 'true') s.push('not available'); return s.join(', '); };
  const close = () => { ac.abort(); try { synth.cancel(); } catch {} host.remove(); delete w.__eyesClosed; };
  const voiceBtn = () => h('button', { onclick(e) { voice = !voice; e.currentTarget.textContent = voice ? 'Voice is on' : 'Voice is off'; if (!voice) synth?.cancel(); } }, voice ? 'Voice is on' : 'Voice is off');

  function intro() {
    mode = 'idle'; cap = null; place('inset:0');
    const go = h('button', { class: 'go', onclick: start }, 'Start');
    put(h('div', { class: 'c', role: 'dialog', 'aria-label': 'Eyes Closed' }, h('div', { class: 'bar' }, h('b', {}, 'Eyes Closed'), h('button', { onclick: close }, 'Close')),
      h('div', { class: 'mid' }, h('h2', {}, 'Your page is hidden. Can you still use it?'), h('p', {}, 'Pick one job people come here to do, like finding a price. Then do it by listening.'), h('p', {}, '“Press it” really presses things on your site, so don’t place a real order.'), h('div', { class: 'bar' }, go, h('button', { onclick: results }, 'Skip to the faults'))), h('p', {}, 'Runs only in this tab. Nothing is sent to us.')));
    go.focus();
  }
  function start() {
    items = scan().items; at = -1; steps = 0; mode = 'run'; cap = h('p', { class: 'cap', 'aria-live': 'polite' });
    const key = (t, k) => h('button', { onclick: () => key2(k) }, t);
    put(h('div', { class: 'c', role: 'dialog', 'aria-label': 'Eyes Closed' }, h('div', { class: 'bar' }, voiceBtn(), h('button', { class: 'go', onclick: results }, 'Stop and show my page')), h('div', { class: 'mid', id: 'mid' }, cap), h('div', { class: 'keys' }, key('Back', 'prev'), key('Next', 'next'), key('Next heading', 'h'), key('Press it', 'enter'))));
    say(tidy(d.title) ? tidy(d.title) + ', page loaded' : 'Page loaded'); root.querySelector('.keys button:nth-child(2)').focus();
  }
  const go = (n) => { at = n; ask = null; say(words(items[at])); };
  function key2(k) {
    if (mode !== 'run' || busy) return; steps++; if (box) { box.remove(); box = null; }
    const n = items.length, hop = (test, dir) => { for (let i = at + dir; i >= 0 && i < n; i += dir) if (test(items[i])) return go(i); say(dir > 0 ? 'Nothing more after this' : 'Nothing before this'); };
    if (k === 'next') return hop(() => true, 1); if (k === 'prev') return hop(() => true, -1);
    if (k === 'h') return hop((i) => i.role === 'heading', 1); if (k === 'tab') return hop((i) => i.role && !/heading|image/.test(i.role), 1); if (k === 'stab') return hop((i) => i.role && !/heading|image/.test(i.role), -1);
    press();
  }
  function press() {
    const i = items[at]; if (!i) return say('Nothing to press yet'); const e = i.e;
    if (!i.role || /heading|image/.test(i.role)) return say(''); if (e.disabled) return say('Not available');
    if (/box to type/.test(i.role)) {
      if (e.type === 'password') return say('Passwords are not typed here. Stop to type it on your page.');
      if (!('value' in e)) return say('Stop to type here on your page.');
      box = h('input', { 'aria-label': i.name || 'Type here, then press Enter' }); box.value = e.value; root.getElementById('mid').append(box); box.focus(); return say(words(i) + '. Type, then press Enter'); }
    if (e.tagName === 'SELECT') { e.selectedIndex = (e.selectedIndex + 1) % e.options.length; e.dispatchEvent(new w.Event('change', { bubbles: true })); return say(words(i)); }
    const away = e.tagName === 'A' && e.href && !e.getAttribute('href').startsWith('#') && !/^javascript:/i.test(e.getAttribute('href')), send = e.form && /^(submit|image)$/.test(e.type);
    if ((away || send) && ask !== e) { ask = e; return say(away ? 'This opens another page. Press again to go, then click Eyes Closed there.' : 'This sends a form. Press again to send it.'); }
    ask = null; busy = true;
    const talk = () => [...d.querySelectorAll('[aria-live]:not([aria-live=off]),[role=status],[role=alert]')].map((x) => tidy(x.textContent)), was = talk(), old = words(i), foc = d.activeElement; let moved = 0;
    const mo = new w.MutationObserver((l) => { moved += l.length; }); mo.observe(d.body, { childList: true, subtree: true, characterData: true, attributes: true });
    e.click();
    setTimeout(() => {
      busy = false; mo.disconnect(); const landed = d.activeElement; dock(); if (mode !== 'run') return; const now = talk().filter((t) => t && !was.includes(t)); items = scan().items; const j = items.findIndex((x) => x.e === e), f = landed !== foc && landed !== host && items.findIndex((x) => x.e === landed); at = j >= 0 ? j : Math.min(at, items.length - 1);
      if (now.length) return say(now.join('. ')); if (f !== false && f >= 0) return go(f); if (j >= 0 && words(items[j]) !== old) return say(words(items[j]));
      if (moved) silent.push({ kind: 'silent', e }); say('');
    }, 700);
  }
  function results() {
    mode = 'end'; cap = null; box = null; say(''); const s = scan(), quiet = silent.filter((x, n) => silent.findIndex((y) => y.e === x.e) === n), gs = group([...s.faults, ...quiet]), total = gs.reduce((a, g) => a + g.list.length, 0);
    side('right');
    const text = brief(gs, w.location.host), out = h('div', {});
    const copy = h('button', { class: 'go', async onclick() { try { await w.navigator.clipboard.writeText(text); copy.textContent = 'Copied. Paste it into your AI'; } catch { const t = h('textarea', { readonly: '', 'aria-label': 'Copy this text' }); t.value = text; out.replaceChildren(h('p', { class: 'soft' }, 'Your browser blocked copying. Copy this text yourself:'), t); t.focus(); t.select(); } } }, 'Copy for my AI helper');
    put(ring, h('div', { class: 'r', role: 'dialog', 'aria-label': 'Eyes Closed results', tabindex: '-1' }, h('div', { class: 'bar' }, h('b', {}, 'Eyes Closed'), h('button', { onclick: close }, 'Close')),
      h('h2', {}, total ? `${total} ${total === 1 ? 'thing' : 'things'} to fix` : 'No faults of the kinds we check'), h('p', { class: 'soft' }, total ? 'Your page is back. Press “Show me” to find each one.' : 'That is a good sign, not proof. If you still got stuck while listening, something needs fixing.'),
      total ? copy : null, out, gs.map((g) => { let n = -1; const many = g.list.length > 1; return h('section', { class: 'f' }, h('h3', {}, g.title + (many ? ` (${g.list.length} like this)` : '')), h('p', {}, g.why), g.fix[0] ? h('pre', {}, g.fix[0]) : null, h('pre', { class: 'ok' }, g.fix[1]), g.list[0] ? h('div', {}, h('button', { onclick(ev) { n = (n + 1) % g.list.length; mark(g.list[n]); ev.currentTarget.textContent = many ? `Show me the next one (${n + 1} of ${g.list.length})` : 'Show me'; } }, 'Show me')) : null); }),
      h('div', { class: 'bar f' }, h('button', { onclick: start_ }, 'Try the page again')), h('p', { class: 'soft' }, 'This finds common faults. It can’t find everything, so also test with people who use screen readers.')));
    root.querySelector('.r').focus();
  }
  function start_() { ringed = null; ring.style.display = 'none'; place('inset:0'); start(); }
  const side = (s) => place(w.innerWidth < 760 ? 'left:0;right:0;bottom:0;height:62%' : `top:0;${s}:0;bottom:0;width:${Math.min(430, w.innerWidth / 2)}px`);
  /* the panel moves to the other side when it would sit on top of the fault */
  function mark(e) { ringed = e; e.scrollIntoView({ block: w.innerWidth < 760 ? 'start' : 'center' }); const r = e.getBoundingClientRect(); side(r.left + r.width / 2 > w.innerWidth / 2 ? 'left' : 'right'); draw(); }
  function draw() { if (!ringed || mode !== 'end') return; const r = ringed.getBoundingClientRect(); ring.style.cssText = `display:${ringed.isConnected && r.width + r.height ? 'block' : 'none'};left:${r.left - 8}px;top:${r.top - 8}px;width:${r.width + 16}px;height:${r.height + 16}px`; }
  const on = (t, f) => w.addEventListener(t, f, { capture: true, signal: ac.signal, passive: false });
  on('scroll', draw); on('resize', draw); on('close', () => setTimeout(dock));
  on('keydown', (e) => {
    const mine = e.composedPath()[0], inBox = box && mine === box; if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); return mode === 'run' ? results() : close(); }
    if (mode !== 'run') return; e.stopImmediatePropagation(); if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (inBox) { if (e.key !== 'Enter') return; e.preventDefault(); const i = items[at], t = i.e, set = Object.getOwnPropertyDescriptor(t.tagName === 'TEXTAREA' ? w.HTMLTextAreaElement.prototype : w.HTMLInputElement.prototype, 'value').set; set.call(t, box.value); t.dispatchEvent(new w.Event('input', { bubbles: true })); t.dispatchEvent(new w.Event('change', { bubbles: true })); box.remove(); box = null; root.querySelector('.keys button:nth-child(2)').focus(); return say(words(i)); }
    const k = { ArrowDown: 'next', ArrowUp: 'prev', h: 'h', H: 'h', Enter: 'enter', Tab: e.shiftKey ? 'stab' : 'tab' }[e.key]; if (!k) return;
    if (k === 'enter' && mine.closest?.('.bar')) return; e.preventDefault(); if (!e.repeat || k !== 'enter') key2(k);
  });
  w.__eyesClosed = close; host.setAttribute('popover', 'manual'); dock(); intro();
}
