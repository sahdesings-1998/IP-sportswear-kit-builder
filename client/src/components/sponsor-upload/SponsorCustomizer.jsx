import React, { useRef, useState } from 'react';
import { Upload, Trash2, RefreshCw } from 'lucide-react';
import { useKitBuilder } from '../../context/KitBuilderContext';
import { MAX_SPONSORS, SPONSOR_SPOTS } from '../../constants/kitConstants';

const ALLOWED_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

function SponsorSlotRow({ spotMeta, sponsor, limitReached, onUpload, onUpdate, onRemove }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError('');
    if (!ALLOWED_TYPES.has(file.type)) {
      setError('Unsupported file type. Use PNG, JPG, or WebP.');
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError('File exceeds 5MB limit.');
      return;
    }

    setUploading(true);
    try {
      await onUpload(spotMeta.id, file);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const disabledForLimit = !sponsor && limitReached;

  return (
    <div
      data-sponsor-spot={spotMeta.id}
      className="rounded-lg border border-cream/15 bg-mahogany-dark p-3.5"
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-cream">{spotMeta.label}</p>
          <p className="text-[11px] uppercase tracking-wider text-muted">
            {spotMeta.view === 'back' ? 'Back of shirt' : 'Front / Sleeve'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            aria-label={spotMeta.label}
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFile}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading || disabledForLimit}
            onClick={() => inputRef.current?.click()}
            className="btn-secondary"
          >
            {sponsor ? <RefreshCw className="h-3.5 w-3.5" /> : <Upload className="h-3.5 w-3.5" />}
            <span>
              {uploading
                ? 'Uploading...'
                : sponsor
                ? 'Replace'
                : disabledForLimit
                ? 'Limit (6/6)'
                : 'Choose file'}
            </span>
          </button>

          {sponsor && (
            <button
              type="button"
              onClick={() => onRemove(spotMeta.id)}
              aria-label={`Remove ${spotMeta.label}`}
              className="inline-flex items-center gap-1 rounded-lg border border-red-400/30 bg-red-950/40 px-2.5 py-2 text-xs font-semibold text-red-200 hover:bg-red-900/50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Remove</span>
            </button>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-2 rounded bg-red-950/50 px-2.5 py-1.5 text-xs text-red-200">
          {error}
        </p>
      )}

      {sponsor && (
        <div className="mt-3 space-y-3 border-t border-cream/10 pt-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex h-11 w-16 items-center justify-center rounded border border-cream/15 bg-white/95 p-1">
              <img
                src={sponsor.cleanedImg?.src || sponsor.objectUrl}
                alt={`${spotMeta.label} preview`}
                className="max-h-full max-w-full object-contain"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-cream">{sponsor.originalFilename}</p>
            </div>
            <div className="w-full sm:w-48">
              <label htmlFor={`colourMode-${spotMeta.id}`} className="sr-only">
                Sponsor colour
              </label>
              <select
                id={`colourMode-${spotMeta.id}`}
                value={sponsor.colourMode}
                onChange={(e) => onUpdate(spotMeta.id, { colourMode: e.target.value })}
                className="input-field py-1.5 text-xs"
              >
                <option value="auto">Auto, fit the shirt</option>
                <option value="original">Original colours</option>
                <option value="white">White</option>
                <option value="black">Black</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor={`spScale-${spotMeta.id}`} className="input-label">
                Size ({Math.round(sponsor.scale * 100)}%)
              </label>
              <input
                id={`spScale-${spotMeta.id}`}
                type="range"
                min="0.6"
                max="1.5"
                step="0.05"
                value={sponsor.scale}
                onChange={(e) => onUpdate(spotMeta.id, { scale: Number(e.target.value) })}
                className="w-full accent-copper"
              />
            </div>
            <div>
              <label htmlFor={`spX-${spotMeta.id}`} className="input-label">
                Horizontal ({sponsor.positionX}px)
              </label>
              <input
                id={`spX-${spotMeta.id}`}
                type="range"
                min="-35"
                max="35"
                step="2"
                value={sponsor.positionX}
                onChange={(e) => onUpdate(spotMeta.id, { positionX: Number(e.target.value) })}
                className="w-full accent-copper"
              />
            </div>
            <div>
              <label htmlFor={`spY-${spotMeta.id}`} className="input-label">
                Vertical ({sponsor.positionY}px)
              </label>
              <input
                id={`spY-${spotMeta.id}`}
                type="range"
                min="-35"
                max="35"
                step="2"
                value={sponsor.positionY}
                onChange={(e) => onUpdate(spotMeta.id, { positionY: Number(e.target.value) })}
                className="w-full accent-copper"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SponsorCustomizer() {
  const {
    activeSportSlug,
    currentKitState,
    uploadSponsor,
    updateSponsorSettings,
    removeSponsor,
    updateSportTextField,
    setPreviewView,
    setActiveStep
  } = useKitBuilder();

  const sponsorCount = Object.keys(currentKitState.sponsors || {}).length;
  const limitReached = sponsorCount >= MAX_SPONSORS;
  const isCricket = activeSportSlug === 'cricket';

  const handleUpload = async (spot, file) => {
    const spotMeta = SPONSOR_SPOTS.find((s) => s.id === spot);
    await uploadSponsor(spot, file);
    if (spotMeta?.view) {
      setPreviewView(spotMeta.view);
    }
    setActiveStep(3);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted">
          Up to {MAX_SPONSORS} sponsors, each in its own placement. Auto mode flips one-colour sponsors white or black when needed for contrast.
        </p>
        <span
          data-testid="sponsor-count"
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            limitReached ? 'bg-copper text-espresso' : 'bg-mahogany-dark text-peach border border-cream/15'
          }`}
        >
          {sponsorCount} / {MAX_SPONSORS} sponsors
        </span>
      </div>

      <div className="space-y-2.5">
        {SPONSOR_SPOTS.map((spotMeta) => (
          <SponsorSlotRow
            key={spotMeta.id}
            spotMeta={spotMeta}
            sponsor={currentKitState.sponsors[spotMeta.id] || null}
            limitReached={limitReached}
            onUpload={handleUpload}
            onUpdate={updateSponsorSettings}
            onRemove={removeSponsor}
          />
        ))}
      </div>

      {/* Back Number & Cricket Back Name */}
      <div className="grid gap-4 pt-2 sm:grid-cols-2">
        <div>
          <label htmlFor="backNumber" className="input-label">
            Back number
          </label>
          <input
            id="backNumber"
            type="text"
            maxLength={3}
            value={currentKitState.backNumber}
            onChange={(e) => {
              const cleaned = e.target.value.replace(/[^0-9]/g, '').slice(0, 3);
              updateSportTextField('backNumber', cleaned);
            }}
            className="input-field"
          />
        </div>

        {isCricket && (
          <div>
            <label htmlFor="backName" className="input-label">
              Player name on back (optional)
            </label>
            <input
              id="backName"
              type="text"
              maxLength={18}
              placeholder="e.g. SMITH"
              value={currentKitState.backName}
              onChange={(e) => updateSportTextField('backName', e.target.value)}
              className="input-field"
            />
          </div>
        )}
      </div>
    </div>
  );
}
