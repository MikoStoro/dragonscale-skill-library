import { useId, useState } from "react";
import Skill from "./Skill";

export default function SkillCollection({ name, skills, extraFields, onAddSkill, onRemoveSkill, onEditSkill, mode = 'collapsed', expanded: controlledExpanded, onExpandedChange }) {
  const [localExpanded, setLocalExpanded] = useState(false);
  const expanded = controlledExpanded ?? localExpanded;
  const listId = useId();
  const isExpanded = mode === 'expanded' || expanded;
    return (
    <div className="skillCollection">
      <div className="skillCollectionHeader">
        <h2>{name}</h2>
        {mode !== 'expanded' && <button
          className="skillCollectionToggle"
          type="button"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-label={`${expanded ? 'Zwiń' : 'Rozwiń'} ${name}`}
          title={expanded ? 'Zwiń listę' : 'Rozwiń listę'}
          onClick={() => {
            if (onExpandedChange) onExpandedChange(!expanded);
            else setLocalExpanded(!expanded);
          }}
        >
          <span aria-hidden="true">{expanded ? '▾' : '▸'}</span>
        </button>}
      </div>
      <div id={listId} hidden={!isExpanded}>
        {isExpanded && extraFields?.description && <p className="skillCollectionDescription"> { extraFields.description }</p>}
        {isExpanded && skills?.length === 0 && <p role="status">Ta kolekcja nie zawiera umiejętności.</p>}
        {isExpanded && skills?.map((skill, index) => (
        <div className="skillRow" key={`${skill.name}-${index}`}>
          <Skill skillObject={skill} addButton={onAddSkill && (
            <button
              className="skillAddButton"
              type="button"
              aria-label={`Dodaj ${skill.name} do wybranych umiejętności`}
              onClick={(event) => {
                const bounds = event.currentTarget.getBoundingClientRect();
                onAddSkill(skill, event.detail === 0
                  ? { x: bounds.right, y: bounds.bottom }
                  : { x: event.clientX, y: event.clientY });
              }}
            >
              +
            </button>
          )} removeButton={onRemoveSkill && (
            <button
              className="skillRemoveButton"
              type="button"
              aria-label={`Usuń ${skill.name} z kolekcji`}
              title="Usuń z kolekcji"
              onClick={() => onRemoveSkill(index)}
            >
              −
            </button>
          )} editButton={onEditSkill && (
            <button
              className="skillAddButton"
              type="button"
              aria-label={`Edytuj ${skill.name}`}
              title="Edytuj umiejętność"
              onClick={() => onEditSkill(index)}
            >
              <span aria-hidden="true">✎</span>
            </button>
          )} />
        </div>
        ))}
      </div>
    </div>
  );
}