import React from "react";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";
import { Button } from "./ui/button";
import { EmptyState } from "./ui/empty-state";

// Outermost crash guard, mounted in main.jsx around the whole app (boot
// included): without this, any throw during the initial render — including
// a lazy chunk failing to load while the backend 500s — unmounts the whole
// tree into a blank #root with no error and no retry.
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Uncaught UI error:", error, info?.componentStack);
  }

  handleRetry = () => {
    // A full reload: React.lazy caches rejected chunk imports, so merely
    // resetting boundary state would re-throw the same error immediately.
    // Reloading refetches chunks and re-runs boot from a clean state.
    window.location.reload();
  };

  render() {
    if (!this.state.error) {
      return this.props.children;
    }
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-xl flex-col justify-center px-4 py-16">
        <EmptyState
          icon={AlertTriangle}
          title="Something went wrong"
          description="The page could not be displayed. Try reloading — if the problem persists, go back to the home page and try again later."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button size="sm" onClick={this.handleRetry} className="rounded-full">
                <RotateCcw className="h-4 w-4" />
                Try again
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  window.location.href = "/";
                }}
                className="rounded-full"
              >
                <Home className="h-4 w-4" />
                Go home
              </Button>
            </div>
          }
        />
      </div>
    );
  }
}
