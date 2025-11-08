const test = require('node:test');
const assert = require('node:assert/strict');

const SearchSession = require('../src/domain/searchSession');

test('SearchSession inicia, avanza, retrocede y limpia', () => {
  const s = new SearchSession(3);
  assert.equal(s.hasActiveSearch(), false);
  s.start('robotica', { minYear: 2020 });
  assert.equal(s.hasActiveSearch(), true);
  let p = s.advancePage();
  assert.equal(p.offset, 3);
  s.advancePage();
  s.rollbackPage();
  p = s.currentParams();
  assert.equal(p.offset, 3);
  s.setReferences('tema', [{ title: 'A' }]);
  assert.equal(s.getReferences().items.length, 1);
  s.clear();
  assert.equal(s.hasActiveSearch(), false);
  assert.equal(s.getReferences(), null);
});