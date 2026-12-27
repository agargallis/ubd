import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Wallet, Users, FolderGit2, Globe, KeyRound, Server, PhoneCall, Lightbulb, LogOut, Loader2, Bell, BellOff, RefreshCw } from 'lucide-react';
import { pushSupported, pushEnabled, enablePush, disablePush } from './push';
import { db, isConfigured, ADMIN_ROLE } from './client';
import Login from './Login';
import Clients from './Clients';
import ClientDetail from './ClientDetail';
import RecordForm from './RecordForm';
import { Money, Projects, Domains, Paths, Accounts, Prospects, Ideas, ACCOUNT_PROVIDERS } from './Pages';
import { BrandMark } from './Section';
import { SECTIONS } from './sections';
import './admin.css';

// Same order as the old UBD notes.
const NAV = [
  { key: 'money', label: 'Έσοδα και Έξοδα', icon: Wallet, page: Money },
  { key: 'clients', label: 'Πελάτες', icon: Users, page: Clients },
  { key: 'domains', label: 'Domains', icon: Globe, page: Domains },
  { key: 'paths', label: 'Admin paths', icon: KeyRound, page: Paths },
  { key: 'accounts', label: 'Λογαριασμοί', icon: Server, page: Accounts, marks: ACCOUNT_PROVIDERS },
  { key: 'prospects', label: 'Πιθανοί πελάτες', icon: PhoneCall, page: Prospects },
  { key: 'ideas', label: 'Ιδέες', icon: Lightbulb, page: Ideas },
  { key: 'projects', label: 'Τα projects μου', icon: FolderGit2, page: Projects },
];

// The session check must never leave the app on an endless spinner. Opening the home-screen
// app after a while makes supabase-js refresh the token, and on a slow or just-woken
// connection getSession() can hang. So: auth calls never run inside onAuthStateChange
// (a known supabase-js deadlock), the 2FA level is read from the token itself, every check
// has a time limit, and only a real "no session" logs out. A network hiccup keeps you in.
const STORAGE_KEY = 'ubd-admin-auth';
const CHECK_TIMEOUT = 8000;

const withTimeout = (promise, ms) =>
  Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))]);

const tokenClaims = (token) => {
  try {
    const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(part.padEnd(part.length + ((4 - (part.length % 4)) % 4), '=')));
  } catch {
    return {};
  }
};

const verdict = (session) => {
  const user = session?.user;
  if (!user || user.app_metadata?.role !== ADMIN_ROLE) return 'out';
  return tokenClaims(session.access_token).aal === 'aal2' ? 'in' : 'out';
};

const hasStoredSession = () => {
  try {
    return Boolean(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return false;
  }
};

const useAdminSession = () => {
  const [state, setState] = useState(() => (hasStoredSession() ? 'loading' : 'out'));
  const running = useRef(false);

  const check = useCallback(async () => {
    if (running.current) return;
    running.current = true;
    try {
      for (let attempt = 0; attempt < 3; attempt += 1) {
        try {
          const { data, error } = await withTimeout(db.auth.getSession(), CHECK_TIMEOUT);
          if (error) throw error;
          if (!data.session && attempt < 2 && hasStoredSession()) {
            // Still refreshing a stored session: give it a moment instead of logging out.
            await new Promise((r) => setTimeout(r, 1200));
            continue;
          }
          setState(verdict(data.session));
          return;
        } catch {
          await new Promise((r) => setTimeout(r, 1200));
        }
      }
      // Stuck: if we were already in, stay in; otherwise offer a retry instead of a spinner.
      setState((current) => (current === 'in' ? 'in' : hasStoredSession() ? 'stuck' : 'out'));
    } finally {
      running.current = false;
    }
  }, []);

  useEffect(() => {
    check();
    const { data } = db.auth.onAuthStateChange((event, session) => {
      // Deferred: calling auth methods inside this callback can deadlock supabase-js.
      setTimeout(() => {
        if (event === 'SIGNED_OUT') setState('out');
        else if (session) setState(verdict(session));
      }, 0);
    });
    // Back to the app from the background: refresh in place, without the spinner.
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      db.auth.startAutoRefresh?.();
      check();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('pageshow', onVisible);
    return () => {
      data.subscription.unsubscribe();
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('pageshow', onVisible);
    };
  }, [check]);

  return [state, check];
};

// Bell in the menu: turns push reminders on or off for this device.
const PushToggle = () => {
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    pushEnabled().then(setOn).catch(() => {});
  }, []);

  if (!pushSupported()) return null;

  const toggle = async () => {
    setBusy(true);
    try {
      if (on) {
        await disablePush();
        setOn(false);
      } else {
        const problem = await enablePush();
        setOn(true);
        if (problem) window.alert(`Το push ενεργοποιήθηκε, αλλά η δοκιμαστική ειδοποίηση δεν στάλθηκε: ${problem}`);
      }
    } catch (err) {
      window.alert(err.message);
    } finally {
      setBusy(false);
    }
  };

  const Icon = busy ? Loader2 : on ? Bell : BellOff;
  return (
    <button type="button" className={`adm-nav__push ${on ? 'is-on' : ''}`} onClick={toggle} disabled={busy}>
      <Icon className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} />
      <span>{on ? 'Push ενεργό' : 'Ενεργοποίηση push'}</span>
    </button>
  );
};

// A notification opens the admin with ?view=money or ?view=domains.
const startView = () => {
  const wanted = new URLSearchParams(window.location.search).get('view');
  return NAV.some((n) => n.key === wanted) ? wanted : 'money';
};

const Shell = () => {
  const [view, setView] = useState(startView);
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
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const openClient = (c) => {
    setView('clients');
    setClient(c);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const Page = (NAV.find((n) => n.key === view) || NAV[0]).page;

  return (
    <div className="adm-shell">
      <aside className="adm-nav">
        <img src="https://i.imgur.com/I7mGxrV.png" alt="UBD" className="adm-nav__logo" />
        <nav>
          {NAV.map(({ key, label, icon: Icon, marks }) => (
            <button key={key} type="button" className={view === key ? 'is-active' : ''} onClick={() => go(key)} title={marks ? marks.join(', ') : undefined} aria-label={marks ? label : undefined}>
              {marks ? (
                <span className="adm-marks" aria-hidden="true">{marks.map((m) => <BrandMark key={m} name={m} />)}</span>
              ) : (
                <>
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </>
              )}
            </button>
          ))}
        </nav>
        <PushToggle />
        <button type="button" className="adm-nav__out" onClick={() => db.auth.signOut()}>
          <LogOut className="h-4 w-4" />
          <span>Έξοδος</span>
        </button>
      </aside>

      <main className="adm-main">
        {client ? (
          <ClientDetail client={client} onBack={() => setClient(null)} onEdit={setEditing} refreshKey={refreshKey} />
        ) : (
          <Page clients={clients} onOpenClient={openClient} onEdit={setEditing} refreshKey={refreshKey} />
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
  if (state === 'stuck') {
    return (
      <div className="adm-login">
        <div className="adm-gate">
          <p className="adm-muted">Η σύνδεση αργεί να απαντήσει.</p>
          <button type="button" className="adm-btn adm-btn--primary" onClick={() => window.location.reload()}>
            <RefreshCw className="h-4 w-4" /> Ξαναδοκίμασε
          </button>
        </div>
      </div>
    );
  }
  return state === 'in' ? <Shell /> : <Login onDone={check} />;
};

export default AdminApp;
