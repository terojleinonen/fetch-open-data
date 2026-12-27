import type { ReactNode } from "react";
import { LibraryMemoryProvider } from "@/components/LibraryMemory";

export default function LibraryLayout({ children }: { children: ReactNode }) {
  return <LibraryMemoryProvider>{children}</LibraryMemoryProvider>;
}
