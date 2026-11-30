import React from "react";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";
import { Button } from "./ui/button";
import { EmptyState } from "./ui/empty-state";

// Top-level crash guard: without this, any render-time throw (or a lazy
// chunk failing to load during a backend 500 window) unmounts the whole
// tree and leaves an empty #root — a blank page with no error and no retry.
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
    this.setState({ error: null });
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
          description="The page could not be displayed. Your data is safe — try again, or go back to the home page."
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
