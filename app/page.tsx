import type { Metadata } from "next";
import Game from "./components/Game";

export const metadata: Metadata = {
  title: "Pawprint Parlor — A Cozy Sudoku Mystery",
  description: "Solve the Sudoku, unlock the witness notes, and crack a cozy cat mystery.",
};

export default function Home() {
  return <Game />;
}
