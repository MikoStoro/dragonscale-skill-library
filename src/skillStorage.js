export const STORAGE_KEY = 'skill-processor-data-v1';

export function serializeSkillData(collections, customSkillCollections, library) {
  const references = new Map();
  Object.entries(library).forEach(([name, collection]) => {
    (collection.skills ?? []).forEach((skill, index) => {
      references.set(skill, { source: 'library', collection: name, index, skill });
    });
  });
  Object.entries(customSkillCollections).forEach(([name, collection]) => {
    collection.skills.forEach((skill, index) => {
      references.set(skill, { source: 'custom', collection: name, index });
    });
  });

  return {
    version: 1,
    customSkillCollections,
    collections: collections.map((collection) => ({
      ...collection,
      skills: collection.skills.map((skill) => references.get(skill) ?? { source: 'snapshot', skill }),
    })),
  };
}

export function deserializeSkillData(data, library) {
  if (!data || data.version !== 1 || !Array.isArray(data.collections) ||
      !data.customSkillCollections || typeof data.customSkillCollections !== 'object' || Array.isArray(data.customSkillCollections)) {
    throw new Error('Invalid stored data');
  }

  const customSkillCollections = data.customSkillCollections;
  const isSkill = (skill) => skill && typeof skill === 'object' && typeof skill.name === 'string';
  if (Object.values(customSkillCollections).some((collection) =>
    !collection || !Array.isArray(collection.skills) || !collection.skills.every(isSkill)
  )) {
    throw new Error('Invalid stored custom skills');
  }

  const collections = data.collections.map((collection) => {
    if (!collection || typeof collection.name !== 'string' || !Array.isArray(collection.skills)) {
      throw new Error('Invalid stored collection');
    }
    const skills = collection.skills.map((reference) => {
      if (!reference || typeof reference !== 'object') throw new Error('Invalid skill reference');
      if (reference.source === 'custom') {
        const customCollection = Object.hasOwn(customSkillCollections, reference.collection)
          ? customSkillCollections[reference.collection] : null;
        const skill = customCollection?.skills[reference.index];
        if (!isSkill(skill) || !Number.isInteger(reference.index) || reference.index < 0) {
          throw new Error('Missing custom skill');
        }
        return skill;
      }
      if (reference.source === 'library' && isSkill(reference.skill)) {
        const librarySkills = Object.hasOwn(library, reference.collection) ? library[reference.collection].skills ?? [] : [];
        const indexedSkill = librarySkills[reference.index];
        return indexedSkill?.name === reference.skill.name
          ? indexedSkill
          : librarySkills.find((skill) => skill.name === reference.skill.name) ?? reference.skill;
      }
      if (reference.source === 'snapshot' && isSkill(reference.skill)) return reference.skill;
      throw new Error('Invalid skill reference');
    });
    return { ...collection, skills };
  });
  return { collections, customSkillCollections };
}