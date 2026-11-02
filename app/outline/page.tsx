import type { Metadata } from "next";
import { OutlineArchitect } from "@/components/views/Build";

export const metadata: Metadata = { title: "Outline Architect" };

export default function Page() {
  return (
    <OutlineArchitect />
  );
}
