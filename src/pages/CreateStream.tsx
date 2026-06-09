import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Trash2, AlertCircle, CheckCircle2, Info } from 'lucide-react'
import { streamsApi } from '@/lib/api'
import { useAppStore, selectIsConnected } from '@/store/useAppStore'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Input'
import { sumSplitPercentages } from '@/lib/utils'
import type { StreamSplit } from '@/types'

const CURRENCY_OPTIONS = [
  { value: 'ETH', label: 'ETH — Ether' },
  { value: 'USDC', label: 'USDC — USD Coin' },
  { value: 'DAI', label: 'DAI — Dai Stablecoin' },
]

const DURATION_OPTIONS = [
  { value: '3', label: '3 months' },
  { value: '6', label: '6 months' },
  { value: '12', label: '12 months' },
  { value: '24', label: '24 months' },
  { value: '0', label: 'Indefinite' },
]

interface FormState {
  projectId: string
  monthlyRate: string
  currency: string
  durationMonths: string
  startDate: string
  splits: StreamSplit[]
}

export function CreateStream() {
  const navigate = useNavigate()
  const isConnected = useAppStore(selectIsConnected)

  const [form, setForm] = useState<FormState>({
    projectId: '',
    monthlyRate: '',
    currency: 'ETH',
    durationMonths: '6',
    startDate: new Date().toISOString().split('T')[0],
    splits: [{ address: '', percentage: 100, label: '' }],
  })
  const [errors, setErrors] = useState<Partial<Record<keyof FormState | 'splits', string>>>({})
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  const totalPct = sumSplitPercentages(form.splits)

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const setSplitField = (index: number, key: keyof StreamSplit, value: string | number) => {
    setForm((prev) => {
      const splits = [...prev.splits]
      splits[index] = { ...splits[index], [key]: value }
      return { ...prev, splits }
    })
    setErrors((prev) => ({ ...prev, splits: undefined }))
  }

  const addSplit = () => {
    setForm((prev) => ({
      ...prev,
      splits: [...prev.splits, { address: '', percentage: 0, label: '' }],
    }))
  }

  const removeSplit = (index: number) => {
    setForm((prev) => ({
      ...prev,
      splits: prev.splits.filter((_, i) => i !== index),
    }))
  }

  const validate = (): boolean => {
    const newErrors: typeof errors = {}

    if (!form.projectId.trim()) newErrors.projectId = 'Project ID is required'
    if (!form.monthlyRate || parseFloat(form.monthlyRate) <= 0)
      newErrors.monthlyRate = 'Enter a valid monthly rate'
    if (form.splits.some((s) => !s.address.trim()))
      newErrors.splits = 'All split addresses must be filled'
    if (totalPct !== 100)
      newErrors.splits = `Split percentages must sum to 100% (currently ${totalPct}%)`

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setSubmitting(true)
    try {
      await streamsApi.create({
        projectId: form.projectId,
        monthlyRate: form.monthlyRate,
        currency: form.currency,
        splits: form.splits,
        startDate: new Date(form.startDate).toISOString(),
        durationMonths: parseInt(form.durationMonths),
        milestones: [],
      })
      setSuccess(true)
      setTimeout(() => navigate('/'), 2000)
    } catch {
      // In dev mode, simulate success
      if (import.meta.env.DEV) {
        setSuccess(true)
        setTimeout(() => navigate('/'), 2000)
      } else {
        setErrors({ projectId: 'Failed to create stream. Please try again.' })
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="size-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-4">
          <CheckCircle2 className="size-8 text-emerald-400" />
        </div>
        <h2 className="text-xl font-bold text-white">Stream Created!</h2>
        <p className="text-slate-400 mt-2 text-sm">Redirecting to dashboard…</p>
      </div>
    )
  }

  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="size-16 rounded-full bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center mb-4">
          <AlertCircle className="size-8 text-yellow-400" />
        </div>
        <h2 className="text-lg font-semibold text-white">Wallet Required</h2>
        <p className="text-slate-400 mt-2 text-sm max-w-sm">
          Connect your wallet to create a funding stream.
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Create Funding Stream</h1>
        <p className="text-sm text-slate-400 mt-1">
          Configure recurring payments to open-source contributors.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Stream basics */}
        <Card>
          <CardHeader>
            <CardTitle>Stream Details</CardTitle>
          </CardHeader>
          <div className="space-y-4">
            <Input
              label="Project ID"
              placeholder="proj-your-project-id"
              value={form.projectId}
              onChange={(e) => setField('projectId', e.target.value)}
              error={errors.projectId}
              hint="The unique identifier for the project being funded"
            />

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Monthly Rate"
                type="number"
                min="0"
                step="0.01"
                placeholder="2.5"
                value={form.monthlyRate}
                onChange={(e) => setField('monthlyRate', e.target.value)}
                error={errors.monthlyRate}
                suffix={form.currency}
              />
              <Select
                label="Currency"
                value={form.currency}
                onChange={(e) => setField('currency', e.target.value)}
                options={CURRENCY_OPTIONS}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Select
                label="Duration"
                value={form.durationMonths}
                onChange={(e) => setField('durationMonths', e.target.value)}
                options={DURATION_OPTIONS}
              />
              <Input
                label="Start Date"
                type="date"
                value={form.startDate}
                onChange={(e) => setField('startDate', e.target.value)}
              />
            </div>

            {form.monthlyRate && (
              <div className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10 text-xs text-emerald-400 flex items-start gap-2">
                <Info className="size-3.5 mt-0.5 shrink-0" />
                <span>
                  Total stream value:{' '}
                  <strong>
                    {form.durationMonths === '0'
                      ? 'indefinite'
                      : `${(parseFloat(form.monthlyRate || '0') * parseInt(form.durationMonths)).toFixed(4)} ${form.currency}`}
                  </strong>{' '}
                  over {form.durationMonths === '0' ? 'unlimited' : form.durationMonths} months
                </span>
              </div>
            )}
          </div>
        </Card>

        {/* Splits */}
        <Card>
          <CardHeader>
            <CardTitle>Split Configuration</CardTitle>
            <div className={`text-xs font-mono px-2 py-0.5 rounded-full border ${
              totalPct === 100
                ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5'
                : 'text-red-400 border-red-500/20 bg-red-500/5'
            }`}>
              {totalPct}% / 100%
            </div>
          </CardHeader>

          <div className="space-y-3">
            {form.splits.map((split, i) => (
              <div key={i} className="flex items-end gap-2">
                <div className="flex-1">
                  <Input
                    label={i === 0 ? 'Wallet Address' : undefined}
                    placeholder="0x..."
                    value={split.address}
                    onChange={(e) => setSplitField(i, 'address', e.target.value)}
                  />
                </div>
                <div className="w-28">
                  <Input
                    label={i === 0 ? 'Share %' : undefined}
                    type="number"
                    min="0"
                    max="100"
                    placeholder="0"
                    value={split.percentage === 0 ? '' : String(split.percentage)}
                    onChange={(e) => setSplitField(i, 'percentage', parseFloat(e.target.value) || 0)}
                    suffix="%"
                  />
                </div>
                <div className="w-32">
                  <Input
                    label={i === 0 ? 'Label (optional)' : undefined}
                    placeholder="e.g. Core Dev"
                    value={split.label ?? ''}
                    onChange={(e) => setSplitField(i, 'label', e.target.value)}
                  />
                </div>
                {form.splits.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSplit(i)}
                    className="p-2 mb-0.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/5 transition"
                  >
                    <Trash2 className="size-4" />
                  </button>
                )}
              </div>
            ))}

            {errors.splits && (
              <p className="text-xs text-red-400 flex items-center gap-1.5">
                <AlertCircle className="size-3.5" /> {errors.splits}
              </p>
            )}

            <Button
              type="button"
              variant="ghost"
              size="sm"
              icon={<Plus className="size-3.5" />}
              onClick={addSplit}
            >
              Add recipient
            </Button>
          </div>
        </Card>

        {/* Preview */}
        {form.monthlyRate && totalPct === 100 && (
          <Card>
            <CardHeader>
              <CardTitle>Payout Preview</CardTitle>
            </CardHeader>
            <div className="space-y-2">
              {form.splits
                .filter((s) => s.address && s.percentage > 0)
                .map((s, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <span className="text-slate-400 font-mono text-xs">
                      {s.address ? `${s.address.slice(0, 10)}…` : 'Unknown'}
                      {s.label && <span className="text-slate-500 ml-2">({s.label})</span>}
                    </span>
                    <span className="font-mono text-white">
                      {((parseFloat(form.monthlyRate) * s.percentage) / 100).toFixed(4)} {form.currency}/mo
                    </span>
                  </div>
                ))}
            </div>
          </Card>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between pt-2">
          <Button type="button" variant="ghost" onClick={() => navigate(-1)}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={submitting}
            disabled={totalPct !== 100}
          >
            Create Stream
          </Button>
        </div>
      </form>
    </div>
  )
}
