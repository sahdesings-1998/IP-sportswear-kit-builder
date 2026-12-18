import React, { useEffect, useRef } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import gsap from 'gsap';
import { useKitBuilder } from '../context/KitBuilderContext';
import { BUILDER_STEPS } from '../constants/kitConstants';
import SportSelector from '../components/sport-selector/SportSelector';
import DesignSelector from '../components/design-selector/DesignSelector';
import KitPreview from '../components/kit-preview/KitPreview';
import ColourCustomizer from '../components/customization/ColourCustomizer';
import BadgeUpload from '../components/badge-upload/BadgeUpload';
import SponsorCustomizer from '../components/sponsor-upload/SponsorCustomizer';
import EnquiryForm from '../components/enquiry/EnquiryForm';

const VALID_SPORTS = ['football', 'rugby', 'cricket', 'hockey'];

export default function KitBuilderPage() {
  const { sport } = useParams();
  const [searchParams] = useSearchParams();
  const {
    activeSportSlug,
    selectSport,
    selectedDesign,
    activeStep,
    apiError
  } = useKitBuilder();

  const heroRef = useRef(null);

  useEffect(() => {
    const querySport = searchParams.get('sport');
    const target = VALID_SPORTS.includes(sport)
      ? sport
      : VALID_SPORTS.includes(querySport)
      ? querySport
      : null;

    if (target && target !== activeSportSlug) {
      selectSport(target);
    }
  }, [sport, searchParams, activeSportSlug, selectSport]);

  useEffect(() => {
    if (!heroRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-animate', {
        y: 14,
        opacity: 0,
        duration: 0.45,
        stagger: 0.06,
        ease: 'power2.out'
      });
    }, heroRef);
    return () => ctx.revert();
  }, []);

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Compact Branded Hero */}
      <section ref={heroRef} className="mb-6 border-b border-cream/10 pb-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="hero-animate text-xs font-bold uppercase tracking-[0.18em] text-peach">
              2027 Bespoke Teamwear Range
            </p>
            <h1 className="hero-animate mt-1 text-3xl font-extrabold tracking-tight text-cream sm:text-4xl">
              Build your kit
            </h1>
            <p className="hero-animate mt-2 max-w-2xl text-sm text-muted">
              Pick a design from our 2027 ranges, add your badge and sponsors, and see the front and back. Send it over and we will do a proper free mockup and quote. Every club also gets a free online club shop.
            </p>
          </div>

          {/* Step / Status Summary */}
          <div className="hero-animate flex flex-wrap items-center gap-2">
            {BUILDER_STEPS.map((st) => {
              const current = activeStep === st.id;
              const completed = activeStep > st.id;
              return (
                <div
                  key={st.id}
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold ${
                    current
                      ? 'border-copper bg-copper/15 text-peach'
                      : completed
                      ? 'border-cream/20 bg-mahogany text-cream'
                      : 'border-cream/10 bg-mahogany-dark text-muted/70'
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                      current || completed ? 'bg-copper text-espresso' : 'bg-cream/10 text-muted'
                    }`}
                  >
                    {st.id}
                  </span>
                  <span>{st.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {apiError && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-400/40 bg-red-950/50 px-4 py-3 text-sm text-red-200"
        >
          {apiError}
        </div>
      )}

      {/* Sport Tabs */}
      <SportSelector />

      {/* Current Selection Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-cream/10 bg-mahogany-dark px-4 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted">
          <span>
            Sport: <strong className="capitalize text-cream">{activeSportSlug}</strong>
          </span>
          <span>
            Design: <strong className="text-peach">{selectedDesign?.designName || '—'}</strong>
          </span>
        </div>
        <span className="text-[11px] text-muted/80">
          Free mockup & quote · No payment required
        </span>
      </div>

      {/* Main Builder Grid: Sticky Preview + Customization Steps */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Live Preview (Top on mobile, Sticky Right on Desktop) */}
        <div className="order-1 lg:order-2 lg:col-span-5 lg:sticky lg:top-20">
          <KitPreview />
        </div>

        {/* Customization Workflow */}
        <div className="order-2 space-y-6 lg:order-1 lg:col-span-7">
          <DesignSelector />
          <ColourCustomizer />

          {/* Step 3: Badge & Sponsors */}
          <section
            aria-labelledby="badge-sponsors-heading"
            className="glass-panel rounded-xl p-4 sm:p-6"
          >
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-peach">
              Step 3 of 4
            </span>
            <h2 id="badge-sponsors-heading" className="mt-0.5 text-lg font-bold text-cream sm:text-xl">
              2. Badge and sponsors
            </h2>
            <p className="mt-1 mb-5 text-xs text-muted">
              White backgrounds are taken off for you so logos sit cleanly on the kit. Your original files are preserved.
            </p>

            <div className="space-y-6">
              <BadgeUpload />
              <div className="border-t border-cream/10 pt-5">
                <SponsorCustomizer />
              </div>
            </div>
          </section>

          <EnquiryForm />
        </div>
      </div>
    </main>
  );
}
