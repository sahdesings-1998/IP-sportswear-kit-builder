import React from 'react';
import { Link } from 'react-router-dom';
import { useKitBuilder } from '../../context/KitBuilderContext';

export default function Footer() {
  const { selectSport } = useKitBuilder();

  return (
    <footer className="mt-16 border-t border-cream/10 bg-mahogany-dark">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <img
              src="/assets/logos/Ip-logo-white.png"
              alt="IPSPORTS"
              className="h-6 w-auto object-contain"
            />
            <p className="mt-2 text-xs text-muted">
              Free mockup and a free online club shop. Every badge, sponsor, and colour is checked by hand before production.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-muted">
            <Link to="/football" onClick={() => selectSport('football')} className="hover:text-peach">
              Custom football kit builder
            </Link>
            <Link to="/rugby" onClick={() => selectSport('rugby')} className="hover:text-peach">
              Custom rugby kit builder
            </Link>
            <Link to="/cricket" onClick={() => selectSport('cricket')} className="hover:text-peach">
              Custom cricket kit builder
            </Link>
            <Link to="/hockey" onClick={() => selectSport('hockey')} className="hover:text-peach">
              Custom hockey kit builder
            </Link>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2 border-t border-cream/10 pt-6 text-xs text-muted/70 sm:flex-row sm:items-center sm:justify-between">
          <p>IPSPORTS — Bespoke Technical Teamwear for Sports Clubs.</p>
          <p>
            Need help with print files? Email{' '}
            <a href="mailto:Jamesswift@ipsports.uk" className="text-peach underline underline-offset-2">
              Jamesswift@ipsports.uk
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
