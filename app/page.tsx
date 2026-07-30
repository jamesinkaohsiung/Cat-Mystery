import type { Metadata } from "next";
import AppShell from "./components/AppShell";

export const metadata: Metadata = {
  title: "Pawprint Parlor — A Cozy Sudoku Mystery",
  description: "Solve the Sudoku, unlock the witness notes, and crack a cozy cat mystery.",
};

export default function Home() {
  return <AppShell />;
}
