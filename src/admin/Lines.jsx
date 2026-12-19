import { useEffect, useState } from 'react';
import { Loader2, Plus } from 'lucide-react';
import { db } from './client';

// Load one table (re-runs when refreshKey changes).
export const useRows = (table, refreshKey, select = '*') => {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let alive = true;
    db.from(table)
      .select(select)
      .then(({ data, error: loadError }) => {
        if (!alive) return;
        if (loadError) setError(loadError.message);
        else setRows(data || []);
      });
    return () => {
      alive = false;
    };
  }, [table, refreshKey, select]);
  return [rows, error];
};

// For tables that may not exist yet (new SQL not run): an error just means no rows.
export const useOptionalRows = (table, refreshKey, select = '*') => {
  const [rows, error] = useRows(table, refreshKey, select);
  return error ? [] : rows;
};

export const sumOf = (rows) => (rows || []).reduce((s, r) => s + (Number(r.amount) || 0), 0);

// A titled block of simple lines, like a page of notes.
export const Block = ({ title, icon, onAdd, addLabel = 'Νέο', children, footer }) => (
  <section className="lux-card adm-block">
    <header className="adm-block__head">
      <h2>
        {icon}
        {title}
      </h2>
      {onAdd ? (
        <button type="button" className="adm-btn adm-btn--ghost" onClick={onAdd}>
          <Plus className="h-4 w-4" /> {addLabel}
        </button>
      ) : null}
    </header>
    {children}
    {footer ? <footer className="adm-block__foot">{footer}</footer> : null}
  </section>
);

export const Line = ({ lead, main, sub, side, onClick }) => (
  <div
    className={`adm-line ${onClick ? 'is-clickable' : ''}`}
    onClick={onClick}
    role={onClick ? 'button' : undefined}
    tabIndex={onClick ? 0 : undefined}
    onKeyDown={onClick ? (e) => (e.key === 'Enter' || e.key === ' ') && onClick() : undefined}
  >
    {lead}
    <div className="adm-line__main">
      <strong>{main}</strong>
      {sub ? <span>{sub}</span> : null}
    </div>
    {side !== undefined && side !== null ? <div className="adm-line__side">{side}</div> : null}
  </div>
);

export const Loading = ({ error }) =>
  error ? <p className="adm-error">{error}</p> : <Loader2 className="h-5 w-5 animate-spin adm-muted" />;

export const Empty = ({ children = 'Τίποτα ακόμα.' }) => <p className="adm-empty">{children}</p>;
