<template>
  <main class="app-shell">
    <header class="topbar">
      <div>
        <p class="eyebrow">Interactive popup template builder</p>
        <input
          class="template-name"
          :value="currentTemplate.name"
          aria-label="Template name"
          @input="renameTemplate"
        />
      </div>

      <div class="topbar-actions">
        <button class="icon-button" :disabled="!history.past.length" title="Undo" @click="undoChange">
          <Undo2 :size="18" />
        </button>
        <button class="icon-button" :disabled="!history.future.length" title="Redo" @click="redoChange">
          <Redo2 :size="18" />
        </button>
        <button class="soft-button" title="New template" @click="newTemplate">
          <Plus :size="17" /> New
        </button>
        <button class="soft-button" title="Import JSON" @click="importInput?.click()">
          <Upload :size="17" /> Import
        </button>
        <button class="soft-button" title="Export JSON" @click="exportTemplate">
          <Download :size="17" /> Export
        </button>
        <button class="soft-button" title="Preview popup" @click="showPreview = true">
          <Eye :size="17" /> Preview
        </button>
        <button class="primary-button" title="Save template" @click="saveTemplate">
          <Save :size="17" /> Save
        </button>
        <input ref="importInput" type="file" accept="application/json" hidden @change="importTemplate" />
      </div>
    </header>

    <section class="workspace">
      <aside class="panel palette-panel">
        <div class="panel-heading">
          <h2>Elements</h2>
          <span>Drag or click</span>
        </div>

        <button
          v-for="item in palette"
          :key="item.type"
          class="palette-item"
          draggable="true"
          @click="addElement(item.type, 90, 90)"
          @dragstart="startPaletteDrag($event, item.type)"
        >
          <component :is="item.icon" :size="18" />
          <span>{{ item.label }}</span>
        </button>

        <div class="panel-divider"></div>

        <label class="field inline-field">
          <span>Snap grid</span>
          <input v-model="snapToGrid" type="checkbox" />
        </label>

        <label class="field">
          <span>Canvas background</span>
          <input v-model="backgroundColor" type="color" @input="recordCurrentState" />
        </label>
      </aside>

      <section class="stage-panel">
        <div class="canvas-toolbar">
          <span>{{ elements.length }} elements</span>
          <span>{{ CANVAS_SIZE.width }} x {{ CANVAS_SIZE.height }}</span>
        </div>

        <div class="canvas-zoom" :style="canvasZoomStyle">
          <div
            ref="canvasRef"
            class="canvas"
            :class="{ 'with-grid': snapToGrid }"
            :style="{ backgroundColor }"
            @click="selectedId = null"
            @dragover.prevent
            @drop="dropPaletteElement"
          >
            <PopupElement
              v-for="(element, index) in elements"
              :key="element.id"
              :element="element"
              :index="index"
              :selected="element.id === selectedId"
              editable
              @select="selectedId = $event"
              @move="beginMove"
              @resize="beginResize"
            />
          </div>
        </div>
      </section>

      <aside class="panel side-panel">
        <div class="panel-heading">
          <h2>Properties</h2>
          <span v-if="selectedElement">{{ selectedElement.type }}</span>
          <span v-else>Select an element</span>
        </div>

        <div v-if="selectedElement" class="properties">
          <template v-if="selectedElement.type === 'heading' || selectedElement.type === 'text'">
            <label class="field">
              <span>Content</span>
              <textarea :value="selectedElement.content" rows="4" @input="setSelected('content', readText($event))" />
            </label>
            <div class="two-columns">
              <label class="field">
                <span>Font size</span>
                <input
                  :value="selectedElement.fontSize"
                  type="number"
                  min="10"
                  max="72"
                  @input="setSelected('fontSize', readNumber($event, selectedElement.fontSize))"
                />
              </label>
              <label class="field">
                <span>Color</span>
                <input :value="selectedElement.color" type="color" @input="setSelected('color', readText($event))" />
              </label>
            </div>
            <label class="field">
              <span>Alignment</span>
              <select :value="selectedElement.alignment" @change="setSelected('alignment', readText($event))">
                <option value="left">Left</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
              </select>
            </label>
          </template>

          <template v-else-if="selectedElement.type === 'button'">
            <label class="field">
              <span>Button text</span>
              <input :value="selectedElement.text" @input="setSelected('text', readText($event))" />
            </label>
            <div class="two-columns">
              <label class="field">
                <span>Background</span>
                <input
                  :value="selectedElement.backgroundColor"
                  type="color"
                  @input="setSelected('backgroundColor', readText($event))"
                />
              </label>
              <label class="field">
                <span>Text color</span>
                <input :value="selectedElement.textColor" type="color" @input="setSelected('textColor', readText($event))" />
              </label>
            </div>
            <label class="field">
              <span>Radius</span>
              <input
                :value="selectedElement.borderRadius"
                type="range"
                min="0"
                max="32"
                @input="setSelected('borderRadius', readNumber($event, selectedElement.borderRadius))"
              />
            </label>
          </template>

          <template v-else>
            <label class="field">
              <span>Image URL</span>
              <input :value="selectedElement.url" placeholder="Image URL" @input="setSelected('url', readText($event))" />
            </label>
            <label class="field">
              <span>Alt text</span>
              <input :value="selectedElement.altText" @input="setSelected('altText', readText($event))" />
            </label>
          </template>

          <div class="two-columns">
            <label class="field">
              <span>X</span>
              <input :value="selectedElement.position.x" type="number" @input="setPosition('x', readNumber($event, selectedElement.position.x))" />
            </label>
            <label class="field">
              <span>Y</span>
              <input :value="selectedElement.position.y" type="number" @input="setPosition('y', readNumber($event, selectedElement.position.y))" />
            </label>
          </div>
          <div class="two-columns">
            <label class="field">
              <span>Width</span>
              <input :value="selectedElement.size.width" type="number" min="40" @input="setSize('width', readNumber($event, selectedElement.size.width))" />
            </label>
            <label class="field">
              <span>Height</span>
              <input :value="selectedElement.size.height" type="number" min="30" @input="setSize('height', readNumber($event, selectedElement.size.height))" />
            </label>
          </div>

          <div class="button-grid">
            <button class="soft-button" title="Bring forward" @click="moveLayer('forward')">
              <BringToFront :size="16" /> Forward
            </button>
            <button class="soft-button" title="Send backward" @click="moveLayer('backward')">
              <SendToBack :size="16" /> Backward
            </button>
            <button class="soft-button" title="Copy" @click="copySelected">
              <Copy :size="16" /> Copy
            </button>
            <button class="danger-button" title="Delete" @click="deleteSelected">
              <Trash2 :size="16" /> Delete
            </button>
          </div>
        </div>

        <div v-else class="empty-state">
          <MousePointer2 :size="28" />
          <p>Click an item on the canvas to edit it.</p>
        </div>

        <div class="panel-divider"></div>

        <div class="panel-heading compact">
          <h2>Saved</h2>
          <button class="text-button" @click="loadTemplates">Refresh</button>
        </div>

        <div class="template-list">
          <article v-for="template in templates" :key="template.id" class="template-row">
            <button class="template-load" @click="loadTemplate(template)">
              <strong>{{ template.name }}</strong>
              <span>{{ template.elements.length }} elements</span>
            </button>
            <button class="icon-button danger" title="Delete template" @click="deleteTemplate(template.id)">
              <Trash2 :size="16" />
            </button>
          </article>
          <p v-if="!templates.length" class="muted">No saved templates yet.</p>
        </div>
      </aside>
    </section>

    <div v-if="showPreview" class="modal-backdrop" @click.self="showPreview = false">
      <section class="preview-modal">
        <header>
          <h2>{{ currentTemplate.name }}</h2>
          <button class="icon-button" title="Close preview" @click="showPreview = false">
            <X :size="18" />
          </button>
        </header>
        <div class="preview-canvas" :style="{ backgroundColor }">
          <PopupElement
            v-for="(element, index) in elements"
            :key="element.id"
            :element="element"
            :index="index"
          />
        </div>
      </section>
    </div>
  </main>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { useStore } from 'vuex';
import {
  BringToFront,
  Copy,
  Download,
  Eye,
  Heading1,
  Image as ImageIcon,
  MousePointer2,
  Plus,
  Redo2,
  Save,
  SendToBack,
  SquareMousePointer,
  Trash2,
  Type,
  Undo2,
  Upload,
  X
} from '@lucide/vue';
import type {
  ElementType,
  Position,
  ResizeHandle,
  Size,
  Template,
  TemplateElement
} from '@/types';
import { CANVAS_SIZE, clampPosition, clampSize, createElement, createEmptyTemplate, duplicateElement, snapValue } from '@/utils/elements';
import { createHistory, pushHistory, redo, undo, type BuilderSnapshot, type HistoryState } from '@/utils/history';
import type { BuilderState } from '@/store';
import PopupElement from './PopupElement.vue';

type LayerDirection = 'forward' | 'backward';

interface DragState {
  mode: 'move' | 'resize';
  id: string;
  startPointer: Position;
  startPosition: Position;
  startSize: Size;
  handle?: ResizeHandle;
}

const palette = [
  { type: 'heading' as const, label: 'Heading', icon: Heading1 },
  { type: 'text' as const, label: 'Text', icon: Type },
  { type: 'button' as const, label: 'Button', icon: SquareMousePointer },
  { type: 'image' as const, label: 'Image', icon: ImageIcon }
];

const CANVAS_ZOOM = 1.5;
const store = useStore<BuilderState>();
const showPreview = ref(false);
const canvasRef = ref<HTMLDivElement | null>(null);
const importInput = ref<HTMLInputElement | null>(null);
const dragState = ref<DragState | null>(null);

const currentTemplate = computed(() => store.state.currentTemplate);
const elements = computed(() => currentTemplate.value.elements);
const templates = computed(() => store.state.templates);
const copiedElement = computed(() => store.state.copiedElement);
const selectedElement = computed(() => elements.value.find((element) => element.id === selectedId.value) ?? null);
const canvasZoomStyle = computed<Record<string, string>>(() => ({
  '--canvas-zoom': String(CANVAS_ZOOM),
  width: `${CANVAS_SIZE.width * CANVAS_ZOOM}px`,
  height: `${CANVAS_SIZE.height * CANVAS_ZOOM}px`
}));

const backgroundColor = computed({
  get() {
    return currentTemplate.value.backgroundColor;
  },
  set(value: string) {
    store.commit('setBackgroundColor', value);
  }
});

const selectedId = computed({
  get() {
    return store.state.selectedId;
  },
  set(value: string | null) {
    store.commit('setSelectedId', value);
  }
});

const snapToGrid = computed({
  get() {
    return store.state.snapToGrid;
  },
  set(value: boolean) {
    store.commit('setSnapToGrid', value);
  }
});

const history = ref<HistoryState>(createHistory(snapshot()));

onMounted(() => {
  window.addEventListener('pointermove', handlePointerMove);
  window.addEventListener('pointerup', finishPointerAction);
  window.addEventListener('keydown', handleKeyboard);
  void loadTemplates();
});

onUnmounted(() => {
  window.removeEventListener('pointermove', handlePointerMove);
  window.removeEventListener('pointerup', finishPointerAction);
  window.removeEventListener('keydown', handleKeyboard);
});

function snapshot(): BuilderSnapshot {
  return {
    elements: cloneData(elements.value),
    canvasSize: CANVAS_SIZE,
    backgroundColor: backgroundColor.value
  };
}

function applySnapshot(next: BuilderSnapshot): void {
  store.commit('setTemplateSnapshot', next);
}

function recordCurrentState(): void {
  history.value = pushHistory(history.value, snapshot());
}

function startPaletteDrag(event: DragEvent, type: ElementType): void {
  event.dataTransfer?.setData('element-type', type);
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'copy';
  }
}

function dropPaletteElement(event: DragEvent): void {
  const type = event.dataTransfer?.getData('element-type') as ElementType | undefined;
  if (!type) return;

  const point = getCanvasPoint(event.clientX, event.clientY);
  addElement(type, point.x, point.y);
}

function addElement(type: ElementType, x: number, y: number): void {
  const element = createElement(type, { x, y }, snapToGrid.value);
  store.commit('addElement', element);
  selectedId.value = element.id;
  recordCurrentState();
}

function beginMove(event: PointerEvent, element: TemplateElement): void {
  selectedId.value = element.id;
  dragState.value = {
    mode: 'move',
    id: element.id,
    startPointer: { x: event.clientX, y: event.clientY },
    startPosition: { x: element.position.x, y: element.position.y },
    startSize: { width: element.size.width, height: element.size.height }
  };
}

function beginResize(event: PointerEvent, element: TemplateElement, handle: ResizeHandle): void {
  selectedId.value = element.id;
  dragState.value = {
    mode: 'resize',
    id: element.id,
    startPointer: { x: event.clientX, y: event.clientY },
    startPosition: { x: element.position.x, y: element.position.y },
    startSize: { width: element.size.width, height: element.size.height },
    handle
  };
}

function handlePointerMove(event: PointerEvent): void {
  const state = dragState.value;
  if (!state) return;

  const index = elements.value.findIndex((element) => element.id === state.id);
  if (index === -1) return;

  const dx = (event.clientX - state.startPointer.x) / CANVAS_ZOOM;
  const dy = (event.clientY - state.startPointer.y) / CANVAS_ZOOM;
  const element = elements.value[index];

  if (state.mode === 'move') {
    const nextPosition = clampPosition({
      x: snapValue(state.startPosition.x + dx, snapToGrid.value),
      y: snapValue(state.startPosition.y + dy, snapToGrid.value)
    }, element.size);

    patchElement(element.id, { position: nextPosition }, false);
    return;
  }

  if (state.handle) {
    const next = calculateResize(state, dx, dy);
    patchElement(element.id, next, false);
  }
}

function finishPointerAction(): void {
  if (!dragState.value) return;
  dragState.value = null;
  recordCurrentState();
}

function calculateResize(state: DragState, dx: number, dy: number): { position: Position; size: Size } {
  let x = state.startPosition.x;
  let y = state.startPosition.y;
  let width = state.startSize.width;
  let height = state.startSize.height;

  if (state.handle?.includes('e')) width = state.startSize.width + dx;
  if (state.handle?.includes('s')) height = state.startSize.height + dy;
  if (state.handle?.includes('w')) {
    x = state.startPosition.x + dx;
    width = state.startSize.width - dx;
  }
  if (state.handle?.includes('n')) {
    y = state.startPosition.y + dy;
    height = state.startSize.height - dy;
  }

  x = snapValue(x, snapToGrid.value);
  y = snapValue(y, snapToGrid.value);
  width = snapValue(width, snapToGrid.value);
  height = snapValue(height, snapToGrid.value);

  const safePosition = clampPosition({ x, y }, { width: Math.max(width, 40), height: Math.max(height, 30) });
  const safeSize = clampSize({ width, height }, safePosition);
  return { position: safePosition, size: safeSize };
}

function getCanvasPoint(clientX: number, clientY: number): Position {
  const rect = canvasRef.value?.getBoundingClientRect();
  if (!rect) return { x: 24, y: 24 };

  return {
    x: (clientX - rect.left) / CANVAS_ZOOM,
    y: (clientY - rect.top) / CANVAS_ZOOM
  };
}

function patchElement(id: string, values: Record<string, unknown>, remember = true): void {
  store.commit('updateElement', { id, values });
  if (remember) {
    recordCurrentState();
  }
}

function setSelected(field: string, value: unknown): void {
  const element = selectedElement.value;
  if (!element) return;

  patchElement(element.id, { [field]: value });
}

function setPosition(axis: 'x' | 'y', value: number): void {
  const element = selectedElement.value;
  if (!element) return;

  const position = { x: element.position.x, y: element.position.y };
  position[axis] = value;
  patchElement(element.id, { position: clampPosition(position, element.size) });
}

function setSize(side: 'width' | 'height', value: number): void {
  const element = selectedElement.value;
  if (!element) return;

  const size = { width: element.size.width, height: element.size.height };
  size[side] = value;
  patchElement(element.id, { size: clampSize(size, element.position) });
}

function renameTemplate(event: Event): void {
  store.commit('setTemplateName', readText(event) || 'Untitled template');
}

function moveLayer(direction: LayerDirection): void {
  const index = elements.value.findIndex((element) => element.id === selectedId.value);
  if (index === -1) return;

  const nextIndex = direction === 'forward'
    ? Math.min(index + 1, elements.value.length - 1)
    : Math.max(index - 1, 0);

  if (nextIndex === index) return;
  store.commit('moveElement', { from: index, to: nextIndex });
  recordCurrentState();
}

function copySelected(): void {
  if (!selectedElement.value) return;
  store.commit('setCopiedElement', selectedElement.value);
}

function pasteCopied(): void {
  if (!copiedElement.value) return;

  const copy = duplicateElement(copiedElement.value, snapToGrid.value);
  store.commit('addElement', copy);
  selectedId.value = copy.id;
  store.commit('setCopiedElement', copy);
  recordCurrentState();
}

function deleteSelected(): void {
  if (!selectedId.value) return;

  store.commit('removeElement', selectedId.value);

  selectedId.value = null;
  recordCurrentState();
}

function undoChange(): void {
  history.value = undo(history.value);
  applySnapshot(history.value.present);
}

function redoChange(): void {
  history.value = redo(history.value);
  applySnapshot(history.value.present);
}

function handleKeyboard(event: KeyboardEvent): void {
  const target = event.target as HTMLElement | null;
  const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName ?? '');
  const hasCommand = event.metaKey || event.ctrlKey;

  if (hasCommand && event.key.toLowerCase() === 'z') {
    event.preventDefault();
    event.shiftKey ? redoChange() : undoChange();
    return;
  }

  if (hasCommand && event.key.toLowerCase() === 'y') {
    event.preventDefault();
    redoChange();
    return;
  }

  if (hasCommand && event.key.toLowerCase() === 'c') {
    if (!isTyping) {
      event.preventDefault();
      copySelected();
    }
    return;
  }

  if (hasCommand && event.key.toLowerCase() === 'v') {
    if (!isTyping) {
      event.preventDefault();
      pasteCopied();
    }
    return;
  }

  if (isTyping) return;

  if (event.key === 'Delete' || event.key === 'Backspace') {
    event.preventDefault();
    deleteSelected();
    return;
  }

  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
    event.preventDefault();
    nudgeSelected(event.key);
  }
}

function nudgeSelected(key: string): void {
  const element = selectedElement.value;
  if (!element) return;

  const step = snapToGrid.value ? 10 : 1;
  let x = element.position.x;
  let y = element.position.y;

  if (key === 'ArrowUp') y -= step;
  if (key === 'ArrowDown') y += step;
  if (key === 'ArrowLeft') x -= step;
  if (key === 'ArrowRight') x += step;

  patchElement(element.id, { position: clampPosition({ x, y }, element.size) });
}

async function loadTemplates(): Promise<void> {
  const response = await fetch('/api/templates');
  store.commit('setTemplates', await response.json() as Template[]);
}

async function saveTemplate(): Promise<void> {
  const response = await fetch('/api/templates', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(currentTemplate.value)
  });
  store.commit('setCurrentTemplate', await response.json() as Template);
  await loadTemplates();
}

function loadTemplate(template: Template): void {
  store.commit('setCurrentTemplate', template);
  selectedId.value = null;
  history.value = createHistory(snapshot());
}

function newTemplate(): void {
  store.commit('setCurrentTemplate', createEmptyTemplate());
  store.commit('setCopiedElement', null);
  selectedId.value = null;
  history.value = createHistory(snapshot());
}

async function deleteTemplate(id: string): Promise<void> {
  await fetch(`/api/templates/${id}`, { method: 'DELETE' });
  if (currentTemplate.value.id === id) {
    store.commit('setCurrentTemplate', createEmptyTemplate());
    history.value = createHistory(snapshot());
  }
  await loadTemplates();
}

function exportTemplate(): void {
  const json = JSON.stringify(currentTemplate.value, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${currentTemplate.value.name.replace(/\s+/g, '-').toLowerCase()}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

function importTemplate(event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    const parsed = JSON.parse(String(reader.result)) as Template;
    const imported = createEmptyTemplate();
    imported.id = parsed.id || imported.id;
    imported.name = parsed.name || 'Imported template';
    imported.elements = Array.isArray(parsed.elements) ? parsed.elements : [];
    imported.backgroundColor = parsed.backgroundColor || '#ffffff';
    imported.canvasSize = CANVAS_SIZE;
    imported.updatedAt = new Date().toISOString();
    loadTemplate(imported);
  };
  reader.readAsText(file);
  input.value = '';
}

function readText(event: Event): string {
  return (event.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement).value;
}

function readNumber(event: Event, fallback: number): number {
  const value = Number(readText(event));
  return Number.isFinite(value) ? value : fallback;
}

function cloneData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}
</script>
