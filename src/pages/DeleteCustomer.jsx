import { useState } from 'react'
import api, { getErrorMessage } from '../api/axiosConfig'

export default function DeleteCustomer() {
  const [id, setId] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  async function onDelete(e) {
    e.preventDefault()
    setSuccess('')
    setError('')

    const trimmed = id.trim()
    if (!trimmed) {
      setError('Please enter a customer ID to delete.')
      return
    }

    setLoading(true)
    try {
      // backend: DELETE /delete/{id}
      await api.delete(`/delete/${encodeURIComponent(trimmed)}`)
      setSuccess(`Customer ${trimmed} deleted successfully.`)
      setId('')
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete customer.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="grid gap-6">
      <Header
        title="Delete Customer"
        subtitle="Delete a customer record by ID."
        badge="DELETE /delete/{id}"
      />

      <div className="rounded-3xl border border-slate-900/10 bg-white/70 p-6 shadow-[0_18px_55px_-42px_rgba(15,23,42,0.45)] sm:p-8">
        <form className="grid gap-4" onSubmit={onDelete}>
          <Field
            label="Customer ID"
            name="id"
            value={id}
            onChange={(e) => setId(e.target.value)}
            placeholder="e.g. 1"
          />

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 items-center justify-center rounded-xl bg-rose-300 px-4 text-sm font-semibold text-slate-950 transition hover:bg-rose-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Deleting…' : 'Delete'}
            </button>
            <p className="text-sm text-slate-400">
              Tip: double-check the ID before deleting.
            </p>
          </div>

          {success ? <Alert kind="success" title="Success" message={success} /> : null}
          {error ? <Alert kind="error" title="Error" message={String(error)} /> : null}
        </form>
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
        className="h-11 w-full rounded-xl border border-slate-900/10 bg-white/70 px-4 text-sm text-slate-950 placeholder:text-slate-500 outline-none ring-0 transition focus:border-rose-900/20 focus:bg-white"
      />
    </label>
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

