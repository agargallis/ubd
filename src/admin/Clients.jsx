import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Loader2, Plus, Search } from 'lucide-react';
import { db } from './client';
import { Logo } from './Section';
import { CLIENT_STATUS } from './sections';
import { money, date, dueLabel, dueTone } from './format';

const GROUPS = ['active', 'lead', 'paused', 'past'];
const GROUP_TITLES = { active: 'Ενεργοί', lead: 'Υποψήφιοι', paused: 'Σε παύση', past: 'Παλιοί' };

const byClient = (rows) => {
  const map = {};
  (rows || []).forEach((r) => {
    if (!r.client_id) return;
    (map[r.client_id] ||= []).push(r);
  });
  return map;
};

const soonest = (rows, key) =>
  (rows || []).filter((r) => r[key]).sort((a, b) => a[key].localeCompare(b[key]))[0] || null;

// The client book: one card per client with what matters at a glance
// (income, domain expiry, next renewal, admin link). A click opens everything about them.
const Clients = ({ clients, onOpenClient, onEdit, refreshKey }) => {
  const [data, setData] = useState(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let alive = true;
    Promise.all([
      db.from('payments').select('client_id, amount'),
      db.from('domains').select('client_id, domain, expires_on'),
      db.from('links').select('client_id, url'),
      db.from('services').select('client_id, title, next_due, active'),
    ]).then(([payments, domains, links, services]) => {
      if (!alive) return;
      setData({
        payments: byClient(payments.data),
        domains: byClient(domains.data),
        links: byClient(links.data),
        services: byClient((services.data || []).filter((s) => s.active)),
      });
    });
    return () => {
      alive = false;
    };
  }, [refreshKey, clients]);

  const groups = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = needle
      ? clients.filter((c) => [c.name, c.business].some((v) => v && v.toLowerCase().includes(needle)))
      : clients;
    return GROUPS.map((status) => [status, list.filter((c) => c.status === status)]).filter(([, rows]) => rows.length);
  }, [clients, query]);

  return (
    <section className="adm-section">
      <header className="adm-section__head">
        <h2>Πελάτες</h2>
        <div className="adm-input-icon adm-search">
          <Search className="h-4 w-4" />
          <input placeholder="Αναζήτηση" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <button type="button" className="adm-btn adm-btn--ghost" onClick={() => onEdit({ table: 'clients', record: null })}>
          <Plus className="h-4 w-4" /> Νέος πελάτης
        </button>
      </header>

      {!data ? <Loader2 className="h-5 w-5 animate-spin adm-muted" /> : null}

      {data
        ? groups.map(([status, rows]) => (
            <div key={status} className="adm-group">
              <h3 className="adm-group__head">
                {GROUP_TITLES[status] ?? CLIENT_STATUS.find((s) => s.value === status)?.label}
                <span className="adm-group__count">{rows.length}</span>
              </h3>
              <div className="adm-cards">
                {rows.map((c) => {
                  const income = (data.payments[c.id] || []).reduce((s, p) => s + (Number(p.amount) || 0), 0);
                  const domain = soonest(data.domains[c.id], 'expires_on') || (data.domains[c.id] || [])[0];
                  const renewal = soonest(data.services[c.id], 'next_due');
                  const link = (data.links[c.id] || [])[0];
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
                      <dl className="adm-ccard__facts">
                        <div>
                          <dt>Έσοδα</dt>
                          <dd className="adm-num">{income ? money(income) : '-'}</dd>
                        </div>
                        <div>
                          <dt>Domain</dt>
                          <dd>
                            {domain ? (
                              <span className={`adm-due ${domain.expires_on ? dueTone(domain.expires_on) : ''}`}>
                                {domain.domain}
                                {domain.expires_on ? <small>λήγει {date(domain.expires_on)}, {dueLabel(domain.expires_on)}</small> : null}
                              </span>
                            ) : (
                              '-'
                            )}
                          </dd>
                        </div>
                        <div>
                          <dt>Ανανέωση</dt>
                          <dd>
                            {renewal ? (
                              <span className={`adm-due ${dueTone(renewal.next_due)}`}>
                                {date(renewal.next_due)}
                                <small>{dueLabel(renewal.next_due)}</small>
                              </span>
                            ) : (
                              '-'
                            )}
                          </dd>
                        </div>
                      </dl>
                      {link ? (
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="adm-ccard__admin"
                          onClick={(e) => e.stopPropagation()}
                        >
                          Admin <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        : null}
    </section>
  );
};

export default Clients;
