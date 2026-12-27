import React, { useMemo } from 'react';
import { ExternalLink, Pencil, Plus } from 'lucide-react';
import { Logo, BrandMark } from './Section';
import { Block, Line, Loading, Empty, useRows, useOptionalRows, sumOf } from './Lines';
import { money, date, dueLabel, dueTone } from './format';

const useClientsById = (clients) => useMemo(() => Object.fromEntries(clients.map((c) => [c.id, c])), [clients]);

const Who = ({ client, fallback }) => <Logo src={client?.logo} name={client?.name || fallback} />;

// ---------- Έσοδα και Έξοδα ----------
export const Money = ({ clients, onOpenClient, onEdit, refreshKey }) => {
  const [payments, payErr] = useRows('payments', refreshKey);
  const [expenses, expErr] = useRows('expenses', refreshKey);
  const [services, svcErr] = useRows('services', refreshKey);
  const sponsorships = useOptionalRows('sponsorships', refreshKey);
  const byId = useClientsById(clients);
  if (!payments || !expenses || !services || !sponsorships) return <Loading error={payErr || expErr || svcErr} />;

  // Renewals, soonest first; yearly value counts monthly ones twelve times.
  const renewals = services
    .filter((s) => s.active !== false)
    .sort((a, b) => (a.next_due || '9999').localeCompare(b.next_due || '9999'));
  const perYear = renewals.reduce(
    (sum, s) => sum + (s.period === 'monthly' ? 12 : s.period === 'yearly' ? 1 : 0) * (Number(s.amount) || 0),
    0,
  );

  const paid = sumOf(payments.filter((p) => p.received !== false));
  const owed = sumOf(payments.filter((p) => p.received === false));
  const sponsored = sumOf(sponsorships);
  const spent = sumOf(expenses) + sponsored;

  const perClient = clients
    .map((c) => {
      const mine = payments.filter((p) => p.client_id === c.id);
      return {
        client: c,
        paid: sumOf(mine.filter((p) => p.received !== false)),
        owed: sumOf(mine.filter((p) => p.received === false)),
      };
    })
    .filter((r) => r.paid || r.owed)
    .sort((a, b) => b.paid + b.owed - (a.paid + a.owed));

  return (
    <>
      <h1 className="adm-title">Έσοδα και Έξοδα</h1>
      <div className="adm-totals">
        <div className="lux-card adm-total">
          <span>Έσοδα</span>
          <strong className="adm-num">{money(paid)}</strong>
        </div>
        <div className="lux-card adm-total">
          <span>Έσοδα μαζί με τα χρωστούμενα</span>
          <strong className="adm-num">{money(paid + owed)}</strong>
          {owed ? <small>{money(owed)} μου χρωστάνε</small> : null}
        </div>
        <div className="lux-card adm-total is-out">
          <span>Έξοδα UBD</span>
          <strong className="adm-num">{money(spent)}</strong>
          {sponsored ? <small>μαζί με {money(sponsored)} χορηγίες</small> : null}
        </div>
      </div>

      <Block
        title="Έσοδα ανά πελάτη"
        onAdd={() => onEdit({ table: 'payments', record: null })}
        addLabel="Νέα πληρωμή"
        footer={
          <>
            Σύνολο <strong className="adm-num">{money(paid)}</strong>
            {owed ? <span className="adm-owed"> + {money(owed)} χρωστούμενα</span> : null}
          </>
        }
      >
        {perClient.length === 0 ? <Empty /> : null}
        {perClient.map(({ client, paid: p, owed: o }) => (
          <Line
            key={client.id}
            lead={<Logo src={client.logo} name={client.name} />}
            main={client.name}
            onClick={() => onOpenClient(client)}
            side={
              <>
                <span className="adm-num">{money(p)}</span>
                {o ? <small className="adm-owed">χρωστάει {money(o)}</small> : null}
              </>
            }
          />
        ))}
      </Block>

      <Block
        title="Ανανεώσεις"
        onAdd={() => onEdit({ table: 'services', record: null })}
        addLabel="Νέα ανανέωση"
        footer={
          perYear ? (
            <>
              Τον χρόνο <strong className="adm-num">{money(perYear)}</strong>
            </>
          ) : null
        }
      >
        {renewals.length === 0 ? <Empty /> : null}
        {renewals.map((s) => {
          const client = byId[s.client_id];
          const amount = Number(s.amount)
            ? `${money(s.amount)}${s.period === 'monthly' ? ' τον μήνα' : s.period === 'yearly' ? ' τον χρόνο' : ''}`
            : null;
          return (
            <Line
              key={s.id}
              lead={<Who client={client} fallback={s.title} />}
              main={client?.name || s.title}
              sub={[client ? s.title : null, amount].filter(Boolean).join(' · ') || null}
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
          );
        })}
      </Block>

      <Block
        title="Έξοδα"
        onAdd={() => onEdit({ table: 'expenses', record: null })}
        footer={
          <>
            Σύνολο <strong className="adm-num">{money(spent - sponsored)}</strong>
          </>
        }
      >
        {expenses.length === 0 ? <Empty /> : null}
        {expenses.map((e) => (
          <Line
            key={e.id}
            main={e.title}
            sub={e.spent_on ? date(e.spent_on) : null}
            side={<span className="adm-num">{money(e.amount)}</span>}
            onClick={() => onEdit({ table: 'expenses', record: e })}
          />
        ))}
      </Block>

      <Block
        title="Χορηγίες UBD"
        onAdd={() => onEdit({ table: 'sponsorships', record: null })}
        addLabel="Νέα χορηγία"
        footer={
          sponsored ? (
            <>
              Σύνολο <strong className="adm-num">{money(sponsored)}</strong>
            </>
          ) : null
        }
      >
        {sponsorships.length === 0 ? <Empty>Καμία χορηγία ακόμα.</Empty> : null}
        {sponsorships.map((x) => {
          const who = byId[x.client_id];
          return (
            <Line
              key={x.id}
              lead={who ? <Logo src={who.logo} name={who.name} /> : null}
              main={who?.name || 'Χορηγία'}
              sub={[x.perk, x.given_on ? date(x.given_on) : null].filter(Boolean).join(' · ') || null}
              side={<span className="adm-num">{money(x.amount)}</span>}
              onClick={() => (who ? onOpenClient(who) : onEdit({ table: 'sponsorships', record: x }))}
            />
          );
        })}
      </Block>
    </>
  );
};

// ---------- Domains ----------
export const Domains = ({ clients, onEdit, refreshKey }) => {
  const byId = useClientsById(clients);
  const [rows, error] = useRows('domains', refreshKey);
  if (!rows) return <Loading error={error} />;
  const sorted = [...rows].sort((a, b) => (a.expires_on || '9999').localeCompare(b.expires_on || '9999'));
  return (
    <>
      <h1 className="adm-title">Domains</h1>
      <Block title="Πότε λήγουν" onAdd={() => onEdit({ table: 'domains', record: null })}>
        {sorted.length === 0 ? <Empty /> : null}
        {sorted.map((d) => {
          const client = byId[d.client_id];
          const where = [d.registrar, d.hosting].filter(Boolean).join(', ');
          return (
            <Line
              key={d.id}
              lead={<Who client={client} fallback={d.domain} />}
              main={client?.name || d.domain}
              sub={[client ? d.domain : null, where ? `(${where})` : null].filter(Boolean).join(' ')}
              side={
                d.expires_on ? (
                  <span className={`adm-due ${dueTone(d.expires_on)}`}>
                    Λήγει {date(d.expires_on)}
                    <small>{dueLabel(d.expires_on)}</small>
                  </span>
                ) : null
              }
              onClick={() => onEdit({ table: 'domains', record: d })}
            />
          );
        })}
      </Block>
    </>
  );
};

// ---------- Admin paths ----------
export const Paths = ({ clients, onEdit, refreshKey }) => {
  const byId = useClientsById(clients);
  const [rows, error] = useRows('links', refreshKey);
  if (!rows) return <Loading error={error} />;
  const sorted = [...rows].sort((a, b) => a.label.localeCompare(b.label, 'el'));
  return (
    <>
      <h1 className="adm-title">Admin paths</h1>
      <Block title="Κρυφά admin" onAdd={() => onEdit({ table: 'links', record: null })}>
        {sorted.length === 0 ? <Empty /> : null}
        {sorted.map((l) => (
          <Line
            key={l.id}
            lead={<Who client={byId[l.client_id]} fallback={l.label} />}
            main={l.label}
            sub={l.notes}
            side={
              <a href={l.url} target="_blank" rel="noopener noreferrer" className="adm-link" onClick={(e) => e.stopPropagation()}>
                {l.url.replace(/^https?:\/\//, '')} <ExternalLink className="h-3.5 w-3.5" />
              </a>
            }
            onClick={() => onEdit({ table: 'links', record: l })}
          />
        ))}
      </Block>
    </>
  );
};

// ---------- Supabase / Netlify / Resend: like the notes, "account: who uses it" ----------
export const ACCOUNT_PROVIDERS = ['Supabase', 'Netlify', 'Hostinger', 'Resend', 'Formspree'];
const PROVIDER_ORDER = ACCOUNT_PROVIDERS;

export const Accounts = ({ clients, onEdit, refreshKey }) => {
  const byId = useClientsById(clients);
  const [rows, error] = useRows('accounts', refreshKey);
  if (!rows) return <Loading error={error} />;

  const providers = [...new Set([...PROVIDER_ORDER, ...rows.map((r) => r.provider)])];
  return (
    <>
      <h1 className="adm-title adm-title--marks" aria-label="Λογαριασμοί">
        {PROVIDER_ORDER.map((p) => <span key={p} title={p}><BrandMark name={p} /></span>)}
      </h1>
      {providers.map((provider) => {
        const mine = rows.filter((r) => r.provider === provider);
        if (!mine.length && !PROVIDER_ORDER.includes(provider)) return null;
        const accounts = [...new Set(mine.map((r) => r.login_email || 'Χωρίς λογαριασμό'))];
        return (
          <Block
            key={provider}
            title={provider}
            icon={<BrandMark name={provider} />}
            onAdd={() => onEdit({ table: 'accounts', record: null, preset: { provider } })}
          >
            {accounts.length === 0 ? <Empty /> : null}
            {accounts.map((account) => (
              <Line
                key={account}
                main={account}
                side={
                  <span className="adm-uses">
                    {mine
                      .filter((r) => (r.login_email || 'Χωρίς λογαριασμό') === account)
                      .map((r) => {
                        const client = byId[r.client_id];
                        const name = client?.name || r.project || 'Χωρίς όνομα';
                        return (
                          <button key={r.id} type="button" className="adm-use" onClick={() => onEdit({ table: 'accounts', record: r })}>
                            <Logo src={client?.logo} name={name} />
                            {name}
                          </button>
                        );
                      })}
                  </span>
                }
              />
            ))}
          </Block>
        );
      })}
    </>
  );
};

// ---------- Πιθανοί πελάτες ----------
export const Prospects = ({ onEdit, refreshKey }) => {
  const [all, error] = useRows('calls', refreshKey);
  if (!all) return <Loading error={error} />;
  // Calls tied to a client live in that client's phones.
  const rows = all.filter((c) => !c.client_id);
  const sorted = [...rows].sort((a, b) => Number(a.done) - Number(b.done) || a.person.localeCompare(b.person, 'el'));
  return (
    <>
      <h1 className="adm-title">Πιθανοί πελάτες</h1>
      <Block title="Τηλέφωνα" onAdd={() => onEdit({ table: 'calls', record: null })}>
        {sorted.length === 0 ? <Empty /> : null}
        {sorted.map((c) => (
          <Line
            key={c.id}
            main={
              <>
                {c.person}
                {c.phone ? (
                  <a href={`tel:${c.phone.replace(/\s+/g, '')}`} className="adm-link adm-line__phone" onClick={(e) => e.stopPropagation()}>
                    {c.phone}
                  </a>
                ) : null}
              </>
            }
            sub={c.reason}
            side={<span className={`adm-chip ${c.done ? 'adm-chip--yes' : 'adm-chip--no'}`}>{c.done ? 'Το πήρα' : 'Να πάρω'}</span>}
            onClick={() => onEdit({ table: 'calls', record: c })}
          />
        ))}
      </Block>
    </>
  );
};

// ---------- Ιδέες ----------
export const Ideas = ({ onEdit, refreshKey }) => {
  const [rows, error] = useRows('ideas', refreshKey);
  if (!rows) return <Loading error={error} />;
  return (
    <>
      <h1 className="adm-title">Νέες υπηρεσίες που σκέφτομαι</h1>
      <Block title="Ιδέες" onAdd={() => onEdit({ table: 'ideas', record: null })}>
        {rows.length === 0 ? <Empty /> : null}
        {rows.map((i) => (
          <Line key={i.id} main={i.title} sub={i.description} onClick={() => onEdit({ table: 'ideas', record: i })} />
        ))}
      </Block>
    </>
  );
};

// ---------- Τα projects μου: ό,τι δεν είναι πελάτης, με το logo του ----------
export const Projects = ({ clients, onEdit, refreshKey }) => {
  const [links, linkErr] = useRows('links', refreshKey);
  const [domains, domErr] = useRows('domains', refreshKey);
  const [accounts, accErr] = useRows('accounts', refreshKey);
  if (!links || !domains || !accounts) return <Loading error={linkErr || domErr || accErr} />;

  const projects = clients.filter((c) => c.kind === 'project');
  return (
    <>
      <header className="adm-section__head">
        <h1 className="adm-title">Τα projects μου</h1>
        <button
          type="button"
          className="adm-btn adm-btn--ghost"
          onClick={() => onEdit({ table: 'clients', record: null, preset: { kind: 'project', status: 'active' } })}
        >
          <Plus className="h-4 w-4" /> Νέο project
        </button>
      </header>
      {projects.length === 0 ? <Empty>Δεν έχεις projects ακόμα.</Empty> : null}
      {projects.map((p) => {
        const items = [
          ...links.filter((l) => l.client_id === p.id).map((l) => (
            <Line
              key={`l-${l.id}`}
              main="Admin path"
              side={
                <a href={l.url} target="_blank" rel="noopener noreferrer" className="adm-link" onClick={(e) => e.stopPropagation()}>
                  {l.url.replace(/^https?:\/\//, '')} <ExternalLink className="h-3.5 w-3.5" />
                </a>
              }
              onClick={() => onEdit({ table: 'links', record: l })}
            />
          )),
          ...domains.filter((d) => d.client_id === p.id).map((d) => (
            <Line
              key={`d-${d.id}`}
              main="Domain"
              sub={[d.domain, [d.registrar, d.hosting].filter(Boolean).join(', ')].filter(Boolean).join(' ')}
              side={
                d.expires_on ? (
                  <span className={`adm-due ${dueTone(d.expires_on)}`}>
                    Λήγει {date(d.expires_on)}
                    <small>{dueLabel(d.expires_on)}</small>
                  </span>
                ) : null
              }
              onClick={() => onEdit({ table: 'domains', record: d })}
            />
          )),
          ...accounts.filter((a) => a.client_id === p.id).map((a) => (
            <Line
              key={`a-${a.id}`}
              lead={<BrandMark name={a.provider} />}
              main={a.provider}
              side={<span>{a.login_email}</span>}
              onClick={() => onEdit({ table: 'accounts', record: a })}
            />
          )),
        ];
        return (
          <section key={p.id} className="lux-card adm-block">
            <header className="adm-block__head">
              <h2 className="adm-named">
                <Logo src={p.logo} name={p.name} />
                {p.name}
              </h2>
              <button type="button" className="adm-btn adm-btn--ghost" onClick={() => onEdit({ table: 'clients', record: p })}>
                <Pencil className="h-4 w-4" /> Επεξεργασία
              </button>
            </header>
            {p.notes ? <p className="adm-notes">{p.notes}</p> : null}
            {items.length ? items : <Empty>Δεν έχει ακόμα admin path, domain ή λογαριασμό.</Empty>}
          </section>
        );
      })}
    </>
  );
};
