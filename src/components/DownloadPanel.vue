<script setup lang="ts">
import { computed } from 'vue'

import { download, fixedFileName } from '@/lib/file'

const props = defineProps<{ output: string; fileName: string }>()

const newName = computed(() => fixedFileName(props.fileName))
</script>

<template>
  <section>
    <h2>Download</h2>
    <p>Before you import the new file:</p>
    <ul>
      <li>Keep your original file as a backup.</li>
      <li>Try importing a few contacts first, because importing can create duplicates.</li>
    </ul>
    <button type="button" @click="download(output, newName)">Download {{ newName }}</button>
  </section>
</template>

<style scoped>
button {
  max-width: 100%;
  padding: 0.6rem 1rem;
  font: inherit;
  overflow-wrap: anywhere;
}
</style>
