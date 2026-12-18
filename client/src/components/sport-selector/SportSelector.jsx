import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useKitBuilder } from '../../context/KitBuilderContext';

const FALLBACK_SPORTS = [
  { slug: 'football', name: 'Football' },
  { slug: 'rugby', name: 'Rugby' },
  { slug: 'cricket', name: 'Cricket' },
  { slug: 'hockey', name: 'Hockey' }
];

export default function SportSelector() {
  const { sports, activeSportSlug, selectSport, loadingSports } = useKitBuilder();
  const navigate = useNavigate();
  const list = sports.length > 0 ? sports : FALLBACK_SPORTS;

  const handleSelect = (slug) => {
    selectSport(slug);
    navigate(`/${slug}`, { replace: true });
  };

  return (
    <section aria-label="Select sport" className="mb-6">
      <div
        role="tablist"
        aria-label="Sports"
        className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
      >
        {list.map((sport) => {
          const isActive = activeSportSlug === sport.slug;
          return (
            <button
              key={sport.slug}
              type="button"
              role="tab"
              aria-selected={isActive}
              data-sport={sport.slug}
              disabled={loadingSports && sports.length === 0}
              onClick={() => handleSelect(sport.slug)}
              className={`rounded-lg border px-4 py-3 text-sm font-bold uppercase tracking-wider transition-all ${
                isActive
                  ? 'border-copper bg-copper text-espresso shadow-md shadow-copper/20'
                  : 'border-cream/15 bg-mahogany text-cream hover:border-copper/50 hover:bg-mahogany-light'
              }`}
            >
              {sport.name}
            </button>
          );
        })}
      </div>
    </section>
  );
}
