import type { Metadata } from "next";
import { BookDNA } from "@/components/views/Front";

export const metadata: Metadata = { title: "Book DNA" };

export default function Page() {
  return (
    <BookDNA />
  );
}
