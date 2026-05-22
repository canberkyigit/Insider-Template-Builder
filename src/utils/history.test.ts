import { createHistory, pushHistory, redo, undo, type BuilderSnapshot } from './history';

const emptySnapshot: BuilderSnapshot = {
  elements: [],
  canvasSize: { width: 400, height: 500 },
  backgroundColor: '#ffffff'
};

const snapshotWithHeading: BuilderSnapshot = {
  elements: [
    {
      id: 'heading-1',
      type: 'heading',
      position: { x: 20, y: 20 },
      size: { width: 220, height: 52 },
      content: 'Hello',
      fontSize: 28,
      color: '#111827',
      alignment: 'center'
    }
  ],
  canvasSize: { width: 400, height: 500 },
  backgroundColor: '#ffffff'
};

describe('history helpers', () => {
  it('undoes and redoes a template change', () => {
    const changed = pushHistory(createHistory(emptySnapshot), snapshotWithHeading);
    const undone = undo(changed);
    const redone = redo(undone);

    expect(undone.present.elements).toHaveLength(0);
    expect(redone.present.elements).toHaveLength(1);
    expect(redone.present.elements[0]?.id).toBe('heading-1');
  });
});
