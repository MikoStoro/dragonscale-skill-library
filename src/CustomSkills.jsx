import { useLayoutEffect, useRef, useState } from 'react';
import SkillCollection from './SkillCollection.jsx';
import SkillCreationPanel from './SkillCreationPanel.jsx';
import ConfirmationDialog from './ConfirmationDialog.jsx';

export default function CustomSkills({ collections, onAddSkill, onCreateSkill, onRemoveSkill, onEditSkill }) {
	const [creating, setCreating] = useState(false);
	const [editing, setEditing] = useState(null);
	const [lastCollection, setLastCollection] = useState('');
	const [pendingRemoval, setPendingRemoval] = useState(null);
	const [expandedNames, setExpandedNames] = useState(() => new Set());
	const createButtonRef = useRef(null);
	const focusAfterRemoval = useRef(false);
	const entries = Object.entries(collections);
	const anyExpanded = entries.some(([name]) => expandedNames.has(name));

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
			entries.forEach(([name]) => {
				if (anyExpanded) next.delete(name);
				else next.add(name);
			});
			return next;
		});
	};

	useLayoutEffect(() => {
		if (!focusAfterRemoval.current) return;
		focusAfterRemoval.current = false;
		createButtonRef.current?.focus();
	}, [collections]);

	return (
		<div>
			<div className="skillPanelActions">
				<button ref={createButtonRef} className="customSkillCreateButton" type="button" onClick={() => setCreating(true)}>
					Dodaj umiejętność
				</button>
				<button className="skillPanelToggleAll" type="button" onClick={toggleAll} disabled={entries.length === 0}>
					{anyExpanded ? 'Zwiń wszystkie' : 'Rozwiń wszystkie'}
				</button>
			</div>
			{entries.length === 0 && <p role="status">Nie dodano jeszcze żadnych własnych umiejętności.</p>}
			{entries.map(([name, collection]) => (
				<SkillCollection
					key={name}
					name={name}
					skills={collection.skills}
					extraFields={collection.extra_fields}
					expanded={expandedNames.has(name)}
					onExpandedChange={(expanded) => setCollectionExpanded(name, expanded)}
					onAddSkill={onAddSkill}
					onRemoveSkill={(index) => setPendingRemoval({ collection: name, index, skill: collection.skills[index].name })}
					onEditSkill={(index) => setEditing({ collection: name, index, skill: collection.skills[index] })}
				/>
			))}
			{pendingRemoval && (
				<ConfirmationDialog
					title="Usuń umiejętność?"
					message={<>Czy na pewno chcesz usunąć umiejętność <strong>{pendingRemoval.skill}</strong>?</>}
					confirmLabel="Usuń umiejętność"
					onConfirm={() => {
						focusAfterRemoval.current = true;
						onRemoveSkill(pendingRemoval.collection, pendingRemoval.index);
						setPendingRemoval(null);
					}}
					onClose={() => setPendingRemoval(null)}
				/>
			)}
			{(creating || editing) && (
				<SkillCreationPanel
					collections={collections}
					initialCollection={editing?.collection ?? (Object.hasOwn(collections, lastCollection) ? lastCollection : '')}
					initialSkill={editing?.skill}
					onCreate={(collectionName, skill) => {
						if (editing) {
							onEditSkill(editing.collection, editing.index, collectionName, skill);
							setEditing(null);
						} else {
							onCreateSkill(collectionName, skill);
							setLastCollection(Object.keys(collections).find((name) =>
								name.toLocaleLowerCase() === collectionName.toLocaleLowerCase()
							) ?? collectionName);
						}
						setCreating(false);
					}}
					onClose={() => { setCreating(false); setEditing(null); }}
				/>
			)}
		</div>
	);
}
