import React, { useEffect, useState } from 'react';
import { CalendarClock, Globe, Loader2, PhoneCall, TrendingDown, TrendingUp, Wallet, Repeat } from 'lucide-react';
import { db } from './client';
import { Logo } from './Section';
import { money, date, dueLabel, dueTone, daysUntil, perMonth } from './format';

const WINDOW_DAYS = 60;
const year = new Date().getFullYear();
const inYear = (value) => value && value.startsWith(String(year));

const Stat = ({ icon: Icon, label, value, hint, tone = '' }) => (
  <div className={`lux-card adm-stat ${tone}`}>
    <Icon className="adm-stat__icon h-5 w-5" />
    <span className="adm-stat__label">{label}</span>
    <strong className="adm-stat__value">{value}</strong>
    {hint ? <span className="adm-stat__hint">{hint}</span> : null}
  </div>
);

const DueList = ({ icon: Icon, title, items, empty }) => (
  <div className="lux-card adm-panel">
    <h3>
      <Icon className="h-4 w-4" /> {title}
    </h3>
    {items.length === 0 ? (
      <p className="adm-empty">{empty}</p>
    ) : (
      <ul className="adm-due-list">
        {items.map((item) => (
          <li key={item.key} onClick={item.onClick} className={item.onClick ? 'is-clickable' : ''}>
            <span>
              <strong>{item.title}</strong>
              {item.sub ? <small>{item.sub}</small> : null}
            </span>
            <span className={`adm-due ${dueTone(item.when)}`}>
              {item.right ?? date(item.when)}
              <small>{dueLabel(item.when)}</small>
            </span>
          </li>
        ))}
      </ul>
    )}
  </div>
);

// The front page: money in and out this year, and what is coming up.
const Overview = ({ clients, onOpenClient, onEdit, refreshKey }) => {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      const [payments, expenses, services, domains, calls] = await Promise.all([
        db.from('payments').select('amount, paid_on'),
        db.from('expenses').select('amount, spent_on, period'),
        db.from('services').select('*').eq('active', true),
        db.from('domains').select('*'),
        db.from('calls').select('*').eq('done', false).order('due_on', { ascending: true, nullsFirst: false }),
      ]);
      const failed = [payments, expenses, services, domains, calls].find((r) => r.error);
      if (failed) return setError(failed.error.message);
      return setData({ payments: payments.data, expenses: expenses.data, services: services.data, domains: domains.data, calls: calls.data });
    })();
  }, [refreshKey]);

  if (error) return <p className="adm-error">{error}</p>;
  if (!data) return <Loader2 className="h-5 w-5 animate-spin adm-muted" />;

  const name = (id) => clients.find((c) => c.id === id)?.name ?? 'UBD';
  const sum = (rows) => rows.reduce((s, r) => s + (Number(r.amount) || 0), 0);

  const incomeAll = sum(data.payments);
  const incomeYear = sum(data.payments.filter((p) => inYear(p.paid_on)));
  const expensesYear = sum(data.expenses.filter((e) => inYear(e.spent_on)));
  const recurringIn = data.services.reduce((s, r) => s + perMonth(r.amount, r.period), 0);
  const recurringOut = data.expenses.reduce((s, r) => s + perMonth(r.amount, r.period), 0);
  const activeClients = clients.filter((c) => c.status === 'active').length;

  const soon = (when) => when && daysUntil(when) <= WINDOW_DAYS;

  const renewals = data.services
    .filter((s) => soon(s.next_due))
    .sort((a, b) => a.next_due.localeCompare(b.next_due))
    .map((s) => ({
      key: s.id,
      title: s.title,
      sub: name(s.client_id),
      when: s.next_due,
      right: money(s.amount),
      onClick: () => onEdit({ table: 'services', record: s }),
    }));

  const expiring = data.domains
    .filter((d) => soon(d.expires_on))
    .sort((a, b) => a.expires_on.localeCompare(b.expires_on))
    .map((d) => ({
      key: d.id,
      title: d.domain,
      sub: [name(d.client_id), d.auto_renew ? 'αυτόματη ανανέωση' : d.registrar].filter(Boolean).join(' · '),
      when: d.expires_on,
      onClick: () => onEdit({ table: 'domains', record: d }),
    }));

  const calls = data.calls.map((c) => ({
    key: c.id,
    title: c.person,
    sub: [c.phone, c.reason].filter(Boolean).join(' · '),
    when: c.due_on,
    right: c.due_on ? undefined : '',
    onClick: () => onEdit({ table: 'calls', record: c }),
  }));

  return (
    <div className="adm-overview">
      <div className="adm-stats">
        <Stat icon={TrendingUp} label={`Έσοδα ${year}`} value={money(incomeYear)} hint={`Συνολικά ${money(incomeAll)}`} />
        <Stat icon={TrendingDown} label={`Έξοδα ${year}`} value={money(expensesYear)} />
        <Stat
          icon={Wallet}
          label={`Καθαρά ${year}`}
          value={money(incomeYear - expensesYear)}
          tone={incomeYear - expensesYear < 0 ? 'is-negative' : 'is-positive'}
        />
        <Stat
          icon={Repeat}
          label="Σταθερά / μήνα"
          value={money(recurringIn - recurringOut)}
          hint={`${money(recurringIn)} μπαίνουν · ${money(recurringOut)} φεύγουν`}
        />
      </div>

      <div className="adm-panels">
        <DueList icon={CalendarClock} title="Ανανεώσεις (60 μέρες)" items={renewals} empty="Καμία ανανέωση στο επόμενο δίμηνο." />
        <DueList icon={Globe} title="Domains που λήγουν" items={expiring} empty="Κανένα domain δεν λήγει σύντομα." />
        <DueList icon={PhoneCall} title="Τηλέφωνα" items={calls} empty="Κανένα τηλέφωνο σε εκκρεμότητα." />
        <div className="lux-card adm-panel">
          <h3>Πελάτες</h3>
          <p className="adm-big">{activeClients}</p>
          <p className="adm-muted">ενεργοί από {clients.length} συνολικά</p>
          <ul className="adm-client-chips">
            {clients
              .filter((c) => c.status === 'active')
              .map((c) => (
                <li key={c.id}>
                  <button type="button" onClick={() => onOpenClient(c)}>
                    <Logo src={c.logo} name={c.name} />
                    {c.name}
                  </button>
                </li>
              ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Overview;
