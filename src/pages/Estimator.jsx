import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Calculator, Check, RotateCcw } from 'lucide-react'
import { Field, RadioField, SelectField } from '../components/estimate/FormControls'
import PageHeader from '../components/ui/PageHeader'
import { useToast } from '../components/ui/toastContext'
import { AGES, BATTERIES, BRANDS, CONDITIONS, GENERATIONS, GRAPHICS, MODELS, PROCESSOR_BRANDS, RAM, SCREENS, STORAGE } from '../config/options'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { estimatePrice } from '../utils/estimate'
import { usesGeneration } from '../utils/specs'
import { draftStore } from '../utils/stores'
import { EMPTY_FORM, NOTES_LIMIT, REQUIRED_FIELDS, validate } from '../utils/validation'
import peek from '../assets/images/peek.webp'

const asOptions = (list) => list.map((v) => ({ value: v, label: v }))
const SECTION_FIELDS = [
  ['Laptop', ['brand']],
  ['Processor', ['processorBrand', 'processor', 'generation']],
  ['Memory and display', ['ram', 'storage', 'graphics', 'screen']],
  ['Age and condition', ['age', 'condition', 'battery']],
]

function fromInput(input) {
  const form = { ...EMPTY_FORM }
  Object.keys(form).forEach((k) => { if (typeof input?.[k] === 'string') form[k] = input[k] })
  return form
}

function newId() {
  return window.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

// Remounting on each navigation resets the form when "Estimate Laptop" is clicked again.
export default function EstimatorPage() {
  const location = useLocation()
  return <Estimator key={location.key} prefill={location.state?.prefill} />
}

function Estimator({ prefill }) {
  useDocumentTitle('Estimate Laptop')
  const navigate = useNavigate()
  const toast = useToast()
  const [form, setForm] = useState(() => fromInput(prefill))
  const [submitted, setSubmitted] = useState(false)
  const errors = submitted ? validate(form) : {}
  const liveErrors = validate(form)
  const needsGeneration = usesGeneration(form)

  const set = (key) => (value) =>
    setForm((prev) => {
      const next = { ...prev, [key]: value }
      // Clear choices that no longer make sense after a change.
      if (key === 'brand') {
        if (value === 'Apple' && prev.processorBrand === 'AMD') Object.assign(next, { processorBrand: '', processor: '', generation: '' })
        if (value !== 'Apple' && prev.processorBrand === 'Apple Silicon') Object.assign(next, { processorBrand: '', processor: '', generation: '' })
      }
      if (key === 'processorBrand') {
        Object.assign(next, { processor: '', generation: '', customGeneration: '' })
        if (value === 'Apple Silicon') next.graphics = 'integrated'
      }
      return next
    })

  const submit = (event) => {
    event.preventDefault()
    const found = validate(form)
    setSubmitted(true)
    const first = REQUIRED_FIELDS.concat('notes').find((k) => found[k])
    if (first) {
      const node = document.getElementById(first)
      const target = node?.matches('fieldset') ? node.querySelector('input:not(:disabled)') : node
      target?.focus({ preventScroll: true })
      node?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      return
    }
    const input = { ...form, modelName: form.modelName.trim(), notes: form.notes.trim() }
    if (!usesGeneration(input)) input.generation = ''
    const record = { id: newId(), createdAt: new Date().toISOString(), input, result: estimatePrice(input) }
    if (!draftStore.set(record, { keepOnFailure: true })) toast('Browser storage is unavailable. This result will not survive a refresh.', 'error')
    navigate('/result')
  }

  const applies = (field) => field !== 'generation' || needsGeneration || !form.processorBrand
  const complete = (field) => applies(field) && !liveErrors[field]
  const total = REQUIRED_FIELDS.filter(applies).length
  const done = REQUIRED_FIELDS.filter(complete).length
  const errorCount = Object.keys(errors).length

  return (
    <>
      <PageHeader title="Estimate a laptop" description="Describe the laptop as it is today. All fields are required unless marked optional." />
      <form className="estimator" onSubmit={submit} noValidate>
        <div className="estimator-fields">
          {errorCount > 0 && (
            <div className="error-summary" role="alert">
              {errorCount === 1 ? '1 field needs attention.' : `${errorCount} fields need attention.`}
            </div>
          )}

          <section className="card form-section">
            <h2>Laptop</h2>
            <div className="form-grid">
              <SelectField id="brand" label="Laptop brand" placeholder="Choose a brand" options={asOptions(BRANDS)} value={form.brand} onChange={set('brand')} error={errors.brand} />
              <Field id="modelName" label="Model name" optional help="Helps you tell saved laptops apart. Does not affect the price.">
                <input id="modelName" className="input" value={form.modelName} maxLength={60} placeholder="e.g. EliteBook 840 G6" onChange={(e) => set('modelName')(e.target.value)} />
              </Field>
            </div>
          </section>

          <section className="card form-section">
            <h2>Processor</h2>
            <RadioField id="processorBrand" label="Processor brand" options={asOptions(PROCESSOR_BRANDS)} value={form.processorBrand} onChange={set('processorBrand')} error={errors.processorBrand}
              isDisabled={(v) => (v === 'Apple Silicon' && form.brand !== '' && form.brand !== 'Apple') || (v === 'AMD' && form.brand === 'Apple')}
              help={form.brand && form.brand !== 'Apple' ? 'Apple Silicon is available for Apple laptops only.' : undefined} />
            <div className="form-grid">
              <SelectField id="processor" label="Processor model" placeholder={form.processorBrand ? 'Choose a model' : 'Choose a processor brand first'} disabled={!form.processorBrand} options={asOptions(MODELS[form.processorBrand] ?? [])} value={form.processor} onChange={set('processor')} error={errors.processor} />
              <SelectField id="generation" label="Processor generation" placeholder={needsGeneration ? 'Choose a generation' : form.processor ? 'Not applicable' : 'Choose a model first'} disabled={!needsGeneration}
                options={needsGeneration ? [{ value: 'unknown', label: 'Not sure' }, { value: 'custom', label: 'Type it in' }, ...GENERATIONS[form.processorBrand]] : []}
                value={needsGeneration ? form.generation : ''} onChange={set('generation')} error={form.generation === 'custom' ? undefined : errors.generation}
                help={form.processorBrand === 'Intel' ? 'In "i5-8350U", the 8 is the generation.' : form.processorBrand === 'AMD' ? 'In "Ryzen 5 5600U", this is the 5000 series.' : undefined} />
              {needsGeneration && form.generation === 'custom' && (
                <Field id="customGeneration" label={form.processorBrand === 'Intel' ? 'Generation number' : 'Series or model number'} error={errors.generation}>
                  <input id="customGeneration" className="input" inputMode="numeric" maxLength={4} autoFocus value={form.customGeneration} placeholder={form.processorBrand === 'Intel' ? 'e.g. 11' : 'e.g. 5600'} onChange={(e) => set('customGeneration')(e.target.value.replace(/\D/g, ''))} aria-invalid={Boolean(errors.generation)} />
                </Field>
              )}
            </div>
          </section>

          <section className="card form-section">
            <h2>Memory and display</h2>
            <RadioField id="ram" label="RAM" options={RAM} value={form.ram} onChange={set('ram')} error={errors.ram} />
            <div className="form-grid">
              <SelectField id="storage" label="Storage" placeholder="Choose storage" options={STORAGE} value={form.storage} onChange={set('storage')} error={errors.storage} />
              <SelectField id="screen" label="Screen size" placeholder="Choose a size" options={SCREENS} value={form.screen} onChange={set('screen')} error={errors.screen} />
            </div>
            <RadioField id="graphics" label="Graphics" options={GRAPHICS} value={form.graphics} onChange={set('graphics')} error={errors.graphics} isDisabled={(v) => v === 'dedicated' && form.processorBrand === 'Apple Silicon'} />
          </section>

          <section className="card form-section">
            <h2>Age and condition</h2>
            <RadioField id="age" label="Laptop age" options={AGES} value={form.age} onChange={set('age')} error={errors.age} />
            <RadioField id="condition" label="Physical condition" variant="cards" options={CONDITIONS} value={form.condition} onChange={set('condition')} error={errors.condition} />
            <RadioField id="battery" label="Battery health" variant="cards" options={BATTERIES} value={form.battery} onChange={set('battery')} error={errors.battery} />
          </section>

          <section className="card form-section">
            <h2>Additional information</h2>
            <Field id="notes" label="Notes" optional help={`${form.notes.length}/${NOTES_LIMIT} characters. For your records only.`} error={errors.notes}>
              <textarea id="notes" className="input" rows={4} maxLength={NOTES_LIMIT} value={form.notes} placeholder="Accessories included, repairs, known faults" onChange={(e) => set('notes')(e.target.value)} />
            </Field>
          </section>
        </div>

        <aside className="estimator-aside">
          <div className="card progress-card">
            <img src={peek} alt="" />
            <p className="progress-count"><strong>{done} of {total}</strong> required details added</p>
            <div className="meter meter-good" aria-hidden="true"><i style={{ width: `${(done / total) * 100}%` }} /></div>
            <ul>
              {SECTION_FIELDS.map(([name, fields]) => {
                const ok = fields.every((f) => !liveErrors[f])
                return <li key={name} className={ok ? 'done' : ''}><span>{ok && <Check size={13} strokeWidth={3} />}</span>{name}</li>
              })}
            </ul>
            <button type="submit" className="btn btn-primary btn-lg btn-block"><Calculator size={18} />Calculate estimate</button>
            <button type="button" className="btn btn-ghost-dark btn-block" onClick={() => { setForm({ ...EMPTY_FORM }); setSubmitted(false) }}><RotateCcw size={16} />Reset form</button>
          </div>
        </aside>
      </form>
    </>
  )
}
