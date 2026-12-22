import { useEffect, useRef, useState } from 'react';

export default function SkillCreationPanel({ collections, initialCollection = '', initialSkill, onCreate, onClose }) {
	const dialogRef = useRef(null);
	const [name, setName] = useState(initialSkill?.name ?? '');
	const [text, setText] = useState(initialSkill?.text ?? '');
	const [collectionName, setCollectionName] = useState(initialCollection);
	const [newCollectionName, setNewCollectionName] = useState('');
	const [attributes, setAttributes] = useState(() => initialSkill?.attributes?.map((attribute) => ({ ...attribute })) ?? []);
	const [error, setError] = useState('');

	useEffect(() => {
		if (!dialogRef.current.open) dialogRef.current.showModal();
	}, []);

	const updateAttribute = (index, field, value) => {
		setAttributes((current) => current.map((attribute, attributeIndex) =>
			attributeIndex === index ? { ...attribute, [field]: value } : attribute
		));
	};

	const handleSubmit = (event) => {
		event.preventDefault();
		const trimmedName = name.trim();
		const selectedCollection = (collectionName || newCollectionName).trim() || (initialSkill ? '' : 'Domyślne');
		const trimmedAttributes = attributes.map((attribute) => ({
			name: attribute.name.trim(),
			value: attribute.value.trim(),
		}));
		if (!trimmedName || !selectedCollection || trimmedAttributes.some((attribute) => !attribute.name || !attribute.value)) {
			setError(initialSkill
				? 'Podaj nazwę umiejętności, nazwę kolekcji oraz nazwy i wartości atrybutów.'
				: 'Podaj nazwę umiejętności oraz nazwy i wartości atrybutów.');
			return;
		}
		onCreate(selectedCollection, { name: trimmedName, text: text.trim(), attributes: trimmedAttributes });
	};

	return (
		<dialog ref={dialogRef} className="skillCreationDialog" aria-labelledby="skill-creation-title" onClose={onClose}>
			<form className="skillCreationForm" onSubmit={handleSubmit}>
				<h2 id="skill-creation-title">{initialSkill ? 'Edytuj umiejętność' : 'Nowa umiejętność'}</h2>
				<label htmlFor="custom-skill-name">Nazwa umiejętności</label>
				<input id="custom-skill-name" value={name} onChange={(event) => setName(event.target.value)} required autoFocus />
				<label htmlFor="custom-skill-description">Opis umiejętności</label>
				<textarea id="custom-skill-description" value={text} onChange={(event) => setText(event.target.value)} rows={4} />
				<label htmlFor="custom-skill-collection">Kolekcja</label>
				<select id="custom-skill-collection" value={collectionName} onChange={(event) => setCollectionName(event.target.value)}>
					<option value="">Nowa kolekcja</option>
					{Object.keys(collections).map((collection) => <option key={collection} value={collection}>{collection}</option>)}
				</select>
				{!collectionName && (
					<>
						<label htmlFor="custom-skill-new-collection">Nazwa nowej kolekcji</label>
						<input id="custom-skill-new-collection" value={newCollectionName} onChange={(event) => setNewCollectionName(event.target.value)} placeholder={initialSkill ? undefined : 'Domyślne'} required={Boolean(initialSkill)} />
					</>
				)}
				<fieldset className="skillCreationAttributes">
					<legend>Atrybuty</legend>
					{attributes.map((attribute, index) => (
						<div className="skillCreationAttribute" key={index}>
							<input aria-label={`Nazwa atrybutu ${index + 1}`} placeholder="Nazwa" value={attribute.name} onChange={(event) => updateAttribute(index, 'name', event.target.value)} required />
							<input aria-label={`Wartość atrybutu ${index + 1}`} placeholder="Wartość" value={attribute.value} onChange={(event) => updateAttribute(index, 'value', event.target.value)} required />
							<button type="button" className="skillCreationRemove" aria-label={`Usuń atrybut ${index + 1}`} title="Usuń atrybut" onClick={() => setAttributes((current) => current.filter((_, attributeIndex) => attributeIndex !== index))}>×</button>
						</div>
					))}
					<button type="button" className="skillCreationSecondary" onClick={() => setAttributes((current) => [...current, { name: '', value: '' }])}>Dodaj atrybut</button>
				</fieldset>
				{error && <p className="skillCreationError" role="alert">{error}</p>}
				<div className="skillCreationActions">
					<button type="button" className="skillCreationSecondary" onClick={onClose}>Anuluj</button>
					<button type="submit" className="customSkillCreateButton">{initialSkill ? 'Zapisz zmiany' : 'Dodaj umiejętność'}</button>
				</div>
			</form>
		</dialog>
	);
}
