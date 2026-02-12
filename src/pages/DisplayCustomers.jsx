import { useEffect, useState } from 'react'
import api, { getErrorMessage } from '../api/axiosConfig'

const MY_RECORDS_KEY = 'customercrud.myRecords'

export default function DisplayCustomers() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [customers, setCustomers] = useState([])
  const [myCustomers, setMyCustomers] = useState([])
  const [view, setView] = useState('mine') // 'mine' | 'server'
  const [serverLoadedOnce, setServerLoadedOnce] = useState(false)

  async function load() {
    setLoading(true)
    setError('')
    try {
      const res = await api.get('/display')
      const data = res.data
      setCustomers(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load customers.'))
    } finally {
      setLoading(false)
    }
  }

  function loadMyRecords() {
    try {
      const data = JSON.parse(localStorage.getItem(MY_RECORDS_KEY) || '[]')
      setMyCustomers(Array.isArray(data) ? data : [])
    } catch {
      setMyCustomers([])
    }
  }

  useEffect(() => {
    loadMyRecords()
  }, [])

  const rows = view === 'mine' ? myCustomers : customers

  return (
    <section className="grid gap-6">
      <Header
        title="Display Customers"
        subtitle="View your saved records (this browser) or all server records."
        badge="GET /display"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-700">
          {loading ? 'Loading…' : `Showing ${rows.length} record(s)`}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-900/10 bg-white/60 p-1">
            <button
              type="button"
              onClick={() => setView('mine')}
              className={[
                'rounded-lg px-3 py-2 text-sm font-extrabold transition',
                view === 'mine'
                  ? 'bg-slate-950 text-[#fbf7ef]'
                  : 'text-slate-900 hover:bg-slate-950/5',
              ].join(' ')}
            >
              My Records
            </button>
            <button
              type="button"
              onClick={() => {
                setView('server')
                setError('')
                if (!serverLoadedOnce) {
                  setServerLoadedOnce(true)
                  load()
                }
              }}
              className={[
                'rounded-lg px-3 py-2 text-sm font-extrabold transition',
                view === 'server'
                  ? 'bg-slate-950 text-[#fbf7ef]'
                  : 'text-slate-900 hover:bg-slate-950/5',
              ].join(' ')}
            >
              Server Records
            </button>
          </div>

          {view === 'mine' ? (
            <>
              <button
                type="button"
                onClick={loadMyRecords}
                className="inline-flex items-center justify-center rounded-xl border border-slate-900/10 bg-white/60 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-white"
              >
                Refresh
              </button>
              <button
                type="button"
                onClick={() => {
                  localStorage.removeItem(MY_RECORDS_KEY)
                  setMyCustomers([])
                }}
                className="inline-flex items-center justify-center rounded-xl border border-rose-900/10 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-950 transition hover:bg-rose-100"
              >
                Clear My Records
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                setServerLoadedOnce(true)
                load()
              }}
              disabled={loading}
              className="inline-flex items-center justify-center rounded-xl border border-slate-900/10 bg-white/60 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Refreshing…' : 'Refresh'}
            </button>
          )}
        </div>
      </div>

      {error ? <Alert kind="error" title="Error" message={String(error)} /> : null}

      <div className="overflow-hidden rounded-3xl border border-slate-900/10 bg-white/70 shadow-[0_18px_55px_-42px_rgba(15,23,42,0.45)]">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-950/[0.03] text-xs uppercase tracking-wide text-slate-700">
              <tr className="border-b border-slate-900/10">
                <Th>ID</Th>
                <Th>Name</Th>
                <Th>Mobile</Th>
                <Th>Address</Th>
                <Th className="text-right">Total</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/10">
              {view === 'server' && loading ? (
                <tr>
                  <td className="px-5 py-6 text-slate-700" colSpan={5}>
                    Loading customers…
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td className="px-5 py-6 text-slate-700" colSpan={5}>
                    {view === 'mine'
                      ? 'No “My Records” yet. Add a customer first.'
                      : 'No customers found.'}
                  </td>
                </tr>
              ) : (
                rows.map((c) => (
                  <tr key={c?.id ?? Math.random()} className="hover:bg-slate-950/[0.02]">
                    <Td className="font-extrabold text-slate-950">{c?.id}</Td>
                    <Td>{c?.name}</Td>
                    <Td>{c?.mob}</Td>
                    <Td className="max-w-[28rem] truncate">{c?.address}</Td>
                    <Td className="text-right tabular-nums">
                      {c?.total ?? ''}
                    </Td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

function Header({ title, subtitle, badge }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
          {title}
        </h1>
        <span className="rounded-full border border-slate-900/10 bg-white/60 px-3 py-1 text-xs font-semibold text-slate-700">
          {badge}
        </span>
      </div>
      <p className="text-sm text-slate-700">{subtitle}</p>
    </div>
  )
}

function Th({ className = '', children }) {
  return <th className={['px-5 py-4', className].join(' ')}>{children}</th>
}

function Td({ className = '', children }) {
  return (
    <td className={['px-5 py-4 align-top text-slate-800', className].join(' ')}>
      {children}
    </td>
  )
}

function Alert({ kind, title, message }) {
  const styles =
    kind === 'success'
      ? 'border-emerald-900/10 bg-emerald-50 text-emerald-950'
      : 'border-rose-900/10 bg-rose-50 text-rose-950'

  return (
    <div className={['rounded-2xl border p-4', styles].join(' ')}>
      <p className="text-sm font-extrabold">{title}</p>
      <pre className="mt-1 whitespace-pre-wrap break-words text-xs leading-relaxed opacity-90">
        {message}
      </pre>
    </div>
  )
}

