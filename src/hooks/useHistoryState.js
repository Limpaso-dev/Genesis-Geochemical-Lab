import { useCallback, useState } from "react";

const MAX_STEPS = 100;
const MERGE_WINDOW_MS = 800;

function start(present) {
  return { past: [], present, future: [], mergeKey: null, mergedAt: 0 };
}

// Undo and redo for the whole document, so they work across table cells and
// row changes. Rapid typing in one field counts as a single step.
export default function useHistoryState(initial) {
  const [history, setHistory] = useState(() => start(typeof initial === "function" ? initial() : initial));

  const set = useCallback((updater, { mergeKey = null } = {}) => {
    setHistory((current) => {
      const present = updater(current.present);
      if (present === current.present) return current;

      const now = Date.now();
      const merge = mergeKey !== null && current.mergeKey === mergeKey && now - current.mergedAt < MERGE_WINDOW_MS;
      return {
        past: merge ? current.past : [...current.past.slice(1 - MAX_STEPS), current.present],
        present,
        future: [],
        mergeKey,
        mergedAt: now,
      };
    });
  }, []);

  const undo = useCallback(() => {
    setHistory((current) => {
      if (!current.past.length) return current;
      return {
        past: current.past.slice(0, -1),
        present: current.past[current.past.length - 1],
        future: [current.present, ...current.future],
        mergeKey: null,
        mergedAt: 0,
      };
    });
  }, []);

  const redo = useCallback(() => {
    setHistory((current) => {
      if (!current.future.length) return current;
      return {
        past: [...current.past, current.present],
        present: current.future[0],
        future: current.future.slice(1),
        mergeKey: null,
        mergedAt: 0,
      };
    });
  }, []);

  const reset = useCallback((present) => setHistory(start(present)), []);
  const replace = useCallback((present) => setHistory((current) => ({ ...current, present })), []);

  return {
    present: history.present,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    set,
    undo,
    redo,
    reset,
    replace,
  };
}
