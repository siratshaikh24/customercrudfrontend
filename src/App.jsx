import { Navigate, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'

import Welcome from './pages/Welcome.jsx'
import AddCustomer from './pages/AddCustomer.jsx'
import DisplayCustomers from './pages/DisplayCustomers.jsx'
import UpdateCustomer from './pages/UpdateCustomer.jsx'
import DeleteCustomer from './pages/DeleteCustomer.jsx'
import SearchCustomer from './pages/SearchCustomer.jsx'

export default function App() {
  return (
    <div className="min-h-dvh bg-[#fbf7ef]">
      {/* background atmosphere */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(900px_520px_at_15%_0%,rgba(245,158,11,0.22),transparent_60%),radial-gradient(800px_520px_at_90%_10%,rgba(14,165,233,0.14),transparent_60%),radial-gradient(900px_540px_at_40%_105%,rgba(16,185,129,0.14),transparent_65%)]" />
        <div className="absolute inset-0 opacity-[0.10] [background-image:linear-gradient(to_right,rgba(15,23,42,0.14)_1px,transparent_1px),linear-gradient(to_bottom,rgba(15,23,42,0.12)_1px,transparent_1px)] [background-size:30px_30px]" />
        <div className="absolute inset-0 opacity-[0.07] [background-image:radial-gradient(rgba(15,23,42,0.8)_0.7px,transparent_0.7px)] [background-size:18px_18px]" />
      </div>

      <Navbar />

      <main className="mx-auto w-full max-w-6xl px-4 pb-14 pt-6 sm:px-6">
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route path="/add" element={<AddCustomer />} />
          <Route path="/display" element={<DisplayCustomers />} />
          <Route path="/update" element={<UpdateCustomer />} />
          <Route path="/delete" element={<DeleteCustomer />} />
          <Route path="/search" element={<SearchCustomer />} />
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route
            path="*"
            element={
              <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-8 shadow-[0_18px_55px_-32px_rgba(15,23,42,0.55)]">
                <p className="text-sm text-slate-700">Page not found.</p>
              </div>
            }
          />
        </Routes>
      </main>
    </div>
  )
}
