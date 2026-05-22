import type { Size, TemplateElement } from '@/types';

export interface BuilderSnapshot {
  elements: TemplateElement[];
  canvasSize: Size;
  backgroundColor: string;
}

export interface HistoryState {
  past: BuilderSnapshot[];
  present: BuilderSnapshot;
  future: BuilderSnapshot[];
}

const MAX_HISTORY = 50;

export function cloneSnapshot(snapshot: BuilderSnapshot): BuilderSnapshot {
  return structuredClone(snapshot) as BuilderSnapshot;
}

export function createHistory(initial: BuilderSnapshot): HistoryState {
  return {
    past: [],
    present: cloneSnapshot(initial),
    future: []
  };
}

export function pushHistory(history: HistoryState, next: BuilderSnapshot): HistoryState {
  const past = history.past.slice(-(MAX_HISTORY - 1));
  past.push(cloneSnapshot(history.present));

  return {
    past,
    present: cloneSnapshot(next),
    future: []
  };
}

export function undo(history: HistoryState): HistoryState {
  const previous = history.past.at(-1);
  if (!previous) {
    return history;
  }

  return {
    past: history.past.slice(0, -1),
    present: cloneSnapshot(previous),
    future: [cloneSnapshot(history.present)].concat(history.future)
  };
}

export function redo(history: HistoryState): HistoryState {
  const next = history.future[0];
  if (!next) {
    return history;
  }

  const past = history.past.slice();
  past.push(cloneSnapshot(history.present));

  return {
    past,
    present: cloneSnapshot(next),
    future: history.future.slice(1)
  };
}
