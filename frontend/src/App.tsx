import { Routes, Route, Navigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { useEffect } from 'react'
import Layout from '@/components/layout/Layout'
import Landing from '@/pages/Landing'
import Login from '@/pages/Login'
import Register from '@/pages/Register'
import Dashboard from '@/pages/Dashboard'
import Agent from '@/pages/Agent'
import Copilot from '@/pages/Copilot'
import Markets from '@/pages/Markets'
import Positions from '@/pages/Positions'
import Intelligence from '@/pages/Intelligence'
import Settings from '@/pages/Settings'
import { useAppStore } from '@/stores/appStore'
import { useAuthStore } from '@/stores/authStore'

export default function App() {
  const { theme } = useAppStore()
  const { isAuthenticated } = useAuthStore()

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'light') {
      root.classList.add('light')
      root.classList.remove('dark')
    } else {
      root.classList.remove('light')
      root.classList.add('dark')
    }
  }, [theme])

  return (
    <AnimatePresence mode="wait">
      <Routes>
        {/* Always public */}
        <Route path="/landing" element={<Landing />} />
        <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />} />
        <Route path="/register" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />} />

        {/* Protected app */}
        {isAuthenticated ? (
          <Route element={<Layout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard"    element={<Dashboard />} />
            <Route path="/agent"        element={<Agent />} />
            <Route path="/copilot"      element={<Copilot />} />
            <Route path="/markets"      element={<Markets />} />
            <Route path="/positions"    element={<Positions />} />
            <Route path="/intelligence" element={<Intelligence />} />
            <Route path="/settings"     element={<Settings />} />
          </Route>
        ) : null}

        {/* Catch-all: send unauthenticated to landing, authenticated to dashboard */}
        <Route path="*" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Landing />} />
      </Routes>
    </AnimatePresence>
  )
}
