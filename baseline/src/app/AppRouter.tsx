import { Navigate, Route, Routes } from 'react-router'
import { AnalyticsContainer } from '../features/analytics'
import { ExperimentsContainer } from '../features/experiments'
import { KnowledgeBaseContainer } from '../features/knowledge-base'
import { Layout } from './Layout'

export function AppRouter() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="knowledge-base" element={<KnowledgeBaseContainer />} />
        <Route path="dashboard" element={<AnalyticsContainer />} />
        <Route path="experiments" element={<ExperimentsContainer />} />
        <Route path="*" element={<Navigate to="/knowledge-base" replace />} />
      </Route>
    </Routes>
  )
}
