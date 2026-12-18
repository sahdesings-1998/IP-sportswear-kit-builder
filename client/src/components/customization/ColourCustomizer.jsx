import React, { useState } from 'react';
import { useKitBuilder } from '../../context/KitBuilderContext';
import { getColourName, PALETTE } from '../../utils/kitEngine';

export default function ColourCustomizer() {
  const {
    activeSportSlug,
    selectedDesign,
    currentKitState,
    applyColourway,
    updatePartColour,
    setActiveStep
  } = useKitBuilder();

  const [selectedPart, setSelectedPart] = useState('main');

  const isKeeper =
    activeSportSlug === 'football' &&
    currentKitState.kitType === 'goalkeeper' &&
    selectedDesign?.goalkeeperAllowed;

  const activeColours = isKeeper
    ? currentKitState.goalkeeperColours
    : currentKitState.colours;

  const colourways = isKeeper
    ? selectedDesign?.goalkeeperColourways || []
    : selectedDesign?.colourways || [];

  const isCricket = activeSportSlug === 'cricket';
  const parts = [
    { key: 'main', label: 'Main colour' },
    { key: 'contrast', label: 'Second colour' },
    { key: 'trim', label: 'Trim' },
    { key: 'shorts', label: isCricket ? 'Trousers' : 'Shorts' },
    ...(!isCricket ? [{ key: 'socks', label: 'Socks' }] : []),
    { key: 'numberColour', label: 'Number' }
  ];

  const activePartMeta = parts.find((p) => p.key === selectedPart) || parts[0];
  const activePartHex = activeColours[activePartMeta.key] || '#c8102e';

  return (
    <section aria-labelledby="colours-heading" className="glass-panel rounded-xl p-4 sm:p-6">
      <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-peach">
        Step 2 of 4
      </span>
      <h2 id="colours-heading" className="mt-0.5 text-lg font-bold text-cream">
        Your colours
      </h2>
      <p className="mt-1 text-xs text-muted">
        Brochure colourways to start from, or tap any part of the kit and pick from all 30 IPSPORTS colours.
      </p>

      {/* Brochure colourways */}
      {colourways.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-muted">
            Brochure colourways
          </p>
          <div className="flex flex-wrap gap-2">
            {colourways.map((cw) => {
              const isSelected = currentKitState.colourwayId === cw.id && currentKitState.colourwayName !== 'Own colours';
              return (
                <button
                  key={cw.id}
                  type="button"
                  onClick={() => {
                    applyColourway(cw);
                    setActiveStep(2);
                  }}
                  className={`swatch inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-all ${
                    isSelected
                      ? 'border-copper bg-copper/15 text-peach'
                      : 'border-cream/15 bg-mahogany-dark text-cream hover:border-copper/50'
                  }`}
                >
                  <span className="flex -space-x-1">
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-white/30"
                      style={{ backgroundColor: cw.main }}
                    />
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-white/30"
                      style={{ backgroundColor: cw.contrast }}
                    />
                  </span>
                  <span>{cw.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Part selector */}
      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {parts.map((part) => {
          const hex = activeColours[part.key] || '#c8102e';
          const active = activePartMeta.key === part.key;
          return (
            <button
              key={part.key}
              type="button"
              onClick={() => setSelectedPart(part.key)}
              className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left transition-all ${
                active
                  ? 'border-copper bg-mahogany-light ring-1 ring-copper/60'
                  : 'border-cream/15 bg-mahogany-dark hover:border-cream/30'
              }`}
            >
              <span
                className="h-5 w-5 shrink-0 rounded-full border border-white/30 shadow-inner"
                style={{ backgroundColor: hex }}
              />
              <span className="min-w-0">
                <span className="block truncate text-[11px] font-bold uppercase tracking-wider text-muted">
                  {part.label}
                </span>
                <span className="block truncate text-xs font-semibold text-cream">
                  {getColourName(hex)}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* 30-colour palette */}
      <div className="mt-4">
        <p className="mb-2.5 text-xs font-semibold text-cream">
          {activePartMeta.label}: <span className="text-peach">{getColourName(activePartHex)}</span>
        </p>
        <div className="grid grid-cols-6 gap-2 sm:grid-cols-10">
          {PALETTE.map((c) => {
            const isActive = activePartHex.toLowerCase() === c.hex.toLowerCase();
            return (
              <button
                key={c.hex}
                type="button"
                aria-label={`${activePartMeta.label}, ${c.name}`}
                title={c.name}
                onClick={() => {
                  updatePartColour(activePartMeta.key, c.hex);
                  setActiveStep(2);
                }}
                className={`h-8 w-full rounded-md border transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-copper ${
                  isActive
                    ? 'scale-105 border-2 border-white ring-2 ring-copper'
                    : 'border-white/25'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
