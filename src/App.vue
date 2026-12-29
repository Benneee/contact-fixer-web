<script setup lang="ts">
import { ref, shallowRef } from 'vue'

import DownloadPanel from '@/components/DownloadPanel.vue'
import FileUpload from '@/components/FileUpload.vue'
import ResultPreview from '@/components/ResultPreview.vue'
import { bytesToText } from '@/lib/file'
import { process, type Result } from '@/lib/vcard'

const result = shallowRef<Result | null>(null)
const fileName = ref('')
const error = ref('')
const reading = ref(false)

// Only the most recently chosen file may update the screen.
let latest = 0

async function load(file: File) {
  const current = ++latest
  result.value = null
  error.value = ''
  fileName.value = file.name
  reading.value = true

  try {
    const text = bytesToText(new Uint8Array(await file.arrayBuffer()))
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

    <FileUpload @select="load" />

    <p v-if="reading" role="status">Reading {{ fileName }}…</p>
    <p v-if="error" role="alert">{{ error }}</p>
    <template v-if="result">
      <p role="status">Checked {{ fileName }}.</p>
      <ResultPreview :result="result" />
      <DownloadPanel
        v-if="result.changes.length > 0"
        :output="result.output"
        :file-name="fileName"
      />
    </template>
  </main>
</template>

<style>
:root {
  color-scheme: light dark;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
}

main {
  max-width: 40rem;
  margin: 0 auto;
  padding: 1rem;
}
</style>
