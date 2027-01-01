'use strict';
/* Línguas: abre todos os ecrãs, folhas de registo e de edição (cada opção selecionada), avisos, toasts, novidades,
   Mais e subpáginas, diagnóstico do microfone, assistente, guia, PDF, resumo em texto, notificações e ver.html,
   em pt, pt-BR, en, es e fr, com bebés de 3 semanas, 4 meses e 9 meses (e o tema escuro), e falha se aparecer uma
   única palavra de outra língua. Os dicionários vêm dos próprios textos de cada língua (lang.js, kb-*.js, ver.js).
   Uso: node tests/assistente/linguas.test.js [url] [--rapido] [--json ficheiro] */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const { demo } = require('./demo.js'); const { ANDROID_TESTES } = require('./apk-falso.js');
const args = process.argv.slice(2), url = args.find(a => a.startsWith('http')) || 'http://127.0.0.1:8767/', quick = args.includes('--rapido');
const jsonOut = args.includes('--json') ? args[args.indexOf('--json') + 1] : null;
const LANGS = ['pt', 'pt-BR', 'en', 'es', 'fr'], AGES = quick ? [122] : [21, 122, 274];
const fails = []; let checked = 0;

// Everything the app shows, gathered in the page: [where, text, true when it is inside a chart (.grc card or svg.gr drawing)]
const COLLECT = () => {
  window.__seen = window.__seen || [];
  window.__grab = where => {
    const out = [], roots = ['#hdr', '#nav', '#view', '#lbar', '#updbar'].map(s => document.querySelector(s)).filter(Boolean);
    if (document.body.classList.contains('open')) roots.push(document.querySelector('#sheet'));
    const t = document.querySelector('#toast'); if (t && t.classList.contains('on')) roots.push(t);
    for (const m of document.querySelectorAll('.micask')) roots.push(m);
    for (const r of roots) {
      const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) { const p = n.parentElement; if (!p || p.closest('[data-notr],script,style') || !n.nodeValue.trim()) continue; const cs = getComputedStyle(p); if (cs.display === 'none' || cs.visibility === 'hidden') continue; out.push([where, n.nodeValue.trim(), !!p.closest('.grc,svg.gr,.sm-c')]); }
      for (const el of r.querySelectorAll('[aria-label],[placeholder],[title]')) for (const a of ['aria-label', 'placeholder', 'title']) { const v = el.getAttribute(a); if (v && !el.closest('[data-notr]')) out.push([where + ' @' + a, v, !!el.closest('.grc,svg.gr,.sm-c')]); }
      for (const ta of r.querySelectorAll('textarea')) if (!ta.hasAttribute('data-notr') || ta.id === 'sumtx') out.push([where + ' (texto)', ta.value]);
    }
    window.__seen.push(...out); return out.length;
  };
};

(async () => {
  const b = await chromium.launch();
  // ver.html: its own dictionary, every language with every key and no Portuguese left in the others
  {
    const src = fs.readFileSync(path.join(__dirname, '../../web-beta/ver.js'), 'utf8');
    const T = new Function(src.slice(src.indexOf('const T = {'), src.indexOf('};', src.indexOf('const T = {')) + 2) + ' return T;')();
    const keys = Object.keys(T.pt);
    for (const l of ['en', 'es', 'fr']) { const miss = keys.filter(k => !T[l][k]); if (miss.length) fails.push({ lang: l, where: 'ver.html', text: 'faltam chaves: ' + miss.join(', '), words: [] }); }
  }
  for (const lang of LANGS) for (const age of AGES) for (const theme of (age === 122 ? ['day', 'night'] : ['day'])) {
    if (theme === 'night' && quick) continue;
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', timezoneId: 'Europe/Lisbon' }), p = await ctx.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(([lang, theme]) => { if (location.protocol !== 'http:' || sessionStorage.getItem('s')) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 1); set('lang', lang); set('country', 'PT'); set('theme', theme); set('hideInstall', true); sessionStorage.setItem('s', 1); }, [lang, theme]);
    await p.addInitScript(COLLECT);
    // the dark-theme pass runs as the test APK (simulated): Gemini Nano, offline voice and the Android-only texts
    if (theme === 'night') await p.addInitScript(ANDROID_TESTES, {});
    await p.goto(url); await p.waitForTimeout(300);
    const dm = demo(age, Date.now());
    const user = await p.evaluate(([recs, s]) => {
      setS(s, true); for (const r of recs) put({ ...r }, true); render(true);
      return [...new Set([s.name, 'Pai', 'Mãe', 'fez xixi às 3 e mamou 10 minutos', 'fez xixi às 3 e mamou 10 minutos na esquerda', 'mamou 10 minutos na esquerda', 'o bebé acabou de comer', 'deu biberão', 'mudei a fralda', 'esteve de bruços', 'tirei leite', 'comeu sólidos', 'mamou na esquerda às 13 e fez cocó castanho às 14', 'deu o remédio', 'xpto abc', ...recs.flatMap(r => [r.text, r.food, r.note, r.title, r.name].filter(Boolean))])];
    }, [dm.recs, { name: 'Bebé', dob: dm.settings.dob, meds: dm.settings.meds, bw: 3.3, solids: age > 150 }]);
    // walk every surface
    const where = `[${lang} · ${age} dias · ${theme === 'night' ? 'escuro' : 'claro'}]`;
    await p.evaluate(async () => {
      const g = window.__grab, wait = ms => new Promise(r => setTimeout(r, ms)), close = () => { try { closeSheet(); } catch (e) { } document.body.classList.remove('open'); };
      const go = (t, extra) => { tab = t; if (extra) extra(); render(true); };
      // screens
      go('home'); g('Hoje');
      for (const h of ['day', 'clock', 'week']) { go('hist', () => { hsub = h; }); g('Diário · ' + h); }
      go('hist', () => { hsub = 'day'; viewDay = addDays(day0(Date.now()), -1); }); g('Diário · ontem'); viewDay = day0(Date.now());
      for (const s of ['log', 'growth', 'appts', 'miles', 'stash', 'q']) { go('health', () => { sub = s; }); g('Bebé · ' + s); }
      for (const s of ['tips', 'ask', 'guide']) { go('chart', () => { asub = s; }); g('Assistente antigo · ' + s); }
      go('more', () => { msub = ''; }); g('Mais');
      for (const m of MORE_GROUPS.map(x => x[0]).concat('all')) { go('more', () => { msub = m; }); g('Mais · ' + m); }
      go('home');
      // logging sheets
      for (const k of ['feed', 'sleep', 'nappy', 'temp', 'med', 'pump', 'tummy', 'note', 'solid', 'breast', 'bottle']) { try { A.q({ v: k }); await wait(40); g('Folha registo · ' + k); for (const b of [...document.querySelectorAll('#sheet [data-a="chip"], #sheet [data-a="seg"], #sheet .chips button[data-v]')].slice(0, 24)) { try { b.click(); await wait(10); g('Folha registo · ' + k + ' · ' + (b.dataset.v || '')); } catch (e) { } } } catch (e) { } close(); if (running('sleep')) A.q({ v: 'sleep' }); if (running('tummy')) A.q({ v: 'tummy' }); close(); }
      for (const a of ['morelog', 'addpast', 'who', 'urgent', 'emcard', 'babies', 'stoolcard', 'about', 'news', 'askopen', 'micdiag', 'askmisses', 'askforget']) { try { await A[a]({}); await wait(a === 'micdiag' ? 250 : 40); g('Folha · ' + a); } catch (e) { } close(); }
      for (const m of ['day', 'week']) { A.summary({ v: m }); await wait(20); g('Resumo · ' + m); close(); }
      // edit sheets: every kind of record, every option selected (alert colours, texture, sides, milk)
      const kinds = {}; for (const r of [...recs.values()].filter(r => !r.x && r.k !== 'settings')) { const key = r.k + (r.m ? '/' + r.m : ''); if (!kinds[key]) kinds[key] = r; }
      for (const [key, r] of Object.entries(kinds)) {
        try { A.edit({ id: r.id }); await wait(30); g('Editar · ' + key); for (const b of [...document.querySelectorAll('#sheet [data-a="chip"], #sheet .seg button, #sheet .chips button')]) { b.click(); await wait(5); g('Editar · ' + key + ' · ' + (b.dataset.v || b.textContent.slice(0, 12))); } } catch (e) { }
        draft = null; close();
      }
      // alerts and the assistant's notes: fever, a red stool, few wet nappies, a medicine due
      const now = Date.now();
      put({ id: 'tst-t', k: 'temp', ts: now - 6e5, c: 38.6 }, true); put({ id: 'tst-n', k: 'nappy', ts: now - 9e5, w: 0, d: 1, col: 'red', cons: 'runny' }, true);
      render(true); g('Hoje · avisos');
      // toasts after logging
      for (const [a, d] of [['nappy', { v: 'w' }], ['nappy', { v: 'wd' }], ['given', { v: 'vitd' }]]) { try { A[a](d); await wait(20); g('Toast · ' + a); } catch (e) { } close(); }
      try { A.undo({ id: [...recs.values()].filter(r => !r.x && r.k === 'nappy').sort((x, y) => y.ts - x.ts)[0].id }); await wait(20); g('Toast · anular'); } catch (e) { }
      // free text logging and its confirmation sheet; follow-up questions
      try { lgSubmit('fez xixi às 3 e mamou 10 minutos na esquerda'); await wait(30); g('Registo por texto'); A.lgwrong({}); await wait(20); g('Registo · percebi mal'); A.lgedit({ v: 1 }); await wait(20); g('Registo · corrigir'); A.lgback({}); await wait(20); g('Registo · voltar'); A.lgsave({}); await wait(20); g('Registo · guardado'); A.lgmisses({}); await wait(20); g('Registos mal percebidos'); close(); } catch (e) { }
      try { lgSubmit('o bebé acabou de comer'); await wait(30); g('Perguntas do registo · 1'); A.lgwans({ v: 'breast' }); await wait(20); g('Perguntas do registo · 2'); A.lgwans({ v: 'L' }); await wait(20); g('Perguntas do registo · 3'); A.lgwans({ v: 10 }); await wait(20); g('Perguntas do registo · confirmação'); close(); lgW = null; } catch (e) { }
      for (const t of ['deu biberão', 'mudei a fralda', 'esteve de bruços', 'tirei leite', 'comeu sólidos', 'mamou na esquerda às 13 e fez cocó castanho às 14', 'xpto abc']) { try { lgSubmit(t); await wait(30); g('Registo · ' + t); A.lgwsave && lgW && A.lgwsave({}); await wait(20); g('Registo · ' + t + ' · confirmação'); close(); lgW = null; } catch (e) { } }
      try { lgBegin('mamou 10 minutos na esquerda'); const pl = lgPlan('mamou 10 minutos na esquerda'), t0 = pl.recs[0]; lgFlow(lgMerge(pl, [{ ...t0, lm: 0, rm: 15 }])); await wait(20); g('Registo · qual está certo'); close(); lgW = null; lgBegin('deu o remédio'); lgFlow(lgMerge(lgPlan('deu o remédio'), [{ k: 'temp', ts: Date.now(), c: 38.2 }])); await wait(20); g('Registo · o que foi'); close(); lgW = null; } catch (e) { }
      // the assistant and the guide
      openSheet(askSheetHtml());
      for (const q of ['quando mamou?', 'quantas fraldas hoje?', 'quanto dormiu esta noite', 'está a dormir mais?', 'hoje vs ontem fraldas', 'quando é a próxima mamada', 'quando é a próxima vacina', 'é normal dormir tanto?', 'quanto pesa', 'o que fazer com as cólicas', 'não respira', 'tem febre de 39', 'como partilho com o outro telemóvel', 'regista biberão de 90', 'obrigado', 'estou exausta', 'o que aconteceu esta noite', 'qual é o próximo lado', 'quanto leite na reserva', 'que idade tem', 'já dei a vitamina?', 'cocó', 'xpto abc']) { try { askState.ctx = null; askRun(q); g('Assistente · ' + q); } catch (e) { } }
      close();
      for (const e of KB) { try { A.kb({ v: e.id }); g('Guia · ' + e.id); } catch (x) { } close(); }
      // the PDF for the paediatrician, the text summary, notifications and the lock-screen card
      const pdfTexts = []; const pdf0 = pdfDoc; pdfDoc = function () { const d = pdf0(); const t0 = d.text; d.text = (x, y, s, ...r) => { pdfTexts.push(emText(tr(s))); return t0(x, y, s, ...r); }; return d; };
      try { await sharePdf(); } catch (e) { } pdfDoc = pdf0;
      window.__seen.push(...pdfTexts.flatMap(s => { const m = /^([^\s\d,]+ \d{1,2}), (.+)$/.exec(s.trim()); return m ? [m[1], m[2]] : [s]; } /* «qui 31, até às 01:26» (a linha de hoje): o dia segue a regra dos dias e o resto continua a ver-se como texto. «qui» é quinta-feira, e só à quinta se confundia com a palavra francesa */).map(s => ['PDF', s, /^[^\s\d]+(?: \d{1,2})?$/.test(s.trim())])); // 108: the report has the days on its axes and in its first column, alone or with the number: there they follow the rule of the charts, that also refuses the day of another language
      for (const m of ['day', 'week']) for (const l of summaryText(m).split('\n')) window.__seen.push(['Resumo em texto · ' + m, l]);
      for (const r of plannedReminders()) window.__seen.push(['Notificação', r.title], ['Notificação', r.body]);
      for (const a of alerts()) window.__seen.push(['Aviso (notificação)', tr(a.t)], ['Aviso (notificação)', emText(tr(a.x))]);
      try { for (const mode of ['timers', 'always', 'feed']) { const sp = lockSpec(lockNow(), mode); JSON.stringify(sp, (k, v) => { if (typeof v === 'string' && /[A-Za-zÀ-ÿ]{3}/.test(v) && !/^[a-z]+$/.test(v)) window.__seen.push(['Ecrã bloqueado · ' + mode, v]); return v; }); } } catch (e) { }
      // advanced understanding (Gemini Nano) and offline voice (Vosk): in the browser, and every state in the test APK
      for (const a of ['nanosheet', 'vosksheet']) { try { await A[a]({}); await wait(400); g('Folha · ' + a); } catch (e) { } close(); }
      if (window.__nano) {
        const lg = ['aceite', 'descartado', 'tempo esgotado', 'erro', 'ligado'].map((r, i) => ({ t: Date.now() - i * 6e4, r, ms: 300 + i, why: i === 1 ? 'JSON inválido' : '' })); devSet('nanoLog', lg);
        for (const st of ['downloadable', 'downloading', 'available', 'unavailable']) {
          window.__nano.status = st; window.__nano.dl = 'never'; await nanoRefresh();
          go('more', () => { msub = 'phone'; }); g('Mais · phone · Nano ' + st); go('more', () => { msub = 'help'; }); g('Mais · help · Nano ' + st);
          await A.nanosheet({}); await wait(300); if (st === 'downloadable') { devSet('nanoDl', { s: 'progress', pct: 40, t: Date.now() }); nanoPaint(); } g('Nano · ' + st);
          if (st === 'available') { for (const [mode, ans] of [['gold', '{"records":[{"type":"temp","temp":38.2}]}'], ['json', null], ['error', null]]) { window.__nano.mode = mode; window.__nano.answer = ans; document.querySelector('#nanotxt').value = 'febre de 38,2'; await A.nanotest(); await wait(400); g('Nano · teste · ' + mode); } window.__nano.mode = 'gold'; window.__nano.delay = 2600; await A.nanotest(); await wait(100); window.__nano.delay = 200; }
          else { document.querySelector('#nanotxt').value = 'febre de 38,2'; await A.nanotest(); g('Nano · teste · ' + st); }
          close();
        }
        window.__vosk.installed = { pt: 53552717 }; window.__vosk.partial = { en: 15e6 }; window.__vosk.running = null;
        await A.vosksheet({}); await wait(300); g('Voz sem internet');
        for (const code of ['wifi', 'space', 'sha', 'offline', 'busy', 'model', 'cancelled', 'net']) { devSet('voskDl', { lang: 'es', s: 'error', code, t: Date.now() }); voskPaint(); g('Voz sem internet · ' + code); }
        window.__vosk.running = 'fr'; await voskModels(); for (const s2 of ['progress', 'checking']) { devSet('voskDl', { lang: 'fr', s: s2, got: 2e7, total: 42233323, t: Date.now() }); voskPaint(); g('Voz sem internet · ' + s2); }
        window.__vosk.running = null; close();
        micFail('offline-none'); await wait(30); g('Microfone · sem internet'); document.querySelector('#toast').classList.remove('on');
        LS.set('micEngine', { t: Date.now(), engine: 'vosk', lang: 'pt', why: 'vosk-net', bytes: 53552717 }); await A.micdiag({}); await wait(500); g('Diagnóstico · Vosk'); close();
        LS.set('micEngine', { t: Date.now(), engine: 'vosk', lang: 'pt', why: 'vosk', bytes: 53552717 }); await A.micdiag({}); await wait(500); g('Diagnóstico · Vosk 2'); close();
      }
      // texts noted by the translator as left untranslated
      for (const m of trMissing) window.__seen.push(['Sem tradução (registo do tradutor)', m]);
    });
    const count = await p.evaluate(() => window.__seen.length);
    const seen = process.env.LING_DEBUG && await p.evaluate(() => window.__seen);
    if (process.env.LING_DEBUG) { const h = {}; for (const [w] of seen) { const k = w.split(' · ')[0]; h[k] = (h[k] || 0) + 1; } console.log(JSON.stringify(h)); }
    const bad = await p.evaluate(user => {
      let seen = window.__seen;
      // dictionaries: the words each language's own texts use
      const W = v => String(v || '').toLowerCase().normalize('NFC').match(/[a-zà-ÿœæ]{3,}/g) || [];
      const D = { pt: new Set(), en: new Set(), es: new Set(), fr: new Set() };
      for (const r of TR) { W(r[0]).forEach(w => D.pt.add(w)); W(r[1]).forEach(w => D.en.add(w)); W(r[2]).forEach(w => D.es.add(w)); W(r[3]).forEach(w => D.fr.add(w)); }
      // the guide's search words are in several languages on purpose, so they are not part of any dictionary
      for (const e of KB) { W(e.t + ' ' + e.src + ' ' + e.b.join(' ')).forEach(w => D[KB_LOC || 'pt'].add(w)); }
      for (const l of ['en', 'es', 'fr']) for (const k in (KB_L[l] || {})) W(JSON.stringify([KB_L[l][k][0], KB_L[l][k][2], KB_L[l][k][3]])).forEach(w => D[l].add(w));
      // the Brazilian forms come from the rules
      const BRW = new Set(W(TR.map(r => trBR(r[0])).join(' ') + ' ' + KB.map(e => trBR(e.t + ' ' + e.b.join(' '))).join(' ') + ' configurações compartilhar registrar registrado celular tela ônibus arquivo café manhã banheiro mamadeira mamadeiras soneca sonecas cocô bebê'));
      const own = LANG === 'pt-BR' ? BRW : D[LANG.slice(0, 2)];
      const others = ['pt', 'en', 'es', 'fr'].filter(l => l !== LANG); // in pt-BR a word that only European Portuguese has is of another language too
      const userW = new Set(user.flatMap(W));
      // names, units, abbreviations and brands are the same in every language
      const SAME = new Set(W('sns oms dgs nhs aap unicef espghan cdc who pdf json csv apk ios android chrome safari google github min ml kg cm i-size bcg vhb dtpa hib vip menb pn mmr vasprr rotavírus hexavalente pentavalente pneumocócica meningocócica healthychildren bebé women newborn health service friendly leche league'));
      const out = [];
      // The short days of the week of this language, written here by hand, and only where a chart writes them: alone or with the
      // number of the day (the axis), or right before a date (the table, the sentence, the label). Anywhere else, or in
      // another language, the same letters are a word like the others («qui» is French, «vie» is French, «sex» is English).
      const WDS = { pt: 'dom seg ter qua qui sex sáb', 'pt-BR': 'dom seg ter qua qui sex sáb', en: 'sun mon tue wed thu fri sat', es: 'dom lun mar mié jue vie sáb', fr: 'dim lun mar mer jeu ven sam' }, WD = WDS[LANG].split(' ').join('|');
      const axis = new RegExp(`^(?:${WD})(?: \\d{1,2})?$`, 'i'), dated = new RegExp(`(^|[^a-zà-ÿœæ])(?:${WD})(?= \\d\\d/\\d\\d(?!\\d))`, 'gi');
      const days = (t, chart) => !chart ? t : axis.test(t.trim()) ? '' : t.replace(dated, '$1');
      // and in those places a day of another language always fails, even when the word exists here too («vie» in French)
      const alien = Object.values(WDS).join(' ').split(' ').filter(w => !WDS[LANG].split(' ').includes(w)).join('|'), axisX = new RegExp(`^(${alien})(?: \\d{1,2})?$`, 'i'), datedX = new RegExp(`(?:^|[^a-zà-ÿœæ])(${alien})(?= \\d\\d/\\d\\d(?!\\d))`, 'gi');
      const wrong = (t, chart) => !chart ? [] : [...(axisX.exec(t.trim()) || []).slice(1), ...[...t.matchAll(datedX)].map(m => m[1])];
      // controls: in a chart, the day of another language is caught; out of a chart, this one's own is too; a word on the axis as well
      const CTL = { pt: [['ven 12/03', true], ['ven', true], ['qui 12/03', false], ['qui', false]], en: [['vie 12/03', true], ['qui 12', true]], es: [['qui 12/03', true], ['qui', true], ['vie 12/03', false]], fr: [['vie 12/03', true], ['sex 12/03', true], ['sex', true], ['ven 12/03', false]] }[LANG.slice(0, 2)].map(([t, c]) => ['controlo dos dias', t, c]);
      // control: the case that slipped through before (a colour chip with its warning sign, left in Portuguese) must be caught
      if (!LANG.startsWith('pt')) seen = [...seen, ['controlo', 'Vermelho ⚠'], ['controlo', 'Branco / pálido ⚠']];
      seen = [...seen, ...CTL]; for (const [where, text, chart] of seen) {
        // a word of another language fails; a text the translator could not translate fails if any word in it is
        // not the parents' own and not of this language
        const missed = where.startsWith('Sem tradução');
        const ws = W(days(text, chart)).filter(w => !own.has(w) && !userW.has(w) && !SAME.has(w) && (missed || others.some(l => D[l].has(w)))).concat(wrong(text, chart));
        if (ws.length) out.push({ where, text, words: ws });
      }
      const cd = out.filter(x => x.where === 'controlo dos dias').length; if (cd !== CTL.length) out.push({ where: 'controlo', text: `os dias da semana de outra língua, ou fora dos gráficos, passaram: ${cd} de ${CTL.length} apanhados`, words: [] });
      const ctl = out.filter(x => x.where === 'controlo' && x.words.length);
      if (!LANG.startsWith('pt') && ctl.length !== 2) out.push({ where: 'controlo', text: 'o teste deixou passar "Vermelho ⚠"', words: [] });
      return out.filter(x => x.where !== 'controlo dos dias' && (x.where !== 'controlo' || x.words.length === 0));
    }, user);
    checked += count;
    for (const x of bad) fails.push({ lang, age, theme, ...x });
    if (errs.length) fails.push({ lang, age, theme, where: 'erros na página', text: errs.join(' | '), words: [] });
    console.log(`${where} ${count} textos · ${bad.length} com palavras de outra língua`);
    await ctx.close();
  }
  // grouped report
  const uniq = new Map(); for (const f of fails) { const k = f.lang + '|' + f.text; if (!uniq.has(k)) uniq.set(k, f); }
  const by = {}; for (const f of uniq.values()) (by[f.lang] = by[f.lang] || []).push(f);
  for (const l of Object.keys(by)) { console.log(`\n== ${l}: ${by[l].length} textos`); for (const f of by[l].slice(0, args.includes('--tudo') ? 9999 : 25)) console.log(`  ✗ ${f.where}: "${String(f.text).slice(0, 140)}"${f.words.length ? ' [' + f.words.join(', ') + ']' : ''}`); }
  if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify([...uniq.values()], null, 1));
  console.log(`\n${checked} textos verificados · ${uniq.size} com palavras de outra língua`);
  await b.close(); process.exit(uniq.size ? 1 : 0);
})();
