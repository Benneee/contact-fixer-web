<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'

const emit = defineEmits<{ select: [file: File] }>()

const dragging = ref(false)
const input = useTemplateRef<HTMLInputElement>('input')

defineExpose({ focus: () => input.value?.focus() })

function choose(files: FileList | null | undefined) {
  const file = files?.[0]
  if (file) emit('select', file)
}

function onChange(event: Event) {
  const picker = event.target as HTMLInputElement
  choose(picker.files)
  // So that picking the same file again is noticed.
  picker.value = ''
}

function onDrop(event: DragEvent) {
  dragging.value = false
  choose(event.dataTransfer?.files)
}
</script>

<template>
  <div
    class="drop-zone"
    :class="{ dragging }"
    @dragover.prevent="dragging = true"
    @dragleave="dragging = false"
    @drop.prevent="onDrop"
  >
    <label for="contacts-file">Choose a contacts file (.vcf), or drop it here</label>
    <input id="contacts-file" ref="input" type="file" accept=".vcf,text/vcard" @change="onChange" />
  </div>
</template>

<style scoped>
.drop-zone {
  display: grid;
  gap: 0.75rem;
  justify-items: center;
  padding: 2rem 1rem;
  border: 2px dashed currentColor;
  border-radius: 0.5rem;
  text-align: center;
}

.dragging {
  border-style: solid;
}

input {
  max-width: 100%;
}
</style>
