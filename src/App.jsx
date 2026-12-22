
import { useEffect, useState } from 'react';
import SkillPanel from './SkillPanel.jsx';
import exampleSkillCollection from './skills.json';
import SkillCollectionTabs from './SkillCollectionTabs.jsx';
import CollectionPopupMenu from './CollectionPopupMenu.jsx';
import Navbar from './Navbar.jsx';
import SearchBar from './SearchBar.jsx';
import CustomSkills from './CustomSkills.jsx';
import { deserializeSkillData, serializeSkillData, STORAGE_KEY } from './skillStorage.js';

const allSkills = Object.fromEntries(
  Object.entries(exampleSkillCollection)
    .filter(([, collection]) => collection.skills?.length > 0)
);

const loadStoredData = () => {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored !== null
      ? { ...deserializeSkillData(JSON.parse(stored), exampleSkillCollection), error: false }
      : { collections: [], customSkillCollections: {}, error: false };
  } catch {
    return { collections: [], customSkillCollections: {}, error: true };
  }
};


export default function App() {
  const [initialData] = useState(loadStoredData);
  const [collections, setCollections] = useState(initialData.collections);
  const [customSkillCollections, setCustomSkillCollections] = useState(initialData.customSkillCollections);
  const [storageError, setStorageError] = useState(initialData.error);
  const [pendingSkill, setPendingSkill] = useState(null);
  const [activeView, setActiveView] = useState('library');
  const [filteredSkills, setFilteredSkills] = useState(allSkills);
  const [hasActiveSearch, setHasActiveSearch] = useState(false);
  const [searchReset, setSearchReset] = useState(0);
  const [expandedNames, setExpandedNames] = useState(() => new Set());

  useEffect(() => {
    if (initialData.error) return;
    try {
      const data = serializeSkillData(collections, customSkillCollections, exampleSkillCollection);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [collections, customSkillCollections, initialData]);
  
  const getFilteredSkills = (activeSearch) => {
    const matchesSearch = (skill) => {
      if (!activeSearch.pattern) return true;
      const matchesText = (value) => activeSearch.pattern.test(String(value ?? ''));
      if (activeSearch.mode === 'description') return matchesText(skill.text);
      if (activeSearch.mode === 'attributes') {
        return Array.isArray(skill.attributes) && skill.attributes.some((attribute) =>
          matchesText(attribute?.name) || matchesText(attribute?.value)
        );
      }
      return matchesText(skill.name);
    };

    if(activeSearch.mode==='category'){
      return Object.fromEntries(
        Object.entries(exampleSkillCollection).filter( ([name, ]) =>
          activeSearch.pattern.test(String(name ?? '')))
      );
    }

    return Object.fromEntries(
      Object.entries(exampleSkillCollection)
        .map(([name, collection]) => [
          name,
          {
            ...collection,
            skills: collection.skills.filter(matchesSearch),
          },
        ])
        .filter(([, collection]) => collection.skills.length > 0)
    );
  };
  const handleSearch = (nextSearch) => {
    const results = getFilteredSkills(nextSearch);
    const matchingNames = Object.keys(results);
    setFilteredSkills(results);
    setHasActiveSearch(Boolean(nextSearch.pattern));
    if(nextSearch.expand){
      setExpandedNames((current) => new Set([...current, ...matchingNames]));
    }else{
      setExpandedNames(new Set());
    }
  };

  const selectView = (view) => {
    setActiveView(view);
    setPendingSkill(null);
  };

  const clearSearch = () => {
    setSearchReset((current) => current + 1);
    setFilteredSkills(allSkills);
    setHasActiveSearch(false);
    setExpandedNames(new Set());
  };

  const handleAddSkill = (skill, position) => {
    setPendingSkill({ skill, position });
  };

  const handleCreateCustomSkill = (collectionName, skill) => {
    setCustomSkillCollections((current) => {
      const existingName = Object.keys(current).find((name) =>
        name.toLocaleLowerCase() === collectionName.toLocaleLowerCase()
      );
      const name = existingName ?? collectionName;
      const collection = existingName ? current[existingName] : { skills: [] };
      return {
        ...current,
        [name]: { ...collection, skills: [...collection.skills, skill] },
      };
    });
  };

  const handleRemoveCustomSkill = (name, skillIndex) => {
    const skill = customSkillCollections[name]?.skills[skillIndex];
    if (!skill) return;

    setCollections((currentCollections) => currentCollections.map((collection) =>
      collection.skills.includes(skill)
        ? { ...collection, skills: collection.skills.filter((item) => item !== skill) }
        : collection
    ));
    setPendingSkill((current) => current?.skill === skill ? null : current);
    setCustomSkillCollections((current) => {
      const collection = current[name];
      const skills = collection.skills.filter((_, index) => index !== skillIndex);
      if (skills.length > 0) {
        return { ...current, [name]: { ...collection, skills } };
      }
      const next = { ...current };
      delete next[name];
      return next;
    });
  };

  const handleEditCustomSkill = (sourceName, skillIndex, collectionName, changes) => {
    const skill = customSkillCollections[sourceName]?.skills[skillIndex];
    if (!skill) return;
    const updatedSkill = { ...skill, ...changes };

    setCollections((currentCollections) => currentCollections.map((collection) =>
      collection.skills.includes(skill)
        ? { ...collection, skills: collection.skills.map((item) => item === skill ? updatedSkill : item) }
        : collection
    ));
    setPendingSkill((current) => current?.skill === skill ? { ...current, skill: updatedSkill } : current);
    setCustomSkillCollections((current) => {
      const destinationName = Object.keys(current).find((name) =>
        name.toLocaleLowerCase() === collectionName.toLocaleLowerCase()
      ) ?? collectionName;
      const source = current[sourceName];
      if (destinationName === sourceName) {
        return {
          ...current,
          [sourceName]: { ...source, skills: source.skills.map((item, index) => index === skillIndex ? updatedSkill : item) },
        };
      }
      const remainingSkills = source.skills.filter((_, index) => index !== skillIndex);
      const destination = Object.hasOwn(current, destinationName) ? current[destinationName] : { skills: [] };
      const next = {
        ...current,
        [destinationName]: { ...destination, skills: [...destination.skills, updatedSkill] },
      };
      if (remainingSkills.length) next[sourceName] = { ...source, skills: remainingSkills };
      else delete next[sourceName];
      return next;
    });
  };

  const handleSelectCollection = (name) => {
    setCollections((currentCollections) => currentCollections.map((collection) =>
      collection.name === name && !collection.skills.includes(pendingSkill.skill)
        ? { ...collection, skills: [...collection.skills, pendingSkill.skill] }
        : collection
    ));
    setPendingSkill(null);
  };

  const handleCreateCollection = (name) => {
    setCollections((currentCollections) => [
      ...currentCollections,
      { name, skills: [pendingSkill.skill] },
    ]);
    setPendingSkill(null);
  };

  const handleRemoveSkill = (name, skillIndex) => {
    setCollections((currentCollections) => currentCollections.map((collection) =>
      collection.name === name
        ? { ...collection, skills: collection.skills.filter((_, index) => index !== skillIndex) }
        : collection
    ));
  };

  const handleRemoveCollection = (name) => {
    setCollections((currentCollections) => currentCollections.filter((collection) => collection.name !== name));
  };

  return (
    <main>
      <Navbar activeView={activeView} onSelectView={selectView} />
      <div className="mainContent">
        {storageError && <p role="alert">Nie udało się odczytać lub zapisać danych w pamięci przeglądarki. Zmiany mogą zostać utracone.</p>}
        <section id="library-view" role="tabpanel" aria-labelledby="library-tab" hidden={activeView !== 'library'}>
          <SearchBar resetVersion={searchReset} onSearch={handleSearch} />
          <SkillPanel skillFile={filteredSkills} onAddSkill={handleAddSkill} onClearSearch={clearSearch} hasActiveSearch={hasActiveSearch} expandedNames={expandedNames} setExpandedNames={setExpandedNames} />
          {Object.keys(filteredSkills).length === 0 && (
            <p role="status">Nie znaleziono umiejętności.</p>
          )}
        </section>
        <section id="collections-view" role="tabpanel" aria-labelledby="collections-tab" hidden={activeView !== 'collections'}>
          <SkillCollectionTabs collections={collections} onRemoveSkill={handleRemoveSkill} onRemoveCollection={handleRemoveCollection} />
        </section>
        <section id="custom-skills-view" role="tabpanel" aria-labelledby="custom-skills-tab" hidden={activeView !== 'custom-skills'}>
          <CustomSkills collections={customSkillCollections} onAddSkill={handleAddSkill} onCreateSkill={handleCreateCustomSkill} onRemoveSkill={handleRemoveCustomSkill} onEditSkill={handleEditCustomSkill} />
        </section>
      </div>
      {pendingSkill && (
        <CollectionPopupMenu
          collections={collections}
          skill={pendingSkill.skill}
          position={pendingSkill.position}
          onSelect={handleSelectCollection}
          onCreate={handleCreateCollection}
          onClose={() => setPendingSkill(null)}
        />
      )}
    </main>
  );
}