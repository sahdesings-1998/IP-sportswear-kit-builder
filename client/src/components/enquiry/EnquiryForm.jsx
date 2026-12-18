import React, { useState } from 'react';
import { CheckCircle2, Send, AlertCircle } from 'lucide-react';
import { useKitBuilder } from '../../context/KitBuilderContext';
import { submitEnquiry } from '../../services/api';
import { CLUB_SHOP_OPTIONS, FIT_OPTIONS, SIZE_OPTIONS } from '../../constants/kitConstants';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s()]{7,20}$/;

export default function EnquiryForm() {
  const { activeSportSlug, selectedDesign, currentKitState, setActiveStep } = useKitBuilder();

  const [form, setForm] = useState({
    fit: 'Mens',
    sizesNeeded: 'To confirm',
    freeOnlineClubShop: 'Yes please',
    preferredClubColours: '',
    clubName: '',
    contactName: '',
    email: '',
    phone: '',
    quantity: '15',
    notes: '',
    website: ''
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedEnquiry, setSubmittedEnquiry] = useState(null);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    setActiveStep(4);
  };

  const validate = () => {
    const errors = {};
    if (!form.clubName.trim()) {
      errors.clubName = 'Please enter your club or team name.';
    }
    if (!form.contactName.trim()) {
      errors.contactName = 'Please enter your name.';
    }
    if (!form.email.trim()) {
      errors.email = 'Please enter your email address.';
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (form.phone.trim()) {
      if (/[a-zA-Z]/.test(form.phone) || !PHONE_REGEX.test(form.phone.trim())) {
        errors.phone = 'Please enter a valid phone number (digits, spaces, +, - only).';
      }
    }
    const qty = Number(form.quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      errors.quantity = 'Please enter an estimated quantity of at least 1.';
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitError('');
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    if (!selectedDesign) {
      setSubmitError('Please select a kit design before submitting.');
      return;
    }

    const isKeeper =
      activeSportSlug === 'football' &&
      currentKitState.kitType === 'goalkeeper' &&
      selectedDesign.goalkeeperAllowed;

    const activeColours = isKeeper
      ? currentKitState.goalkeeperColours
      : currentKitState.colours;

    const sponsorDetails = Object.values(currentKitState.sponsors || {}).map((sp) => ({
      spot: sp.spot,
      spotLabel: sp.spotLabel,
      assetId: sp.assetId || null,
      url: sp.url || '',
      colourMode: sp.colourMode || 'auto',
      treatment: sp.colourMode || 'auto',
      positionX: sp.positionX || 0,
      positionY: sp.positionY || 0,
      scale: sp.scale || 1
    }));

    const payload = {
      sportSlug: activeSportSlug,
      designIdentifier: selectedDesign.designIdentifier,
      kitType: isKeeper ? 'goalkeeper' : 'outfield',
      fit: form.fit,
      sizesNeeded: form.sizesNeeded,
      freeOnlineClubShop: form.freeOnlineClubShop,
      clubInformation: {
        clubName: form.clubName.trim(),
        website: form.website.trim(),
        preferredClubColours: form.preferredClubColours.trim()
      },
      contactInformation: {
        contactName: form.contactName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim()
      },
      estimatedQuantity: Number(form.quantity),
      customColours: {
        colourwayName: currentKitState.colourwayName || 'Own colours',
        ...activeColours
      },
      badgeDetails: {
        assetId: currentKitState.badge?.assetId || null,
        url: currentKitState.badge?.url || '',
        addToShorts: currentKitState.shortsBadge,
        badgeName: currentKitState.badgeName.trim(),
        placement: currentKitState.badge?.placement || 'front',
        positionX: currentKitState.badge?.positionX || 0,
        positionY: currentKitState.badge?.positionY || 0,
        scale: currentKitState.badge?.scale || 1
      },
      sponsorDetails,
      customizationConfiguration: {
        backNumber: currentKitState.backNumber,
        backName: currentKitState.backName.trim()
      },
      additionalNotes: form.notes.trim()
    };

    setSubmitting(true);
    try {
      const response = await submitEnquiry(payload);
      setSubmittedEnquiry(response.data);
    } catch (err) {
      setSubmitError(
        err.response?.data?.message || 'Unable to submit enquiry. Please check your details and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedEnquiry) {
    return (
      <section
        aria-live="polite"
        data-testid="enquiry-success"
        className="glass-panel rounded-xl border border-emerald-400/40 p-6 sm:p-8"
      >
        <div className="flex items-start gap-4">
          <CheckCircle2 className="h-8 w-8 shrink-0 text-emerald-400" />
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-300">
              Enquiry Received
            </span>
            <h2 className="mt-1 text-xl font-bold text-cream">
              Your free mockup request is with IPSPORTS
            </h2>
            <p className="mt-2 text-sm text-muted">
              Reference:{' '}
              <strong className="font-mono text-peach">{submittedEnquiry.referenceCode}</strong>.
              Nothing has been ordered — our team will check every badge, sponsor, and colour by hand and send your free mockup and quote to{' '}
              <strong className="text-cream">{submittedEnquiry.contactInformation?.email}</strong>.
            </p>

            <div className="mt-4 grid gap-2 rounded-lg border border-cream/10 bg-mahogany-dark p-4 text-xs text-muted sm:grid-cols-2">
              <p>
                <span className="text-cream/60">Sport:</span>{' '}
                <strong className="capitalize text-cream">{submittedEnquiry.sportSlug}</strong>
              </p>
              <p>
                <span className="text-cream/60">Design:</span>{' '}
                <strong className="text-cream">{submittedEnquiry.designName}</strong>
              </p>
              <p>
                <span className="text-cream/60">Club:</span>{' '}
                <strong className="text-cream">{submittedEnquiry.clubInformation?.clubName}</strong>
              </p>
              <p>
                <span className="text-cream/60">Estimated Kits:</span>{' '}
                <strong className="text-cream">{submittedEnquiry.estimatedQuantity}</strong>
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSubmittedEnquiry(null)}
              className="btn-secondary mt-5"
            >
              Submit another enquiry
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="enquiry-heading" className="glass-panel rounded-xl p-4 sm:p-6">
      <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-peach">
        Step 4 of 4
      </span>
      <h2 id="enquiry-heading" className="mt-0.5 text-lg font-bold text-cream sm:text-xl">
        3. Send it for your free mockup
      </h2>
      <p className="mt-1 text-xs text-muted">
        Price will be on your quote. <strong className="text-cream">Nothing is ordered by sending this.</strong>
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="fit" className="input-label">
              Fit
            </label>
            <select
              id="fit"
              name="fit"
              value={form.fit}
              onChange={(e) => handleChange('fit', e.target.value)}
              className="input-field"
            >
              {FIT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sizesNeeded" className="input-label">
              Sizes you need
            </label>
            <select
              id="sizesNeeded"
              name="sizesNeeded"
              value={form.sizesNeeded}
              onChange={(e) => handleChange('sizesNeeded', e.target.value)}
              className="input-field"
            >
              {SIZE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="freeOnlineClubShop" className="input-label">
              Free online club shop
            </label>
            <select
              id="freeOnlineClubShop"
              name="freeOnlineClubShop"
              value={form.freeOnlineClubShop}
              onChange={(e) => handleChange('freeOnlineClubShop', e.target.value)}
              className="input-field"
            >
              {CLUB_SHOP_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="clubColours" className="input-label">
            Your own club colours, if different from the brochure
          </label>
          <input
            id="clubColours"
            name="clubColours"
            type="text"
            placeholder="For example, navy and sky, white shorts"
            value={form.preferredClubColours}
            onChange={(e) => handleChange('preferredClubColours', e.target.value)}
            className="input-field"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="club" className="input-label">
              Club or team <span className="text-copper">*</span>
            </label>
            <input
              id="club"
              name="club"
              type="text"
              required
              value={form.clubName}
              onChange={(e) => handleChange('clubName', e.target.value)}
              className="input-field"
            />
            {fieldErrors.clubName && (
              <p className="mt-1 text-xs text-red-300">{fieldErrors.clubName}</p>
            )}
          </div>

          <div>
            <label htmlFor="contactName" className="input-label">
              Your name <span className="text-copper">*</span>
            </label>
            <input
              id="contactName"
              name="contactName"
              type="text"
              required
              value={form.contactName}
              onChange={(e) => handleChange('contactName', e.target.value)}
              className="input-field"
            />
            {fieldErrors.contactName && (
              <p className="mt-1 text-xs text-red-300">{fieldErrors.contactName}</p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="email" className="input-label">
              Email <span className="text-copper">*</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              className="input-field"
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-red-300">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="phone" className="input-label">
              Phone, if you like
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              value={form.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              className="input-field"
            />
            {fieldErrors.phone && (
              <p className="mt-1 text-xs text-red-300">{fieldErrors.phone}</p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="quantity" className="input-label">
              How many kits, roughly <span className="text-copper">*</span>
            </label>
            <input
              id="quantity"
              name="quantity"
              type="number"
              min="1"
              required
              value={form.quantity}
              onChange={(e) => handleChange('quantity', e.target.value)}
              className="input-field"
            />
            {fieldErrors.quantity && (
              <p className="mt-1 text-xs text-red-300">{fieldErrors.quantity}</p>
            )}
          </div>

          <div>
            <label htmlFor="website" className="input-label">
              Website
            </label>
            <input
              id="website"
              name="website"
              type="text"
              value={form.website}
              onChange={(e) => handleChange('website', e.target.value)}
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label htmlFor="notes" className="input-label">
            Anything else we should know
          </label>
          <textarea
            id="notes"
            name="notes"
            rows={3}
            placeholder="Teams, sizes, when you need them"
            value={form.notes}
            onChange={(e) => handleChange('notes', e.target.value)}
            className="input-field"
          />
        </div>

        {submitError && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-lg border border-red-400/40 bg-red-950/50 px-3.5 py-2.5 text-xs text-red-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <p className="text-[11px] leading-relaxed text-muted/80">
          We keep your details, your design and the logos you send only so we can do your mockup and quote and talk to you about the order.
        </p>

        <button
          type="submit"
          disabled={submitting}
          className="btn-primary w-full py-3.5 text-sm"
        >
          <Send className="h-4 w-4" />
          <span>{submitting ? 'Sending your design...' : 'Send my design'}</span>
        </button>
      </form>
    </section>
  );
}
