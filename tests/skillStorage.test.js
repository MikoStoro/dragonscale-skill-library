import assert from 'node:assert/strict';
import test from 'node:test';
import { deserializeSkillData, serializeSkillData } from '../src/skillStorage.js';

test('restores shared custom and library skills without merging identical custom skills', () => {
  const librarySkill = { name: 'Biblioteczna', text: '', attributes: [] };
  const customSkill = { name: 'Własna', text: '', attributes: [] };
  const anotherSkill = { ...customSkill };
  const library = { Biblioteka: { skills: [librarySkill] } };
  const custom = { Własne: { skills: [customSkill, anotherSkill] } };
  const collections = [
    { name: 'Pierwsza', skills: [librarySkill, customSkill, anotherSkill] },
    { name: 'Druga', skills: [customSkill] },
  ];
  const stored = JSON.parse(JSON.stringify(serializeSkillData(collections, custom, library)));
  const restored = deserializeSkillData(stored, library);

  assert.strictEqual(restored.collections[0].skills[0], librarySkill);
  assert.strictEqual(restored.collections[0].skills[1], restored.customSkillCollections.Własne.skills[0]);
  assert.strictEqual(restored.collections[1].skills[0], restored.customSkillCollections.Własne.skills[0]);
  assert.strictEqual(restored.collections[0].skills[2], restored.customSkillCollections.Własne.skills[1]);
  assert.notStrictEqual(restored.collections[0].skills[1], restored.collections[0].skills[2]);
});

test('rejects invalid data and missing custom skill references', () => {
  assert.throws(() => deserializeSkillData({}, {}));
  assert.throws(() => deserializeSkillData({
    version: 1,
    customSkillCollections: {},
    collections: [{ name: 'Kolekcja', skills: [{ source: 'custom', collection: 'brak', index: 0 }] }],
  }, {}));
});

test('retains a library skill snapshot if it no longer exists in the library', () => {
  const skill = { name: 'Dawna', text: 'Opis', attributes: [] };
  const stored = serializeSkillData([{ name: 'Kolekcja', skills: [skill] }], {}, { Kategoria: { skills: [skill] } });
  const restored = deserializeSkillData(JSON.parse(JSON.stringify(stored)), {});
  assert.deepEqual(restored.collections[0].skills[0], skill);
});