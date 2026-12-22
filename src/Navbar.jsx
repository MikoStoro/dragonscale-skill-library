import { useRef } from 'react';

const views = [
  { id: 'library', label: 'Biblioteka' },
  { id: 'collections', label: 'Kolekcje' },
  { id: 'custom-skills', label: 'Własne Umiejętności' },
];

export default function Navbar({ activeView, onSelectView }) {
  const navigationRefs = useRef([]);

  const handleNavigationKeyDown = (event, index) => {
    let nextIndex;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % views.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + views.length) % views.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = views.length - 1;
    else return;

    event.preventDefault();
    onSelectView(views[nextIndex].id);
    navigationRefs.current[nextIndex]?.focus();
  };

  return (
    <nav className="mainNavigation" aria-label="Nawigacja główna">
      <div className="mainNavigationTabs" role="tablist" aria-label="Widoki">
        {views.map((view, index) => (
          <button
            key={view.id}
            ref={(element) => { navigationRefs.current[index] = element; }}
            type="button"
            role="tab"
            id={`${view.id}-tab`}
            aria-controls={`${view.id}-view`}
            aria-selected={activeView === view.id}
            tabIndex={activeView === view.id ? 0 : -1}
            onClick={() => onSelectView(view.id)}
            onKeyDown={(event) => handleNavigationKeyDown(event, index)}
          >
            {view.label}
          </button>
        ))}
      </div>
    </nav>
  );
}