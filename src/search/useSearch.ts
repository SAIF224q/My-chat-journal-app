import { useEffect, useState } from "react";
import { vaultApi } from "../vault/api";
import type { SearchResult } from "../vault/types";

export function useSearch(vaultPath: string | null, query: string) {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (!vaultPath || !query.trim()) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    let cancelled = false;
    const timeout = window.setTimeout(async () => {
      setIsSearching(true);
      try {
        const nextResults = await vaultApi.searchNotes(vaultPath, query);
        if (!cancelled) {
          setResults(nextResults);
        }
      } finally {
        if (!cancelled) {
          setIsSearching(false);
        }
      }
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [query, vaultPath]);

  return { results, isSearching };
}
