<script setup lang="ts">
    import { computed, ref } from 'vue'

    const BIOSPHERE_LAUNCH_INTENT_ACTION =
        'https://biosphere.france-bioinformatique.fr/kube/api/launch-intent'
    const MISSING_PACKAGE_MESSAGE = 'Pas de package Bioconda trouvé.'

    const props = defineProps<{
        biocondaPackage?: string | null
    }>()

    const quickLauncherDatasetsList = useState("quickLauncherDatasetsList", () => [])
    const isPreviewOpen = ref(false)
    const showMissingPackageMessage = ref(false)
    const hasBiocondaPackage = computed(() =>
        typeof props.biocondaPackage === 'string' && props.biocondaPackage.trim().length > 0
    )
    const launchIntentPayload = computed(() => {
        const biocondaPackage = props.biocondaPackage
        if (!hasBiocondaPackage.value || !biocondaPackage) return ''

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
        }, null, 2)
    })

    /****** State modifier functions ************************************************************************************** /
     * 
     * Allows to modify the states used the page or the states of the included components
     * 
     * changeQuickLauncherDatasets (function): @param dataset: Allows to add or remove a tool id in the quickLauncherDatasetsList
     * 
     *  
    */

    function toggleLaunchPreview(): void {
        if (!hasBiocondaPackage.value) {
            showMissingPackageMessage.value = true
            return
        }

        showMissingPackageMessage.value = false
        isPreviewOpen.value = !isPreviewOpen.value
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
        <button
            type="button"
            :aria-expanded="isPreviewOpen"
            @click="toggleLaunchPreview"
            class="mt-4 px-4 py-2 w-full bg-slate-900 hover:bg-slate-800 text-white text-sm rounded-md"
        >
            {{ isPreviewOpen ? "Masquer l’aperçu" : "Prévisualiser le formulaire Biosphere" }}
        </button>
        <p v-if="showMissingPackageMessage" role="status" class="mt-3 text-sm text-slate-600">
            {{ MISSING_PACKAGE_MESSAGE }}
        </p>
        <form
            v-if="isPreviewOpen && hasBiocondaPackage"
            method="post"
            :action="BIOSPHERE_LAUNCH_INTENT_ACTION"
            class="mt-4"
        >
            <p class="mb-2 text-sm text-slate-600">
                Les datasets sélectionnés restent partagés ici et ne sont pas envoyés à Biosphere. Une connexion à Biosphere peut être nécessaire.
            </p>
            <h3 id="biosphere-payload-label" class="mb-2 text-sm font-semibold text-slate-800">
                Aperçu du payload envoyé à Biosphere
            </h3>
            <pre
                aria-labelledby="biosphere-payload-label"
                class="mb-4 overflow-x-auto whitespace-pre-wrap break-all rounded-md bg-slate-100 p-3 text-xs text-slate-800"
            >{{ launchIntentPayload }}</pre>
            <input type="hidden" name="payload" :value="launchIntentPayload" />
            <button
                type="submit"
                class="px-4 py-2 w-full block text-center bg-slate-900 hover:bg-slate-800 text-white text-sm rounded-md"
            >
                Soumettre à Biosphere
            </button>
        </form>
    </div>
</template>