<script setup lang="ts">
import { computed } from 'vue'

import { download, fixedFileName } from '@/lib/file'

const props = defineProps<{
  output: string
  fileName: string
  changeCount: number
  reviewCount: number
}>()

const newName = computed(() => fixedFileName(props.fileName))
</script>

<template>
  <aside aria-label="Download">
    <p class="counts">
      <strong>{{ changeCount }} to change</strong>
      <a v-if="reviewCount > 0" href="#check-by-hand">{{ reviewCount }} to check by hand</a>
    </p>
    <p class="reminder">
      Keep your original file as a backup. Import a few contacts first, because importing can create
      duplicates.
    </p>
    <p id="download-name" class="file-name">File: <strong>{{ newName }}</strong></p>
    <button type="button" aria-describedby="download-name" @click="download(output, newName)">
      Download
    </button>
  </aside>
</template>

<style scoped>
/* On narrow screens, a bar that stays at the bottom. */
aside {
  position: sticky;
  bottom: 0;
  display: grid;
  gap: 0.5rem;
  padding: 0.75rem 0;
  border-top: 1px solid #8886;
  background: Canvas;
}

p {
  margin: 0;
}

.counts {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.25rem 1rem;
}

.reminder,
.file-name {
  font-size: 0.875rem;
}

.file-name {
  overflow-wrap: anywhere;
}

/* On wider screens, a side column that stays at the top. */
@media (min-width: 48rem) {
  aside {
    top: 1rem;
    bottom: auto;
    margin-top: 1.5rem;
    padding: 1rem;
    border: 1px solid #8886;
    border-radius: 0.5rem;
  }

  .counts {
    flex-direction: column;
  }
}
</style>
