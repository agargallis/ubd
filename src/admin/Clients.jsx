import React, { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { Logo } from './Section';
import { Loading, useRows, sumOf } from './Lines';
import { money } from './format';

const GROUPS = [
  ['active', 'Ενεργοί'],
  ['paused', 'Σε παύση'],
  ['past', 'Παλιοί'],
];

// Every client as a small card: what they gave, what they owe, their phone.
const Clients = ({ clients, onOpenClient, onEdit, refreshKey }) => {
  const [query, setQuery] = useState('');
  const [payments, payErr] = useRows('payments', refreshKey, 'client_id, amount, received');
  const [contacts, conErr] = useRows('contacts', refreshKey, 'client_id, name, phone');

  const groups = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const real = clients.filter((c) => c.kind !== 'project');
    const list = needle
      ? real.filter((c) => [c.name, c.business].some((v) => v && v.toLowerCase().includes(needle)))
      : real;
    return GROUPS.map(([status, title]) => [title, list.filter((c) => c.status === status)]).filter(([, rows]) => rows.length);
  }, [clients, query]);

  if (!payments || !contacts) return <Loading error={payErr || conErr} />;

  return (
    <>
      <header className="adm-section__head">
        <h1 className="adm-title">Πελάτες</h1>
        <div className="adm-input-icon adm-search">
          <Search className="h-4 w-4" />
          <input placeholder="Αναζήτηση" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <button type="button" className="adm-btn adm-btn--ghost" onClick={() => onEdit({ table: 'clients', record: null, preset: { kind: 'client' } })}>
          <Plus className="h-4 w-4" /> Νέος πελάτης
        </button>
      </header>

      {groups.map(([title, rows]) => (
        <div key={title} className="adm-group">
          <h3 className="adm-group__head">
            {title}
            <span className="adm-group__count">{rows.length}</span>
          </h3>
          <div className="adm-cards">
            {rows.map((c) => {
              const mine = payments.filter((p) => p.client_id === c.id);
              const paid = sumOf(mine.filter((p) => p.received !== false));
              const owed = sumOf(mine.filter((p) => p.received === false));
              const phone = contacts.find((k) => k.client_id === c.id);
              return (
                <div
                  key={c.id}
                  role="button"
                  tabIndex={0}
                  className="lux-card adm-ccard"
                  onClick={() => onOpenClient(c)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onOpenClient(c)}
                >
                  <span className="adm-ccard__head">
                    <Logo src={c.logo} name={c.name} />
                    <span>
                      <strong>{c.name}</strong>
                      {c.business ? <small>{c.business}</small> : null}
                    </span>
                  </span>
                  {paid || owed || phone ? (
                    <dl className="adm-ccard__facts">
                      {paid ? (
                        <div>
                          <dt>Έδωσε</dt>
                          <dd className="adm-num">{money(paid)}</dd>
                        </div>
                      ) : null}
                      {owed ? (
                        <div>
                          <dt>Χρωστάει</dt>
                          <dd className="adm-num adm-owed">{money(owed)}</dd>
                        </div>
                      ) : null}
                      {phone ? (
                        <div>
                          <dt>Τηλέφωνο</dt>
                          <dd>
                            <a href={`tel:${phone.phone.replace(/\s+/g, '')}`} className="adm-link" onClick={(e) => e.stopPropagation()}>
                              {phone.phone}
                            </a>
                          </dd>
                        </div>
                      ) : null}
                    </dl>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </>
  );
};

export default Clients;
