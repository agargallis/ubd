import { db } from './client';

// Public half of the VAPID pair (safe to ship). The private half lives only in the
// Supabase Edge Function secrets.
const VAPID_PUBLIC_KEY = 'BG15k25KO3q5B7gaVlYksYBLI4E8Uwy8yBItg9oyTPkx1Wq9dWuQpV526B1IUtClSFwKZi5rLDSaXmbsUGICy4w';
const SW_URL = '/ubd-admin-sw.js';

const toUint8 = (base64) => {
  const padded = `${base64}${'='.repeat((4 - (base64.length % 4)) % 4)}`.replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from([...window.atob(padded)].map((c) => c.charCodeAt(0)));
};

export const pushSupported = () =>
  typeof window !== 'undefined' &&
  window.isSecureContext &&
  'Notification' in window &&
  'serviceWorker' in navigator &&
  'PushManager' in window;

const currentSubscription = async () => {
  const registration = await navigator.serviceWorker.getRegistration('/');
  return registration ? registration.pushManager.getSubscription() : null;
};

export const pushEnabled = async () => {
  if (!pushSupported() || Notification.permission !== 'granted') return false;
  return Boolean(await currentSubscription());
};

// Ask for permission, subscribe this device, store it and send a test notification.
// Returns '' when the test went out, otherwise why it did not.
export const enablePush = async () => {
  if (!pushSupported()) {
    throw new Error('Αυτή η συσκευή δεν δέχεται push. Στο iPhone πρόσθεσε πρώτα το admin στην αρχική οθόνη.');
  }
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') throw new Error('Δεν δόθηκε άδεια για ειδοποιήσεις.');

  await navigator.serviceWorker.register(SW_URL, { scope: '/' });
  const registration = await navigator.serviceWorker.ready;
  const subscription =
    (await registration.pushManager.getSubscription()) ||
    (await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toUint8(VAPID_PUBLIC_KEY) }));

  const { data: auth } = await db.auth.getUser();
  const json = subscription.toJSON();
  const { error } = await db.from('push_subscriptions').upsert(
    {
      user_id: auth.user?.id,
      endpoint: json.endpoint,
      p256dh: json.keys?.p256dh,
      auth: json.keys?.auth,
      device: navigator.userAgent.slice(0, 200),
      active: true,
    },
    { onConflict: 'endpoint' },
  );
  if (error) {
    await subscription.unsubscribe().catch(() => {});
    throw new Error(error.message);
  }

  return sendTestPush(json.endpoint);
};

// Ask the server for a test notification to this device. Returns an error text, or '' when it went out.
const sendTestPush = async (endpoint) => {
  try {
    const { data, error } = await db.functions.invoke('ubd-reminders', { body: { test: true, endpoint } });
    if (error) {
      const detail = await error.context?.json?.().catch(() => null);
      return detail?.error || error.message;
    }
    return data?.sent ? '' : 'Η συσκευή δεν βρέθηκε στη βάση.';
  } catch (err) {
    return err.message;
  }
};

export const disablePush = async () => {
  const subscription = await currentSubscription();
  if (!subscription) return;
  await db.from('push_subscriptions').update({ active: false }).eq('endpoint', subscription.endpoint);
  await subscription.unsubscribe();
};
