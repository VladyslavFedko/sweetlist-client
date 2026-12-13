import { useCallback, useState } from 'react';

/** Multi-select state for the recipe list: selection mode on/off plus the chosen recipe ids. */
export function useRecipeSelection() {
  const [active, setActive] = useState(false);
  const [ids, setIds] = useState<ReadonlySet<string>>(new Set());

  const start = useCallback(() => setActive(true), []);
  const clear = useCallback(() => setIds(new Set()), []);
  const stop = useCallback(() => {
    setActive(false);
    setIds(new Set());
  }, []);
  const toggle = useCallback(
    (id: string) =>
      setIds((prev) => {
        const next = new Set(prev);
        if (!next.delete(id)) next.add(id);
        return next;
      }),
    [],
  );
  const setAll = useCallback((all: string[]) => setIds(new Set(all)), []);

  return { active, ids, count: ids.size, start, stop, clear, toggle, setAll, has: (id: string) => ids.has(id) };
}
