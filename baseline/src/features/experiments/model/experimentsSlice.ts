import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { RootState } from '../../../app/store'
import { selectDocuments, selectDocumentStatus } from '../../knowledge-base/state'
import type { ExperimentsApi } from '../api/experimentsApi'
import { validateConfig, type Experiment, type ExperimentConfig } from './experiment'

interface ExperimentsState {
  history: Experiment[]
  status: 'idle' | 'pending' | 'succeeded' | 'failed'
  error: string | null
  failedConfig: ExperimentConfig | null
}

const initialState: ExperimentsState = {
  history: [], status: 'idle', error: null, failedConfig: null,
}

export const runExperiment = createAsyncThunk<
  Experiment,
  { config: ExperimentConfig; simulateFailure?: boolean },
  { state: RootState; extra: { experimentsApi: ExperimentsApi } }
>(
  'experiments/run',
  async ({ config, simulateFailure }, { getState, extra }) => {
    const state = getState()
    if (selectDocumentStatus(state) !== 'succeeded') throw new Error('Load the knowledge base before running.')
    const documents = selectDocuments(state)
    const errors = validateConfig(config, documents)
    const message = Object.values(errors)[0]
    if (message) throw new Error(message)

    const selected = documents.filter(doc => config.documentIds.includes(doc.id))
    return extra.experimentsApi.run({ ...config, query: config.query.trim() }, selected, simulateFailure)
  },
  { condition: (_, { getState }) => getState().experiments.status !== 'pending' },
)

const slice = createSlice({
  name: 'experiments',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(runExperiment.pending, state => {
        state.status = 'pending'
        state.error = null
        state.failedConfig = null
      })
      .addCase(runExperiment.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.history.unshift(action.payload)
      })
      .addCase(runExperiment.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message ?? 'The experiment failed.'
        state.failedConfig = action.meta.arg.config
      })
  },
})

export const experimentsReducer = slice.reducer
export const selectHistory = (state: RootState): readonly Experiment[] => state.experiments.history
export const selectLatest = (state: RootState) => selectHistory(state)[0]
export const selectRunStatus = (state: RootState) => state.experiments.status
export const selectRunError = (state: RootState) => state.experiments.error
export const selectFailedConfig = (state: RootState) => state.experiments.failedConfig
