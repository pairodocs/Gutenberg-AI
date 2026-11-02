import type { Metadata } from "next";
import { ExportPack } from "@/components/views/Finish";
import { ModuleGate } from "@/components/Shell";

export const metadata: Metadata = { title: "Export Pack" };

export default function Page() {
  return (
    <ModuleGate id="export">
      <ExportPack />
    </ModuleGate>
  );
}
