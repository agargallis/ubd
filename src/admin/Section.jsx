import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, ExternalLink, Loader2, Plus, Search } from 'lucide-react';
import { db } from './client';
import { SECTIONS, PROVIDERS, labelOf } from './sections';
import { BRANDS } from './brands';
import { money, date, dueLabel, dueTone } from './format';

const DUE_FIELDS = new Set(['next_due', 'expires_on', 'due_on']);

export const Logo = ({ src, name }) =>
  src ? <img src={src} alt="" className="adm-logo" loading="lazy" /> : <span className="adm-logo adm-logo--empty">{(name || '?').trim().charAt(0)}</span>;

export const BrandMark = ({ name }) => {
  const brand = BRANDS[name];
  if (!brand) return <span className="adm-logo adm-logo--empty">{(name || '?').charAt(0)}</span>;
  return (
    <span className="adm-brand" style={{ '--brand': brand.color }}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={brand.path} fill="currentColor" />
      </svg>
    </span>
  );
};

const ClientName = ({ client }) =>
  client ? (
    <span className="adm-named">
      <Logo src={client.logo} name={client.name} />
      {client.name}
    </span>
  ) : (
    <span className="adm-muted">-</span>
  );

export const Cell = ({ field, value, clientsById, row }) => {
  if (field.withClientLogo && row) {
    const client = clientsById[row.client_id];
    return (
      <span className="adm-named">
        <Logo src={client?.logo} name={value} />
        {value}
      </span>
    );
  }
  if (field.brand && value) {
    return (
      <span className="adm-named">
        <BrandMark name={value} />
        {value}
      </span>
    );
  }
  if (field.withLogo && row) {
    return (
      <span className="adm-named">
        <Logo src={row.logo} name={value} />
        {value}
      </span>
    );
  }
  if (field.type === 'bool' && field.trueLabel) value = Boolean(value ?? field.default);
  if (value === null || value === undefined || value === '') return <span className="adm-muted">-</span>;
  switch (field.type) {
    case 'client':
      return <ClientName client={clientsById[value]} />;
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
      if (field.trueLabel) {
        return <span className={`adm-chip ${value ? 'adm-chip--yes' : 'adm-chip--no'}`}>{value ? field.trueLabel : field.falseLabel}</span>;
      }
      return value ? <Check className="h-4 w-4 adm-yes" /> : <span className="adm-muted">-</span>;
    case 'tel':
      return (
        <a href={`tel:${String(value).replace(/\s+/g, '')}`} className="adm-link" onClick={(e) => e.stopPropagation()}>
          {value}
        </a>
      );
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
const Section = ({ table, title, filter, compact = false, boxed = false, hideEmpty = false, clients, onOpenClient, onEdit, refreshKey }) => {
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
      q = v === null ? q.is(k, null) : q.eq(k, v);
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

  const total = !section.noTotal && section.fields.some((f) => f.name === 'amount')
    ? visible.reduce((sum, r) => sum + (Number(r.amount) || 0), 0)
    : null;

  const groupBy = !compact ? section.groupBy : null;
  const groupColumns = columns.filter((name) => name !== groupBy);
  const groups = useMemo(() => {
    if (!groupBy || visible.length === 0) return null;
    const order = PROVIDERS.map((p) => p.value);
    const map = new Map();
    visible.forEach((row) => {
      const key = row[groupBy] || 'Άλλο';
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(row);
    });
    return [...map.entries()].sort(([a], [b]) => {
      const ia = order.indexOf(a);
      const ib = order.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
  }, [groupBy, visible]);

  const renderTable = (list, cols, withTotal) => (
    <div className="adm-table-wrap">
      <table className="adm-table">
        <thead>
          <tr>
            {cols.map((name) => (
              <th key={name}>{fieldsByName[name]?.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {list.map((row) => (
            <tr key={row.id} onClick={() => open(row)}>
              {cols.map((name) => (
                <td key={name} data-label={fieldsByName[name]?.label}>
                  <Cell field={fieldsByName[name]} value={row[name]} clientsById={clientsById} row={row} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {withTotal && total !== null && list.length > 1 ? (
          <tfoot>
            <tr>
              <td colSpan={cols.length}>
                Σύνολο <strong className="adm-num">{money(total)}</strong>
              </td>
            </tr>
          </tfoot>
        ) : null}
      </table>
    </div>
  );

  if (hideEmpty && rows && rows.length === 0) return null;

  return (
    <section className={`adm-section ${compact ? 'adm-section--compact' : ''} ${boxed ? 'lux-card adm-panel' : ''}`}>
      <header className="adm-section__head">
        <h2>{title || section.title}</h2>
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

      {visible.length > 0 && !groups ? renderTable(visible, columns, true) : null}

      {groups
        ? groups.map(([name, groupRows]) => (
            <div key={name} className="adm-group">
              <h3 className="adm-group__head">
                <BrandMark name={name} />
                {name}
                <span className="adm-group__count">{groupRows.length}</span>
              </h3>
              {renderTable(groupRows, groupColumns, false)}
            </div>
          ))
        : null}
    </section>
  );
};

export default Section;
