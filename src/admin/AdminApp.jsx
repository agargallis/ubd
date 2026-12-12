import React, { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard, Users, FolderKey, TrendingDown, PhoneCall, LogOut, Loader2,
} from 'lucide-react';
import { db, isConfigured, ADMIN_ROLE } from './client';
import Login from './Login';
import Overview from './Overview';
import Section from './Section';
import ClientDetail from './ClientDetail';
import Clients from './Clients';
import RecordForm from './RecordForm';
import { SECTIONS } from './sections';
import './admin.css';

const NAV = [
  { key: 'overview', label: 'Επισκόπηση', icon: LayoutDashboard },
  { key: 'clients', label: 'Πελάτες', icon: Users },
  { key: 'mine', label: 'Τα δικά μου', icon: FolderKey },
  { key: 'expenses', label: 'Έξοδα', icon: TrendingDown },
  { key: 'todo', label: 'Τηλέφωνα και Ιδέες', icon: PhoneCall },
];

// My own projects (not a client's): links, domains and accounts with no client.
const MINE = ['links', 'domains', 'accounts'];
const NO_CLIENT = { client_id: null };

const useAdminSession = () => {
  const [state, setState] = useState('loading');

  const check = useCallback(async () => {
    const { data } = await db.auth.getSession();
    const user = data.session?.user;
    if (!user || user.app_metadata?.role !== ADMIN_ROLE) return setState('out');
    const { data: aal } = await db.auth.mfa.getAuthenticatorAssuranceLevel();
    return setState(aal?.currentLevel === 'aal2' ? 'in' : 'out');
  }, []);

  useEffect(() => {
    check();
    const { data } = db.auth.onAuthStateChange(() => check());
    return () => data.subscription.unsubscribe();
  }, [check]);

  return [state, check];
};

const Shell = () => {
  const [view, setView] = useState('overview');
  const [client, setClient] = useState(null);
  const [clients, setClients] = useState([]);
  const [editing, setEditing] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const loadClients = useCallback(async () => {
    const { data } = await db.from('clients').select('*').order('name');
    setClients(data || []);
    setClient((current) => (current ? (data || []).find((c) => c.id === current.id) || null : null));
  }, []);

  useEffect(() => {
    loadClients();
  }, [loadClients]);

  const afterSave = () => {
    setEditing(null);
    setRefreshKey((k) => k + 1);
    loadClients();
  };

  const go = (key) => {
    setView(key);
    setClient(null);
    window.scrollTo(0, 0);
  };

  const openClient = (c) => {
    setView('clients');
    setClient(c);
    window.scrollTo(0, 0);
  };

  return (
    <div className="adm-shell">
      <aside className="adm-nav">
        <img src="https://i.imgur.com/I7mGxrV.png" alt="UBD" className="adm-nav__logo" />
        <nav>
          {NAV.map(({ key, label, icon: Icon }) => (
            <button key={key} type="button" className={view === key ? 'is-active' : ''} onClick={() => go(key)}>
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <button type="button" className="adm-nav__out" onClick={() => db.auth.signOut()}>
          <LogOut className="h-4 w-4" />
          <span>Έξοδος</span>
        </button>
      </aside>

      <main className="adm-main">
        {view === 'overview' ? (
          <>
            <h1 className="adm-title">
              <span className="lux-gold-text">Επισκόπηση</span>
            </h1>
            <Overview clients={clients} onOpenClient={openClient} onEdit={setEditing} refreshKey={refreshKey} />
          </>
        ) : client ? (
          <ClientDetail client={client} clients={clients} onBack={() => setClient(null)} onEdit={setEditing} refreshKey={refreshKey} />
        ) : view === 'clients' ? (
          <Clients clients={clients} onOpenClient={openClient} onEdit={setEditing} refreshKey={refreshKey} />
        ) : view === 'mine' ? (
          <>
            <h1 className="adm-title">Τα δικά μου</h1>
            <p className="adm-muted adm-lead">Ό,τι δεν ανήκει σε πελάτη: τα projects μου, τα domains και οι λογαριασμοί τους.</p>
            <div className="adm-stack">
              {MINE.map((table) => (
                <div key={table} className="lux-card adm-panel">
                  <Section table={table} filter={NO_CLIENT} compact clients={clients} onEdit={setEditing} refreshKey={refreshKey} />
                </div>
              ))}
            </div>
          </>
        ) : view === 'todo' ? (
          <div className="adm-stack adm-stack--wide">
            <Section table="calls" clients={clients} onEdit={setEditing} refreshKey={refreshKey} />
            <Section table="ideas" clients={clients} onEdit={setEditing} refreshKey={refreshKey} />
          </div>
        ) : (
          <Section table={view} clients={clients} onOpenClient={openClient} onEdit={setEditing} refreshKey={refreshKey} />
        )}
      </main>

      {editing ? (
        <RecordForm
          table={editing.table}
          section={SECTIONS[editing.table]}
          record={editing.record}
          preset={editing.preset}
          clients={clients}
          onClose={() => setEditing(null)}
          onSaved={afterSave}
        />
      ) : null}
    </div>
  );
};

// The UBD admin: reachable only at the secret path, behind password + 2FA, and the data
// itself is locked by RLS in Supabase.
const AdminApp = () => {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark');
    root.classList.add('light');
    root.setAttribute('data-theme', 'light');
    document.title = 'UBD';
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, nofollow';
    document.head.appendChild(robots);
    return () => robots.remove();
  }, []);

  if (!isConfigured) {
    return (
      <div className="adm-login">
        <p className="lux-card adm-login__card">Λείπουν οι ρυθμίσεις της βάσης (VITE_UBD_SUPABASE_URL / VITE_UBD_SUPABASE_ANON_KEY).</p>
      </div>
    );
  }

  return <Gate />;
};

const Gate = () => {
  const [state, check] = useAdminSession();
  if (state === 'loading') {
    return (
      <div className="adm-login">
        <Loader2 className="h-6 w-6 animate-spin adm-muted" />
      </div>
    );
  }
  return state === 'in' ? <Shell /> : <Login onDone={check} />;
};

export default AdminApp;
