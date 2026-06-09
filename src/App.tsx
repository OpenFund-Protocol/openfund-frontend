import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { Dashboard } from '@/pages/Dashboard'
import { ProjectPage } from '@/pages/ProjectPage'
import { CreateStream } from '@/pages/CreateStream'
import { ContributorPage } from '@/pages/ContributorPage'
import { ActivityPage } from '@/pages/ActivityPage'
import { SettingsPage } from '@/pages/SettingsPage'

function AppShell() {
  return (
    <Routes>
      <Route element={<Layout title="Dashboard" subtitle="Overview of funding streams & analytics" />}>
        <Route path="/" element={<Dashboard />} />
      </Route>
      <Route element={<Layout title="Projects" subtitle="All funded open-source projects" />}>
        <Route path="/projects" element={<ProjectListRedirect />} />
        <Route path="/projects/:id" element={<ProjectPage />} />
      </Route>
      <Route element={<Layout title="Create Stream" subtitle="Configure a new funding stream" />}>
        <Route path="/create-stream" element={<CreateStream />} />
      </Route>
      <Route element={<Layout title="Earnings" subtitle="Your claimable funds and payout history" />}>
        <Route path="/contributor" element={<ContributorPage />} />
      </Route>
      <Route element={<Layout title="Activity" subtitle="On-chain event feed" />}>
        <Route path="/activity" element={<ActivityPage />} />
      </Route>
      <Route element={<Layout title="Settings" subtitle="Account and API preferences" />}>
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
    </Routes>
  )
}

function ProjectListRedirect() {
  return <ProjectPage />
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  )
}
