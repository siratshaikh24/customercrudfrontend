import { useMemo, useState } from 'react'
import api, { getErrorMessage } from '../api/axiosConfig'

const modes = [
  { id: 'id', label: 'By ID', placeholder: 'e.g. 1' },
  { id: 'name', label: 'By Name', placeholder: 'e.g. Sirat' },
  { id: 'mob', label: 'By Mobile', placeholder: 'e.g. 9876543210' },
  { id: 'address', label: 'By Address', placeholder: 'e.g. Mumbai' },
]

export default function SearchCustomer() {
  const [mode, setMode] = useState('id')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [info, setInfo] = useState('')
  const [error, setError] = useState('')
  const [results, setResults] = useState([])

  const currentMode = useMemo(
    () => modes.find((m) => m.id === mode) ?? modes[0],
    [mode],
  )

  async function onSearch(e) {
    e.preventDefault()
    setInfo('')
    setError('')
    setResults([])

    const q = query.trim()
    if (!q) {
      setError('Please enter a value to search.')
      return
    }

    setLoading(true)
    try {
      let res
      if (mode === 'id') res = await api.post(`/search/${encodeURIComponent(q)}`)
      if (mode === 'mob') res = await api.post(`/search/mob/${encodeURIComponent(q)}`)
      if (mode === 'name') res = await api.post(`/search/name/${encodeURIComponent(q)}`)
      if (mode === 'address')
        res = await api.post(`/search/address/${encodeURIComponent(q)}`)

      const data = res?.data
      const normalized = Array.isArray(data) ? data : data ? [data] : []
      setResults(normalized)
      if (normalized.length === 0) setError('No customers found.')
    } catch (err) {
      const status = err?.response?.status

      // If backend doesn’t have these endpoints (404), fallback to /display and filter locally.
      if ((mode === 'name' || mode === 'address') && status === 404) {
        try {
          const displayRes = await api.get('/display')
          const list = Array.isArray(displayRes?.data) ? displayRes.data : []
          const needle = q.toLowerCase()
          const filtered =
            mode === 'name'
              ? list.filter((c) =>
                  String(c?.name ?? '').toLowerCase().includes(needle),
                )
              : list.filter((c) =>
                  String(c?.address ?? '').toLowerCase().includes(needle),
                )

          setResults(filtered)
          setInfo(
            `Your backend returned 404 for /search/${mode}/… so the app searched locally using GET /display.`,
          )
          if (filtered.length === 0) setError('No customers found.')
        } catch (e2) {
          setError(getErrorMessage(e2, 'Search failed.'))
        }
      } else {
        setError(getErrorMessage(err, 'Search failed.'))
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="grid gap-6">
      <Header
        title="Search Customer"
        subtitle="Search by ID, name, mobile, or address."
        badge="POST /search/*"
      />

      <div className="rounded-3xl border border-slate-900/10 bg-white/70 p-6 shadow-[0_18px_55px_-42px_rgba(15,23,42,0.45)] sm:p-8">
        <form className="grid gap-5" onSubmit={onSearch}>
          <div className="grid gap-5 md:grid-cols-[220px_1fr]">
            <label className="grid gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                Search mode
              </span>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-900/10 bg-white/70 px-4 text-sm text-slate-950 outline-none transition focus:border-slate-900/25 focus:bg-white"
              >
                {modes.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>

            <Field
              label="Search value"
              name="query"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={currentMode.placeholder}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 items-center justify-center rounded-xl bg-white px-4 text-sm font-semibold text-slate-950 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Searching…' : 'Search'}
            </button>
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setResults([])
                setError('')
              }}
              className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-900/10 bg-white/60 px-4 text-sm font-semibold text-slate-950 transition hover:bg-white"
            >
              Clear
            </button>
          </div>

          {info ? <Alert kind="success" title="Info" message={String(info)} /> : null}
          {error ? <Alert kind="error" title="Status" message={String(error)} /> : null}
        </form>
      </div>

      <div className="rounded-3xl border border-slate-900/10 bg-white/70 p-6 shadow-[0_18px_55px_-42px_rgba(15,23,42,0.45)] sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-sm font-extrabold text-slate-950">Results</h2>
          <p className="text-xs text-slate-600">
            {loading ? 'Loading…' : `${results.length} found`}
          </p>
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-900/10">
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
                {results.length === 0 ? (
                  <tr>
                    <td className="px-5 py-6 text-slate-700" colSpan={5}>
                      No results yet.
                    </td>
                  </tr>
                ) : (
                  results.map((c) => (
                    <tr key={c?.id ?? Math.random()} className="hover:bg-slate-950/[0.02]">
                      <Td className="font-extrabold text-slate-950">{c?.id}</Td>
                      <Td>{c?.name}</Td>
                      <Td>{c?.mob}</Td>
                      <Td className="max-w-[28rem] truncate">{c?.address}</Td>
                      <Td className="text-right tabular-nums">{c?.total ?? ''}</Td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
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

function Field({ label, className = '', ...props }) {
  return (
    <label className={['grid gap-2', className].join(' ')}>
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-700">
        {label}
      </span>
      <input
        {...props}
        className="h-11 w-full rounded-xl border border-slate-900/10 bg-white/70 px-4 text-sm text-slate-950 placeholder:text-slate-500 outline-none ring-0 transition focus:border-slate-900/25 focus:bg-white"
      />
    </label>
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

