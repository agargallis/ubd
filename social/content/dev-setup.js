// "Ένα laptop αρκεί" — the lean developer setup: editor + AI + terminal basics.
// Second post of the violet triad (dark only). Logos: simple-icons / gilbarbara (CC0).

export const DEV_SETUP = {
  cover: {
    badge: 'Ένα laptop αρκεί!',
    titleTop: 'Το setup για να',
    titleAccent: 'χτίσεις',
    titleBottom: 'ό,τι θες',
    intro: 'Λίγα, δωρεάν εργαλεία. Με αυτά χτίζεις sites, apps και αυτοματισμούς, ακόμα κι αν δεν είσαι (ακόμα) προγραμματιστής.',
    swipe: 'Σύρε για το setup',
  },
  slides: [
    {
      id: 'editor',
      category: 'Editor & AI',
      titlePrefix: 'Όλα μέσα στο',
      titleAccent: 'VS Code!',
      items: [
        { slug: 'vscode', name: 'VS Code', role: 'Ο δωρεάν editor όπου γράφεις, τρέχεις και βλέπεις τα πάντα.', color: null },
        { slug: 'claude', name: 'Claude Code', role: 'Extension: AI που διαβάζει το project σου και χτίζει μαζί σου.', color: '#D97757' },
        { slug: 'openai', name: 'Codex', role: 'Extension: ο AI βοηθός της OpenAI, για κώδικα και διορθώσεις.', color: '#ffffff' },
        { slug: 'prettier', name: 'Prettier & ESLint', role: 'Extensions: καθαρός κώδικας και λάθη που φαίνονται πριν τρέξει.', color: '#F7B93E' },
      ],
    },
    {
      id: 'terminal',
      category: 'Τα βασικά',
      titlePrefix: 'Μην φοβάσαι το',
      titleAccent: 'terminal!',
      items: [
        { slug: 'gnubash', name: 'Terminal / Bash', role: 'cd, ls, npm run dev: 10 εντολές φτάνουν για να ξεκινήσεις.', color: '#4EAA25' },
        { slug: 'git', name: 'Git & GitHub', role: 'Κάθε αλλαγή σώζεται, και γυρνάς πίσω όποτε θες.', color: '#F05032' },
        { slug: 'nodedotjs', name: 'Node.js & npm', role: 'Τρέχεις το project σου και κατεβάζεις έτοιμα πακέτα.', color: '#5FA04E' },
        { slug: 'googlechrome', name: 'DevTools', role: 'Στον browser: βλέπεις πώς φαίνεται σε κινητό και τι δεν δουλεύει.', color: null },
      ],
    },
  ],
  close: {
    category: 'Το συμπέρασμα',
    titlePrefix: 'Δεν χρειάζεσαι',
    titleAccent: 'ακριβό PC',
    titleSuffix: '',
    items: [
      { icon: 'laptop', text: 'Ένα απλό laptop, Windows, Mac ή Linux.' },
      { icon: 'wallet', text: 'Όλα τα παραπάνω ξεκινάνε δωρεάν.' },
      { icon: 'bot', text: 'Ο AI βοηθός γεμίζει ό,τι δεν ξέρεις ακόμα.' },
    ],
    punch: 'Το μόνο που χρειάζεσαι είναι μια ιδέα!',
    cta: 'Έχεις ιδέα αλλά όχι χρόνο; Στείλε μας μήνυμα!',
  },
};
