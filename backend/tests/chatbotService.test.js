const test = require('node:test');
const assert = require('node:assert/strict');

const { ChatbotService } = require('../src/services/chatbotService');

test('Opinión resume y luego entrega referencias a demanda', async () => {
  const fakeResults = [
    { title: 'Impacto de la IA en educación', year: 2023, authors: ['Ramírez'], url: 'http://x/1' },
    { title: 'Ética y automatización', year: 2022, authors: ['López'], url: 'http://x/2' }
  ];
  const svc = new ChatbotService({ searchGateway: async () => fakeResults });
  const opinion = await svc.getResponse('¿Qué opinas de la inteligencia artificial?');
  assert.ok(opinion.includes('Impacto de la IA en educación'));
  const refs = await svc.getResponse('Dame las referencias');
  assert.ok(refs.includes('Aquí tienes algunas referencias'));
});