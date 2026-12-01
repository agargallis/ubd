// "Ό,τι επαναλαμβάνεται, γίνεται μόνο του!" — automation with real cron jobs.
// Third post of the pulse triad (dark). Proof: Noobs BC (Antonis: real cron runs there).

export const REAL_CRON = {
  hook: {
    kicker: 'Αυτοματοποίηση…',
    titleTop: 'Ό,τι επαναλαμβάνεται,',
    titleAccent: 'γίνεται μόνο του!',
    text: 'Με ένα real cron job, το σύστημά σου κάνει τις επαναλαμβανόμενες δουλειές μόνο του, στην ώρα τους, κάθε φορά.',
  },
  what: {
    kicker: 'Τι είναι το cron;',
    titlePrefix: 'Ένα',
    titleAccent: 'ξυπνητήρι',
    titleSuffix: 'για τον κώδικα!',
    schedule: [
      { v: '0', l: 'λεπτό' },
      { v: '9', l: 'ώρα' },
      { v: '*', l: 'μέρα' },
      { v: '*', l: 'μήνας' },
      { v: '1-5', l: 'Δευτ.–Παρ.' },
    ],
    meaning: '= Κάθε καθημερινή στις 09:00, χωρίς να πατήσει κανείς τίποτα.',
  },
  uses: {
    kicker: 'Τι μπορεί να κάνει;',
    titlePrefix: 'Δουλεύει',
    titleAccent: 'για σένα!',
    items: [
      { icon: 'refresh', name: 'Ενημέρωση δεδομένων', text: 'Αποτελέσματα, προγράμματα, τιμές' },
      { icon: 'mail', name: 'Αυτόματα emails', text: 'Υπενθυμίσεις και επιβεβαιώσεις' },
      { icon: 'db', name: 'Backup & καθάρισμα', text: 'Η βάση μένει ασφαλής και τακτοποιημένη' },
      { icon: 'pulse', name: 'Keep-alive', text: 'Το σύστημα δεν μπαίνει ποτέ σε παύση' },
    ],
  },
  close: {
    kicker: 'Live σε project μας!',
    project: 'Noobs BC',
    titlePrefix: 'Εσύ ξεκουράζεσαι,',
    titleAccent: 'το σύστημα δουλεύει!',
    text: 'Λιγότερη χειροκίνητη δουλειά, λιγότερα λάθη, και όλα στην ώρα τους.',
    cta: 'Θες κι εσύ αυτοματοποίηση στην επιχείρησή σου; Στείλε μας μήνυμα!',
  },
};
