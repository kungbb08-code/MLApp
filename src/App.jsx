import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import { useTasks } from './hooks/useTasks';
import { useSettings } from './hooks/useSettings';
import { Navbar } from './components/layout/Navbar';
import { FilterBar } from './components/layout/FilterBar';
import { Dashboard } from './pages/Dashboard';
import { DailyTasks } from './pages/DailyTasks';
import { MonthlyCalendar } from './pages/MonthlyCalendar';
import { InformJobs } from './pages/InformJobs';
import { KanbanBoard } from './pages/KanbanBoard';
import { Settings } from './pages/Settings';
import { Icon } from './components/ui/Icon';

const getMStr = () => new Date().toISOString().split('T')[0].slice(0, 7);
const getTStr = () => new Date().toISOString().split('T')[0];

export default function App() {
  const { user, loading: authLoading } = useAuth();
  const { settings, loadingSettings } = useSettings(user);
  const { tasks, informs, loadingTasks } = useTasks(user, settings);
  
  const [gFilt, setGilt] = useState({ area: 'ทั้งหมด', project: 'ทั้งหมด', month: getMStr(), status: 'ทั้งหมด', date: getTStr() });
  const [iTab, setITab] = useState('form');

  if (authLoading || loadingSettings || loadingTasks) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="text-center text-[#0f2e4a]">
          <Icon name="loader2" className="animate-spin mx-auto mb-4" size={48} />
          <h2 className="text-lg font-bold">กำลังโหลดข้อมูล...</h2>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 text-gray-800 font-sans pb-10">
        <Navbar />
        <FilterBar tab="dashboard" iTab={iTab} gFilt={gFilt} setGilt={setGilt} settings={settings} />
        
        <main className="max-w-7xl mx-auto p-4 md:p-6">
          <Routes>
            <Route path="/" element={<Dashboard tasks={tasks} gFilt={gFilt} settings={settings} />} />
            <Route path="/daily" element={<DailyTasks tasks={tasks} gFilt={gFilt} settings={settings} user={user} />} />
            <Route path="/monthly" element={<MonthlyCalendar tasks={tasks} gFilt={gFilt} settings={settings} />} />
            <Route path="/inform" element={<InformJobs informs={informs} gFilt={gFilt} settings={settings} />} />
            <Route path="/kanban" element={<KanbanBoard tasks={tasks} gFilt={gFilt} settings={settings} user={user} />} />
            <Route path="/settings" element={<Settings settings={settings} tasks={tasks} informs={informs} />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}