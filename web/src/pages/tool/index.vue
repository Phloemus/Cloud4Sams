<!-- <template>
  <div class="w-full text-center">

    <div class="block text-3xl font-bold text-slate-900">
      Tools
    </div>

    <div class="block mt-4 text-lg text-slate-600">
      This page is not available yet.
    </div>

    <div class="block mt-6">
      <span class="inline-block px-4 py-2 bg-slate-100 border border-slate-200 rounded-md text-slate-600">
        Coming soon
      </span>
    </div>

  </div>
</template> -->
<script setup lang="ts">
    import biotools from "../../static/biotools.json"
    import SelectedItemsPanel from '~/components/SelectedItemsPanel.vue'
    import { useCatalogSelection } from '~/composables/useCatalogSelection'

    const searchQuery = ref('')
    const { selection, selectTool, unselectTool } = useCatalogSelection()
    const filteredToolList = computed(() => {
      const query = searchQuery.value.trim().toLowerCase()
      return biotools.flat().filter(item =>
        item.biotoolsID && item.name && item.description.trim() !== '' &&
        (!query || item.name.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query))
      )
    })



</script>

<template>
    <div class="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <section class="min-w-0">
            <h1 class="my-6 font-semibold text-slate-900 text-xl">Metagenomics Tools</h1>
          <input
            v-model="searchQuery"
            type="search"
            placeholder="Search tools by name or description..."
            aria-label="Search tools by name or description"
            class="mb-6 w-full px-4 py-3 border-2 border-slate-200 rounded-md focus:border-sky-500 focus:outline-none"
          />
          <p v-if="filteredToolList.length === 0" class="py-8 text-center text-slate-600">
            No tools found matching your search.
          </p>
          <div v-else class="grid grid-cols-1 gap-4 md:grid-cols-2">
                <article
                    :key="tool.biotoolsID"
                    v-for="tool in filteredToolList"
                    class="relative rounded-md border-2 border-slate-100 bg-slate-100 p-4 hover:border-sky-500"
                >
                    <NuxtLink :to="`/tool/${encodeURIComponent(tool.biotoolsID)}`" class="hover:underline">
                      <h2 class="truncate font-semibold text-md text-slate-800">{{ tool.name }}</h2>
                    </NuxtLink>
                    <div class="mt-2 flex gap-2">
                        <span class="rounded-sm bg-sky-200 px-2 py-1 text-sm text-sky-700">Tool</span>
                    </div>
                    <p class="my-5 text-md text-slate-600 line-clamp-4">{{ tool.description }}</p>
                    <div class="flex flex-wrap gap-2">
                        <NuxtLink
                            :to="`/tool/${encodeURIComponent(tool.biotoolsID)}`"
                            class="rounded-md border-2 border-slate-900 bg-white px-4 py-2 text-sm text-slate-900 hover:bg-slate-50"
                        >
                            More info
                        </NuxtLink>
                        <button
                            type="button"
                            class="rounded-md bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-800"
                            :aria-pressed="selection.tool?.id === tool.biotoolsID"
                            @click="selection.tool?.id === tool.biotoolsID ? unselectTool() : selectTool(tool.biotoolsID, tool.name)"
                        >
                            {{ selection.tool?.id === tool.biotoolsID ? 'Unselect tool' : 'Select tool' }}
                        </button>
                    </div>
                </article>
            </div>
        </section>
        <SelectedItemsPanel class="self-start" />
    </div>
</template>