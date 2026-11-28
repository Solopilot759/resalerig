import { CircleAlert } from 'lucide-react'

const Error = ({ id, error }) => error && <p className="field-error" id={`${id}-error`}><CircleAlert size={14} />{error}</p>

export function Field({ id, label, optional, help, error, children }) {
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>{label}{optional && <span className="optional"> (optional)</span>}</label>
      {children}
      {help && !error && <p className="field-help" id={`${id}-help`}>{help}</p>}
      <Error id={id} error={error} />
    </div>
  )
}

export function SelectField({ id, value, onChange, options, placeholder, error, disabled, ...field }) {
  return (
    <Field id={id} error={error} {...field}>
      <select id={id} className="input" value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : field.help ? `${id}-help` : undefined}>
        <option value="">{placeholder}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </Field>
  )
}

/** Radio group drawn as buttons ("segmented") or as cards with a short description. */
export function RadioField({ id, label, value, onChange, options, error, help, variant = 'segmented', isDisabled }) {
  return (
    <fieldset className={`field${error ? ' has-error' : ''}`} id={id} aria-describedby={error ? `${id}-error` : undefined}>
      <legend>{label}</legend>
      <div className={`choices choices-${variant}`}>
        {options.map((o) => (
          <label key={o.value} className="choice">
            <input type="radio" name={id} value={o.value} checked={value === o.value} disabled={isDisabled?.(o.value)} onChange={() => onChange(o.value)} />
            <span>
              <strong>{o.label}</strong>
              {o.hint && <small>{o.hint}</small>}
            </span>
          </label>
        ))}
      </div>
      {help && !error && <p className="field-help">{help}</p>}
      <Error id={id} error={error} />
    </fieldset>
  )
}
