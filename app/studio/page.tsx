import type { Metadata } from "next";
import { ChapterStudio } from "@/components/views/Studio";
import { ModuleGate } from "@/components/Shell";

export const metadata: Metadata = { title: "Chapter Studio" };

export default function Page() {
  return (
    <ModuleGate id="studio">
      <ChapterStudio />
    </ModuleGate>
  );
}
