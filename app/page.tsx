import type { Metadata } from "next";
import AppShell from "./components/AppShell";
import { ErrorBoundary } from "./components/ErrorBoundary";

export const metadata: Metadata = {
  title: "Pawprint Parlor — A Cozy Sudoku Mystery",
  description: "Solve the Sudoku, unlock the witness notes, and crack a cozy cat mystery.",
};

export default function Home() {
  return <ErrorBoundary><AppShell /></ErrorBoundary>;
}
