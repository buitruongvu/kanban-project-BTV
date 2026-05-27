import { useEffect, useState } from "react";

export function useDebounce(search: string, delay: number) {
  const [debounceSearch, setDebounceSearch] = useState(search);

  useEffect(() => {
    const timmer = setTimeout(() => {
      setDebounceSearch(search);
    }, delay);

    return () => clearTimeout(timmer);
  }, [search, delay]);

  return debounceSearch;
}
