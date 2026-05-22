<template>
  <div
    :class="[editable ? 'canvas-element' : 'preview-element', { selected }]"
    :style="elementStyle"
    @click.stop="editable && emit('select', element.id)"
    @pointerdown.stop="editable && emit('move', $event, element)"
  >
    <h1 v-if="element.type === 'heading'" :style="textStyle">{{ element.content }}</h1>
    <p v-else-if="element.type === 'text'" :style="textStyle">{{ element.content }}</p>
    <button v-else-if="element.type === 'button'" class="popup-button" :style="buttonStyle">
      {{ element.text }}
    </button>
    <img v-else-if="element.url" :src="element.url" :alt="element.altText" />
    <div v-else class="image-placeholder">
      <ImageIcon v-if="editable" :size="24" />
      <span>Image</span>
    </div>

    <template v-if="editable && selected">
      <span
        v-for="handle in resizeHandles"
        :key="handle"
        class="resize-handle"
        :class="handle"
        @pointerdown.stop="emit('resize', $event, element, handle)"
      ></span>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Image as ImageIcon } from '@lucide/vue';
import type { ButtonElement, HeadingElement, ResizeHandle, TemplateElement, TextElement } from '@/types';

const props = withDefaults(defineProps<{
  element: TemplateElement;
  index: number;
  selected?: boolean;
  editable?: boolean;
}>(), {
  selected: false,
  editable: false
});

const emit = defineEmits<{
  select: [id: string];
  move: [event: PointerEvent, element: TemplateElement];
  resize: [event: PointerEvent, element: TemplateElement, handle: ResizeHandle];
}>();

const resizeHandles: ResizeHandle[] = ['nw', 'ne', 'sw', 'se'];

const elementStyle = computed(() => ({
  left: `${props.element.position.x}px`,
  top: `${props.element.position.y}px`,
  width: `${props.element.size.width}px`,
  height: `${props.element.size.height}px`,
  zIndex: props.index + 1
}));

const textStyle = computed(() => {
  if (props.element.type !== 'heading' && props.element.type !== 'text') return {};

  const element = props.element as HeadingElement | TextElement;
  return {
    fontSize: `${element.fontSize}px`,
    color: element.color,
    textAlign: element.alignment
  };
});

const buttonStyle = computed(() => {
  if (props.element.type !== 'button') return {};

  const element = props.element as ButtonElement;
  return {
    backgroundColor: element.backgroundColor,
    color: element.textColor,
    borderRadius: `${element.borderRadius}px`
  };
});
</script>
