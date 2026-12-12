import React, { useMemo } from 'react';
import { ArrowLeft, ExternalLink, Mail, Pencil, Phone } from 'lucide-react';
import Section, { Logo } from './Section';
import { CLIENT_STATUS, labelOf } from './sections';
import { date } from './format';

const RELATED = ['payments', 'services', 'domains', 'links', 'accounts', 'calls'];

// Everything about one client on one page.
const ClientDetail = ({ client, clients, onBack, onEdit, refreshKey }) => {
  const filter = useMemo(() => ({ client_id: client.id }), [client.id]);

  return (
    <div className="adm-client">
      <button type="button" className="adm-back" onClick={onBack}>
        <ArrowLeft className="h-4 w-4" /> Πελάτες
      </button>

      <div className="lux-card adm-client__card">
        <div>
          <h2 className="adm-named">
            <Logo src={client.logo} name={client.name} />
            {client.name}
          </h2>
          <p className="adm-muted">
            {[client.business, client.contact, client.started_on ? `από ${date(client.started_on)}` : null].filter(Boolean).join(' · ')}
          </p>
          <div className="adm-client__contact">
            <span className={`adm-chip adm-chip--${client.status}`}>{labelOf(CLIENT_STATUS, client.status)}</span>
            {client.phone ? (
              <a href={`tel:${client.phone}`} className="adm-link">
                <Phone className="h-3.5 w-3.5" /> {client.phone}
              </a>
            ) : null}
            {client.email ? (
              <a href={`mailto:${client.email}`} className="adm-link">
                <Mail className="h-3.5 w-3.5" /> {client.email}
              </a>
            ) : null}
            {client.website ? (
              <a href={client.website} target="_blank" rel="noopener noreferrer" className="adm-link">
                {client.website.replace(/^https?:\/\//, '')} <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : null}
          </div>
          {client.notes ? <p className="adm-client__notes">{client.notes}</p> : null}
        </div>
        <button type="button" className="adm-btn adm-btn--ghost" onClick={() => onEdit({ table: 'clients', record: client })}>
          <Pencil className="h-4 w-4" /> Επεξεργασία
        </button>
      </div>

      <div className="adm-client__grid">
        {RELATED.map((table) => (
          <div key={table} className="lux-card adm-panel">
            <Section table={table} filter={filter} compact clients={clients} onEdit={onEdit} refreshKey={refreshKey} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ClientDetail;
