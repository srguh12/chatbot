const searchKeywords = [
  'articulo','articulos','paper','papers','investigacion','investigaciones','estudio','estudios','documento','documentos','buscar','busca','buscame','encuentra','informacion','ingenieria','ingenierias'
];

const languageMatchers = [
  { regex: /en espa[ñn]ol/i, value: 'es' },
  { regex: /en ingl[eé]s|english/i, value: 'en' },
  { regex: /portugu[eé]s|portuguese/i, value: 'pt' },
  { regex: /franc[eé]s|french/i, value: 'fr' }
];

function extractSearchParameters(rawText) {
  const filters = {};
  const lower = (rawText || '').toLowerCase();
  const yearExact = lower.match(/\b(?:de|en)\s+(20\d{2}|19\d{2})\b/);
  const yearFrom = lower.match(/\b(?:desde|a partir de)\s+(20\d{2}|19\d{2})\b/);
  const yearTo = lower.match(/\b(?:hasta)\s+(20\d{2}|19\d{2})\b/);
  if (yearExact) filters.exactYear = parseInt(yearExact[1], 10);
  if (yearFrom) filters.minYear = parseInt(yearFrom[1], 10);
  if (yearTo) filters.maxYear = parseInt(yearTo[1], 10);
  for (const m of languageMatchers) { if (m.regex.test(lower)) { filters.language = m.value; break; } }
  const authorMatch = rawText && rawText.match(/autor\s*:\s*([^,;\n]+)/i);
  if (authorMatch) filters.author = authorMatch[1].trim();
  let cleaned = (rawText || '').replace(/\?/g, ' ')
    .replace(/\b(busca(?:r|me)?|encuentra(?:r)?|art[íi]culo?s?|papers?|investigaci[óo]n(?:es)?|estudio?s?|documento?s?|sobre|de|informaci[óo]n|ingenier[ií]a(?:s)?)\b/gi, ' ')
    .replace(/autor\s*:[^,;\n]+/gi, ' ')
    .replace(/en\s+espa[ñn]ol|en\s+ingl[eé]s|english|portugu[eé]s|french|franc[eé]s/gi, ' ')
    .replace(/(desde|a partir de|hasta|de|en)\s+(19|20)\d{2}/gi, ' ')
    .replace(/\s+/g, ' ').trim();
  if (!cleaned) cleaned = (rawText || '').trim();
  return { query: cleaned, filters };
}

function isSearchIntent(normalizedText) {
  return searchKeywords.some(k => normalizedText.includes(k));
}

module.exports = { extractSearchParameters, isSearchIntent, searchKeywords };