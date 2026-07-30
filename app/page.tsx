import type { Metadata } from "next";
import AppShell from "./components/AppShell";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { GameI18nProvider } from "./i18n/I18nProvider";

export const metadata: Metadata = {
  title: "Pawprint Parlor — A Cozy Sudoku Mystery",
  description: "Solve the Sudoku, unlock the witness notes, and crack a cozy cat mystery.",
};

export default function Home() {
  return <GameI18nProvider><ErrorBoundary><AppShell /></ErrorBoundary></GameI18nProvider>;
}
