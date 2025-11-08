function formatResultLine(result, indexOffset) {
  const authors = result.authors && result.authors.length ? ` — ${result.authors.join(', ').slice(0, 60)}` : '';
  const year = result.year ? ` (${result.year})` : '';
  const language = result.language ? ` [${result.language}]` : '';
  const link = result.url ? ` — ${result.url}` : '';
  return `${indexOffset}. ${result.title}${year}${language}${authors}${link}`;
}

function summarizeResults(results, max = 3) {
  const selected = (results || []).slice(0, max);
  if (!selected.length) return '';
  const facts = selected.map((item) => {
    const title = item.title || 'Un estudio';
    const year = item.year ? ` (${item.year})` : '';
    const author = item.authors && item.authors.length ? ` de ${item.authors[0]}` : '';
    return `${title}${year}${author}`;
  });
  return facts.join('; ');
}

module.exports = { formatResultLine, summarizeResults };