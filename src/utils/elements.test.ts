import { createElement, duplicateElement } from './elements';

describe('element helpers', () => {
  it('creates a button with default campaign settings', () => {
    const button = createElement('button', { x: 20, y: 30 });

    expect(button.type).toBe('button');
    if (button.type !== 'button') return;

    expect(button.position).toEqual({ x: 20, y: 30 });
    expect(button.size).toEqual({ width: 160, height: 48 });
    expect(button.text).toBe('Shop now');
    expect(button.backgroundColor).toBe('#111827');
  });

  it('copies an element with a new id and small offset', () => {
    const heading = createElement('heading', { x: 10, y: 10 });
    const copy = duplicateElement(heading);

    expect(copy.id).not.toBe(heading.id);
    expect(copy.type).toBe('heading');
    expect(copy.position).toEqual({ x: 30, y: 30 });
  });
});
