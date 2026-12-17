<script setup lang="ts">
    import { computed } from 'vue'

    const BIOSPHERE_LAUNCH_INTENT_ACTION =
        'https://biosphere.france-bioinformatique.fr/kube/api/launch-intent'

    const props = defineProps<{
        launchUrl?: string
        biocondaPackage?: string | null
    }>()

    const isToolLaunchPanelOpened = useState("isToolLaunchPanelOpened")
    const quickLauncherDatasetsList = useState("quickLauncherDatasetsList", () => [])
    const launchIntentPayload = computed(() => {
        const biocondaPackage = props.biocondaPackage
        if (!biocondaPackage) return ''

        const packageSlug = biocondaPackage
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
        const name = `taxprofiling-${packageSlug || 'tool'}`
            .slice(0, 63)
            .replace(/-+$/g, '')

        return JSON.stringify({
            name,
            site: 'ifb-core-cloudbis',
            app: 'ubuntu-24.04',
            flavor: 'ifb.m4.large',
            extra_vars: { APP_ENABLE_DOCKER: 'true' },
            conda_package: biocondaPackage
        })
    })

    /****** State modifier functions ************************************************************************************** /
     * 
     * Allows to modify the states used the page or the states of the included components
     * 
     * changeQuickLauncherDatasets (function): @param dataset: Allows to add or remove a tool id in the quickLauncherDatasetsList
     * 
     *  
    */

    function displayToolLaunchPanel(event) {
        if(event.currentTarget === event.target) {
            isToolLaunchPanelOpened.value = true
        }
    }

    function changeQuickLauncherDatasetsList(dataset) {
        const index = quickLauncherDatasetsList.value.findIndex(item => item.id === dataset.id);
        if (index !== -1) {
            quickLauncherDatasetsList.value.splice(index, 1);
        } else {
            quickLauncherDatasetsList.value.push(dataset)
        }
        console.log(quickLauncherDatasetsList.value)
    }

</script>

<template>
    <div class="w-full">
        <h2 class="text-xl text-slate-900 font-bold">Quick launch</h2>
        <p class="my-4 text-slate-600 text-md line-clamp-4">
            Select datasets to review before requesting an instance of this tool.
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
        <form
            v-if="props.biocondaPackage"
            method="post"
            :action="BIOSPHERE_LAUNCH_INTENT_ACTION"
            class="mt-4"
        >
            <input type="hidden" name="payload" :value="launchIntentPayload" />
            <p class="mb-2 text-sm text-slate-600">
                Continue to Biosphere to request a tool instance. Sign-in may be required; selected datasets are not sent.
            </p>
            <button
                type="submit"
                class="px-4 py-2 w-full block text-center bg-slate-900 hover:bg-slate-800 text-white text-sm rounded-md"
            >
                Continue to Biosphere
            </button>
        </form>
        <a
            v-else-if="props.launchUrl"
            :href="launchUrl"
            class="px-4 py-2 w-full block text-center bg-slate-900 hover:bg-slate-800 text-white text-sm rounded-md"
        >
            Launch the tool
        </a>
        <button
            v-else
            @click="displayToolLaunchPanel"
            class="px-4 py-2 w-full bg-slate-900 hover:bg-slate-800 text-white text-sm rounded-md"
        >
            Launch the tool
        </button>
    </div>
</template>