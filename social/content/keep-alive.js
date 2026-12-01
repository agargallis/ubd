// "Το σύστημά σου κοιμάται;" — Supabase keep-alive (free projects pause after a week
// without activity). First post of the "pulse" triad: dark, status-dashboard frame,
// no slide counter.

export const KEEP_ALIVE = {
  hook: {
    status: 'paused',
    kicker: 'Supabase · Free plan',
    titleTop: 'Το σύστημά σου',
    titleAccent: 'κοιμάται;',
    text: 'Ένα δωρεάν project της Supabase χωρίς κίνηση για μία εβδομάδα μπαίνει σε παύση.',
  },
  problem: {
    status: 'down',
    kicker: 'Τι βλέπει ο πελάτης;',
    titlePrefix: 'Το site',
    titleAccent: 'ανοίγει…',
    titleSuffix: 'αλλά δεν δουλεύει!',
    items: [
      'Οι κρατήσεις δεν περνάνε',
      'Το admin βγάζει σφάλματα',
      'Τα δεδομένα δεν φορτώνουν',
    ],
    note: 'Και για τον πελάτη, το site απλώς «χάλασε».',
  },
  fix: {
    status: 'live',
    kicker: 'Η λύση!',
    titlePrefix: 'Ένα μικρό',
    titleAccent: 'ping',
    titleSuffix: 'κάθε μέρα!',
    steps: [
      { icon: 'clock', label: 'Cron job', text: 'Τρέχει αυτόματα σε σταθερή ώρα' },
      { icon: 'db', label: 'Μικρό query', text: 'Ένα «γεια» στη βάση με SQL' },
      { icon: 'pulse', label: 'Πάντα ενεργό', text: 'Η Supabase βλέπει κίνηση και δεν κάνει παύση' },
    ],
    code: [
      { c: '-- keep-alive: μία φορά τη μέρα' },
      { k: 'insert into', t: ' heartbeat (pinged_at)' },
      { k: 'values', t: ' (now());' },
    ],
  },
  close: {
    status: 'live',
    kicker: 'Σε κάθε project μας!',
    titlePrefix: 'Τα συστήματά μας',
    titleAccent: 'δεν σταματάνε!',
    text: 'Κρατήσεις, admin και βάσεις δεδομένων μένουν ενεργά 24/7, χωρίς παύσεις και χωρίς εκπλήξεις.',
    cta: 'Θες σύστημα που δεν πέφτει ποτέ; Στείλε μας μήνυμα!',
  },
};
