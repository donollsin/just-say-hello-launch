import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
  message: string;
}

/**
 * Catches pigeon-maps / tile / WebGL failures so the rest of the SPA keeps working.
 * Uses a full page navigation to home so users can recover even if React routing is stuck.
 */
export class MapErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error?.message || "Map failed to load" };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[MapErrorBoundary]", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-lg border-2 border-amber-200 bg-amber-50 p-6 text-center space-y-4">
          <p className="font-semibold text-forest">
            {this.props.fallbackTitle ?? "The interactive map couldn’t load on this device."}
          </p>
          <p className="text-sm text-leaf/80">{this.state.message}</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            {/* Full page load — recovers from broken React tree */}
            <Button asChild variant="default" className="bg-forest">
              <a href="/">Return to home</a>
            </Button>
            <Button variant="outline" type="button" onClick={() => window.location.reload()}>
              Try map again
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
