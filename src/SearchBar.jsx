import { useEffect, useState } from 'react';

export default function SearchBar({ resetVersion, onSearch }) {
	const [query, setQuery] = useState('');
	const [mode, setMode] = useState('name');
	const [invalidQuery, setInvalidQuery] = useState(null);
	const error = invalidQuery !== null && invalidQuery === query;

	const dontExpandModes = [ 'category' ];
	useEffect(() => {
		setQuery('');
		setInvalidQuery(null);
	}, [resetVersion]);

	const handleSubmit = (event) => {
		event.preventDefault();
		let pattern;
		try {
			pattern = query.trim() ? new RegExp(query, 'iu') : null;
		} catch {
			setInvalidQuery(query);
			return;
		}
		setInvalidQuery(null);
		const expand = dontExpandModes.includes(mode) ? false : true;
		onSearch({ query, mode, pattern, expand });
	};

	return (
		<form className="searchBar" role="search" onSubmit={handleSubmit}>
			<label htmlFor="skill-search">Szukaj umiejętności</label>
			<div className="searchBarControls">
				<input
					id="skill-search"
					type="search"
					value={query}
					onChange={(event) => { setQuery(event.target.value); setInvalidQuery(null); }}
					aria-invalid={error}
					aria-describedby={error ? 'skill-search-error' : undefined}
				/>
				<select aria-label="Tryb wyszukiwania" value={mode} onChange={(event) => setMode(event.target.value)}>
					<option value="name">Nazwa</option>
					<option value="category">Kategoria</option>
					<option value="attributes">Właściwości</option>
					<option value="description">Opis</option>
				</select>
				<button type="submit">Szukaj</button>
			</div>
			{error && <p id="skill-search-error" className="searchBarError" role="alert">Niepoprawne wyrażenie regularne.</p>}
		</form>
	);
}
