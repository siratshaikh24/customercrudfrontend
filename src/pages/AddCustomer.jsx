import { useMemo, useState } from 'react'
import api, { getErrorMessage } from '../api/axiosConfig'

const MY_RECORDS_KEY = 'customercrud.myRecords'

const emptyForm = {

  name: '',
  mob: '',
  address: '',
  total: '',
}

export default function AddCustomer() {
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  const payload = useMemo(() => {
    return {
      ...form,
      total:
        form.total === '' || isNaN(Number(form.total))
          ? form.total
          : Number(form.total),
    }
  }, [form])

  function onChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  function saveToMyRecords(record) {
    try {
      const existing = JSON.parse(localStorage.getItem(MY_RECORDS_KEY) || '[]')
      const next = Array.isArray(existing) ? [record, ...existing] : [record]
      localStorage.setItem(MY_RECORDS_KEY, JSON.stringify(next))
      return true
    } catch {
      return false
    }
  }

  async function onSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setSuccess('')
    setError('')

    try {
      const name = form.name.trim()
      const mob = form.mob.trim()
      const address = form.address.trim()
      const total = Number(form.total)

      // Basic validation to avoid backend errors
      if (!name || !mob || !address || form.total === '') {
        setError('Please fill Name, Mobile, Address and Total.')
        return
      }
      if (!/^\d{6,15}$/.test(mob)) {
        setError('Mobile should contain only digits (6–15 length).')
        return
      }
      if (Number.isNaN(total)) {
        setError('Total must be a valid number.')
        return
      }

      const res = await api.post('/add', { name, mob, address, total })

      const created =
        res?.data && typeof res.data === 'object'
          ? res.data
          : { id: `local-${Date.now()}`, name, mob, address, total }
      saveToMyRecords(created)

      setSuccess('Customer added successfully (saved to My Records)')
      setForm(emptyForm)
    } catch (err) {
      // Backend is failing (often 400/500). Still save locally so you keep "your records".
      const name = form.name.trim()
      const mob = form.mob.trim()
      const address = form.address.trim()
      const total = Number(form.total)
      if (name && mob && address && !Number.isNaN(total)) {
        saveToMyRecords({ id: `local-${Date.now()}`, name, mob, address, total })
      }

      setError(
        `${getErrorMessage(err, 'Failed to add customer')}\n\nSaved to My Records (offline).`,
      )
    } finally {
      setLoading(false)
    }
  }

  function saveOffline() {
    setSuccess('')
    setError('')

    const name = form.name.trim()
    const mob = form.mob.trim()
    const address = form.address.trim()
    const total = Number(form.total)

    if (!name || !mob || !address || form.total === '') {
      setError('Please fill Name, Mobile, Address and Total.')
      return
    }
    if (!/^\d{6,15}$/.test(mob)) {
      setError('Mobile should contain only digits (6–15 length).')
      return
    }
    if (Number.isNaN(total)) {
      setError('Total must be a valid number.')
      return
    }

    const ok = saveToMyRecords({ id: `local-${Date.now()}`, name, mob, address, total })
    if (ok) {
      setSuccess('Saved to My Records (offline).')
      setForm(emptyForm)
    } else {
      setError('Could not save locally (browser storage blocked).')
    }
  }

  return (
    <section className="grid gap-6">
      <h1 className="text-2xl font-bold">Add Customer</h1>

      <form className="grid gap-4 max-w-md" onSubmit={onSubmit}>
        <input
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={onChange}
          className="border p-2 rounded"
        />

        <input
          name="mob"
          placeholder="Mobile"
          value={form.mob}
          onChange={onChange}
          className="border p-2 rounded"
        />

        <input
          name="address"
          placeholder="Address"
          value={form.address}
          onChange={onChange}
          className="border p-2 rounded"
        />

        <input
          name="total"
          placeholder="Total"
          value={form.total}
          onChange={onChange}
          className="border p-2 rounded"
        />

        <div className="flex gap-2">
          <button
          type="submit"
          disabled={loading}
          className="bg-black text-white p-2 rounded disabled:opacity-60"
          >
            {loading ? 'Saving…' : 'Add Customer'}
          </button>

          <button
            type="button"
            onClick={saveOffline}
            disabled={loading}
            className="border p-2 rounded disabled:opacity-60"
          >
            Save offline
          </button>
        </div>

        {success && <p className="text-green-600">{success}</p>}
        {error && (
          <pre className="text-red-600 whitespace-pre-wrap break-words text-sm">
            {error}
          </pre>
        )}
      </form>
    </section>
  )
}
