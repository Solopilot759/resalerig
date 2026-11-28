import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import Estimator from './pages/Estimator'
import Result from './pages/Result'
import History from './pages/History'
import EstimateDetail from './pages/EstimateDetail'
import Compare from './pages/Compare'
import Converter from './pages/Converter'
import About from './pages/About'
import MarketData from './pages/MarketData'
import NotFound from './pages/NotFound'

// The dashboard carries the charting library, so it is loaded on demand.
const Dashboard = lazy(() => import('./pages/Dashboard'))

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Suspense fallback={<p className="loading">Loading dashboard…</p>}><Dashboard /></Suspense>} />
        <Route path="estimate" element={<Estimator />} />
        <Route path="result" element={<Result />} />
        <Route path="history" element={<History />} />
        <Route path="history/:id" element={<EstimateDetail />} />
        <Route path="compare" element={<Compare />} />
        <Route path="converter" element={<Converter />} />
        <Route path="market" element={<MarketData />} />
        <Route path="about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
