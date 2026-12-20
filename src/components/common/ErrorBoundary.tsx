import { Component, ErrorInfo, ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Keep error handling silent in browser UI; never expose stack traces
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center px-6 py-20 text-center">
          <div className="gold-rule mb-6" />
          <h1 className="font-display text-2xl font-bold text-[#172227]">
            Something went wrong while loading this page.
          </h1>
          <p className="mt-3 max-w-md text-sm text-[#465359]">
            Please return to the homepage or contact our team if the issue continues.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false });
                window.location.href = '/';
              }}
              className="rounded-md bg-[#004E54] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#003539]"
            >
              Return to Home
            </button>
            <Link
              to="/contact-us"
              onClick={() => this.setState({ hasError: false })}
              className="rounded-md border border-[#E1E6E8] bg-white px-6 py-2.5 text-sm font-semibold text-[#172227] transition-colors hover:border-[#004E54]"
            >
              Contact Us
            </Link>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
