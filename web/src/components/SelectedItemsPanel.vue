<script setup lang="ts">
import { computed } from 'vue'
import { useEnaStudy } from '~/composables/useEnaStudies'
import { useCatalogSelection } from '~/composables/useCatalogSelection'

const { selection, unselectDataset, unselectTool } = useCatalogSelection()
const selectedDatasetId = computed(() => selection.value.dataset?.id ?? '')
const { data: selectedDataset } = useEnaStudy(selectedDatasetId)

const datasetName = computed(() =>
  selectedDataset.value?.study_title
  ?? selection.value.dataset?.name
  ?? 'Dataset introuvable'
)
</script>

<template>
  <aside class="p-6 bg-white border border-slate-200 rounded-md" aria-label="Selected items">
    <section>
      <h2 class="text-xl text-slate-900 font-bold">Selected Data</h2>
      <div v-if="selection.dataset" class="mt-4 rounded-md bg-slate-50 p-4">
        <NuxtLink
          :to="`/dataset/${encodeURIComponent(selection.dataset.id)}`"
          class="font-semibold text-sky-700 hover:underline break-all"
        >
          {{ selection.dataset.id }}
        </NuxtLink>
        <p class="mt-2 text-sm text-slate-600">{{ datasetName }}</p>
        <button
          type="button"
          class="mt-3 text-sm text-slate-700 underline hover:text-slate-900"
          @click="unselectDataset"
        >
          Unselect
        </button>
      </div>
      <p v-else class="mt-3 text-sm text-slate-600">No dataset selected.
        <NuxtLink
          to="/dataset"
          class="mt-4 inline-block text-sm font-semibold text-sky-700 hover:underline"
        >
          Choose a dataset
        </NuxtLink>
      </p>
    </section>

    <section class="mt-8">
      <h2 class="text-xl text-slate-900 font-bold">Selected Tools</h2>
      <div v-if="selection.tool" class="mt-4 rounded-md bg-slate-50 p-4">
        <NuxtLink
          :to="`/tool/${encodeURIComponent(selection.tool.id)}`"
          class="font-semibold text-sky-700 hover:underline break-all"
        >
          {{ selection.tool.id }}
        </NuxtLink>
        <p class="mt-2 text-sm text-slate-600">{{ selection.tool.name || selection.tool.id }}</p>
        <button
          type="button"
          class="mt-3 text-sm text-slate-700 underline hover:text-slate-900"
          @click="unselectTool"
        >
          Unselect
        </button>
      </div>
      <p v-else class="mt-3 text-sm text-slate-600">No tool selected.
        <NuxtLink
          to="/tool"
          class="mt-4 inline-block text-sm font-semibold text-sky-700 hover:underline"
        >
          Choose a tool
        </NuxtLink>
      </p>
    </section>
  </aside>
</template>
