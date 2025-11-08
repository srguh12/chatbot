const test = require('node:test');
const assert = require('node:assert/strict');

const { normalizeText } = require('../src/domain/textUtils');

test('normalizeText remueve acentos y símbolos', () => {
  const result = normalizeText('   ¡Hola, Ingeniería Civil!   ');
  assert.equal(result, 'hola ingenieria civil');
});

test('normalizeText maneja entradas nulas', () => {
  const result = normalizeText(null);
  assert.equal(result, '');
});