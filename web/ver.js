// Read-only page for a temporary summary link. The decryption key is in the link fragment and never leaves this page.
'use strict';
(async () => {
  const URL_ = 'https://ikjufcfmplksmegqtsje.supabase.co', KEY = 'sb_publishable_VaL3Yt_4PI_KWI5xpCjW_g_RLppwm_V';
  const T = {
    pt: { load: 'A abrir o resumo…', gone: 'Esta ligação já não está disponível', goneS: 'Passou o prazo de 7 dias ou foi anulada. Pede uma nova a quem ta enviou.', bad: 'Ligação incompleta', badS: 'Confirma que copiaste a ligação inteira.', net: 'Não foi possível abrir', netS: 'Verifica a ligação à internet e tenta outra vez.', until: 'Criado a {a}. Disponível até {b}.', print: 'Imprimir ou guardar em PDF', foot: 'Registo feito por quem cuida do bebé, apenas informativo. O conteúdo é decifrado neste dispositivo e não fica guardado nele.' },
    en: { load: 'Opening the summary…', gone: 'This link is no longer available', goneS: 'The 7 days have passed or it was cancelled. Ask the sender for a new one.', bad: 'Incomplete link', badS: 'Check that you copied the whole link.', net: 'Could not open', netS: 'Check your internet connection and try again.', until: 'Created on {a}. Available until {b}.', print: 'Print or save as PDF', foot: 'Recorded by the baby\'s carers, for information only. The content is decrypted on this device and is not stored on it.' },
    es: { load: 'Abriendo el resumen…', gone: 'Este enlace ya no está disponible', goneS: 'Han pasado los 7 días o se ha anulado. Pide uno nuevo a quien te lo envió.', bad: 'Enlace incompleto', badS: 'Comprueba que has copiado el enlace entero.', net: 'No se pudo abrir', netS: 'Comprueba la conexión a internet e inténtalo de nuevo.', until: 'Creado el {a}. Disponible hasta el {b}.', print: 'Imprimir o guardar en PDF', foot: 'Registro hecho por quienes cuidan del bebé, solo informativo. El contenido se descifra en este dispositivo y no queda guardado en él.' },
    fr: { load: 'Ouverture du résumé…', gone: 'Ce lien n\'est plus disponible', goneS: 'Les 7 jours sont écoulés ou il a été annulé. Demandez-en un nouveau à la personne qui vous l\'a envoyé.', bad: 'Lien incomplet', badS: 'Vérifiez que vous avez copié le lien en entier.', net: 'Ouverture impossible', netS: 'Vérifiez la connexion internet et réessayez.', until: 'Créé le {a}. Disponible jusqu\'au {b}.', print: 'Imprimer ou enregistrer en PDF', foot: 'Relevé fait par les personnes qui s\'occupent du bébé, à titre informatif. Le contenu est déchiffré sur cet appareil et n\'y est pas conservé.' }
  };
  const $ = id => document.getElementById(id);
  let L = T[(navigator.language || 'pt').slice(0, 2)] || T.en;
  const head = (a, b) => { $('t').textContent = a; $('s').textContent = b || ''; document.title = a; };
  const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const m = /^#([\w-]{20,40})\.([\w-]{43})$/.exec(location.hash);
  if (!m || !window.crypto || !crypto.subtle) return head(L.bad, L.badS);
  head(L.load);
  let row;
  try {
    const r = await fetch(URL_ + '/rest/v1/rpc/share_get', { method: 'POST', cache: 'no-store', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_id: m[1] }) });
    if (!r.ok) throw 0; const t = await r.text(); row = t ? JSON.parse(t) : null;
  } catch (e) { return head(L.net, L.netS); }
  if (!row || !row.blob) return head(L.gone, L.goneS);
  let d;
  try {
    const b = unb64(row.blob), key = await crypto.subtle.importKey('raw', unb64(m[2]), 'AES-GCM', false, ['decrypt']);
    d = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12))));
  } catch (e) { return head(L.bad, L.badS); }
  const lang = String(d.lang || '').slice(0, 2); if (T[lang]) L = T[lang]; document.documentElement.lang = lang || 'pt';
  const day = t => new Date(t).toLocaleDateString(d.lang === 'pt' ? 'pt-PT' : d.lang || undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  const lines = String(d.text || '').split('\n');
  head(lines.shift() || '', L.until.replace('{a}', day(d.made)).replace('{b}', day(Date.parse(row.exp))));
  const c = $('c');
  for (const s of lines) { const p = document.createElement('p'); if (!s.trim()) p.className = 'gap'; else { p.textContent = s; if (/:$/.test(s.trim())) p.className = 'h'; } c.append(p); }
  c.hidden = false; $('f').textContent = L.foot;
  const b = $('p'); b.textContent = L.print; b.hidden = false; b.onclick = () => print();
})();
