"use client";
import { Component, type ReactNode } from "react";
import { Home, PawPrint, RotateCcw } from "lucide-react";
import { resetStoredCurrentGame } from "../services/storageService";

type State = { failed: boolean };

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(): void {
    // The friendly recovery screen intentionally hides technical details.
  }

  private returnHome = (): void => {
    this.setState({ failed: false });
    window.location.assign("/");
  };

  private resetGame = (): void => {
    resetStoredCurrentGame();
    this.setState({ failed: false });
    window.location.assign("/");
  };

  render() {
    if (!this.state.failed) return this.props.children;
    return <main className="fatal-screen">
      <div className="fatal-card"><span><PawPrint /></span><h1>A paw slipped on the case file</h1><p>Your collection and completed cases are safe. Return to the parlor or reset only the current investigation.</p><div><button onClick={this.returnHome}><Home /> Return Home</button><button onClick={this.resetGame}><RotateCcw /> Reset Current Game</button></div></div>
    </main>;
  }
}
