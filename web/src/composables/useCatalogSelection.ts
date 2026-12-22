import type { EnaStudy } from '~/composables/useEnaStudies'

export interface SelectedCatalogItem {
  id: string
  name: string
}

export interface CatalogSelectionState {
  dataset: SelectedCatalogItem | null
  tool: SelectedCatalogItem | null
}

/** Partage une sélection unique de dataset et d’outil entre les routes Nuxt. */
export const useCatalogSelection = () => {
  const selection = useState<CatalogSelectionState>('catalogSelection', () => ({
    dataset: null,
    tool: null
  }))

  const selectDataset = (dataset: EnaStudy): void => {
    selection.value.dataset = {
      id: dataset.study_accession,
      name: dataset.study_title
    }
  }

  const unselectDataset = (): void => {
    selection.value.dataset = null
  }

  const selectTool = (id: string, name: string): void => {
    selection.value.tool = { id, name }
  }

  const unselectTool = (): void => {
    selection.value.tool = null
  }

  return {
    selection,
    selectDataset,
    unselectDataset,
    selectTool,
    unselectTool
  }
}
