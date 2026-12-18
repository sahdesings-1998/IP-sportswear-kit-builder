import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Menu, X } from 'lucide-react';
import { useKitBuilder } from '../../context/KitBuilderContext';

const NAV_SPORTS = [
  { slug: 'football', label: 'Football' },
  { slug: 'rugby', label: 'Rugby' },
  { slug: 'cricket', label: 'Cricket' },
  { slug: 'hockey', label: 'Hockey' }
];

export default function Header() {
  const { activeSportSlug, selectSport } = useKitBuilder();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-cream/10 bg-espresso/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 focus:outline-none"
          >
            <img
              src="/assets/logos/Ip-logo-white.png"
              alt="IPSPORTS"
              className="h-7 w-auto object-contain sm:h-8"
            />
            <span className="hidden border-l border-cream/20 pl-3 text-xs font-semibold uppercase tracking-[0.16em] text-peach sm:inline-block">
              Kit Builder
            </span>
          </Link>
        </div>

        {/* Desktop sport quick links */}
        <nav aria-label="Sport quick navigation" className="hidden items-center gap-1 md:flex">
          {NAV_SPORTS.map((item) => {
            const active = activeSportSlug === item.slug;
            return (
              <Link
                key={item.slug}
                to={`/${item.slug}`}
                onClick={() => selectSport(item.slug)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                  active
                    ? 'bg-mahogany-light text-peach'
                    : 'text-cream/80 hover:bg-mahogany hover:text-cream'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="mailto:Jamesswift@ipsports.uk"
            className="hidden items-center gap-2 rounded-lg border border-cream/15 bg-mahogany px-3 py-1.5 text-xs font-medium text-cream/90 transition-colors hover:border-copper/60 hover:text-peach sm:inline-flex"
          >
            <Mail className="h-3.5 w-3.5 text-copper" />
            <span>Jamesswift@ipsports.uk</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-center rounded-lg border border-cream/15 bg-mahogany p-2 text-cream md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-cream/10 bg-mahogany-dark px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1.5">
            {NAV_SPORTS.map((item) => {
              const active = activeSportSlug === item.slug;
              return (
                <Link
                  key={item.slug}
                  to={`/${item.slug}`}
                  onClick={() => {
                    selectSport(item.slug);
                    setMobileOpen(false);
                  }}
                  className={`rounded-lg px-3 py-2.5 text-xs font-semibold uppercase tracking-wider ${
                    active ? 'bg-copper text-espresso' : 'text-cream hover:bg-mahogany'
                  }`}
                >
                  {item.label} Kit Builder
                </Link>
              );
            })}
            <a
              href="mailto:Jamesswift@ipsports.uk"
              className="mt-2 flex items-center gap-2 rounded-lg border border-cream/10 bg-mahogany px-3 py-2 text-xs text-muted"
            >
              <Mail className="h-3.5 w-3.5 text-copper" />
              <span>Jamesswift@ipsports.uk</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
