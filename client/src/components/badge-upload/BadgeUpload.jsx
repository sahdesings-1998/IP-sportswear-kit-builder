import React, { useRef, useState } from 'react';
import { Upload, Trash2, RefreshCw, RotateCcw } from 'lucide-react';
import { useKitBuilder } from '../../context/KitBuilderContext';

const ALLOWED_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export default function BadgeUpload() {
  const {
    activeSportSlug,
    currentKitState,
    uploadBadge,
    updateBadgeSettings,
    removeBadge,
    updateSportTextField,
    setPreviewView,
    setActiveStep
  } = useKitBuilder();

  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const isCricket = activeSportSlug === 'cricket';
  const badge = currentKitState.badge;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError('');
    if (!ALLOWED_TYPES.has(file.type)) {
      setError('Unsupported file type. Please upload a PNG, JPG, or WebP image.');
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError('File is too large. Maximum allowed size is 5MB.');
      return;
    }

    setUploading(true);
    try {
      await uploadBadge(file);
      setActiveStep(3);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to upload club badge.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-cream/15 bg-mahogany-dark p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-bold text-cream">Club badge</h3>
            <p className="text-xs text-muted">
              Left chest (PNG, JPG or WebP, max 5MB). White backgrounds are removed automatically on preview.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              aria-label="Club badge"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="btn-secondary"
            >
              {badge ? <RefreshCw className="h-3.5 w-3.5" /> : <Upload className="h-3.5 w-3.5" />}
              <span>{uploading ? 'Uploading...' : badge ? 'Replace badge' : 'Choose file'}</span>
            </button>
            {badge && (
              <button
                type="button"
                onClick={removeBadge}
                aria-label="Remove club badge"
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-400/30 bg-red-950/40 px-3 py-2 text-xs font-semibold text-red-200 hover:bg-red-900/50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Remove</span>
              </button>
            )}
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-2.5 rounded-md border border-red-400/40 bg-red-950/50 px-3 py-2 text-xs text-red-200">
            {error}
          </p>
        )}

        {badge && (
          <div className="mt-4 space-y-3 border-t border-cream/10 pt-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-lg border border-cream/15 bg-white/95 p-1.5">
                <img
                  src={badge.cleanedImg?.src || badge.objectUrl}
                  alt="Club badge preview"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-cream">{badge.originalFilename}</p>
                <p className="text-[11px] text-muted">
                  {badge.removedBackground
                    ? 'Background cleaned for preview (original file preserved).'
                    : 'Transparent artwork preserved.'}
                </p>
              </div>
            </div>

            {/* Placement, Size, Position */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="badgePlacement" className="input-label">
                  Placement
                </label>
                <select
                  id="badgePlacement"
                  value={badge.placement}
                  onChange={(e) => {
                    const next = e.target.value;
                    updateBadgeSettings({ placement: next });
                    setPreviewView(next);
                  }}
                  className="input-field py-2 text-xs"
                >
                  <option value="front">Front (Left chest)</option>
                  <option value="back">Back (Upper neck)</option>
                </select>
              </div>

              <div>
                <label htmlFor="badgeScale" className="input-label">
                  Size ({Math.round(badge.scale * 100)}%)
                </label>
                <input
                  id="badgeScale"
                  type="range"
                  min="0.6"
                  max="1.6"
                  step="0.05"
                  value={badge.scale}
                  onChange={(e) => updateBadgeSettings({ scale: Number(e.target.value) })}
                  className="mt-2 w-full accent-copper"
                />
              </div>

              <div>
                <label htmlFor="badgePosX" className="input-label">
                  Horizontal ({badge.positionX}px)
                </label>
                <input
                  id="badgePosX"
                  type="range"
                  min="-40"
                  max="40"
                  step="2"
                  value={badge.positionX}
                  onChange={(e) => updateBadgeSettings({ positionX: Number(e.target.value) })}
                  className="mt-2 w-full accent-copper"
                />
              </div>

              <div>
                <label htmlFor="badgePosY" className="input-label">
                  Vertical ({badge.positionY}px)
                </label>
                <input
                  id="badgePosY"
                  type="range"
                  min="-40"
                  max="40"
                  step="2"
                  value={badge.positionY}
                  onChange={(e) => updateBadgeSettings({ positionY: Number(e.target.value) })}
                  className="mt-2 w-full accent-copper"
                />
              </div>
            </div>

            {(badge.positionX !== 0 || badge.positionY !== 0 || badge.scale !== 1) && (
              <button
                type="button"
                onClick={() => updateBadgeSettings({ positionX: 0, positionY: 0, scale: 1 })}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-peach hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                Reset badge position & size
              </button>
            )}
          </div>
        )}
      </div>

      {/* Add badge to shorts (Football, Rugby, Hockey) */}
      {!isCricket && (
        <label
          htmlFor="shortsBadge"
          className="flex cursor-pointer items-start gap-3 rounded-lg border border-cream/15 bg-mahogany-dark p-3.5 transition-colors hover:border-copper/40"
        >
          <input
            id="shortsBadge"
            type="checkbox"
            checked={currentKitState.shortsBadge}
            onChange={(e) => updateSportTextField('shortsBadge', e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-cream/30 bg-mahogany text-copper focus:ring-copper"
          />
          <div>
            <span className="block text-sm font-semibold text-cream">Add badge to shorts</span>
            <span className="block text-xs text-muted">
              Your club badge on the left leg, the IPSPORTS mark on the right leg.
            </span>
          </div>
        </label>
      )}

      {/* Name under the badge */}
      <div>
        <label htmlFor="badgeName" className="input-label">
          Name under the badge, if you want one
        </label>
        <input
          id="badgeName"
          type="text"
          maxLength={32}
          placeholder="e.g. EST. 1924 or FIRST XI"
          value={currentKitState.badgeName}
          onChange={(e) => updateSportTextField('badgeName', e.target.value)}
          className="input-field"
        />
      </div>
    </div>
  );
}
