import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { DocumentsApi } from '../api/documentsApi'
import { cleanDraft, validateDraft, type DocumentDraft, type KnowledgeDocument } from './document'

type Request =
  | { kind: 'load'; simulateFailure?: boolean }
  | { kind: 'add'; draft: DocumentDraft }
  | { kind: 'delete'; id: string }

interface KnowledgeState {
  initialized: boolean
  documents: KnowledgeDocument[]
  status: 'idle' | 'pending' | 'succeeded' | 'failed'
  error: string | null
}

const initialState: KnowledgeState = { initialized: false, documents: [], status: 'idle', error: null }
type State = { knowledgeBase: KnowledgeState }

export const selectDocuments = (state: State) => state.knowledgeBase.documents
export const selectStatus = (state: State) => state.knowledgeBase.status
export const selectError = (state: State) => state.knowledgeBase.error

// A single writer can safely apply the response to the snapshot it started with.
export const requestDocuments = createAsyncThunk<
  KnowledgeDocument[], Request, { state: State; extra: { documentsApi: DocumentsApi } }
>(
  'knowledgeBase/request',
  async (request, { extra: { documentsApi }, getState }) => {
    const documents = selectDocuments(getState())
    switch (request.kind) {
      case 'load':
        return documentsApi.list(request.simulateFailure)
      case 'add': {
        if (Object.keys(validateDraft(request.draft)).length) throw new Error('Invalid document.')
        const document = await documentsApi.create(cleanDraft(request.draft))
        return [document, ...documents]
      }
      case 'delete':
        await documentsApi.remove(request.id)
        return documents.filter(doc => doc.id !== request.id)
    }
  },
  {
    condition: (request, { getState }) => {
      const status = selectStatus(getState())
      return status !== 'pending' && (request.kind === 'load' || getState().knowledgeBase.initialized)
    },
  },
)

const slice = createSlice({
  name: 'knowledgeBase',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(requestDocuments.pending, state => {
        state.status = 'pending'
        state.error = null
      })
      .addCase(requestDocuments.fulfilled, (state, action) => {
        state.initialized = true
        state.documents = action.payload
        state.status = 'succeeded'
      })
      .addCase(requestDocuments.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message ?? 'The document request failed.'
      })
  },
})

export const knowledgeReducer = slice.reducer
