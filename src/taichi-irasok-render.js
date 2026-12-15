// A heti Tai Chi-írás egyszerű szövegformátumának megjelenítése (DOM nélkül, tesztelhető).
// Bekezdés: üres sorral elválasztva, a sima sortörés sortörés marad. „## Cím” alcím, „> ” idézet, „- ” vagy „1. ” lista,
// „***” csendes elválasztó, **félkövér**, *dőlt*, [szöveg](link), és a [[jovok]] jel a Jövök gombnak.
// Minden szöveget escape-elünk; link csak https://, a saját oldal (/…) vagy mailto: lehet.

const MONTHS = ['január', 'február', 'március', 'április', 'május', 'június', 'július', 'augusztus', 'szeptember', 'október', 'november', 'december'];
export const JOVOK_HTML = '<p class="cta-sor"><a class="cta" href="/tai-chi/#jelentkezes"><img src="/images/tai-chi/tengely-es-tempo-cta-jovok-720.webp" alt="Jövök – jelentkezés" width="720" height="241"></a></p>';

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
}

// „december 22-ig”: a toldalék előtt nincs pont.
export function napIg(stamp) {
  return napNeve(stamp).replace(/\.$/, '') + '-ig';
}

export function napNeve(stamp) {
  if (!/^\d{4}-\d{2}-\d{2}/.test(stamp || '')) return '';
  const [, m, d] = stamp.slice(0, 10).split('-');
  return `${MONTHS[Number(m) - 1]} ${Number(d)}.`;
}

function safeHref(href) {
  if (/^https:\/\/[^\s"<>]+$/i.test(href) || /^mailto:[^\s"<>]+$/i.test(href)) return href;
  if (/^\/(?!\/)[^\s"<>]*$/.test(href)) return href;
  return null;
}

function inline(text) {
  let out = '';
  let rest = text;
  const pattern = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|(https:\/\/[^\s<>)]+[^\s<>).,;:!?])/;
  for (let m; (m = pattern.exec(rest));) {
    out += escapeHtml(rest.slice(0, m.index));
    if (m[1] !== undefined) {
      const href = safeHref(m[2]);
      const external = href && /^https:/i.test(href) && !/^https:\/\/(www\.)?sarkadisandor\.hu(\/|$)/i.test(href);
      out += href ? `<a href="${escapeHtml(href)}"${external ? ' target="_blank" rel="noopener"' : ''}>${inline(m[1])}</a>` : escapeHtml(m[0]);
    } else if (m[3] !== undefined) out += `<strong>${inline(m[3])}</strong>`;
    else if (m[4] !== undefined) out += `<em>${inline(m[4])}</em>`;
    else {
      const external = !/^https:\/\/(www\.)?sarkadisandor\.hu(\/|$)/i.test(m[5]);
      out += `<a href="${escapeHtml(m[5])}"${external ? ' target="_blank" rel="noopener"' : ''}>${escapeHtml(m[5].replace(/^https:\/\/(www\.)?/, ''))}</a>`;
    }
    rest = rest.slice(m.index + m[0].length);
  }
  return out + escapeHtml(rest);
}

function lines(block) {
  // Levélszerűen: a sortörés a szövegben sortörés marad (cím, időpont, aláírás).
  return block.split('\n').map(line => inline(line.trim())).join('<br>');
}

export function renderIras(text) {
  const blocks = String(text || '').replace(/\r\n?/g, '\n').trim().split(/\n\s*\n/);
  const html = [];
  blocks.forEach((raw, index) => {
    const block = raw.trim();
    if (!block) return;
    if (block === '[[jovok]]') { html.push(JOVOK_HTML); return; }
    if (/^(\*\s*){3,}$/.test(block) || block === '---') { html.push('<p class="pihen" aria-hidden="true">✻ ✻ ✻</p>'); return; }
    const heading = /^##\s+(.+)$/.exec(block);
    if (heading && !block.includes('\n')) { html.push(`<h2>${inline(heading[1])}</h2>`); return; }
    if (block.split('\n').every(l => /^>\s?/.test(l))) {
      html.push(`<p class="idezet">${lines(block.split('\n').map(l => l.replace(/^>\s?/, '')).join('\n'))}</p>`);
      return;
    }
    const items = block.split('\n');
    if (items.every(l => /^-\s+/.test(l))) { html.push(`<ul>${items.map(l => `<li>${inline(l.replace(/^-\s+/, ''))}</li>`).join('')}</ul>`); return; }
    if (items.every(l => /^\d+\.\s+/.test(l))) { html.push(`<ol>${items.map(l => `<li>${inline(l.replace(/^\d+\.\s+/, ''))}</li>`).join('')}</ol>`); return; }
    const cls = index === 0 && /^Drága\b.*,$/.test(block) ? ' class="megszolit"' : '';
    html.push(`<p${cls}>${lines(block)}</p>`);
  });
  return html.join('\n');
}

export function olvasasiIdo(text) {
  const words = String(text || '').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
