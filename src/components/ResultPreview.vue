<script setup lang="ts">
import type { Result } from '@/lib/vcard'

defineProps<{ result: Result }>()
</script>

<template>
  <section>
    <h2>Numbers to change ({{ result.changes.length }})</h2>
    <p v-if="result.changes.length === 0">No numbers need changing.</p>
    <div v-else class="scroll">
      <table class="changes">
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Old</th>
            <th scope="col">New</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(change, index) in result.changes" :key="index">
            <td>{{ change.name || '(no name)' }}</td>
            <td>{{ change.old }}</td>
            <td>{{ change.new }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>

  <section v-if="result.review.length > 0" id="check-by-hand">
    <h2>Check by hand ({{ result.review.length }})</h2>
    <p>These numbers will not be changed.</p>
    <div class="scroll">
      <table class="review">
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Number</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in result.review" :key="index">
            <td>{{ item.name || '(no name)' }}</td>
            <td>{{ item.value }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<style scoped>
.scroll {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  padding: 0.4rem 0.5rem;
  border-bottom: 1px solid #8886;
  text-align: left;
}

td:first-child {
  overflow-wrap: anywhere;
}

/* Keep each number on one line. */
td:not(:first-child) {
  white-space: nowrap;
}

@media (max-width: 30rem) {
  table {
    font-size: 0.875rem;
  }

  th,
  td {
    padding-inline: 0.25rem;
  }
}
</style>
