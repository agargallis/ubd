import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, ExternalLink, Loader2, Plus, Search } from 'lucide-react';
import { db } from './client';
import { SECTIONS, labelOf } from './sections';
import { money, date, dueLabel, dueTone } from './format';

const DUE_FIELDS = new Set(['next_due', 'expires_on', 'due_on']);

export const Logo = ({ src, name }) =>
  src ? <img src={src} alt="" className="adm-logo" loading="lazy" /> : <span className="adm-logo adm-logo--empty">{(name || '?').trim().charAt(0)}</span>;

export const Cell = ({ field, value, clientsById, row }) => {
  if (field.withLogo && row) {
    return (
      <span className="adm-named">
        <Logo src={row.logo} name={value} />
        {value}
      </span>
    );
  }
  if (value === null || value === undefined || value === '') return <span className="adm-muted">-</span>;
  switch (field.type) {
    case 'client':
      return clientsById[value]?.name ?? <span className="adm-muted">-</span>;
    case 'number':
      return <span className="adm-num">{money(value)}</span>;
    case 'date':
      return (
        <span className={DUE_FIELDS.has(field.name) ? `adm-due ${dueTone(value)}` : ''}>
          {date(value)}
          {DUE_FIELDS.has(field.name) ? <small>{dueLabel(value)}</small> : null}
        </span>
      );
    case 'bool':
      return value ? <Check className="h-4 w-4 adm-yes" /> : <span className="adm-muted">-</span>;
    case 'select':
      return <span className={`adm-chip adm-chip--${value}`}>{labelOf(field.options, value)}</span>;
    case 'url':
      return (
        <a href={value} target="_blank" rel="noopener noreferrer" className="adm-link" onClick={(e) => e.stopPropagation()}>
          {value.replace(/^https?:\/\//, '').slice(0, 48)}
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      );
    default:
      return String(value);
  }
};

// A list of one table's rows, with search and a "+" button; a click opens the edit form.
// With `filter` (e.g. { client_id }) it shows only those rows, inside a client's page.
const Section = ({ table, filter, compact = false, clients, onOpenClient, onEdit, refreshKey }) => {
  const section = SECTIONS[table];
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  const clientsById = useMemo(() => Object.fromEntries(clients.map((c) => [c.id, c])), [clients]);
  const fieldsByName = useMemo(() => Object.fromEntries(section.fields.map((f) => [f.name, f])), [section]);
  const columns = section.columns.filter((name) => !(filter && name in filter));

  const load = useCallback(async () => {
    let q = db.from(table).select('*').order(section.order[0], { ascending: section.order[1], nullsFirst: false });
    Object.entries(filter || {}).forEach(([k, v]) => {
      q = q.eq(k, v);
    });
    const { data, error: loadError } = await q;
    if (loadError) setError(loadError.message);
    else setRows(data);
  }, [table, section, filter]);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const visible = useMemo(() => {
    if (!rows) return [];
    const needle = query.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter((row) =>
      Object.entries(row).some(([k, v]) => {
        if (k === 'client_id') return clientsById[v]?.name?.toLowerCase().includes(needle);
        return typeof v === 'string' && v.toLowerCase().includes(needle);
      })
    );
  }, [rows, query, clientsById]);

  const open = (row) => {
    if (table === 'clients' && onOpenClient) onOpenClient(row);
    else onEdit({ table, record: row, preset: filter });
  };

  const total = section.fields.some((f) => f.name === 'amount')
    ? visible.reduce((sum, r) => sum + (Number(r.amount) || 0), 0)
    : null;

  return (
    <section className={`adm-section ${compact ? 'adm-section--compact' : ''}`}>
      <header className="adm-section__head">
        <h2>{section.title}</h2>
        {!compact ? (
          <div className="adm-input-icon adm-search">
            <Search className="h-4 w-4" />
            <input placeholder="Αναζήτηση" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
        ) : null}
        <button type="button" className="adm-btn adm-btn--ghost" onClick={() => onEdit({ table, record: null, preset: filter })}>
          <Plus className="h-4 w-4" /> Νέο
        </button>
      </header>

      {error ? <p className="adm-error">{error}</p> : null}
      {!rows && !error ? <Loader2 className="h-5 w-5 animate-spin adm-muted" /> : null}

      {rows && visible.length === 0 ? <p className="adm-empty">Τίποτα ακόμα.</p> : null}

      {visible.length > 0 ? (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                {columns.map((name) => (
                  <th key={name}>{fieldsByName[name]?.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => (
                <tr key={row.id} onClick={() => open(row)}>
                  {columns.map((name) => (
                    <td key={name} data-label={fieldsByName[name]?.label}>
                      <Cell field={fieldsByName[name]} value={row[name]} clientsById={clientsById} row={row} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            {total !== null && visible.length > 1 ? (
              <tfoot>
                <tr>
                  <td colSpan={columns.length}>
                    Σύνολο <strong className="adm-num">{money(total)}</strong>
                  </td>
                </tr>
              </tfoot>
            ) : null}
          </table>
        </div>
      ) : null}
    </section>
  );
};

export default Section;
