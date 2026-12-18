import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Something went wrong.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-12 max-w-xl rounded-xl border border-red-400/30 bg-mahogany p-6 text-center">
          <h2 className="text-lg font-bold text-cream">Kit Builder Error</h2>
          <p className="mt-2 text-sm text-muted">{this.state.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn-primary mt-4"
          >
            Reload Builder
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
