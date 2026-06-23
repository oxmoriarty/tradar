import { Routes, Route, Navigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Layout from '@/components/layout/Layout'
import Dashboard from '@/pages/Dashboard'
import Agent from '@/pages/Agent'
import Markets from '@/pages/Markets'
import Positions from '@/pages/Positions'
import Intelligence from '@/pages/Intelligence'
import Settings from '@/pages/Settings'
import Onboarding from '@/pages/Onboarding'
import { useAppStore } from '@/stores/appStore'

export default function App() {
  const { isOnboarded } = useAppStore()

  return (
    <AnimatePresence mode="wait">
      <Routes>
        {!isOnboarded ? (
          <Route path="*" element={<Onboarding />} />
        ) : (
          <Route element={<Layout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/agent" element={<Agent />} />
            <Route path="/markets" element={<Markets />} />
            <Route path="/positions" element={<Positions />} />
            <Route path="/intelligence" element={<Intelligence />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        )}
      </Routes>
    </AnimatePresence>
  )
}
