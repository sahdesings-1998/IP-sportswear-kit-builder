import React, { useEffect, useRef, useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { useKitBuilder } from '../../context/KitBuilderContext';
import { getColourName, renderMainKitPreview } from '../../utils/kitEngine';

export default function KitPreview() {
  const {
    activeSportSlug,
    selectedDesign,
    currentKitState,
    previewView,
    setPreviewView,
    previewZoom,
    setPreviewZoom
  } = useKitBuilder();

  const canvasRef = useRef(null);
  const [rendering, setRendering] = useState(false);
  const [renderError, setRenderError] = useState('');

  const isKeeper =
    activeSportSlug === 'football' &&
    currentKitState.kitType === 'goalkeeper' &&
    selectedDesign?.goalkeeperAllowed;

  const activeColours = isKeeper
    ? currentKitState.goalkeeperColours
    : currentKitState.colours;

  const mainColourLabel = getColourName(activeColours.main);

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas || !selectedDesign) return;

    setRendering(true);
    setRenderError('');

    renderMainKitPreview(canvas, {
      sportSlug: activeSportSlug,
      designDoc: selectedDesign,
      kitState: currentKitState,
      view: previewView
    })
      .then(() => {
        if (!cancelled) setRendering(false);
      })
      .catch((err) => {
        if (!cancelled) {
          setRendering(false);
          setRenderError(err?.message || 'Unable to render kit preview.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeSportSlug, selectedDesign, currentKitState, previewView]);

  return (
    <div className="glass-panel rounded-xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-peach">
            Live Kit Preview
          </p>
          <h2 id="previewTitle" className="text-base font-bold text-cream sm:text-lg">
            {selectedDesign ? `${selectedDesign.designName}, ${mainColourLabel}` : 'Loading design...'}
          </h2>
        </div>

        <div
          role="group"
          aria-label="Front or back"
          className="inline-flex rounded-lg border border-cream/15 bg-mahogany-dark p-1"
        >
          <button
            type="button"
            id="showFront"
            aria-pressed={previewView === 'front'}
            onClick={() => setPreviewView('front')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
              previewView === 'front'
                ? 'bg-copper text-espresso'
                : 'text-cream/80 hover:text-cream'
            }`}
          >
            Front
          </button>
          <button
            type="button"
            id="showBack"
            aria-pressed={previewView === 'back'}
            onClick={() => setPreviewView('back')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
              previewView === 'back'
                ? 'bg-copper text-espresso'
                : 'text-cream/80 hover:text-cream'
            }`}
          >
            Back
          </button>
        </div>
      </div>

      {/* Studio canvas stage */}
      <div className="studio-stage relative mt-4 flex items-center justify-center overflow-auto rounded-lg border border-cream/15 p-3">
        {rendering && (
          <div className="pointer-events-none absolute right-3 top-3 rounded-md bg-espresso/80 px-2.5 py-1 text-[11px] font-medium text-peach">
            Updating...
          </div>
        )}

        {renderError ? (
          <div className="py-20 text-center text-sm text-red-700">{renderError}</div>
        ) : (
          <div
            className="transition-transform duration-200"
            style={{
              transform: `scale(${previewZoom})`,
              transformOrigin: 'top center'
            }}
          >
            <canvas
              ref={canvasRef}
              width={800}
              height={1520}
              aria-label={`Live ${previewView} kit preview`}
              className="mx-auto max-h-[540px] w-auto object-contain sm:max-h-[620px]"
            />
          </div>
        )}
      </div>

      {/* Zoom bar */}
      <div className="mt-3 flex items-center justify-between text-xs text-muted">
        <span>
          {isKeeper ? 'Goalkeeper (long sleeve)' : 'Outfield kit'} ·{' '}
          {Object.keys(currentKitState.sponsors || {}).length}/6 sponsors
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Zoom out"
            onClick={() => setPreviewZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
            disabled={previewZoom <= 1}
            className="rounded border border-cream/15 bg-mahogany-dark p-1.5 text-cream hover:border-copper/60 disabled:opacity-40"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[3rem] text-center font-semibold text-cream">
            {Math.round(previewZoom * 100)}%
          </span>
          <button
            type="button"
            aria-label="Zoom in"
            onClick={() => setPreviewZoom((z) => Math.min(1.75, Number((z + 0.25).toFixed(2))))}
            disabled={previewZoom >= 1.75}
            className="rounded border border-cream/15 bg-mahogany-dark p-1.5 text-cream hover:border-copper/60 disabled:opacity-40"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          {previewZoom > 1 && (
            <button
              type="button"
              aria-label="Reset zoom"
              onClick={() => setPreviewZoom(1)}
              className="rounded border border-cream/15 bg-mahogany-dark p-1.5 text-cream hover:border-copper/60"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
