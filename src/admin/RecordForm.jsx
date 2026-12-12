import React, { useState } from 'react';
import { Loader2, Trash2, X } from 'lucide-react';
import { db } from './client';
import { today } from './format';

const initialValue = (field, record, preset) => {
  if (record && record[field.name] !== undefined && record[field.name] !== null) return record[field.name];
  if (preset && preset[field.name] !== undefined) return preset[field.name];
  if (field.default === 'today') return today();
  if (field.default !== undefined) return field.default;
  return field.type === 'bool' ? false : '';
};

// Create / edit / delete one row of a section, in a modal.
const RecordForm = ({ table, section, record, preset, clients, onClose, onSaved }) => {
  const [values, setValues] = useState(() =>
    Object.fromEntries(section.fields.map((f) => [f.name, initialValue(f, record, preset)]))
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const set = (name, value) => setValues((v) => ({ ...v, [name]: value }));

  const payload = () =>
    Object.fromEntries(
      section.fields.map((f) => {
        const v = values[f.name];
        if (f.type === 'bool') return [f.name, Boolean(v)];
        if (v === '' || v === undefined) return [f.name, null];
        if (f.type === 'number') return [f.name, Number(v)];
        return [f.name, v];
      })
    );

  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    const query = record?.id ? db.from(table).update(payload()).eq('id', record.id) : db.from(table).insert(payload());
    const { error: saveError } = await query;
    setBusy(false);
    if (saveError) return setError(saveError.message);
    return onSaved();
  };

  const remove = async () => {
    if (!window.confirm('Σίγουρα διαγραφή;')) return;
    setBusy(true);
    const { error: deleteError } = await db.from(table).delete().eq('id', record.id);
    setBusy(false);
    if (deleteError) return setError(deleteError.message);
    return onSaved();
  };

  return (
    <div className="adm-modal" role="dialog" aria-modal="true" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="lux-card adm-modal__card" onSubmit={save}>
        <header className="adm-modal__head">
          <h3>{record?.id ? 'Επεξεργασία' : `Νέα εγγραφή: ${section.singular}`}</h3>
          <button type="button" className="adm-icon-btn" onClick={onClose} aria-label="Κλείσιμο">
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="adm-form adm-form--grid">
          {section.fields.map((field) => (
            <label key={field.name} className={`adm-field ${field.type === 'textarea' ? 'adm-field--wide' : ''} ${field.type === 'bool' ? 'adm-field--check' : ''}`}>
              <span>
                {field.label}
                {field.required ? ' *' : ''}
              </span>
              {field.type === 'textarea' ? (
                <textarea rows={3} value={values[field.name] ?? ''} onChange={(e) => set(field.name, e.target.value)} />
              ) : field.type === 'select' ? (
                <select value={values[field.name] ?? ''} onChange={(e) => set(field.name, e.target.value)} required={field.required}>
                  {field.options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              ) : field.type === 'client' ? (
                <select value={values[field.name] ?? ''} onChange={(e) => set(field.name, e.target.value)} required={field.required}>
                  <option value="">{field.required ? 'Διάλεξε πελάτη' : 'Κανένας'}</option>
                  <optgroup label="Πελάτες">
                    {clients
                      .filter((c) => c.kind !== 'project')
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                  </optgroup>
                  {!field.clientsOnly ? (
                    <optgroup label="Δικά μου projects">
                      {clients
                        .filter((c) => c.kind === 'project')
                        .map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                    </optgroup>
                  ) : null}
                </select>
              ) : field.type === 'bool' ? (
                <input type="checkbox" checked={Boolean(values[field.name])} onChange={(e) => set(field.name, e.target.checked)} />
              ) : (
                <input
                  type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : field.type === 'tel' ? 'tel' : 'text'}
                  step={field.type === 'number' ? '0.01' : undefined}
                  placeholder={field.placeholder}
                  value={values[field.name] ?? ''}
                  onChange={(e) => set(field.name, e.target.value)}
                  required={field.required}
                />
              )}
            </label>
          ))}
        </div>

        {error ? <p className="adm-error">{error}</p> : null}

        <footer className="adm-modal__foot">
          {record?.id ? (
            <button type="button" className="adm-btn adm-btn--danger" onClick={remove} disabled={busy}>
              <Trash2 className="h-4 w-4" /> Διαγραφή
            </button>
          ) : (
            <span />
          )}
          <button type="submit" className="adm-btn adm-btn--primary" disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Αποθήκευση
          </button>
        </footer>
      </form>
    </div>
  );
};

export default RecordForm;
