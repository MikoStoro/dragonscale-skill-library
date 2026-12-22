import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export default function CollectionPopupMenu({ collections, skill, position, onSelect, onCreate, onClose }) {
	const menuRef = useRef(null);
	const inputRef = useRef(null);
	const [name, setName] = useState('');
	const [error, setError] = useState('');
	const [menuPosition, setMenuPosition] = useState(position);

	useLayoutEffect(() => {
		const menu = menuRef.current;
		const margin = 8;
		setMenuPosition({
			x: Math.max(margin, Math.min(position.x + margin, window.innerWidth - menu.offsetWidth - margin)),
			y: Math.max(margin, Math.min(position.y + margin, window.innerHeight - menu.offsetHeight - margin)),
		});
		inputRef.current.focus();
	}, [position, error]);

	useEffect(() => {
		const handlePointerDown = (event) => {
			if (!menuRef.current.contains(event.target)) onClose();
		};
		const handleKeyDown = (event) => {
			if (event.key === 'Escape') onClose();
		};
		document.addEventListener('pointerdown', handlePointerDown);
		document.addEventListener('keydown', handleKeyDown);
		return () => {
			document.removeEventListener('pointerdown', handlePointerDown);
			document.removeEventListener('keydown', handleKeyDown);
		};
	}, [onClose]);

	const handleSubmit = (event) => {
		event.preventDefault();
		const trimmedName = name.trim();
		if (!trimmedName) {
			setError('Podaj nazwę kolekcji.');
		} else if (collections.some((collection) => collection.name.toLocaleLowerCase() === trimmedName.toLocaleLowerCase())) {
			setError('Kolekcja o tej nazwie już istnieje.');
		} else {
			onCreate(trimmedName);
		}
	};

	return createPortal(
		<div
			ref={menuRef}
			className="collectionMenu"
			role="dialog"
			aria-label="Wybierz kolekcję"
			style={{ left: menuPosition.x, top: menuPosition.y }}
		>
			<p className="collectionMenuTitle">Dodaj do kolekcji</p>
			<div className="collectionMenuList">
				{collections.length === 0 && <p className="collectionMenuEmpty">Nie utworzono jeszcze żadnych kolekcji.</p>}
				{collections.map((collection) => {
					const alreadyAdded = collection.skills.includes(skill);
					return (
						<button
							key={collection.name}
							type="button"
							onClick={() => onSelect(collection.name)}
							disabled={alreadyAdded}
							title={alreadyAdded ? 'Umiejętność jest już w tej kolekcji' : undefined}
						>
							<span>{collection.name}</span>
							<span className="collectionMenuCount">umiejętności: {collection.skills.length}</span>
							{alreadyAdded && <span className="collectionMenuStatus">Już w kolekcji</span>}
						</button>
					);
				})}
			</div>
			<form onSubmit={handleSubmit}>
				<label htmlFor="new-collection-name">Nowa kolekcja</label>
				<div className="collectionMenuInputRow">
					<input
						ref={inputRef}
						id="new-collection-name"
						value={name}
						onChange={(event) => { setName(event.target.value); setError(''); }}
						aria-invalid={Boolean(error)}
						aria-describedby={error ? 'collection-name-error' : undefined}
						autoComplete="off"
					/>
					{name.length > 0 && (
						<button type="submit" aria-label="Utwórz kolekcję" title="Utwórz kolekcję">+</button>
					)}
				</div>
				{error && <p id="collection-name-error" className="collectionMenuError" role="alert">{error}</p>}
			</form>
		</div>,
		document.body,
	);
}
