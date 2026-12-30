import { lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { KnowledgeBaseContainer } from '../features/knowledge-base'
import { Layout } from './Layout'

const ExperimentsContainer = lazy(() => import('../features/experiments')
  .then(module => ({ default: module.ExperimentsContainer })))
const AnalyticsContainer = lazy(() => import('../features/analytics')
  .then(module => ({ default: module.AnalyticsContainer })))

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
