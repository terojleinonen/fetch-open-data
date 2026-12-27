"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { emptyLibraryMemory, libraryMemoryKey, libraryStops, readLibraryMemory, type LibraryMemory } from "@/lib/library-trail";

const Context = createContext<{
  memory: LibraryMemory; ready: boolean; storageAvailable: boolean;
  reveal: () => void; forget: () => void;
} | null>(null);

export function LibraryMemoryProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [memory, setMemory] = useState(emptyLibraryMemory);
  const [ready, setReady] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const cached = useRef(emptyLibraryMemory);
  const initialized = useRef(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      let saved = cached.current;
      if (!initialized.current) {
        try { saved = readLibraryMemory(localStorage.getItem(libraryMemoryKey)); }
        catch { setStorageAvailable(false); }
        initialized.current = true;
      }
      const current = libraryStops.find(stop => stop.href === pathname);
      if (current && (current.id !== "henry-bowers" || saved.revealed) && !saved.visited.includes(current.id)) {
        saved = { ...saved, visited: [...saved.visited, current.id] };
      }
      cached.current = saved;
      setMemory(saved);
      setReady(true);
      try { localStorage.setItem(libraryMemoryKey, JSON.stringify(saved)); }
      catch { setStorageAvailable(false); }
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  function save(next: LibraryMemory) {
    cached.current = next;
    setMemory(next);
    try { localStorage.setItem(libraryMemoryKey, JSON.stringify(next)); }
    catch { setStorageAvailable(false); }
  }

  return <Context.Provider value={{ memory, ready, storageAvailable,
    reveal: () => save({ ...memory, revealed: true,
      visited: pathname === "/library/henry-bowers" && !memory.visited.includes("henry-bowers")
        ? [...memory.visited, "henry-bowers"] : memory.visited }),
    forget: () => {
      setMemory(emptyLibraryMemory);
      cached.current = emptyLibraryMemory;
      try { localStorage.removeItem(libraryMemoryKey); } catch { setStorageAvailable(false); }
    },
  }}>{children}</Context.Provider>;
}

export function useLibraryMemory() {
  const value = useContext(Context);
  if (!value) throw new Error("Library memory requires its provider");
  return value;
}
