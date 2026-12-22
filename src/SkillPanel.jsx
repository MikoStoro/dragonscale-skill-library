import SkillCollection from "./SkillCollection";

export default function SkillPanel({ skillFile, onAddSkill, onClearSearch, hasActiveSearch, expandedNames, setExpandedNames }) {
    const names = Object.keys(skillFile);
    const anyExpanded = names.some((name) => expandedNames.has(name));

    const setCollectionExpanded = (name, expanded) => {
        setExpandedNames((current) => {
            const next = new Set(current);
            if (expanded) next.add(name);
            else next.delete(name);
            return next;
        });
    };

    const toggleAll = () => {
        setExpandedNames((current) => {
            const next = new Set(current);
            names.forEach((name) => {
                if (anyExpanded) next.delete(name);
                else next.add(name);
            });
            return next;
        });
    };

    return (
        <div> 
            <div className="skillPanelActions">
                <button className="skillPanelToggleAll" type="button" onClick={toggleAll} disabled={names.length === 0}>
                    {anyExpanded ? 'Zwiń wszystkie' : 'Rozwiń wszystkie'}
                </button>
                <button className="skillPanelToggleAll" type="button" onClick={onClearSearch} disabled={!hasActiveSearch}>
                    Wyczyść wyszukiwanie
                </button>
            </div>
            {
                names.map((key) => {
                    return <SkillCollection
                            key={key}
                            name={key}
                            skills={skillFile[key].skills}
                            extraFields={skillFile[key].extra_fields}
                            onAddSkill={onAddSkill}
                            mode="collapsed"
                            expanded={expandedNames.has(key)}
                            onExpandedChange={(expanded) => setCollectionExpanded(key, expanded)}
                        />
                })
            }


        </div>
    )

}