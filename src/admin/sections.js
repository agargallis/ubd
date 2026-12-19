// One config per table: the list columns and the form fields. The generic Section and
// RecordForm components build the screens from these.

export const PERIODS = [
  { value: 'once', label: 'Εφάπαξ' },
  { value: 'monthly', label: 'Μηνιαία' },
  { value: 'yearly', label: 'Ετήσια' },
];

export const CLIENT_STATUS = [
  { value: 'active', label: 'Ενεργός' },
  { value: 'paused', label: 'Σε παύση' },
  { value: 'past', label: 'Παλιός' },
];

export const KINDS = [
  { value: 'client', label: 'Πελάτης' },
  { value: 'project', label: 'Δικό μου project' },
];

export const IDEA_STATUS = [
  { value: 'idea', label: 'Ιδέα' },
  { value: 'planned', label: 'Στα σχέδια' },
  { value: 'live', label: 'Ενεργή' },
];

export const PROVIDERS = ['Supabase', 'Resend', 'Formspree', 'Vercel', 'Netlify', 'Hostinger', 'GitHub', 'Google', 'Άλλο'].map((p) => ({ value: p, label: p }));

export const labelOf = (options, value) => options.find((o) => o.value === value)?.label ?? value ?? '';

export const SECTIONS = {
  clients: {
    title: 'Πελάτες',
    singular: 'πελάτη',
    order: ['name', true],
    columns: ['name', 'business', 'status', 'phone'],
    fields: [
      { name: 'name', label: 'Όνομα', type: 'text', required: true, withLogo: true },
      { name: 'kind', label: 'Τι είναι', type: 'select', options: KINDS, default: 'client' },
      { name: 'business', label: 'Είδος επιχείρησης', type: 'text' },
      { name: 'status', label: 'Κατάσταση', type: 'select', options: CLIENT_STATUS, default: 'active' },
      { name: 'phone', label: 'Τηλέφωνο', type: 'tel' },
      { name: 'email', label: 'Email', type: 'text' },
      { name: 'website', label: 'Site', type: 'url' },
      { name: 'logo', label: 'Logo (Imgur link)', type: 'url', placeholder: 'https://i.imgur.com/....png' },
      { name: 'started_on', label: 'Ξεκινήσαμε', type: 'date' },
      { name: 'notes', label: 'Τι κάναμε', type: 'textarea' },
    ],
  },
  services: {
    title: 'Ανανεώσεις',
    singular: 'υπηρεσία',
    order: ['next_due', true],
    columns: ['title', 'client_id', 'amount', 'period', 'next_due'],
    fields: [
      { name: 'client_id', label: 'Πελάτης ή project', type: 'client' },
      { name: 'title', label: 'Υπηρεσία', type: 'text', required: true, placeholder: 'π.χ. Hosting + συντήρηση' },
      { name: 'amount', label: 'Ποσό (€)', type: 'number', required: true },
      { name: 'period', label: 'Χρέωση', type: 'select', options: PERIODS, default: 'yearly' },
      { name: 'next_due', label: 'Επόμενη ανανέωση', type: 'date' },
      { name: 'active', label: 'Ενεργή', type: 'bool', default: true },
      { name: 'notes', label: 'Σημειώσεις', type: 'textarea' },
    ],
  },
  payments: {
    title: 'Χρήματα',
    singular: 'ποσό',
    noTotal: true,
    order: ['paid_on', false],
    columns: ['description', 'paid_on', 'received', 'amount'],
    fields: [
      { name: 'client_id', label: 'Πελάτης ή project', type: 'client' },
      { name: 'amount', label: 'Ποσό (€)', type: 'number', required: true },
      { name: 'received', label: 'Πληρώθηκε', type: 'bool', default: true, trueLabel: 'Πληρώθηκε', falseLabel: 'Χρωστάει' },
      { name: 'paid_on', label: 'Πότε', type: 'date', default: 'today' },
      { name: 'description', label: 'Για', type: 'text', placeholder: 'π.χ. Site, προκαταβολή' },
    ],
  },
  sponsorships: {
    title: 'Χορηγίες',
    singular: 'χορηγία',
    order: ['given_on', false],
    columns: ['client_id', 'amount', 'perk', 'given_on'],
    fields: [
      { name: 'client_id', label: 'Σε ποιον', type: 'client', required: true },
      { name: 'amount', label: 'Έδωσα (€)', type: 'number', required: true },
      { name: 'given_on', label: 'Ημερομηνία', type: 'date', default: 'today' },
      { name: 'perk', label: 'Τι παίρνω πίσω', type: 'text', placeholder: 'π.χ. Λογότυπο UBD στις φανέλες' },
      { name: 'includes_site', label: 'Τους έφτιαξα και το site', type: 'bool', default: true, trueLabel: 'Ναι', falseLabel: 'Όχι' },
      { name: 'active', label: 'Τρέχει ακόμα', type: 'bool', default: true, trueLabel: 'Ναι', falseLabel: 'Έληξε' },
      { name: 'notes', label: 'Σημειώσεις', type: 'textarea' },
    ],
  },
  contacts: {
    title: 'Τηλέφωνα',
    singular: 'τηλέφωνο',
    order: ['name', true],
    columns: ['client_id', 'name', 'phone', 'notes'],
    fields: [
      { name: 'client_id', label: 'Πελάτης', type: 'client', required: true, clientsOnly: true },
      { name: 'name', label: 'Ποιος', type: 'text', placeholder: 'π.χ. Ιδιοκτήτης' },
      { name: 'phone', label: 'Τηλέφωνο', type: 'tel', required: true },
      { name: 'notes', label: 'Σημειώσεις', type: 'text' },
    ],
  },
  domains: {
    title: 'Domains',
    singular: 'domain',
    order: ['expires_on', true],
    columns: ['domain', 'client_id', 'registrar', 'expires_on', 'auto_renew'],
    fields: [
      { name: 'domain', label: 'Domain', type: 'text', required: true, placeholder: 'π.χ. metakomizete.gr' },
      { name: 'client_id', label: 'Πελάτης ή project', type: 'client' },
      { name: 'registrar', label: 'Πάροχος domain', type: 'text', placeholder: 'π.χ. Papaki' },
      { name: 'hosting', label: 'Hosting', type: 'text', placeholder: 'π.χ. Netlify, Vercel' },
      { name: 'expires_on', label: 'Λήγει', type: 'date' },
      { name: 'auto_renew', label: 'Αυτόματη ανανέωση', type: 'bool', default: false },
      { name: 'yearly_cost', label: 'Κόστος/χρόνο (€)', type: 'number' },
      { name: 'notes', label: 'Σημειώσεις', type: 'textarea' },
    ],
  },
  links: {
    title: 'Admin links',
    singular: 'link',
    order: ['label', true],
    columns: ['label', 'url'],
    fields: [
      { name: 'label', label: 'Για ποιον', type: 'text', required: true, placeholder: 'π.χ. Koulis 1980 ή by', withClientLogo: true },
      { name: 'client_id', label: 'Πελάτης ή project', type: 'client' },
      { name: 'url', label: 'URL', type: 'url', required: true },
      { name: 'notes', label: 'Σημειώσεις', type: 'textarea' },
    ],
  },
  accounts: {
    title: 'Λογαριασμοί',
    singular: 'λογαριασμό',
    order: ['provider', true],
    groupBy: 'provider',
    columns: ['provider', 'client_id', 'project', 'login_email', 'plan'],
    fields: [
      { name: 'provider', label: 'Υπηρεσία', type: 'select', options: PROVIDERS, default: 'Supabase', required: true, brand: true },
      { name: 'client_id', label: 'Πελάτης ή project', type: 'client' },
      { name: 'login_email', label: 'Email λογαριασμού', type: 'text' },
      { name: 'project', label: 'Project', type: 'text' },
      { name: 'plan', label: 'Πλάνο', type: 'text', placeholder: 'π.χ. Free, Pro' },
      { name: 'url', label: 'Link', type: 'url' },
      { name: 'notes', label: 'Σημειώσεις (όχι κωδικοί)', type: 'textarea' },
    ],
  },
  expenses: {
    title: 'Έξοδα',
    singular: 'έξοδο',
    order: ['spent_on', false],
    columns: ['spent_on', 'title', 'category', 'period', 'amount'],
    fields: [
      { name: 'title', label: 'Τι', type: 'text', required: true },
      { name: 'amount', label: 'Ποσό (€)', type: 'number', required: true },
      { name: 'spent_on', label: 'Ημερομηνία', type: 'date', default: 'today' },
      { name: 'period', label: 'Χρέωση', type: 'select', options: PERIODS, default: 'once' },
      { name: 'category', label: 'Κατηγορία', type: 'text', placeholder: 'π.χ. Εργαλεία, Domains' },
      { name: 'notes', label: 'Σημειώσεις', type: 'textarea' },
    ],
  },
  calls: {
    title: 'Πιθανοί πελάτες',
    singular: 'τηλέφωνο',
    order: ['done', true],
    columns: ['person', 'phone', 'reason', 'done'],
    fields: [
      { name: 'person', label: 'Ποιος', type: 'text', required: true },
      { name: 'phone', label: 'Τηλέφωνο', type: 'tel' },
      { name: 'client_id', label: 'Είναι ήδη πελάτης; (τότε πάει στα τηλέφωνά του)', type: 'client', clientsOnly: true },
      { name: 'reason', label: 'Σημειώσεις', type: 'textarea' },
      { name: 'done', label: 'Το πήρα', type: 'bool', default: false, trueLabel: 'Το πήρα', falseLabel: 'Να πάρω' },
    ],
  },
  ideas: {
    title: 'Ιδέες',
    singular: 'ιδέα',
    order: ['created_at', false],
    columns: ['title', 'description'],
    fields: [
      { name: 'title', label: 'Ιδέα', type: 'text', required: true },
      { name: 'description', label: 'Λεπτομέρειες', type: 'textarea' },
    ],
  },
};
