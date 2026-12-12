// One config per table: the list columns and the form fields. The generic Section and
// RecordForm components build the screens from these.

export const PERIODS = [
  { value: 'once', label: 'Εφάπαξ' },
  { value: 'monthly', label: 'Μηνιαία' },
  { value: 'yearly', label: 'Ετήσια' },
];

export const CLIENT_STATUS = [
  { value: 'lead', label: 'Υποψήφιος' },
  { value: 'active', label: 'Ενεργός' },
  { value: 'paused', label: 'Σε παύση' },
  { value: 'past', label: 'Παλιός' },
];

export const IDEA_STATUS = [
  { value: 'idea', label: 'Ιδέα' },
  { value: 'planned', label: 'Στα σχέδια' },
  { value: 'live', label: 'Ενεργή' },
];

export const PROVIDERS = ['Supabase', 'Resend', 'Vercel', 'Netlify', 'Hostinger', 'GitHub', 'Google', 'Άλλο'].map((p) => ({ value: p, label: p }));

export const labelOf = (options, value) => options.find((o) => o.value === value)?.label ?? value ?? '';

export const SECTIONS = {
  clients: {
    title: 'Πελάτες',
    singular: 'πελάτη',
    order: ['name', true],
    columns: ['name', 'business', 'status', 'phone'],
    fields: [
      { name: 'name', label: 'Όνομα', type: 'text', required: true, withLogo: true },
      { name: 'business', label: 'Είδος επιχείρησης', type: 'text' },
      { name: 'status', label: 'Κατάσταση', type: 'select', options: CLIENT_STATUS, default: 'active' },
      { name: 'contact', label: 'Υπεύθυνος', type: 'text' },
      { name: 'phone', label: 'Τηλέφωνο', type: 'text' },
      { name: 'email', label: 'Email', type: 'text' },
      { name: 'website', label: 'Site', type: 'url' },
      { name: 'logo', label: 'Logo (link εικόνας)', type: 'url' },
      { name: 'started_on', label: 'Ξεκινήσαμε', type: 'date' },
      { name: 'notes', label: 'Σημειώσεις', type: 'textarea' },
    ],
  },
  services: {
    title: 'Ανανεώσεις',
    singular: 'υπηρεσία',
    order: ['next_due', true],
    columns: ['title', 'client_id', 'amount', 'period', 'next_due'],
    fields: [
      { name: 'client_id', label: 'Πελάτης', type: 'client' },
      { name: 'title', label: 'Υπηρεσία', type: 'text', required: true, placeholder: 'π.χ. Hosting + συντήρηση' },
      { name: 'amount', label: 'Ποσό (€)', type: 'number', required: true },
      { name: 'period', label: 'Χρέωση', type: 'select', options: PERIODS, default: 'yearly' },
      { name: 'next_due', label: 'Επόμενη ανανέωση', type: 'date' },
      { name: 'active', label: 'Ενεργή', type: 'bool', default: true },
      { name: 'notes', label: 'Σημειώσεις', type: 'textarea' },
    ],
  },
  payments: {
    title: 'Έσοδα',
    singular: 'πληρωμή',
    order: ['paid_on', false],
    columns: ['paid_on', 'client_id', 'description', 'amount'],
    fields: [
      { name: 'client_id', label: 'Πελάτης', type: 'client' },
      { name: 'amount', label: 'Ποσό (€)', type: 'number', required: true },
      { name: 'paid_on', label: 'Ημερομηνία', type: 'date', default: 'today' },
      { name: 'description', label: 'Για', type: 'text', placeholder: 'π.χ. Site, προκαταβολή' },
    ],
  },
  domains: {
    title: 'Domains',
    singular: 'domain',
    order: ['expires_on', true],
    columns: ['domain', 'client_id', 'registrar', 'expires_on', 'auto_renew'],
    fields: [
      { name: 'domain', label: 'Domain', type: 'text', required: true, placeholder: 'π.χ. metakomizete.gr' },
      { name: 'client_id', label: 'Πελάτης', type: 'client' },
      { name: 'registrar', label: 'Πάροχος', type: 'text', placeholder: 'π.χ. Papaki, Hostinger' },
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
      { name: 'label', label: 'Για ποιον', type: 'text', required: true, placeholder: 'π.χ. Koulis 1980', withClientLogo: true },
      { name: 'client_id', label: 'Πελάτης', type: 'client' },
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
      { name: 'client_id', label: 'Πελάτης', type: 'client' },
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
    title: 'Τηλέφωνα',
    singular: 'τηλέφωνο',
    order: ['due_on', true],
    columns: ['person', 'phone', 'reason', 'due_on', 'done'],
    fields: [
      { name: 'person', label: 'Ποιος', type: 'text', required: true },
      { name: 'phone', label: 'Τηλέφωνο', type: 'text' },
      { name: 'client_id', label: 'Πελάτης', type: 'client' },
      { name: 'reason', label: 'Για τι', type: 'textarea' },
      { name: 'due_on', label: 'Μέχρι', type: 'date' },
      { name: 'done', label: 'Έγινε', type: 'bool', default: false },
    ],
  },
  ideas: {
    title: 'Ιδέες',
    singular: 'ιδέα',
    order: ['created_at', false],
    columns: ['title', 'status', 'price'],
    fields: [
      { name: 'title', label: 'Υπηρεσία', type: 'text', required: true },
      { name: 'status', label: 'Κατάσταση', type: 'select', options: IDEA_STATUS, default: 'idea' },
      { name: 'price', label: 'Τιμή (€)', type: 'number' },
      { name: 'description', label: 'Περιγραφή', type: 'textarea' },
    ],
  },
};
