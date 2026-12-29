<script setup lang="ts">
import { ref, shallowRef, useTemplateRef } from 'vue'

import DownloadPanel from '@/components/DownloadPanel.vue'
import FileUpload from '@/components/FileUpload.vue'
import ResultPreview from '@/components/ResultPreview.vue'
import { bytesToText } from '@/lib/file'
import { process, type Result } from '@/lib/vcard'

const result = shallowRef<Result | null>(null)
const fileName = ref('')
const error = ref('')
const reading = ref(false)

// Reading is nearly instant, so the loading bar stays long enough to be seen
// and the results do not flash into place.
const MINIMUM_LOADING_MS = 600
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// Only the most recently chosen file may update the screen.
let latest = 0

const upload = useTemplateRef('upload')

function clear() {
  result.value = null
  fileName.value = ''
  // The button is about to disappear, so keep keyboard users in a sensible place.
  upload.value?.focus()
}

async function load(file: File) {
  const current = ++latest
  result.value = null
  error.value = ''
  fileName.value = file.name
  reading.value = true

  try {
    const [buffer] = await Promise.all([file.arrayBuffer(), pause(MINIMUM_LOADING_MS)])
    const text = bytesToText(new Uint8Array(buffer))
    if (current !== latest) return

    if (/BEGIN:VCARD/i.test(text)) result.value = process(text)
    else error.value = 'This does not look like a contacts (.vcf) file.'
  } catch {
    if (current === latest) error.value = 'The file could not be read. Please try again.'
  }
  reading.value = false
}
</script>

<template>
  <main>
    <h1>Contact Fixer</h1>
    <p>Add +234 to Nigerian mobile numbers in your contacts file.</p>
    <p>Your file is processed on this device and is not uploaded.</p>

    <FileUpload ref="upload" @select="load" />

    <div v-if="reading" class="loading" role="status">
      <p>Checking {{ fileName }}…</p>
      <progress aria-label="Checking your file" />
    </div>
    <p v-if="error" role="alert">{{ error }}</p>
    <div v-if="result" class="fade-in">
      <div class="checked">
        <p role="status">Checked {{ fileName }}.</p>
        <button type="button" class="secondary" @click="clear">Clear file</button>
      </div>
      <div :class="{ results: result.changes.length > 0 }">
        <div class="lists">
          <ResultPreview :result="result" />
        </div>
        <DownloadPanel
          v-if="result.changes.length > 0"
          :output="result.output"
          :file-name="fileName"
          :change-count="result.changes.length"
          :review-count="result.review.length"
        />
      </div>
    </div>
  </main>
</template>

<style>
:root {
  color-scheme: light dark;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
}

main {
  max-width: 62rem;
  margin: 0 auto;
  padding: 1rem;
}

button,
input[type='file']::file-selector-button {
  min-height: 2.75rem;
  padding: 0.5rem 1rem;
  border: 2px solid #1d4ed8;
  border-radius: 0.5rem;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  transition:
    background-color 0.15s,
    transform 0.05s;
}

button {
  background: #1d4ed8;
  color: #fff;
  box-shadow: 0 2px 4px #0004;
}

button:hover {
  background: #1e3a8a;
}

button:active {
  transform: translateY(1px);
  box-shadow: none;
}

input[type='file']::file-selector-button {
  margin-right: 0.75rem;
  background: transparent;
  color: inherit;
}

input[type='file']::file-selector-button:hover {
  background: #1d4ed833;
}

button.secondary {
  background: transparent;
  color: inherit;
  box-shadow: none;
}

button.secondary:hover {
  background: #1d4ed833;
}

:focus-visible {
  outline: 3px solid CanvasText;
  outline-offset: 3px;
}

/* Stops the page moving sideways when a scrollbar appears. */
html {
  scrollbar-gutter: stable;
}

.loading,
.checked {
  overflow-wrap: anywhere;
}

.checked {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0 1rem;
}

progress {
  width: 100%;
  accent-color: #1d4ed8;
}

/* Opacity only: a transform here could disturb the sticky panel. */
.fade-in {
  animation: fade-in 0.4s ease-out;
}

@keyframes fade-in {
  from {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .fade-in {
    animation: none;
  }
}

/* Room for the download panel beside the lists. */
@media (min-width: 48rem) {
  .results {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 16rem;
    gap: 1.5rem;
    align-items: start;
  }
}
</style>
