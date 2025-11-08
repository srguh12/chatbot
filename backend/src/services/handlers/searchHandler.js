const ChatHandler = require('./chatHandler');
const { extractSearchParameters, isSearchIntent } = require('../../domain/filterParser');
const { formatResultLine } = require('../resultFormatter');

const SEARCH_TIP = 'Di "más" para ver más resultados. Puedes filtrar con: autor: Apellido; en español; desde 2019; hasta 2024.';

class SearchHandler extends ChatHandler {
  canHandle({ normalizedMessage }){ return isSearchIntent(normalizedMessage); }
  async handle({ rawMessage, session, searchGateway, limit }){
    const { query, filters } = extractSearchParameters(rawMessage);
    try {
      const results = await searchGateway(query, limit, filters, 0);
      session.setReferences(query, results);
      if (!results.length) return 'No encontré resultados. Intenta con un tema más específico o diferente.';
      session.start(query, filters);
      const formatted = results.map((r,i)=>formatResultLine(r,i+1));
      return `Aquí tienes algunas referencias sobre "${query}":\n${formatted.join('\n')}\n\n${SEARCH_TIP}`;
    } catch { return 'Hubo un problema al consultar las bases de datos. Intenta de nuevo en unos minutos.'; }
  }
}
module.exports = SearchHandler; module.exports.SEARCH_TIP = SEARCH_TIP;