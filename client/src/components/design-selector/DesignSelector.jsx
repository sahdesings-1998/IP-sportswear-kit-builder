import React, { useEffect, useRef, useState } from 'react';
import { useKitBuilder } from '../../context/KitBuilderContext';
import { renderDesignThumbnail } from '../../utils/kitEngine';

function DesignThumbCard({ design, sportSlug, kitType, isSelected, onSelect }) {
  const canvasRef = useRef(null);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    let active = true;
    const canvas = canvasRef.current;
    if (!canvas) return;
    setRendered(false);
    renderDesignThumbnail(canvas, design, sportSlug, kitType)
      .then(() => {
        if (active) setRendered(true);
      })
      .catch(() => {
        if (active) setRendered(true);
      });
    return () => {
      active = false;
    };
  }, [design, sportSlug, kitType]);

  return (
    <button
      type="button"
      onClick={() => onSelect(design)}
      data-design-id={design.designIdentifier}
      aria-pressed={isSelected}
      className={`group flex flex-col overflow-hidden rounded-lg border text-left transition-all ${
        isSelected
          ? 'border-copper bg-mahogany-light ring-2 ring-copper/70 shadow-lg shadow-copper/10'
          : 'border-cream/15 bg-mahogany hover:border-copper/50 hover:bg-mahogany-light/70'
      }`}
    >
      <div className="studio-stage relative aspect-[400/760] w-full overflow-hidden">
        {!rendered && (
          <div className="absolute inset-0 animate-pulse bg-mahogany-light/30" />
        )}
        <canvas
          ref={canvasRef}
          width={400}
          height={760}
          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex items-center justify-between gap-2 px-3 py-2.5">
        <span className="truncate text-xs font-bold tracking-wide text-cream sm:text-sm">
          {design.designName}
        </span>
        {isSelected && (
          <span className="h-2 w-2 shrink-0 rounded-full bg-copper" aria-hidden="true" />
        )}
      </div>
    </button>
  );
}

export default function DesignSelector() {
  const {
    activeSportSlug,
    currentKitState,
    visibleDesigns,
    selectedDesign,
    selectKitType,
    selectDesign,
    loadingDesigns,
    setActiveStep
  } = useKitBuilder();

  const isFootball = activeSportSlug === 'football';
  const isKeeper = isFootball && currentKitState.kitType === 'goalkeeper';

  return (
    <section aria-labelledby="pick-design-heading" className="glass-panel rounded-xl p-4 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-peach">
            Step 1 of 4
          </span>
          <h2 id="pick-design-heading" className="mt-0.5 text-lg font-bold text-cream sm:text-xl">
            1. Pick a design
          </h2>
        </div>

        {isFootball && (
          <div
            role="group"
            aria-label="Outfield or goalkeeper"
            className="inline-flex rounded-lg border border-cream/15 bg-mahogany-dark p-1"
          >
            <button
              type="button"
              data-kit-type="outfield"
              aria-pressed={!isKeeper}
              onClick={() => selectKitType('outfield')}
              className={`rounded-md px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                !isKeeper ? 'bg-copper text-espresso' : 'text-cream/80 hover:text-cream'
              }`}
            >
              Outfield
            </button>
            <button
              type="button"
              data-kit-type="goalkeeper"
              aria-pressed={isKeeper}
              onClick={() => selectKitType('goalkeeper')}
              className={`rounded-md px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                isKeeper ? 'bg-copper text-espresso' : 'text-cream/80 hover:text-cream'
              }`}
            >
              Goalkeeper (long sleeve)
            </button>
          </div>
        )}
      </div>

      {isFootball && (
        <p className="mt-2 text-xs text-muted">
          {isKeeper
            ? 'Long-sleeve goalkeeper designs only. No stripes, hoops or halves. Your badge, sponsors and number stay on.'
            : 'Building a keeper kit? Tap Goalkeeper for the long-sleeve designs.'}
        </p>
      )}

      {loadingDesigns ? (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-[400/760] animate-pulse rounded-lg border border-cream/10 bg-mahogany-dark"
            />
          ))}
        </div>
      ) : visibleDesigns.length === 0 ? (
        <p className="mt-4 rounded-lg border border-cream/10 bg-mahogany-dark p-4 text-sm text-muted">
          No designs available for this selection. Email Jamesswift@ipsports.uk for a bespoke mockup.
        </p>
      ) : (
        <div
          id="designs"
          className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4"
        >
          {visibleDesigns.map((design) => (
            <DesignThumbCard
              key={`${activeSportSlug}-${design.designIdentifier}`}
              design={design}
              sportSlug={activeSportSlug}
              kitType={currentKitState.kitType}
              isSelected={selectedDesign?.designIdentifier === design.designIdentifier}
              onSelect={(d) => {
                selectDesign(d);
                setActiveStep(2);
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}
