const test = require('node:test');
const assert = require('node:assert/strict');

const { extractSearchParameters, isSearchIntent } = require('../src/domain/filterParser');

test('extractSearchParameters obtiene filtros de año y autor', () => {
  const sentence = 'Busca artículos sobre inteligencia artificial desde 2019 hasta 2024 autor: Pérez';
  const { query, filters } = extractSearchParameters(sentence);
  assert.equal(query.toLowerCase(), 'inteligencia artificial');
  assert.equal(filters.minYear, 2019);
  assert.equal(filters.maxYear, 2024);
  assert.equal(filters.author, 'Pérez');
});

test('extractSearchParameters detecta idioma en español', () => {
  const { filters } = extractSearchParameters('Quiero investigaciones en español de energías renovables');
  assert.equal(filters.language, 'es');
});

test('isSearchIntent detecta palabras clave', () => {
  const normalized = 'quiero informacion sobre articulos de robotica';
  assert.equal(isSearchIntent(normalized), true);
});
