import { computed, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'

const ENA_SEARCH_URL = 'https://www.ebi.ac.uk/ena/portal/api/search'
const STUDY_FIELDS = [
  'study_accession',
  'study_title',
  'study_description',
  'study_type',
  'center_name',
  'first_public',
  'last_updated'
].join(',')
const PAGE_SIZE = 1000
const HUMAN_MICROBIOME_QUERY =
  'study_title="*human microbiome*" OR study_description="*human microbiome*"'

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

/** Expose uniquement le statut HTTP ; les messages bruts peuvent contenir des détails techniques inutiles. */
export const getEnaErrorDiagnostic = (error: unknown): string => {
  if (isRecord(error)) {
    const status = error.statusCode ?? error.status
    if (typeof status === 'number' && Number.isInteger(status) && status > 0) {
      return `ENA Portal returned HTTP ${status}.`
    }
  }

  return 'No HTTP status is available in the application error. Inspect the server logs (SSR) or browser network details (client navigation) for the underlying cause.'
}

const getString = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value.trim() : null

const normalizeStudy = (value: unknown): EnaStudy => {
  if (!isRecord(value)) {
    throw new Error('ENA returned a study record in an unexpected format.')
  }

  const accession = getString(value.study_accession)
  if (!accession) {
    throw new Error('ENA returned a study without a study_accession.')
  }

  return {
    study_accession: accession,
    study_title: getString(value.study_title) ?? accession,
    study_description: getString(value.study_description) ?? '',
    study_type: getString(value.study_type),
    center_name: getString(value.center_name),
    first_public: getString(value.first_public),
    last_updated: getString(value.last_updated)
  }
}

const isPrjAccession = (accession: string): boolean =>
  /^PRJ(?:NA|EB|DB)\d+$/.test(accession)

const fetchStudyPage = async (
  query: string,
  offset: number
): Promise<EnaStudy[]> => {
  const response = await $fetch<unknown>(ENA_SEARCH_URL, {
    query: {
      result: 'read_study',
      query,
      fields: STUDY_FIELDS,
      format: 'json',
      limit: PAGE_SIZE,
      offset
    }
  })

  if (!Array.isArray(response)) {
    throw new Error('ENA returned an unexpected response for the study search.')
  }

  return response.map(normalizeStudy)
}

const fetchAllStudyPages = async (query: string): Promise<EnaStudy[]> => {
  const studiesByAccession = new Map<string, EnaStudy>()
  const seenAccessions = new Set<string>()

  for (let offset = 0; ; offset += PAGE_SIZE) {
    const studies = await fetchStudyPage(query, offset)
    const previousAccessionCount = seenAccessions.size

    for (const study of studies) {
      seenAccessions.add(study.study_accession)
      if (!isPrjAccession(study.study_accession)) continue
      studiesByAccession.set(study.study_accession, study)
    }

    if (studies.length < PAGE_SIZE) break
    if (seenAccessions.size === previousAccessionCount) {
      throw new Error('ENA pagination did not return any new study accessions.')
    }
  }

  return [...studiesByAccession.values()]
}

/** Charge et déduplique toutes les études ENA correspondant au terme demandé. */
export const useEnaStudies = async () =>
  await useAsyncData<EnaStudy[]>(
    'ena-human-microbiome-studies',
    () => fetchAllStudyPages(HUMAN_MICROBIOME_QUERY),
    { dedupe: 'defer' }
  )

/** Charge une étude ENA par accession PRJ, sans utiliser de snapshot local. */
export const useEnaStudy = async (
  accession: MaybeRefOrGetter<string>
) => {
  const requestedAccession = computed(() => toValue(accession).trim())

  return await useAsyncData<EnaStudy | null>(
    () => `ena-study-${requestedAccession.value || 'empty'}`,
    async () => {
      const id = requestedAccession.value
      if (!isPrjAccession(id)) return null

      const studies = await fetchStudyPage(
        `study_accession="${id}"`,
        0
      )

      return studies.find((study) => study.study_accession === id) ?? null
    },
    { dedupe: 'defer' }
  )
}
