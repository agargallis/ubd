// "Posts στο στυλ του site σου" — beginner-friendly guide to building social posts (Instagram,
// TikTok, LinkedIn, Facebook) from a website's own UI. Same UI as the free-tools carousel,
// in its own palette (social-frame--violet).

export const SITE_POSTS_GUIDE = {
  cover: {
    badge: 'Αυτό δεν πρέπει να το χάσεις!',
    titleTop: 'Posts στο',
    titleAccent: 'στυλ',
    titleBottom: 'του site σου!',
    intro: 'Πώς φτιάχνουμε posts για Instagram, TikTok, LinkedIn & Facebook με τον κώδικα και το design του ίδιου του site, βήμα βήμα.',
    swipe: 'Σύρε για τα βήματα',
  },
  slides: [
    {
      id: 'setup',
      category: 'Βήμα 1 · Το στήσιμο',
      titlePrefix: 'Ξεκίνα από το',
      titleAccent: 'site!',
      items: [
        { icon: 'palette', name: 'Χρώματα & fonts', role: 'Παίρνεις τα ίδια tokens από το CSS του site: χρώματα, γραμματοσειρές, σκιές.' },
        { icon: 'component', name: 'Ίδια components', role: 'Κάρτες, κουμπιά και τίτλοι έρχονται κατευθείαν από τον κώδικα του site.' },
        { icon: 'frame', name: 'Σταθερό πλαίσιο', role: 'Logo πάνω, στοιχεία κάτω, στη σωστή διάσταση για κάθε social.' },
        { icon: 'guide', name: 'Αρχείο-οδηγός', role: 'Οι κανόνες του design σε ένα αρχείο, που τους ακολουθεί και ο AI βοηθός σε κάθε νέο post.' },
      ],
    },
    {
      id: 'export',
      category: 'Βήμα 2 · Η παραγωγή',
      titlePrefix: 'Από τον κώδικα στο',
      titleAccent: 'PNG!',
      items: [
        { icon: 'preview', name: 'Live preview', role: 'Βλέπεις κάθε post στον browser και το διορθώνεις αμέσως.' },
        { icon: 'download', name: 'Export με 1 εντολή', role: 'Όλα τα posts βγαίνουν σε PNG υψηλής ανάλυσης μαζί.' },
        { icon: 'theme', name: 'Dark & Light', role: 'Το ίδιο post σε δύο εκδοχές, χωρίς να το ξανασχεδιάσεις.' },
        { icon: 'bot', name: 'AI βοηθός', role: 'Το Claude Code γράφει και διορθώνει τον κώδικα μαζί σου.' },
      ],
    },
  ],
  why: {
    category: 'Γιατί αξίζει;',
    titlePrefix: 'Ένα design,',
    titleAccent: 'παντού!',
    items: [
      { icon: 'badge', text: 'Instagram, TikTok, LinkedIn & Facebook μοιάζουν 100% με το site σου.' },
      { icon: 'repeat', text: 'Νέο post σε λεπτά: αλλάζεις μόνο το κείμενο.' },
      { icon: 'layers', text: 'Αλλάζει κάτι στο site; Αλλάζουν και τα posts.' },
    ],
    stack: [
      { slug: 'react', name: 'React', color: '#61DAFB' },
      { slug: 'vite', name: 'Vite', color: '#9135FF' },
      { slug: 'tailwindcss', name: 'Tailwind', color: '#06B6D4' },
      { slug: 'puppeteer', name: 'Puppeteer', color: null },
      { slug: 'claude', name: 'Claude Code', color: '#D97757' },
    ],
    cta: 'Θες κι εσύ social στο στυλ του site σου; Στείλε μας μήνυμα!',
  },
};
