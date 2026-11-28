// "Ένα laptop αρκεί" — the lean developer setup: editor + AI + terminal basics.
// Second post of the violet triad (dark only). Logos: simple-icons / gilbarbara (CC0).

export const DEV_SETUP = {
  cover: {
    badge: 'Ένα laptop αρκεί!',
    titleTop: 'Το setup για να',
    titleAccent: 'χτίσεις',
    titleBottom: 'ό,τι θες!',
    intro: 'Λίγα, δωρεάν εργαλεία και σωστό υπόβαθρο. Με αυτά χτίζεις sites, apps και αυτοματισμούς, χωρίς να βασίζεσαι μόνο σε έναν AI βοηθό.',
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
        { slug: 'gitlens', icon: 'gitGraph', name: 'GitLens', role: 'Extension: βλέπεις ποιος άλλαξε τι και πότε, μέσα στον κώδικα.', color: '#4CAEE8' },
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
    titleAccent: 'ακριβό PC…',
    titleSuffix: '',
    items: [
      { icon: 'laptop', text: 'Ένα απλό laptop, Windows, Mac ή Linux.' },
      { icon: 'wallet', text: 'Όλα τα παραπάνω ξεκινάνε δωρεάν.' },
      { icon: 'brain', text: 'Χρειάζεσαι όμως υπόβαθρο: το AI βοηθάει, δεν χτίζει για σένα.' },
    ],
    punch: 'Υπόβαθρο, εργαλεία και μια ιδέα!',
    cta: 'Έχεις ιδέα αλλά όχι χρόνο; Στείλε μας μήνυμα!',
  },
};
