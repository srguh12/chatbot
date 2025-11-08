/*
 Componente: SearchAdapter (Adaptador a fuentes abiertas: Crossref, OpenAlex, arXiv, PubMed, DOAJ, EuropePMC)
 Patron: Adapter/Gateway. Atributos: Escalabilidad (Promise.allSettled), Mantenibilidad (filtro unificado).
*/
async function httpGet(url) {
  if (typeof fetch === 'function') {
    return fetch(url, { headers: { 'User-Agent': 'Chatbot-Search/1.0' } });
  }
  const { default: fetchLib } = await import('node-fetch');
  return fetchLib(url, { headers: { 'User-Agent': 'Chatbot-Search/1.0' } });
}

function trimTitle(t, max = 120) { return t ? (t.length > max ? t.slice(0, max - 1) + '…' : t) : ''; }

async function crossrefSearch(query, rows = 5) {
  const url = `https://api.crossref.org/works?query=${encodeURIComponent(query)}&rows=${rows}`;
  const res = await httpGet(url); if (!res.ok) throw new Error(`Crossref HTTP ${res.status}`);
  const json = await res.json(); const items = json.message?.items || [];
  return items.map(it => ({
    source: 'Crossref',
    title: trimTitle(it.title && it.title[0]),
    year: it['published-print']?.['date-parts']?.[0]?.[0] || it['published-online']?.['date-parts']?.[0]?.[0] || '',
    authors: (it.author || []).map(a => `${a.given || ''} ${a.family || ''}`.trim()).filter(Boolean).slice(0,4),
    url: it.URL || (it.DOI ? `https://doi.org/${it.DOI}` : ''),
    id: it.DOI || (it.title && it.title[0]) || ''
  })).filter(r => r.title);
}

async function openalexSearch(query, perPage = 5) {
  const url = `https://api.openalex.org/works?search=${encodeURIComponent(query)}&per_page=${perPage}`;
  const res = await httpGet(url); if (!res.ok) throw new Error(`OpenAlex HTTP ${res.status}`);
  const json = await res.json();
  return (json.results || []).map(w => ({
    source: 'OpenAlex',
    title: trimTitle(w.title),
    year: w.publication_year || '',
    authors: (w.authorships || []).map(a => a.author?.display_name).filter(Boolean).slice(0,4),
    language: w.language || w.primary_location?.source?.host_language || '',
    url: w.doi ? `https://doi.org/${w.doi.replace(/^https?:\/\//,'').replace(/^doi.org\//,'')}` : (w.primary_location?.landing_page_url || ''),
    id: w.doi || w.id || w.title
  })).filter(r => r.title);
}

async function arxivSearch(query, max = 5) {
  const url = `http://export.arxiv.org/api/query?search_query=all:${encodeURIComponent(query)}&start=0&max_results=${max}`;
  const res = await httpGet(url); if (!res.ok) throw new Error(`arXiv HTTP ${res.status}`);
  const xml = await res.text(); const entries = xml.split('<entry>').slice(1).map(b => '<entry>'+b);
  const out = [];
  for (const e of entries) {
    const title = (e.match(/<title>([\s\S]*?)<\/title>/) || [])[1]?.replace(/\s+/g,' ').trim();
    const published = (e.match(/<published>(.*?)<\/published>/) || [])[1] || ''; const year = published ? new Date(published).getFullYear() : '';
    const id = (e.match(/<id>(.*?)<\/id>/) || [])[1] || '';
    const linkMatch = e.match(/<link[^>]*href="([^"]+)"[^>]*rel="alternate"/); const urlLink = linkMatch ? linkMatch[1] : id;
    const authors = Array.from(e.matchAll(/<name>(.*?)<\/name>/g)).map(m => m[1]).slice(0,4);
    if (title) out.push({ source: 'arXiv', title: trimTitle(title), year, authors, url: urlLink, id });
  }
  return out;
}

async function pubmedSearch(query, max = 5) {
  const esearch = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&retmode=json&retmax=${max}&term=${encodeURIComponent(query)}`;
  const r1 = await httpGet(esearch); if (!r1.ok) throw new Error(`PubMed esearch HTTP ${r1.status}`);
  const j1 = await r1.json(); const ids = j1.esearchresult?.idlist || []; if (!ids.length) return [];
  const esummary = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&retmode=json&id=${ids.join(',')}`;
  const r2 = await httpGet(esummary); if (!r2.ok) throw new Error(`PubMed esummary HTTP ${r2.status}`);
  const j2 = await r2.json(); const dict = j2.result || {}; const res = [];
  for (const id of ids) { const it = dict[id]; if (!it) continue; const title = trimTitle(it.title); const year = (it.pubdate||'').match(/\d{4}/)?.[0] || ''; const authors = (it.authors||[]).map(a=>a.name).filter(Boolean).slice(0,4); const language = Array.isArray(it.lang)&&it.lang[0] || ''; const url = `https://pubmed.ncbi.nlm.nih.gov/${id}/`; if (title) res.push({ source:'PubMed', title, year, authors, language, url, id }); }
  return res;
}

async function doajSearch(query, pageSize = 5) {
  const url = `https://doaj.org/api/v2/search/articles/${encodeURIComponent(query)}?pageSize=${pageSize}`;
  const res = await httpGet(url); if (!res.ok) throw new Error(`DOAJ HTTP ${res.status}`);
  const json = await res.json();
  const results = (json.results || []).map(r => {
    const b = r.bibjson || {};
    const doi = (b.identifier || []).find(x => x.type === 'doi')?.id;
    const link = (b.link || []).find(x => x.type === 'fulltext')?.url;
    const authors = (b.author || []).map(a => a.name).filter(Boolean).slice(0,4);
    const language = Array.isArray(b.language) && b.language.length ? b.language[0] : '';
    return {
      source: 'DOAJ',
      title: trimTitle(b.title),
      year: b.year || '',
      authors,
      language,
      url: doi ? `https://doi.org/${doi}` : (link || ''),
      id: doi || link || b.title
    };
  }).filter(r => r.title);
  return results;
}

async function europepmcSearch(query, pageSize = 5) {
  const url = `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(query)}&format=json&pageSize=${pageSize}`;
  const res = await httpGet(url); if (!res.ok) throw new Error(`EuropePMC HTTP ${res.status}`);
  const json = await res.json();
  const docs = json.resultList?.result || [];
  return docs.map(d => ({
    source: 'EuropePMC',
    title: trimTitle(d.title),
    year: d.pubYear || '',
    authors: (d.authorString || '').split(',').map(s => s.trim()).filter(Boolean).slice(0,4),
    language: d.language || '',
    url: d.doi ? `https://doi.org/${d.doi}` : (d.fullTextUrlList?.fullTextUrl?.[0]?.url || ''),
    id: d.doi || d.id
  })).filter(r => r.title);
}

async function searchArticles(query, { limit = 5 } = {}) {
  const tasks = [
    crossrefSearch(query, limit),
    openalexSearch(query, limit),
    arxivSearch(query, limit),
    pubmedSearch(query, limit),
    doajSearch(query, limit),
    europepmcSearch(query, limit)
  ];
  const settled = await Promise.allSettled(tasks);
  const results = [];
  for (const s of settled) {
    if (s.status === 'fulfilled') results.push(...(s.value || []));
  }
  return results;
}

module.exports = { searchArticles };

