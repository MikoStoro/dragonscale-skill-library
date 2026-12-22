import { useId, useLayoutEffect, useRef, useState } from 'react';
import SkillCollection from './SkillCollection.jsx';
import ConfirmationDialog from './ConfirmationDialog.jsx';

export default function SkillCollectionTabs({ collections, onRemoveSkill, onRemoveCollection }) {
	const [selectedName, setSelectedName] = useState(collections[0]?.name);
	const [pendingRemoval, setPendingRemoval] = useState(null);
	const tabRefs = useRef([]);
	const emptyStateRef = useRef(null);
	const focusAfterRemoval = useRef(false);
	const id = useId();
	const selectedIndex = Math.max(0, collections.findIndex((collection) => collection.name === selectedName));
	const selectedCollection = collections[selectedIndex];

	useLayoutEffect(() => {
		if (!focusAfterRemoval.current) return;
		focusAfterRemoval.current = false;
		if (collections.length > 0) tabRefs.current[selectedIndex]?.focus();
		else emptyStateRef.current?.focus();
	}, [collections, selectedIndex]);

	const confirmRemoval = () => {
		const remainingCollections = collections.filter((collection) => collection.name !== pendingRemoval);
		if (selectedCollection.name === pendingRemoval) {
			setSelectedName(remainingCollections[Math.min(selectedIndex, remainingCollections.length - 1)]?.name);
		}
		focusAfterRemoval.current = true;
		setPendingRemoval(null);
		onRemoveCollection(pendingRemoval);
	};

	const handleKeyDown = (event, index) => {
		let nextIndex;
		if (event.key === 'ArrowRight') nextIndex = (index + 1) % collections.length;
		else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + collections.length) % collections.length;
		else if (event.key === 'Home') nextIndex = 0;
		else if (event.key === 'End') nextIndex = collections.length - 1;
		else return;

		event.preventDefault();
		setSelectedName(collections[nextIndex].name);
		tabRefs.current[nextIndex]?.focus();
	};

	if (!selectedCollection) return <p ref={emptyStateRef} role="status" tabIndex={-1}>Nie utworzono jeszcze żadnych kolekcji.</p>;

	return (
		<section className="collectionTabs" aria-label="Kolekcje umiejętności">
			<div className="collectionTabList" role="tablist" aria-label="Kolekcje umiejętności">
				{collections.map((collection, index) => (
					<div key={collection.name} className="collectionTabItem" role="presentation">
						<button
							ref={(element) => { tabRefs.current[index] = element; }}
							type="button"
							role="tab"
							id={`${id}-tab-${index}`}
							aria-selected={index === selectedIndex}
							aria-controls={`${id}-panel`}
							tabIndex={index === selectedIndex ? 0 : -1}
							onClick={() => setSelectedName(collection.name)}
							onKeyDown={(event) => handleKeyDown(event, index)}
						>
							{collection.name}
						</button>
						<button
							className="collectionTabRemove"
							type="button"
							aria-label={`Usuń kolekcję ${collection.name}`}
							title="Usuń kolekcję"
							onClick={() => setPendingRemoval(collection.name)}
						>
							×
						</button>
					</div>
				))}
			</div>
			<div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${selectedIndex}`} tabIndex={0}>
				<SkillCollection
					name={selectedCollection.name}
					skills={selectedCollection.skills}
					mode="expanded"
					onRemoveSkill={(index) => onRemoveSkill(selectedCollection.name, index)}
				/>
			</div>
			{pendingRemoval !== null && (
				<ConfirmationDialog
					title="Usuń kolekcję?"
					message={<>Czy na pewno chcesz usunąć kolekcję <strong>{pendingRemoval}</strong>?</>}
					confirmLabel="Usuń kolekcję"
					onConfirm={confirmRemoval}
					onClose={() => setPendingRemoval(null)}
				/>
			)}
		</section>
	);
}
