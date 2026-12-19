import React from 'react';
import { ArrowLeft, ExternalLink, HeartHandshake, Mail, Pencil } from 'lucide-react';
import { Logo } from './Section';
import { Block, Line, Loading, Empty, useRows, useOptionalRows, sumOf } from './Lines';
import { CLIENT_STATUS, labelOf } from './sections';
import { date, money, dueLabel, dueTone } from './format';

// One client, like a page of notes: what they gave and when, what they owe,
// what we did for them, and their phones.
const ClientDetail = ({ client, onBack, onEdit, refreshKey }) => {
  const [payments, payErr] = useRows('payments', refreshKey);
  const [contacts, conErr] = useRows('contacts', refreshKey);
  const [services, svcErr] = useRows('services', refreshKey);
  const [calls, callErr] = useRows('calls', refreshKey);
  const sponsorships = useOptionalRows('sponsorships', refreshKey);
  if (!payments || !contacts || !services || !calls || !sponsorships) return <Loading error={payErr || conErr || svcErr || callErr} />;

  const mine = payments
    .filter((p) => p.client_id === client.id)
    .sort((a, b) => Number(a.received === false) - Number(b.received === false) || (b.paid_on || '').localeCompare(a.paid_on || ''));
  const phones = [
    ...contacts.filter((k) => k.client_id === client.id).map((k) => ({ ...k, table: 'contacts' })),
    ...calls
      .filter((c) => c.client_id === client.id)
      .map((c) => ({ ...c, table: 'calls', name: c.person, notes: c.reason })),
  ];
  const renewals = services.filter((s) => s.client_id === client.id && s.active !== false);
  const paid = sumOf(mine.filter((p) => p.received !== false));
  const owed = sumOf(mine.filter((p) => p.received === false));
  const preset = { client_id: client.id };
  const sponsored = sponsorships
    .filter((x) => x.client_id === client.id)
    .sort((a, b) => (b.given_on || '').localeCompare(a.given_on || ''));
  const gave = sumOf(sponsored);
  const newSponsorship = () => onEdit({ table: 'sponsorships', record: null, preset });

  return (
    <>
      <button type="button" className="adm-back" onClick={onBack}>
        <ArrowLeft className="h-4 w-4" /> Πελάτες
      </button>

      <div className="lux-card adm-client__card">
        <div>
          <h1 className="adm-named adm-client__name">
            <Logo src={client.logo} name={client.name} />
            {client.name}
          </h1>
          <div className="adm-client__contact">
            <span className={`adm-chip adm-chip--${client.status}`}>{labelOf(CLIENT_STATUS, client.status)}</span>
            {sponsored.length ? (
              <span className="adm-chip adm-chip--sponsor">
                <HeartHandshake className="h-3.5 w-3.5" /> Χορηγία UBD
              </span>
            ) : null}
            {client.business ? <span className="adm-muted">{client.business}</span> : null}
            {client.website ? (
              <a href={client.website} target="_blank" rel="noopener noreferrer" className="adm-link">
                {client.website.replace(/^https?:\/\//, '')} <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : null}
            {client.email ? (
              <a href={`mailto:${client.email}`} className="adm-link">
                <Mail className="h-3.5 w-3.5" /> {client.email}
              </a>
            ) : null}
          </div>
        </div>
        <div className="adm-client__actions">
          <button type="button" className="adm-btn adm-btn--ghost" onClick={() => onEdit({ table: 'clients', record: client })}>
            <Pencil className="h-4 w-4" /> Επεξεργασία
          </button>
          {sponsored.length ? null : (
            <button type="button" className="adm-btn adm-btn--ghost" onClick={newSponsorship}>
              <HeartHandshake className="h-4 w-4" /> Χορηγία
            </button>
          )}
        </div>
      </div>

      <div className="adm-totals adm-totals--two">
        {sponsored.length ? (
          <div className="lux-card adm-total is-sponsor">
            <span>Χορηγία UBD</span>
            <strong className="adm-num">{gave ? money(gave) : 'Ναι'}</strong>
          </div>
        ) : (
          <div className="lux-card adm-total">
            <span>Έδωσε</span>
            <strong className="adm-num">{money(paid)}</strong>
          </div>
        )}
        <div className={`lux-card adm-total ${owed ? 'is-owed' : ''}`}>
          <span>Χρωστάει</span>
          <strong className="adm-num">{money(owed)}</strong>
        </div>
      </div>

      {sponsored.length ? (
        <Block
          title="Χορηγία UBD"
          onAdd={newSponsorship}
          footer={
            gave ? (
              <>
                Έδωσα συνολικά <strong className="adm-num">{money(gave)}</strong>
              </>
            ) : null
          }
        >
          {sponsored.map((x) => (
            <Line
              key={x.id}
              main={<span className="adm-num">{Number(x.amount) ? money(x.amount) : 'Χωρίς χρήματα'}</span>}
              sub={
                [x.perk, x.includes_site ? 'Και το site από εμένα' : null, x.given_on ? date(x.given_on) : null]
                  .filter(Boolean)
                  .join(' · ') || null
              }
              side={
                <span className={`adm-chip ${x.active === false ? 'adm-chip--past' : 'adm-chip--sponsor'}`}>
                  {x.active === false ? 'Έληξε' : 'Τρέχει'}
                </span>
              }
              onClick={() => onEdit({ table: 'sponsorships', record: x })}
            />
          ))}
        </Block>
      ) : null}

      {sponsored.length && mine.length === 0 ? null : (
        <Block title="Πληρωμές" onAdd={() => onEdit({ table: 'payments', record: null, preset })} addLabel="Νέα πληρωμή">
          {mine.length === 0 ? <Empty /> : null}
          {mine.map((p) => (
            <Line
              key={p.id}
              main={<span className="adm-num">{money(p.amount)}</span>}
              sub={[p.description, p.paid_on ? date(p.paid_on) : null].filter(Boolean).join(' · ') || null}
              side={<span className={`adm-chip ${p.received === false ? 'adm-chip--no' : 'adm-chip--yes'}`}>{p.received === false ? 'Χρωστάει' : 'Πληρώθηκε'}</span>}
              onClick={() => onEdit({ table: 'payments', record: p })}
            />
          ))}
        </Block>
      )}

      {renewals.length ? (
        <Block title="Ανανεώσεις" onAdd={() => onEdit({ table: 'services', record: null, preset })}>
          {renewals.map((s) => (
            <Line
              key={s.id}
              main={s.title}
              sub={Number(s.amount) ? money(s.amount) : null}
              side={
                s.next_due ? (
                  <span className={`adm-due ${dueTone(s.next_due)}`}>
                    {date(s.next_due)}
                    <small>{dueLabel(s.next_due)}</small>
                  </span>
                ) : null
              }
              onClick={() => onEdit({ table: 'services', record: s })}
            />
          ))}
        </Block>
      ) : null}

      <Block title="Τι κάναμε" onAdd={() => onEdit({ table: 'clients', record: client })} addLabel="Γράψε">
        {client.notes ? <p className="adm-notes">{client.notes}</p> : <Empty>Δεν έχεις γράψει ακόμα.</Empty>}
      </Block>

      <Block title="Τηλέφωνα" onAdd={() => onEdit({ table: 'contacts', record: null, preset })}>
        {phones.length === 0 ? <Empty /> : null}
        {phones.map((k) => (
          <Line
            key={`${k.table}-${k.id}`}
            main={k.name || 'Τηλέφωνο'}
            sub={k.notes}
            side={
              k.phone ? (
                <a href={`tel:${k.phone.replace(/\s+/g, '')}`} className="adm-link" onClick={(e) => e.stopPropagation()}>
                  {k.phone}
                </a>
              ) : null
            }
            onClick={() => {
              const { table, ...record } = k;
              if (table === 'calls') {
                delete record.name;
                delete record.notes;
              }
              onEdit({ table, record });
            }}
          />
        ))}
      </Block>
    </>
  );
};

export default ClientDetail;
