import { createStore } from 'vuex';
import type { Size, Template, TemplateElement } from '@/types';
import { createEmptyTemplate } from '@/utils/elements';

export interface BuilderState {
  currentTemplate: Template;
  selectedId: string | null;
  copiedElement: TemplateElement | null;
  templates: Template[];
  snapToGrid: boolean;
}

interface TemplateSnapshot {
  elements: TemplateElement[];
  canvasSize: Size;
  backgroundColor: string;
}

export const store = createStore<BuilderState>({
  state() {
    return {
      currentTemplate: createEmptyTemplate(),
      selectedId: null,
      copiedElement: null,
      templates: [],
      snapToGrid: true
    };
  },
  mutations: {
    setCurrentTemplate(state, template: Template) {
      state.currentTemplate = cloneData(template);
    },
    setTemplateName(state, name: string) {
      state.currentTemplate.name = name;
      touchTemplate(state);
    },
    setTemplateSnapshot(state, snapshot: TemplateSnapshot) {
      state.currentTemplate.elements = cloneData(snapshot.elements);
      state.currentTemplate.canvasSize = snapshot.canvasSize;
      state.currentTemplate.backgroundColor = snapshot.backgroundColor;
      touchTemplate(state);
    },
    setBackgroundColor(state, color: string) {
      state.currentTemplate.backgroundColor = color;
      touchTemplate(state);
    },
    addElement(state, element: TemplateElement) {
      state.currentTemplate.elements.push(element);
      touchTemplate(state);
    },
    updateElement(state, payload: { id: string; values: Record<string, unknown> }) {
      const element = findElement(state, payload.id);
      if (!element) return;

      Object.assign(element, payload.values);
      touchTemplate(state);
    },
    moveElement(state, payload: { from: number; to: number }) {
      const item = state.currentTemplate.elements.splice(payload.from, 1)[0];
      if (!item) return;

      state.currentTemplate.elements.splice(payload.to, 0, item);
      touchTemplate(state);
    },
    removeElement(state, id: string) {
      const index = state.currentTemplate.elements.findIndex((element) => element.id === id);
      if (index !== -1) {
        state.currentTemplate.elements.splice(index, 1);
        touchTemplate(state);
      }
    },
    setSelectedId(state, id: string | null) {
      state.selectedId = id;
    },
    setCopiedElement(state, element: TemplateElement | null) {
      state.copiedElement = element ? cloneData(element) : null;
    },
    setTemplates(state, templates: Template[]) {
      state.templates = templates;
    },
    setSnapToGrid(state, value: boolean) {
      state.snapToGrid = value;
    }
  }
});

function findElement(state: BuilderState, id: string): TemplateElement | null {
  return state.currentTemplate.elements.find((element) => element.id === id) || null;
}

function touchTemplate(state: BuilderState): void {
  state.currentTemplate.updatedAt = new Date().toISOString();
}

function cloneData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
