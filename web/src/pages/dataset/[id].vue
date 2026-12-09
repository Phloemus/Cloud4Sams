<script setup lang="ts">
    import { computed } from 'vue'
    import { useRoute } from 'vue-router'

    import ActionButton from "../../components/ActionButton.vue"

    const route = useRoute()
    const accession = computed(() => {
        const parameter = route.params.id
        return Array.isArray(parameter) ? parameter[0] ?? '' : parameter ?? ''
    })
    const { data: dataset, pending, error } = await useEnaStudy(accession)
    const enaBrowserUrl = computed(() =>
        dataset.value
            ? `https://www.ebi.ac.uk/ena/browser/view/${encodeURIComponent(dataset.value.study_accession)}`
            : ''
    )
</script>

<template>
    <div v-if="pending" class="my-8 text-slate-600" role="status">Loading ENA study…</div>
    <div v-else-if="error" class="my-8 text-red-700" role="alert">
        Unable to load this ENA study. Please try again later.
    </div>
    <div v-else-if="!dataset" class="my-8 text-slate-600" role="status">
        ENA study not found for accession {{ accession }}.
    </div>
    <div v-else>
        <div class="flex justify-between items-start">
            <div>
                <h1 class="mb-1 text-2xl text-slate-900 font-bold">{{ dataset.study_title }}</h1>
                <div v-if="dataset.center_name" class="flex gap-2">
                    <span class="text-md text-slate-600">Center: {{ dataset.center_name }}</span>
                </div>
                <div class="mt-4 flex gap-2">
                    <span
                        v-if="dataset.first_public"
                        class="px-4 py-1 bg-teal-200 text-teal-500 hover:underline rounded-sm"
                    >public</span>
                    <span
                        v-if="dataset.study_type"
                        class="px-4 py-1 bg-sky-200 text-sky-500 hover:underline rounded-sm"
                    >{{ dataset.study_type }}</span>
                </div>
            </div>
            <NuxtLink
                class="px-4 py-1 bg-sky-200 text-sky-500 hover:underline rounded-sm"
                :to="enaBrowserUrl"
                target="_blank"
                rel="noopener noreferrer"
            >
                {{ dataset.study_accession }}
            </NuxtLink>
        </div>
        <div>
            <p class="my-8 text-lg text-slate-700 line-clamp-6">{{ dataset.study_description }}</p>
        </div>
        <div class="mt-8 flex gap-6">
            <div>
                <h2 class="text-xl text-slate-900 font-bold">Datasource</h2>
                <div class="my-4">
                    <div class="p-6 bg-slate-50 hover:bg-slate-100 rounded-md cursor-pointer">
                        <h3 class="text-slate-900 text-lg font-semibold">European Nucleotide Archive (ENA)</h3>
                        <p class="my-4 text-slate-800">
                            ENA provides access to nucleotide sequencing data and associated study metadata.
                        </p>
                        <NuxtLink
                            to="https://www.ebi.ac.uk/ena/browser/"
                            class="text-sky-500 font-semibold hover:underline"
                        >https://www.ebi.ac.uk/ena/browser/</NuxtLink>
                    </div>
                </div>
            </div>
            <div class="w-3/5">
                <h2 class="text-xl text-slate-900 font-bold">Use the dataset</h2>
                <div class="my-4 p-4 border-2 border-slate-100 rounded-md cursor-pointer">
                    <span
                        v-if="dataset.first_public"
                        class="px-4 py-1 bg-teal-200 text-teal-500 hover:underline rounded-sm"
                    >public</span>
                    <p class="my-4 text-slate-800">
                        The data of this project can be analysed using a tool in the biosphere.
                    </p>
                    <div class="flex justify-end">
                        <ActionButton
                            content="Choose a tool"
                            @click=""
                        >
                        </ActionButton>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
