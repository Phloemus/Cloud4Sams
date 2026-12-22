import { computed, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'

import enaStudiesData from '../static/ena_studies.json'

type JsonRecord = Record<string, unknown>

export interface EnaStudy {
  study_accession: string
  study_title: string
  study_description: string
  study_type: string | null
  center_name: string | null
  first_public: string | null
  last_updated: string | null
}

const isRecord = (value: unknown): value is JsonRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const getString = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value.trim() : null

const isPrjAccession = (accession: string): boolean =>
  /^PRJ(?:NA|EB|DB)\d+$/i.test(accession)

const normalizeStudy = (value: unknown): EnaStudy | null => {
  if (!isRecord(value)) return null

  const primaryAccession = getString(value.study_accession)
  const secondaryAccession = getString(value.secondary_study_accession)
  const accession = primaryAccession && isPrjAccession(primaryAccession)
    ? primaryAccession.toUpperCase()
    : secondaryAccession && isPrjAccession(secondaryAccession)
      ? secondaryAccession.toUpperCase()
      : null

  if (!accession) return null

  return {
    study_accession: accession,
    study_title: getString(value.study_title) ?? accession,
    study_description: getString(value.description) ?? '',
    study_type: getString(value.study_type),
    center_name: getString(value.center_name),
    first_public: getString(value.first_public),
    last_updated: getString(value.last_updated)
  }
}

const loadEnaStudies = (source: unknown): EnaStudy[] => {
  const studies = isRecord(source) && Array.isArray(source.studies)
    ? source.studies
    : []
  const studiesByAccession = new Map<string, EnaStudy>()

  for (const studyRecord of studies) {
    const study = normalizeStudy(studyRecord)
    if (study && !studiesByAccession.has(study.study_accession)) {
      studiesByAccession.set(study.study_accession, study)
    }
  }

  return [...studiesByAccession.values()]
}

const normalizedStudies = loadEnaStudies(enaStudiesData)

/** Expose les études locales, filtrées et dédupliquées par accession PRJ. */
export const useEnaStudies = () => ({
  data: computed(() => normalizedStudies)
})

/** Recherche une étude dans le même jeu local que celui des listes. */
export const useEnaStudy = (accession: MaybeRefOrGetter<string>) => {
  const requestedAccession = computed(() => toValue(accession).trim().toUpperCase())

  return {
    data: computed(() => {
      const id = requestedAccession.value
      if (!isPrjAccession(id)) return null
      return normalizedStudies.find((study) => study.study_accession === id) ?? null
    })
  }
}
