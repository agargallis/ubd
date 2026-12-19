import React, { useMemo, useState } from 'react';
import { HeartHandshake, Plus, Search } from 'lucide-react';
import { Logo } from './Section';
import { Loading, useRows, useOptionalRows, sumOf } from './Lines';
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
  const [calls, callErr] = useRows('calls', refreshKey, 'client_id, phone');
  const sponsorships = useOptionalRows('sponsorships', refreshKey, 'client_id, amount, perk, active');

  const groups = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const real = clients.filter((c) => c.kind !== 'project');
    const list = needle
      ? real.filter((c) => [c.name, c.business].some((v) => v && v.toLowerCase().includes(needle)))
      : real;
    return GROUPS.map(([status, title]) => [title, list.filter((c) => c.status === status)]).filter(([, rows]) => rows.length);
  }, [clients, query]);

  if (!payments || !contacts || !calls || !sponsorships) return <Loading error={payErr || conErr || callErr} />;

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
              const sponsored = sponsorships.filter((x) => x.client_id === c.id);
              const gave = sumOf(sponsored);
              // The phone can be in "Τηλέφωνα", in "Πιθανοί πελάτες" or on the client itself.
              const phone =
                contacts.find((k) => k.client_id === c.id && k.phone)?.phone ||
                calls.find((k) => k.client_id === c.id && k.phone)?.phone ||
                c.phone ||
                '';
              return (
                <div
                  key={c.id}
                  role="button"
                  tabIndex={0}
                  className="lux-card adm-ccard"
                  onClick={() => onOpenClient(c)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onOpenClient(c)}
                >
                  {sponsored.length ? (
                    <span className="adm-ccard__sponsor">
                      <HeartHandshake className="h-3.5 w-3.5" /> Χορηγία UBD
                    </span>
                  ) : null}
                  <span className="adm-ccard__head">
                    <Logo src={c.logo} name={c.name} />
                    <span>
                      <strong>{c.name}</strong>
                      {c.business ? <small>{c.business}</small> : null}
                    </span>
                  </span>
                  <dl className="adm-ccard__facts">
                    {sponsored.length ? (
                      // A sponsored client gives nothing: UBD gives. The sponsorship takes this row.
                      <div>
                        <dt>Χορηγία UBD</dt>
                        <dd className="adm-num adm-sponsor">{gave ? money(gave) : 'Ναι'}</dd>
                      </div>
                    ) : (
                      <div>
                        <dt>Έδωσε</dt>
                        <dd className="adm-num">{paid ? money(paid) : '—'}</dd>
                      </div>
                    )}
                    <div>
                      <dt>Χρωστάει</dt>
                      <dd className={`adm-num${owed ? ' adm-owed' : ''}`}>{owed ? money(owed) : 'Όχι!'}</dd>
                    </div>
                    <div>
                      <dt>Τηλέφωνο</dt>
                      <dd>
                        {phone ? (
                          <a href={`tel:${phone.replace(/\s+/g, '')}`} className="adm-link" onClick={(e) => e.stopPropagation()}>
                            {phone}
                          </a>
                        ) : (
                          <button
                            type="button"
                            className="adm-link adm-ccard__add"
                            onClick={(e) => {
                              e.stopPropagation();
                              onEdit({ table: 'contacts', record: null, preset: { client_id: c.id } });
                            }}
                          >
                            <Plus className="h-3.5 w-3.5" /> Πρόσθεσε
                          </button>
                        )}
                      </dd>
                    </div>
                  </dl>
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
