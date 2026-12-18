import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ErrorBoundary from './components/common/ErrorBoundary';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import { KitBuilderProvider } from './context/KitBuilderContext';
import KitBuilderPage from './pages/KitBuilderPage';

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <KitBuilderProvider>
          <div className="flex min-h-screen flex-col bg-espresso text-cream">
            <Header />
            <div className="flex-1">
              <Routes>
                <Route path="/" element={<KitBuilderPage />} />
                <Route path="/:sport" element={<KitBuilderPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
            <Footer />
          </div>
        </KitBuilderProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
