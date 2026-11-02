import type { Metadata } from "next";
import { IntegrityEngine } from "@/components/views/Finish";
import { ModuleGate } from "@/components/Shell";

export const metadata: Metadata = { title: "Integrity Engine" };

export default function Page() {
  return (
    <ModuleGate id="integrity">
      <IntegrityEngine />
    </ModuleGate>
  );
}
