import type { Metadata } from "next";
import { AuthorVoice } from "@/components/views/Front";

export const metadata: Metadata = { title: "Author Voice" };

export default function Page() {
  return (
    <AuthorVoice />
  );
}
