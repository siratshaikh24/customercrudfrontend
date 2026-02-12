import { useEffect, useState } from 'react'
import api, { getErrorMessage } from '../api/axiosConfig'

export default function Welcome() {
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function load() {
      setLoading(true)
      setError('')
      try {
        const res = await api.get('/')
        if (!active) return
        setMessage(typeof res.data === 'string' ? res.data : JSON.stringify(res.data))
      } catch (e) {
        if (!active) return
        setError(getErrorMessage(e, 'Failed to load welcome message.'))
      } finally {
        if (active) setLoading(false)
      }
    }

    load()
    return () => {
      active = false
    }
  }, [])

  return (
    <section className="grid gap-6">
      <div className="rounded-3xl border border-slate-900/10 bg-white/70 p-6 shadow-[0_18px_55px_-32px_rgba(15,23,42,0.55)] sm:p-10">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              Welcome
            </h1>
            <span className="rounded-full border border-slate-900/10 bg-white/60 px-3 py-1 text-xs font-semibold text-slate-700">
              GET /
            </span>
          </div>

          <p className="max-w-2xl text-sm leading-relaxed text-slate-700">
            This app talks to your backend using Axios. The server root endpoint
            returns a simple welcome string.
          </p>

          <div className="mt-2 rounded-2xl border border-slate-900/10 bg-white/60 p-5">
            {loading ? (
              <p className="text-sm text-slate-700">Loading welcome message…</p>
            ) : error ? (
              <div className="grid gap-2">
                <p className="text-sm font-extrabold text-rose-700">Error</p>
                <pre className="whitespace-pre-wrap break-words rounded-xl border border-rose-900/10 bg-rose-50 px-4 py-3 text-xs leading-relaxed text-rose-900">
                  {String(error)}
                </pre>
              </div>
            ) : (
              <div className="grid gap-2">
                <p className="text-sm text-slate-600">Server says:</p>
                <p className="text-lg font-extrabold text-slate-950">{message}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card title="Add a customer" body="Create a new customer via POST /add." />
        <Card
          title="Display customers"
          body="Fetch all customers via GET /display."
        />
        <Card
          title="Search / Update / Delete"
          body="Use the pages above to manage customers by ID and more."
        />
      </div>
    </section>
  )
}

function Card({ title, body }) {
  return (
    <div className="rounded-3xl border border-slate-900/10 bg-white/65 p-6 shadow-[0_18px_55px_-42px_rgba(15,23,42,0.45)]">
      <p className="text-sm font-extrabold text-slate-950">{title}</p>
      <p className="mt-2 text-sm text-slate-700">{body}</p>
    </div>
  )
}

