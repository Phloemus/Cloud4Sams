<script setup lang="ts">
    import { computed, watch } from 'vue'
    import { createBiosphereLaunchPayload } from '~/composables/buildCatalog'
    import { useCatalogSelection } from '~/composables/useCatalogSelection'

    const BIOSPHERE_LAUNCH_INTENT_ACTION =
        'https://biosphere.france-bioinformatique.fr/kube/api/launch-intent'
    const MISSING_PACKAGE_MESSAGE = 'Pas de package Bioconda trouvé.'

    const props = defineProps<{
        biocondaPackage?: string | null
    }>()

    const quickLauncherDatasetsList = useState("quickLauncherDatasetsList", () => [])
    const { selection } = useCatalogSelection()
    const datasetLaunchMessage = ref('')
    watch(
        () => selection.value.dataset,
        (dataset) => {
            if (!dataset) {
                datasetLaunchMessage.value = ''
            }
        }
    )
    const biosphereLaunchPayload = computed(() =>
        createBiosphereLaunchPayload(props.biocondaPackage ?? null)
    )
    const launchIntentPayload = computed(() => biosphereLaunchPayload.value
        ? JSON.stringify(biosphereLaunchPayload.value, null, 2)
        : ''
    )

    /****** State modifier functions ************************************************************************************** /
     * 
     * Allows to modify the states used the page or the states of the included components
     * 
     * changeQuickLauncherDatasets (function): @param dataset: Allows to add or remove a tool id in the quickLauncherDatasetsList
     * 
     *  
    */

    function changeQuickLauncherDatasetsList(dataset) {
        const index = quickLauncherDatasetsList.value.findIndex(item => item.id === dataset.id);
        if (index !== -1) {
            quickLauncherDatasetsList.value.splice(index, 1);
        } else {
            quickLauncherDatasetsList.value.push(dataset)
        }

        console.log(quickLauncherDatasetsList.value)
    }

    function guardDatasetSubmission(event: SubmitEvent): void {
        if (!selection.value.dataset) {
            datasetLaunchMessage.value = ''
            return
        }

        event.preventDefault()
        datasetLaunchMessage.value =
            'Pour l’instant, il n’est pas possible de soumettre un dataset à Biosphere.'
    }

</script>

<template>
    <div class="w-full">
        <h2 class="text-xl text-slate-900 font-bold">Quick launch</h2>
        <p class="my-4 text-slate-600 text-md line-clamp-4">
            This button will send a request to Biosphere API, to ask for a new VM suited to your needs. Please note that datasets are not yet supported by Biosphere.
        </p>
        <div 
            v-for="dataset in quickLauncherDatasetsList"
            class="my-6"
        >
            <div class="my-1 px-4 py-2 bg-slate-100 text-slate-800 flex justify-between rounded-md hover:bg-slate-200">
                <span>{{ dataset.name }}</span>
                <input @click="changeQuickLauncherDatasetsList(dataset)" type="checkbox" class="accent-blue-500" checked />
            </div>
        </div>
        <p v-if="!biosphereLaunchPayload" role="status" class="mt-3 text-sm text-slate-600">
            {{ MISSING_PACKAGE_MESSAGE }}
        </p>
        <form
            v-else
            method="post"
            :action="BIOSPHERE_LAUNCH_INTENT_ACTION"
            class="mt-4"
            @submit="guardDatasetSubmission"
        >
            <input type="hidden" name="payload" :value="launchIntentPayload" />
            <button
                type="submit"
                class="px-4 py-2 w-full block text-center bg-slate-900 hover:bg-slate-800 text-white text-sm rounded-md"
            >
                Submit to Biosphere
            </button>
        </form>
        <p v-if="datasetLaunchMessage" role="alert" class="mt-3 text-sm text-red-700">
            {{ datasetLaunchMessage }}
        </p>
    </div>
</template>