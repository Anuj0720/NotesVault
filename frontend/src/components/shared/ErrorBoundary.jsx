import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Render crash caught by ErrorBoundary:", error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-white px-6">
          <div className="max-w-md rounded-xl border border-status-rejectedBg bg-status-rejectedBg p-6">
            <p className="text-[14px] font-medium text-status-rejected">
              Something went wrong rendering this page.
            </p>
            <pre className="mt-3 whitespace-pre-wrap break-words text-[12px] text-status-rejected/80">
              {this.state.error.message}
            </pre>
            <button
              onClick={() => this.setState({ error: null })}
              className="mt-4 rounded-lg bg-white px-3 py-1.5 text-[13px] font-medium text-ink shadow-card"
            >
              Try again
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
