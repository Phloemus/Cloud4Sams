<script setup>

    const { data: studies, pending, error } = await useEnaStudies()

</script>

<template>
    <div>
        <section class="mt-16">
            <h2 class="my-6 font-semibold text-slate-900 text-xl">Available metagenomics data</h2>
            <div class="grid grid-cols-3 gap-4">
                <NuxtLink
                    :to="`/dataset/${dataset.study_accession}`"
                    v-for="dataset in studies"
                    :key="dataset.study_accession"
                    class="p-4 relative bg-slate-100 rounded-md border-2 border-slate-100 hover:border-sky-500 hover:cursor-pointer"
                >
                    <h3 class="font-semibold text-md text-slate-800 truncate">{{ dataset.study_title }}</h3>
                    <div class="mt-2 flex gap-2">
                        <div class="px-2 py-1 bg-sky-200 text-sky-500 text-sm rounded-sm">Dataset</div>
                        <span
                            class="px-2 py-1 bg-purple-200 text-purple-500 text-sm hover:underline rounded-sm"
                        >
                            {{ dataset.study_accession }}
                        </span>
                    </div>
                    <p class="mt-6 mb-16 text-slate-600 text-md line-clamp-4">
                        {{ dataset.study_description }}
                    </p>
                    <div class="absolute bottom-4 flex gap-2">
                        <span class="px-4 py-2 bg-white hover:bg-slate-50 text-slate-900 text-sm border-2 border-slate-900 rounded-md">More info</span>
                        <span class="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm rounded-md">Use the data</span>
                    </div>
                </NuxtLink>
            </div>
            <p v-if="pending" class="my-4 text-slate-600" role="status">Loading ENA studies…</p>
            <p v-else-if="error" class="my-4 text-red-700" role="alert">
                Unable to load ENA studies from ENA Portal. {{ getEnaErrorDiagnostic(error) }}
            </p>
            <p v-else-if="!studies?.length" class="my-4 text-slate-600">No matching ENA studies were found.</p>
        </section>
    </div>
</template>