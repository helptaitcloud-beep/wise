import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // Log to console for dev; replace with monitoring later
    // eslint-disable-next-line no-console
    console.error('ErrorBoundary caught:', error, info);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 20 }}>
          <h2>Something went wrong</h2>
          <p>Please try again. If the problem persists, contact support.</p>
          <div style={{ marginTop: 12 }}>
            <button className="primary-btn" onClick={this.handleRetry}>Try again</button>
          </div>
          {process.env.NODE_ENV !== 'production' && this.state.error && (
            <pre style={{ marginTop: 12, background: '#f7f7f7', padding: 12, borderRadius: 6, whiteSpace: 'pre-wrap' }}>
              {String(this.state.error)}
            </pre>
          )}
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;