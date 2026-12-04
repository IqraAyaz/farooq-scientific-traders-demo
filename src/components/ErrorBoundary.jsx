import { Component } from 'react';

/** Keeps one broken page from blanking the whole site; resets when the route changes. */
export default class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidUpdate(prev) { if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null }); }
  componentDidCatch(error, info) { console.error(error, info.componentStack); }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert" className="wrap py-[calc(72px+4rem)]">
        <h1 className="text-3xl">Something went wrong on this page</h1>
        <p className="mt-3 max-w-xl text-muted">Please reload the page. If it keeps happening, go back to the homepage and try again.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => window.location.reload()} className="inline-flex min-h-[48px] items-center rounded bg-brand px-6 text-sm font-semibold text-white hover:bg-deep">Reload page</button>
          <a href="/" className="inline-flex min-h-[48px] items-center rounded border border-brand px-6 text-sm font-semibold text-brand hover:bg-mint">Go to homepage</a>
        </div>
      </div>
    );
  }
}
