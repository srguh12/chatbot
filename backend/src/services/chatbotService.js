/*
 Componente: ChatbotService (Capa Servicios)
 Patron: Facade/Service + DIP (inyeccion de searchGateway, sessionFactory, handlers, memoryService).
 SOLID: SRP (orquesta), OCP (se extiende con nuevos handlers), DIP (depende de abstracciones).
*/
const { search } = require('../config/appConfig');
const { searchArticles } = require('../adapters/searchAdapter');
const SearchSession = require('../domain/searchSession');
const { normalizeText } = require('../domain/textUtils');
const { createDefaultHandlers } = require('./handlers');
const MemoryService = require('./memoryService');

class ChatContext {
  constructor({ rawMessage, normalizedMessage, session, searchGateway, limit, memory, clientId }){
    this.rawMessage = rawMessage; this.normalizedMessage = normalizedMessage; this.session = session; this.searchGateway = searchGateway; this.limit = limit; this.memory = memory; this.clientId = clientId;
  }
  get hasActiveSearch(){ return this.session?.hasActiveSearch?.() || false; }
}

class ChatbotService {
  constructor({ searchGateway, defaultLimit, sessionFactory, handlers, memoryService } = {}){
    this.searchGateway = searchGateway || searchArticles;
    this.limit = defaultLimit || search.defaultLimit;
    const factory = sessionFactory || (limit => new SearchSession(limit));
    this.session = factory(this.limit);
    this.handlers = handlers && handlers.length ? handlers : createDefaultHandlers();
    this.memory = memoryService || new MemoryService();
  }
  async getResponse(rawMessage, clientId){
    const normalized = normalizeText(rawMessage);
    if (!normalized) return 'No entendí tu mensaje.';

    try { this.memory.appendMessage(clientId || 'anon', 'user', rawMessage); } catch {}

    const context = new ChatContext({ rawMessage, normalizedMessage: normalized, session: this.session, searchGateway: this.searchGateway, limit: this.limit, memory: this.memory, clientId: clientId || 'anon' });
    for (const handler of this.handlers){
      if (typeof handler.canHandle === 'function' && handler.canHandle(context)){
        try {
          const reply = await handler.handle(context);
          try { this.memory.appendMessage(clientId || 'anon', 'bot', reply); } catch {}
          return reply;
        } catch (e) {
          console.error('Handler error', e);
          return 'Ocurrió un error al procesar tu mensaje.';
        }
      }
    }
    return 'No entendí tu mensaje.';
  }
}

const chatbotService = new ChatbotService();
module.exports = { getResponse: (m, id)=>chatbotService.getResponse(m, id), ChatbotService, chatbotService };

