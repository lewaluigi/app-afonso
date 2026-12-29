'use strict';
/* 109: a demonstração (?demo=1). Sem convites, botões legíveis, dados frescos, linha «Demonstração, dados inventados», sem leite
   fora do prazo e «Partilhar demonstração». E a app normal, igual. Só dados inventados.
   node tests/assistente/t109-demo.test.js [partes, por vírgulas]     MOTOR=webkit corre no motor do iPhone     APP=<pasta> corre contra outra cópia */
const pw = require('playwright'), D = require('./desenho/lib.js'), so = process.argv[2] ? process.argv[2].split(',') : null;
const LINK = 'https://lewaluigi.github.io/app-afonso/?demo=1', H = 36e5, DIA = 24 * H;
const LINHA = { 'pt-PT': 'Demonstração, dados inventados', 'pt-BR': 'Demonstração, dados inventados', 'en-GB': 'Demo, made-up data', 'es-ES': 'Demostración, datos inventados', 'fr-FR': 'Démonstration, données inventées' };
const PART = { 'pt-PT': 'Partilhar demonstração', 'pt-BR': 'Compartilhar demonstração', 'en-GB': 'Share the demo', 'es-ES': 'Compartir la demostración', 'fr-FR': 'Partager la démo' };
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const ANDROID = 'Mozilla/5.0 (Linux; Android 16; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36';
let ok = 0, all = 0; const t = (n, v, x) => { all++; if (v) ok++; else console.log(`  ✗ ${n} · ${JSON.stringify(x === undefined ? null : x).slice(0, 700)}`); };
const pronto = p => p.waitForFunction(() => typeof recs !== 'undefined' && typeof render === 'function' && document.readyState === 'complete' && document.querySelector('#view').children.length > 0);
const lista = (l, f) => l.reduce((a, x) => a.then(() => f(x)), Promise.resolve());

(async () => {
  const site = await D.serve(), url = site.url, b = await pw[process.env.MOTOR || 'chromium'].launch();
  async function tel(o = {}) {
    const { ua = ANDROID, locale = 'pt-PT', at = '2026-12-29T15:00:00', cor, init } = o;
    const c = await b.newContext({ userAgent: ua, locale, timezoneId: 'Europe/Lisbon', serviceWorkers: 'block', viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' }), p = await c.newPage(); p.errs = [];
    p.on('pageerror', e => p.errs.push(e.message)); await c.route(u => u.hostname !== '127.0.0.1', r => r.abort()); await p.clock.install({ time: new Date(at) });
    if (cor) await p.addInitScript(c => { if (/demo=1/.test(location.search)) localStorage.setItem('btd:cor', JSON.stringify(c)); }, cor);
    if (init) await p.addInitScript(init); p.abre = async q => { await p.goto(url + (q || '')); await pronto(p); await p.clock.runFor(1200); }; return p;
  }
  const guardado = p => p.evaluate(() => Object.keys(localStorage).filter(k => !k.startsWith('btd:')).sort().map(k => k + '=' + localStorage.getItem(k)).join('\n'));
  const dif = (a, b) => { const A = a.split('\n'), B = b.split('\n'); return [...A.filter(x => !B.includes(x)).map(x => '- ' + x.slice(0, 160)), ...B.filter(x => !A.includes(x)).map(x => '+ ' + x.slice(0, 160))]; };
  // a app normal com registos de uma família inventada, para ver se alguém lhes toca
  const familia = async p => { await p.abre(); await p.evaluate(R => { me = 'Mãe'; LS.set('me', me); LS.set('ver', APP_VER); setS({ name: 'Nome Secreto', dob: '2026-10-01' }, true); let i = 0; for (const r of R) put({ ...r, id: 'fam' + String(i++).padStart(9, '0'), by: 'Mãe' }); closeSheet(); }, D.days(5, '2026-12-29T14:00:00')); await p.clock.runFor(1500); };
  const lum = `(c=>{const v=c.map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]})`;

  const PARTES = {
    async convites() {
      for (const [n, ua] of [['iPhone', IPHONE], ['Android', ANDROID]]) await lista(Object.keys(LINHA), async locale => {
        const p = await tel({ ua, locale }); await p.abre('?demo=1');
        await p.evaluate(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => { }; e.userChoice = new Promise(() => { }); dispatchEvent(e); updBar('sw'); updBar('apk'); updDone(); }); await p.clock.runFor(600);
        const r = await p.evaluate(() => ({ tab, folha: document.body.classList.contains('open'), y: scrollY, inst: document.querySelectorAll('.install,[data-a="install"],[data-a="hideinstall"]').length, bar: [...document.querySelectorAll('#updbar')].filter(e => !e.hidden).length, toast: document.querySelector('#toast.on') ? document.querySelector('#toast').innerText : '', bk: document.querySelectorAll('.bkwarn').length }));
        t(`${n} ${locale} o primeiro ecrã é logo o Hoje, sem folhas por cima`, r.tab === 'home' && !r.folha && r.y === 0, r); t(`${n} ${locale} sem convite para instalar, atualizar ou guardar cópias`, !r.inst && !r.bar && !r.toast && !r.bk, r);
        const m = await p.evaluate(() => { const o = []; for (const s of ['', ...MORE_GROUPS.map(g => g[0])]) { tab = 'more'; msub = s; render(true); for (const e of document.querySelectorAll('#view [data-a]')) if (/^(install|copyinstall|notif|updcheck|updnow|apkupd|bkopen)$/.test(e.dataset.a)) o.push(s + ':' + e.dataset.a); if (document.querySelector('#view [data-lc="timerNotif"],#view [data-lc="lockCard"]')) o.push(s + ':cartão'); if (/APK no Android|APK version|versión APK|version APK/.test(document.querySelector('#view').innerText)) o.push(s + ':apk'); } return o; });
        t(`${n} ${locale} nem em Mais`, !m.length, m); t(`${n} ${locale} sem erros`, !p.errs.length, p.errs); await p.context().close();
      });
      { // com autorização dada à app normal, um lembrete inventado não salta como notificação verdadeira
        const p = await tel({ init: () => { window.__n = 0; const N = function () { window.__n++; }; N.permission = 'granted'; N.requestPermission = async () => 'granted'; Object.defineProperty(window, 'Notification', { value: N, configurable: true }); Object.defineProperty(navigator, 'serviceWorker', { value: { ready: Promise.resolve({ showNotification: () => { window.__n++; } }) }, configurable: true }); } });
        await p.abre('?demo=1'); const n = await p.evaluate(async () => { const a = alerts; window.alerts = alerts = () => [{ id: 'x', t: 'Vitamina D', x: '', notify: true }]; await checkNotify(); await 0; alerts = a; return window.__n; }); t('nenhuma notificação verdadeira com dados inventados', n === 0, n); await p.context().close();
      }
      { // a app normal continua a convidar, como na 108
        const p = await tel({ ua: IPHONE }); await familia(p); const r = await p.evaluate(() => { tab = 'home'; render(true); const i = !!document.querySelector('.install'); const o = []; for (const s of MORE_GROUPS.map(g => g[0])) { tab = 'more'; msub = s; render(true); for (const e of document.querySelectorAll('#view [data-a]')) if (/^(copyinstall|notif|updcheck|bkopen)$/.test(e.dataset.a)) o.push(e.dataset.a); } updBar('sw'); return { i, o: o.sort().join(), bar: !document.querySelector('#updbar').hidden, linha: !!document.querySelector('.demoln') }; });
        t('app normal: o cartão de instalar, as cópias, os lembretes e as atualizações continuam lá', r.i && r.bar && r.o === 'bkopen,copyinstall,notif,updcheck', r); t('app normal: sem a linha da demonstração', !r.linha && await p.evaluate(() => { tab = 'home'; render(true); return !/Demonstração/.test(document.querySelector('#view').innerText); }), r); await p.context().close();
      }
    },
    async separada() { // 2.ª parte, do verificador: nem as cópias internas (IndexedDB), nem outro bebé, nem a língua da app normal passam por aqui
      const tudo = async p => { const q = await p.context().newPage(); await q.goto(url + 'nada'); const r = await q.evaluate(async () => { const o = Object.keys(localStorage).filter(k => !k.startsWith('btd:')).sort().map(k => k + '=' + localStorage.getItem(k)); for (const d of (await indexedDB.databases()).sort((a, b) => a.name < b.name ? -1 : 1)) { const db = await new Promise(k => { const q = indexedDB.open(d.name); q.onsuccess = () => k(q.result); }); for (const s of db.objectStoreNames) o.push('idb ' + d.name + '/' + s + '=' + await new Promise(k => { const t = db.transaction(s).objectStore(s), a = t.getAll(), b = t.getAllKeys(); b.onsuccess = () => k(JSON.stringify([b.result, a.result])); })); db.close(); } return o.join('\n'); }); await q.close(); return r; };
      const p = await tel(); await familia(p); await p.evaluate(async () => { await svCopy('diaria'); const m = (await svMetas())[0]; await svTx('readwrite', s => { s.put({ ...m, pre: 'bt2:', gone: Date.now(), baby: { ...m.baby, id: '0123456789abcdef', sv: '0123456789abcde0', name: 'Bebé Removido Verdadeiro' } }); }); }); await p.goto(url + 'nada'); const antes = await tudo(p); t('separada: há mesmo uma cópia interna de um bebé removido', /idb bebe-interno-bt\/m=.*Bebé Removido Verdadeiro/.test(antes), antes.length);
      await p.abre('?demo=1'); const F = ['recuperar dados', 'cópia de segurança', 'liga as cópias', 'adiciona um bebé', 'apagados recentemente'], vis = [];
      const ve = async () => { await p.clock.runFor(1500); await new Promise(r => setTimeout(r, 120)); vis.push(await p.evaluate(() => document.querySelector('#sheet').innerText)); };
      for (const q of F) { await p.evaluate(q => { closeSheet(); lgSubmit(q); }, q); await ve(); }
      const K = ['svopen', 'svnew', 'svnow', 'svget', 'svoffer', 'bkasnew', 'bkopen', 'bkon', 'bknow', 'bkoff', 'babies', 'babyadd', 'babygo', 'babydelok']; for (const k of K) { await p.evaluate(async k => { const M = JSON.stringify; let v = ''; try { v = M(1) && 'bt2:'; await A[k]({ v }, document.createElement('button')); } catch (e) { } }, k); await ve(); }
      t('separada: nunca mostra o nome nem a data de um bebé da família', !vis.some(x => /Verdadeiro|Nome Secreto|01\/10\/2026/.test(x)), vis.filter(x => /Verdadeiro|Secreto|01\/10/.test(x)).map(x => x.slice(0, 200)));
      t('separada: a demonstração nem abre as cópias internas', await p.evaluate(async () => { const r = []; for (const f of [svDb, bkIdb, jrDb]) try { await f(); r.push(f.name); } catch (e) { } return r.length === 0; }));
      await p.evaluate(() => { langSet('fr'); devSet('lgEx', [{ demonstração: 1 }]); }); await p.abre('?demo=1'); t('separada: a língua escolhida na demonstração vale na demonstração', await p.evaluate(() => LANG === 'fr')); t('separada: o que a app normal aprendeu não se vê aqui', await p.evaluate(() => { localStorage.removeItem('btd:p:lgEx'); const k = 'btp:lgEx'; localStorage.setItem(k, '[{"x":"Nome Secreto"}]'); const r = JSON.stringify(lgExGet()); localStorage.removeItem(k); return !/Secreto/.test(r); }));
      const depois = await tudo(p); t('separada: a app normal fica igual, com as cópias internas e tudo', depois === antes, dif(antes, depois)); await p.abre(); t('separada: e continua na língua dela, com o bebé dela', await p.evaluate(() => LANG === 'pt' && S().name === 'Nome Secreto' && PROFILE === '')); t('separada: sem erros', !p.errs.length, p.errs); await p.context().close();
      { // telemóvel sem espaço nenhum: a demonstração não fica a recarregar
        const p = await tel(); await familia(p); await p.goto(url + 'nada'); await p.evaluate(() => { let s = 'x'.repeat(1 << 20), i = 0; while (s.length) try { localStorage.setItem('bt:zz' + i, s); i++; } catch (e) { s = s.slice(0, s.length >> 1); } }); const a = await guardado(p); await p.abre('?demo=1'); let n = 0; p.on('framenavigated', () => n++); await p.evaluate(() => put({ id: 'meunota', k: 'note', text: 'x', ts: Date.now(), by: 'Pai' }));
        for (let i = 0; i < 3; i++) { await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))).catch(() => { }); await new Promise(r => setTimeout(r, 300)); await p.clock.runFor(400); } t('sem espaço: não recarrega sempre que volta ao ecrã', n === 0 && await p.evaluate(() => recs.has('meunota')), n); await p.goto(url + 'nada'); t('sem espaço: a app normal fica igual', await guardado(p) === a); await p.context().close();
      }
    },
    async folhas() { // nenhum botão visível, nem uma ordem escrita, leva a um convite
      const Q = { 'pt-PT': ['cópia de segurança', 'liga as cópias', 'procurar atualizações', 'ativar notificações', 'instalar'], 'en-GB': ['backup', 'check for updates', 'turn on notifications', 'install'], 'es-ES': ['copia de seguridad', 'buscar actualizaciones', 'instalar'], 'fr-FR': ['sauvegarde', 'chercher des mises à jour', 'installer'] };
      const mau = () => { const s = document.querySelector('#sheet'), o = document.body.classList.contains('open'), l = (o ? [...s.querySelectorAll('[data-a]')] : []).concat([...document.querySelectorAll('#view [data-a]')]).filter(e => /^(install|copyinstall|notif|updcheck|updnow|apkupd|sv(?!trash|one|undel|back)\w*|bk\w+|babyadd|babygo)$/.test(e.dataset.a)).map(e => e.dataset.a); if (o && s.querySelector('#bk-p1,[id^="bk-p"]')) l.push('palavra-passe'); return l; };
      await lista(Object.keys(Q), async locale => {
        const p = await tel({ locale, ua: IPHONE }), M = []; await p.abre('?demo=1'); await p.evaluate(() => { window.__n = 0; window.updCheckNow = () => { window.__n++; }; });
        for (const q of Q[locale]) { await p.evaluate(q => { closeSheet(); tab = 'home'; render(true); lgSubmit(q); }, q); for (let i = 0; i < 4; i++) { await p.clock.runFor(500); await new Promise(r => setTimeout(r, 25)); } const r = await p.evaluate(mau); if (r.length) M.push([q, r]); }
        t(`${locale} as ordens escritas não abrem convites`, !M.length && await p.evaluate(() => window.__n === 0), M);
        if (locale === 'pt-PT') { const V = [], L = await p.evaluate(() => { closeSheet(); const o = []; for (const x of ['home', 'health', 'more', ...MORE_GROUPS.map(g => 'more:' + g[0])]) { [tab, msub] = x.split(':'); msub = msub || ''; render(true); for (const e of document.querySelectorAll('#view [data-a],#hdr [data-a]')) { const k = x + '|' + e.dataset.a + '|' + (e.dataset.v || ''); if (!o.includes(k)) o.push(k); } } return o; });
          for (const k of L) { const [x, a, v] = k.split('|'); if (/^(demoexit|demo|demoshare|export|summary|tab|msub)$/.test(a)) continue; await p.evaluate(([x, a, v]) => { closeSheet(); [tab, msub] = x.split(':'); msub = msub || ''; render(true); const b = [...document.querySelectorAll('#view [data-a],#hdr [data-a]')].find(e => e.dataset.a === a && (e.dataset.v || '') === v); if (b) b.click(); }, [x, a, v]).catch(() => { }); await p.clock.runFor(350); const r = await p.evaluate(mau); if (r.length) V.push([k, r]); }
          t(`abertos ${L.length} botões, nenhuma folha convida`, L.length > 40 && !V.length, V); } t(`${locale} folhas: sem erros`, !p.errs.length, p.errs); await p.context().close();
      });
      const p = await tel(); await familia(p); await p.evaluate(() => { lgSubmit('cópia de segurança'); }); await p.clock.runFor(1500); t('app normal: a ordem «cópia de segurança» continua a abrir a folha', await p.evaluate(() => document.body.classList.contains('open') && /Cópia de segurança/.test(document.querySelector('#sheet').innerText))); await p.context().close();
    },
    async contraste() { // cada botão, em cada cartão colorido, em todas as cores, de dia, de noite e de madrugada
      const p = await tel(); await p.abre('?demo=1'); const cores = await p.evaluate(() => [...new Set([...document.styleSheets].flatMap(s => [...s.cssRules]).map(r => (/data-cor=["']?([a-z]+)/.exec(r.selectorText || '') || [])[1]).filter(Boolean)), 'lavanda']);
      t('há pelo menos sete cores', new Set(cores).size >= 7, cores); const maus = [], saida = [];
      for (const cor of new Set(cores)) for (const tema of ['day', 'night', 'dim']) {
        const r = await p.evaluate(([cor, tema, lum]) => {
          const L = eval(lum), E = document.documentElement; E.dataset.cor = cor; E.dataset.theme = tema === 'day' ? 'day' : 'night'; E.toggleAttribute('data-deep', tema === 'dim');
          const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), rgba = c => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data]; };
          const fundo = e => { for (; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3] > 250) return c.slice(0, 3); } return [255, 255, 255]; }, ct = e => { const a = L(rgba(getComputedStyle(e).color).slice(0, 3)), b = L(fundo(e)); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
          const out = [], v = document.querySelector('#view'), st = document.createElement('style'); st.textContent = '*{transition:none!important}'; document.head.append(st);
          for (const pai of ['', 'hj']) for (const cx of ['alert info', 'alert info soft', 'alert amber', 'alert red', 'card', 'card tipc', 'card tipc watch', 'card tipc tip', 'bkwarn', 'card install']) for (const bt of ['btn', 'btn sm', 'btn pri', 'btn sm pri', 'btn red', 'btn sm red']) {
            const d = document.createElement('div'); d.className = pai; d.innerHTML = `<div class="${cx}" style="--c:var(--action)"><div class="row"><button class="${bt}">Botão</button></div></div>`; v.prepend(d); const n = ct(d.querySelector('button')); if (n < 4.5) out.push(`${pai} ${cx} > ${bt} ${n.toFixed(2)}`); d.remove();
          }
          tab = 'more'; msub = ''; render(true); E.dataset.cor = cor; E.dataset.theme = tema === 'day' ? 'day' : 'night'; E.toggleAttribute('data-deep', tema === 'dim'); const s = document.querySelector('[data-a="demoexit"]'); st.remove(); return { out, s: s ? +ct(s).toFixed(2) : 0 };
        }, [cor, tema, lum]); if (r.s < 4.5) saida.push([cor, tema, r.s]); for (const x of r.out) maus.push(`${cor} ${tema}: ${x}`);
      }
      t('«Sair da demonstração» lê-se em todas as cores, de dia, de noite e de madrugada', !saida.length, saida); t('nenhum botão em cartão colorido fica por ler', !maus.length, [maus.length, ...maus.slice(0, 12)]); await p.context().close();
    },
    async frescos() {
      const p = await tel(); await familia(p); await p.goto(url + 'nada'); /* a app normal escreve a hora em que foi vista quando se fecha: conta-se a partir daí */ const antes = await guardado(p), hoje = () => p.evaluate(() => { const f = list('feed'); return { n: recs.size, idade: Math.min(...f.map(r => Date.now() - (r.end || r.ts))) / 36e5, dob: S().dob, meu: recs.has('meunota'), futuro: [...recs.values()].filter(r => r.k !== 'appt' && r.ts > Date.now()).length }; });
      await p.abre('?demo=1'); const a = await hoje(); t('à primeira os dados são de agora', a.idade < 5 && !a.futuro, a); await p.evaluate(() => put({ id: 'meunota', k: 'note', text: 'escrito na demonstração', ts: Date.now(), by: 'Pai' })); await p.clock.runFor(1500);
      await p.clock.setSystemTime(new Date('2026-12-30T02:30:00')); await p.abre('?demo=1'); let z = await hoje(); t('com 11 horas e meia ficam os mesmos, com o que lá se escreveu', z.meu && z.dob === a.dob, z);
      await p.clock.setSystemTime(new Date('2026-12-30T03:30:00')); await p.abre('?demo=1'); z = await hoje(); t('com mais de 12 horas recomeçam frescos', !z.meu && z.idade < 5 && z.dob !== a.dob && !z.futuro, z);
      await p.clock.setSystemTime(new Date('2027-01-05T15:00:00')); await p.abre('?demo=1'); z = await hoje(); t('7 dias depois recomeçam frescos', z.idade < 5 && !z.futuro && z.dob === '2026-11-05', z);
      t('os registos da app normal ficam iguais, letra por letra', await guardado(p) === antes, dif(antes, await guardado(p))); t('continua em Hoje, sem folhas', await p.evaluate(() => tab === 'home' && !document.body.classList.contains('open')));
      // o relógio andou para trás, e os dados deixados pela 108, que não dizem quando foram feitos
      await p.clock.setSystemTime(new Date('2027-01-03T15:00:00')); await p.abre('?demo=1'); z = await hoje(); t('com o relógio para trás também recomeçam', !z.futuro && z.idade < 5, z);
      await p.evaluate(() => localStorage.removeItem('btd:demoAt')); await p.clock.setSystemTime(new Date('2027-01-03T16:00:00')); await p.evaluate(() => put({ id: 'meunota', k: 'note', text: 'x', ts: Date.now(), by: 'Pai' })); await p.clock.runFor(1500); await p.abre('?demo=1'); z = await hoje(); t('dados da 108, sem data, recomeçam', !z.meu && z.idade < 5, z);
      // a página que ficou aberta e volta ao ecrã no dia seguinte
      await p.evaluate(() => { put({ id: 'meunota', k: 'note', text: 'x', ts: Date.now(), by: 'Pai' }); }); await p.clock.runFor(1500); await p.clock.setSystemTime(new Date('2027-01-04T15:00:00')); await Promise.all([p.waitForNavigation({ timeout: 8000 }).catch(() => { }), p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))]); await pronto(p); z = await hoje(); t('deixada aberta e vista no dia seguinte, recomeça fresca', !z.meu && z.idade < 5, z);
      t('e a app normal continua igual', await guardado(p) === antes); await p.abre(); t('aberta a app normal, os registos são os da família', await p.evaluate(() => S().name === 'Nome Secreto' && [...recs.keys()].filter(k => k.startsWith('fam')).length > 50 && !Object.keys(localStorage).some(k => k.startsWith('btd:')))); t('frescos: sem erros', !p.errs.length, p.errs); await p.context().close();
    },
    async linha() {
      await lista(Object.keys(LINHA), async locale => {
        const p = await tel({ locale }); await p.abre('?demo=1');
        for (const [n, k] of [['completo', ''], ['simples', 'simple'], ['madrugada', 'dawn']]) {
          const r = await p.evaluate(k => { for (const x of ['simple', 'dawn']) LS.set(x, x === k); tab = 'home'; render(true); scrollTo(0, 0); const e = document.querySelector('.demoln'), g = e && e.getBoundingClientRect(), f = document.querySelector('#view .hj'); return e ? { x: e.innerText.replace(/[\u2060\u200b]/g, '').trim(), y: g.top, b: g.bottom, h: g.height, fs: parseFloat(getComputedStyle(e).fontSize), first: f.firstElementChild === e, H: innerHeight, w: document.documentElement.scrollWidth } : null; }, k);
          t(`${locale} ${n}: a linha está no topo do Hoje`, r && r.x === LINHA[locale] && r.first && r.y >= 0 && r.b < 200 && r.h < 40 && r.fs <= 15 && r.w <= 390, r);
        } await p.evaluate(() => { LS.set('dawn', false); LS.set('simple', false); });
        const pt = locale.startsWith('pt') ? [] : await p.evaluate(() => [tr('Demonstração, dados inventados'), tr('Partilhar demonstração'), tr('Demonstração da app')].filter(x => /Partilhar|dados inventados|Demonstração da/.test(x))); t(`${locale} textos novos traduzidos`, !pt.length, pt); await p.context().close();
      });
    },
    async leite() { // a qualquer hora do dia, e até às 12 horas em que os dados duram
      for (const at of ['2026-12-29T00:10:00', '2026-12-29T07:00:00', '2026-12-29T12:00:00', '2026-12-29T15:50:00', '2026-12-29T23:50:00', '2027-03-29T10:00:00']) {
        const p = await tel({ at }); await p.abre('?demo=1'); const v = () => p.evaluate(() => { tab = 'health'; render(true); return { exp: bags().filter(b => bagState(b) === 'exp').length, tips: insights().map(i => i.id).filter(i => i === 'stashexp'), n: bags().length, txt: /Leite fora do prazo/.test(document.querySelector('#view').innerText) }; });
        const a = await v(); await p.clock.setSystemTime(new Date(+new Date(at) + 12 * H)); const z = await v(); t(`${at} sem leite fora do prazo, nem 12 horas depois`, !a.exp && !a.tips.length && !a.txt && !z.exp && !z.txt, [a, z]); t(`${at} a reserva continua a ter leite para mostrar`, a.n >= 2, a); await p.context().close();
      }
    },
    async partilhar() {
      const init = () => { window.__s = []; Object.defineProperty(navigator, 'share', { value: async o => { window.__s.push(o); }, configurable: true }); Object.defineProperty(navigator, 'clipboard', { value: { writeText: async x => { window.__c = x; } }, configurable: true }); };
      await lista(Object.keys(PART), async locale => {
        const p = await tel({ locale, init }); await familia(p); const antes = await guardado(p);
        const sítio = () => p.evaluate(() => { tab = 'more'; msub = ''; render(true); const s = document.querySelector('#view [data-a="demoshare"]'), d = document.querySelector('#view [data-a="demo"]'); if (!s) return null; const g = s.getBoundingClientRect(); return { x: s.innerText.replace(/[\u2060\u200b]/g, '').trim(), junto: !!d && s.previousElementSibling === d, h: g.height, dentro: g.left >= 0 && g.right <= innerWidth }; });
        const r = await sítio(); t(`${locale} «Partilhar demonstração» está junto a «Ver demonstração»`, r && r.x === PART[locale] && r.junto && r.h >= 40 && r.dentro, r); if (!r) return p.context().close();
        await p.evaluate(() => document.querySelector('[data-a="demoshare"]').click()); await p.clock.runFor(300); const s = await p.evaluate(() => window.__s), j = JSON.stringify(s);
        t(`${locale} sai só a ligação`, s.length === 1 && (s[0].url || s[0].text) === LINK && !(s[0].url && s[0].text) && !s[0].files, s); t(`${locale} nunca leva dados da família`, !/Secreto|Mãe|Pai|fam0/.test(j) && j.replace(LINK, '').length < 90, j); t(`${locale} nada muda no telemóvel`, await guardado(p) === antes); await p.context().close();
      });
      const p = await tel({ init: () => { Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); Object.defineProperty(navigator, 'clipboard', { value: { writeText: async x => { window.__c = x; } }, configurable: true }); } }); await familia(p); await p.evaluate(() => EXTRA_ACTIONS.demoshare && EXTRA_ACTIONS.demoshare({})); await p.clock.runFor(300); t('sem folha de partilha, copia só a ligação', await p.evaluate(() => window.__c) === LINK); await p.context().close();
      const q = await tel({ init }); await familia(q); const r = await q.evaluate(async () => { LS.set('viewer', true); return VIEW_OK.has('demoshare'); }); t('em «Só ver» também dá', r); await q.context().close();
    }
  };
  for (const k of Object.keys(PARTES)) if (!so || so.includes(k)) { const a = all, o = ok; await PARTES[k]().catch(e => t(k + ' correu até ao fim', false, e.message)); console.log(`${k}: ${ok - o}/${all - a}`); }
  await b.close(); site.close(); console.log(`Demonstração da 109: ${ok}/${all}`); process.exit(ok === all ? 0 : 1);
})().catch(e => { console.error(e); process.exit(2); });
