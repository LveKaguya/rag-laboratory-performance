import { configureStore } from '@reduxjs/toolkit'
import { knowledgeReducer, type DocumentsApi } from '../features/knowledge-base/state'
import { experimentsReducer, type ExperimentsApi } from '../features/experiments/state'
import { createMockExperimentsApi } from '../mocks/experimentsApi'
import { createMockDocumentsApi } from '../mocks/documentsApi'
import { loadPostgresDocuments } from '../mocks/postgresDocuments'

export function createAppStore(
  documentsApi: DocumentsApi = createMockDocumentsApi(loadPostgresDocuments),
  experimentsApi: ExperimentsApi = createMockExperimentsApi(),
) {
  return configureStore({
    reducer: { knowledgeBase: knowledgeReducer, experiments: experimentsReducer },
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware({ thunk: { extraArgument: { documentsApi, experimentsApi } } }),
  })
}

export const store = createAppStore()
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
