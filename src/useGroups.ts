import { useEffect, useState } from "react";
import type { YRoom } from "@baditaflorin/mesh-common";

const MAX_GROUPS = 12;

/**
 * Named groups that everybody in the room shares, and which card lies in which one. The name is
 * the key, so two phones that add the same group at the same moment make one group.
 */
export function useGroups(room: YRoom | null) {
  const [, rerender] = useState(0);
  const groups = room?.doc.getMap<number>("groups") ?? null;
  const places = room?.doc.getMap<string>("card-groups") ?? null;

  useEffect(() => {
    if (!groups || !places) return;
    const update = () => rerender((n) => n + 1);
    groups.observe(update);
    places.observe(update);
    return () => {
      groups.unobserve(update);
      places.unobserve(update);
    };
  }, [groups, places]);

  const names = [...(groups?.entries() ?? [])]
    .sort(([a, x], [b, y]) => x - y || a.localeCompare(b))
    .map(([name]) => name);

  return {
    names,
    add: (name: string) => {
      const clean = name.trim();
      const known = names.some((n) => n.toLowerCase() === clean.toLowerCase());
      if (!groups || !clean || known || names.length >= MAX_GROUPS) return false;
      groups.set(clean, Date.now());
      return true;
    },
    /** The cards of a removed group are unsorted again. */
    remove: (name: string) => groups?.delete(name),
    of: (cardId: string) => {
      const name = places?.get(cardId) ?? "";
      return groups?.has(name) ? name : "";
    },
    put: (cardId: string, name: string) =>
      name ? places?.set(cardId, name) : places?.delete(cardId),
  };
}
