/*
 Componente: Registro/Pipeline de handlers
 Patron: Chain of Responsibility + OCP (agregar sin modificar el servicio).
*/
const GreetingHandler = require('./greetingHandler');
const SmallTalkHandler = require('./smallTalkHandler');
const ProfileHandler = require('./profileHandler');
const RecallHandler = require('./recallHandler');
const OpinionHandler = require('./opinionHandler');
const ReferenceHandler = require('./referenceHandler');
const PaginationHandler = require('./paginationHandler');
const SearchHandler = require('./searchHandler');
const ChatHandler = require('./chatHandler');
const { includesAny } = require('../../domain/textUtils');

const WELLBEING_KEYWORDS = ['como estas','como andas','que tal'];
const NAME_KEYWORDS = ['como te llamas','tu nombre','quien eres'];
const THANKS_KEYWORDS = ['gracias','muchas gracias'];
const FAREWELL_KEYWORDS = ['adios','chao','hasta luego','nos vemos'];
const HELP_KEYWORDS = ['ayuda','que puedes hacer','que haces'];

class FarewellHandler extends ChatHandler {
  canHandle({ normalizedMessage }){ return includesAny(normalizedMessage, FAREWELL_KEYWORDS); }
  async handle({ session }){ session?.clear?.(); return '¡Hasta luego!'; }
}

class KeywordResponseHandler extends ChatHandler {
  constructor(keywords, response){ super(); this.keywords = keywords; this.response = response; }
  canHandle({ normalizedMessage }){ return includesAny(normalizedMessage, this.keywords); }
  async handle(){ return this.response; }
}

function createDefaultHandlers(){
  return [
    new GreetingHandler(),
    new KeywordResponseHandler(WELLBEING_KEYWORDS,'Estoy bien, ¿y tú?'),
    new KeywordResponseHandler(NAME_KEYWORDS,'Soy tu asistente virtual.'),
    new KeywordResponseHandler(THANKS_KEYWORDS,'Con gusto. ¿En qué más te ayudo?'),
    new FarewellHandler(),
    new KeywordResponseHandler(HELP_KEYWORDS,'Puedo responder saludos y buscar artículos. Dime: "Busca artículos sobre ingeniería civil"; luego pide "más" para paginar.'),
    new SmallTalkHandler(),
    new ProfileHandler(),
    new RecallHandler(),
    new OpinionHandler(),
    new ReferenceHandler(),
    new PaginationHandler(),
    new SearchHandler()
  ];
}

module.exports = { createDefaultHandlers };

