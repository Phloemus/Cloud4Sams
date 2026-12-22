<script setup lang="ts">
import SelectedItemsPanel from '~/components/SelectedItemsPanel.vue'
import { useCatalogSelection } from '~/composables/useCatalogSelection'

const { data: studies } = useEnaStudies()
const { selection, selectDataset, unselectDataset } = useCatalogSelection()
</script>

<template>
    <div class="mt-10 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <section>
            <h1 class="my-6 font-semibold text-slate-900 text-xl">Available metagenomics data</h1>
            <div v-if="studies.length" class="grid grid-cols-1 gap-4 md:grid-cols-2">
                <article
                    v-for="dataset in studies"
                    :key="dataset.study_accession"
                    class="relative rounded-md border-2 border-slate-100 bg-slate-100 p-4 hover:border-sky-500"
                >
                    <NuxtLink :to="`/dataset/${encodeURIComponent(dataset.study_accession)}`" class="hover:underline">
                        <h2 class="truncate font-semibold text-md text-slate-800">{{ dataset.study_title }}</h2>
                    </NuxtLink>
                    <div class="mt-2 flex gap-2">
                        <span class="rounded-sm bg-sky-200 px-2 py-1 text-sm text-sky-700">Dataset</span>
                        <span class="rounded-sm bg-purple-200 px-2 py-1 text-sm text-purple-700">
                            {{ dataset.study_accession }}
                        </span>
                    </div>
                    <p class="my-5 text-md text-slate-600 line-clamp-4">{{ dataset.study_description }}</p>
                    <div class="flex flex-wrap gap-2">
                        <NuxtLink
                            :to="`/dataset/${encodeURIComponent(dataset.study_accession)}`"
                            class="rounded-md border-2 border-slate-900 bg-white px-4 py-2 text-sm text-slate-900 hover:bg-slate-50"
                        >
                            More info
                        </NuxtLink>
                        <button
                            type="button"
                            class="rounded-md bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-800"
                            :aria-pressed="selection.dataset?.id === dataset.study_accession"
                            @click="selection.dataset?.id === dataset.study_accession ? unselectDataset() : selectDataset(dataset)"
                        >
                            {{ selection.dataset?.id === dataset.study_accession ? 'Unselect dataset' : 'Use the data' }}
                        </button>
                    </div>
                </article>
            </div>
            <p v-else class="my-4 text-slate-600">No matching ENA studies were found.</p>
        </section>
        <SelectedItemsPanel class="self-start" />
    </div>
</template>