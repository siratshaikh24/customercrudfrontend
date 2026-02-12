import { useMemo, useState } from 'react'
import api, { getErrorMessage } from '../api/axiosConfig'

export default function UpdateCustomer() {
  const [searchId, setSearchId] = useState('')
  const [loadingSearch, setLoadingSearch] = useState(false)
  const [loadingSave, setLoadingSave] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  const [customer, setCustomer] = useState(null)
  const [form, setForm] = useState({
    id: '',
    name: '',
    mob: '',
    address: '',
    total: '',
  })

  const canSave = useMemo(() => {
    return Boolean(form.id) && !loadingSave
  }, [form.id, loadingSave])

  function onFieldChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  async function onSearch(e) {
    e.preventDefault()
    setSuccess('')
    setError('')
    setCustomer(null)

    if (!searchId.trim()) {
      setError('Please enter a customer ID to search.')
      return
    }

    setLoadingSearch(true)
    try {
      // backend: POST /search/{id}
      const res = await api.post(`/search/${encodeURIComponent(searchId.trim())}`)
      const data = res.data
      if (!data) {
        setError('Customer not found.')
        return
      }
      setCustomer(data)
      setForm({
        id: String(data?.id ?? searchId.trim()),
        name: String(data?.name ?? ''),
        mob: String(data?.mob ?? ''),
        address: String(data?.address ?? ''),
        total: String(data?.total ?? ''),
      })
      setSuccess('Customer loaded. You can edit and save changes.')
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to search customer.'))
    } finally {
      setLoadingSearch(false)
    }
  }

  async function onSave(e) {
    e.preventDefault()
    setSuccess('')
    setError('')

    const id = form.id?.trim()
    if (!id) {
      setError('Customer ID is missing. Search a customer first.')
      return
    }

    setLoadingSave(true)
    try {
      const payload = {
        id: Number.isNaN(Number(id)) ? id : Number(id),
        name: form.name,
        mob: form.mob,
        address: form.address,
        total:
          form.total === '' || Number.isNaN(Number(form.total))
            ? form.total
            : Number(form.total),
      }

      // backend: PUT /update/{id}
      await api.put(`/update/${encodeURIComponent(id)}`, payload)
      setSuccess('Customer updated successfully.')
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update customer.'))
    } finally {
      setLoadingSave(false)
    }
  }

  return (
    <section className="grid gap-6">
      <Header
        title="Update Customer"
        subtitle="Search by ID, then update the customer."
        badge="POST /search/{id} • PUT /update/{id}"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-900/10 bg-white/70 p-6 shadow-[0_18px_55px_-42px_rgba(15,23,42,0.45)] sm:p-8">
          <h2 className="text-sm font-extrabold text-slate-950">Step 1: Search</h2>
          <p className="mt-1 text-sm text-slate-700">
            Enter an ID and fetch customer details from the backend.
          </p>

          <form className="mt-5 grid gap-4" onSubmit={onSearch}>
            <Field
              label="Customer ID"
              name="searchId"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="e.g. 1"
            />
            <button
              type="submit"
              disabled={loadingSearch}
              className="inline-flex h-11 items-center justify-center rounded-xl bg-white px-4 text-sm font-semibold text-slate-950 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loadingSearch ? 'Searching…' : 'Search'}
            </button>
          </form>
        </div>

        <div className="rounded-3xl border border-slate-900/10 bg-white/70 p-6 shadow-[0_18px_55px_-42px_rgba(15,23,42,0.45)] sm:p-8">
          <h2 className="text-sm font-extrabold text-slate-950">Step 2: Update</h2>
          <p className="mt-1 text-sm text-slate-700">
            After searching, edit the fields below and save.
          </p>

          <form className="mt-5 grid gap-5" onSubmit={onSave}>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="ID"
                name="id"
                value={form.id}
                onChange={onFieldChange}
                disabled
              />
              <Field
                label="Name"
                name="name"
                value={form.name}
                onChange={onFieldChange}
              />
              <Field
                label="Mobile"
                name="mob"
                value={form.mob}
                onChange={onFieldChange}
              />
              <Field
                label="Total"
                name="total"
                value={form.total}
                onChange={onFieldChange}
              />
              <Field
                label="Address"
                name="address"
                value={form.address}
                onChange={onFieldChange}
                className="sm:col-span-2"
              />
            </div>

            <button
              type="submit"
              disabled={!canSave}
              className="inline-flex h-11 items-center justify-center rounded-xl bg-white px-4 text-sm font-semibold text-slate-950 transition hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loadingSave ? 'Saving…' : 'Save Changes'}
            </button>

            {!customer ? (
              <p className="text-sm text-slate-600">
                Search a customer to enable updating.
              </p>
            ) : null}
          </form>
        </div>
      </div>

      {success ? <Alert kind="success" title="Status" message={success} /> : null}
      {error ? <Alert kind="error" title="Error" message={String(error)} /> : null}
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

function Field({ label, className = '', disabled, ...props }) {
  return (
    <label className={['grid gap-2', className].join(' ')}>
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-700">
        {label}
      </span>
      <input
        {...props}
        disabled={disabled}
        className={[
          'h-11 w-full rounded-xl border border-slate-900/10 bg-white/70 px-4 text-sm text-slate-950 placeholder:text-slate-500 outline-none ring-0 transition focus:border-slate-900/25 focus:bg-white',
          disabled ? 'cursor-not-allowed opacity-70' : '',
        ].join(' ')}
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

