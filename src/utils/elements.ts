import type { ElementType, Position, Size, Template, TemplateElement } from '@/types';

export const CANVAS_SIZE: Size = { width: 400, height: 500 };
export const GRID_SIZE = 10;

export function createId(): string {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function snapValue(value: number, enabled: boolean): number {
  return enabled ? Math.round(value / GRID_SIZE) * GRID_SIZE : value;
}

export function clampPosition(position: Position, size: Size, canvasSize: Size = CANVAS_SIZE): Position {
  return {
    x: Math.min(Math.max(position.x, 0), canvasSize.width - size.width),
    y: Math.min(Math.max(position.y, 0), canvasSize.height - size.height)
  };
}

export function clampSize(size: Size, position: Position, canvasSize: Size = CANVAS_SIZE): Size {
  return {
    width: Math.min(Math.max(size.width, 40), canvasSize.width - position.x),
    height: Math.min(Math.max(size.height, 30), canvasSize.height - position.y)
  };
}

export function createElement(type: ElementType, position: Position, snap = false): TemplateElement {
  const basePosition = {
    x: snapValue(position.x, snap),
    y: snapValue(position.y, snap)
  };

  if (type === 'heading') {
    return {
      id: createId(),
      type,
      position: clampPosition(basePosition, { width: 220, height: 52 }),
      size: { width: 220, height: 52 },
      content: 'Your campaign headline',
      fontSize: 28,
      color: '#111827',
      alignment: 'center'
    };
  }

  if (type === 'text') {
    return {
      id: createId(),
      type,
      position: clampPosition(basePosition, { width: 240, height: 74 }),
      size: { width: 240, height: 74 },
      content: 'Add a short message that explains the offer.',
      fontSize: 16,
      color: '#374151',
      alignment: 'center'
    };
  }

  if (type === 'button') {
    return {
      id: createId(),
      type,
      position: clampPosition(basePosition, { width: 160, height: 48 }),
      size: { width: 160, height: 48 },
      text: 'Shop now',
      backgroundColor: '#111827',
      textColor: '#ffffff',
      borderRadius: 8
    };
  }

  return {
    id: createId(),
    type,
    position: clampPosition(basePosition, { width: 220, height: 140 }),
    size: { width: 220, height: 140 },
    url: '',
    altText: 'Campaign visual'
  };
}

export function duplicateElement(element: TemplateElement, snap = false): TemplateElement {
  const copy = cloneData(element);
  copy.id = createId();
  copy.position = clampPosition({
    x: snapValue(element.position.x + 20, snap),
    y: snapValue(element.position.y + 20, snap)
  }, element.size);
  return copy;
}

export function createEmptyTemplate(): Template {
  const now = new Date().toISOString();

  return {
    id: createId(),
    name: 'Untitled template',
    elements: [],
    canvasSize: CANVAS_SIZE,
    backgroundColor: '#ffffff',
    createdAt: now,
    updatedAt: now
  };
}

function cloneData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
