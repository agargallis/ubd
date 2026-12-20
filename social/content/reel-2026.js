// Reel "Τι φτιάξαμε το 2026": all animated, no face, light mode. 30 fps, 1080×1920.
// Projects run from the first to the latest. `screen` = real capture of the site in a phone;
// without one, the phone shows the client's logo as a social profile (social media work).

export const REEL_2026 = {
  fps: 30,
  intro: [
    { start: 0.4, end: 3.1, text: 'Πριν ένα χρόνο, η UBD ήταν μια ιδέα.', accent: ['ιδέα.'] },
    { start: 3.2, end: 4.9, text: 'Δες πώς μεγαλώσαμε!', accent: ['μεγαλώσαμε!'] },
  ],
  perProject: 2.7,
  projects: [
    { project: 'Άσπρο Πρόβατο Κρεατοφαγείον', name: 'Άσπρο Πρόβατο', kind: 'Site · Social · Google', screen: 'aspro-provato', scroll: 560, text: 'Η αρχή μας, σε ένα από τα καλύτερα κρεατοφαγεία του Αιγαλέου!', accent: ['αρχή', 'μας,'] },
    { project: 'Έπρεπε', name: 'Έπρεπε', kind: 'Site · Social · Google', screen: 'eprepe', text: 'Το μαγευτικό Μπλε Λιμανάκι & το Έπρεπε πήραν ψηφιακή εικόνα!', accent: ['ψηφιακή', 'εικόνα!'] },
    { project: 'Λιοτρίβι', name: 'Λιοτρίβι', kind: 'Site · Social · Google', screen: 'liotrivi', text: 'Το Λιοτρίβι είναι ορατό πρώτη φορά στην ιστορία του!', accent: ['ορατό', 'πρώτη', 'φορά'] },
    { project: 'Giafaliscar', name: 'Giafaliscar', kind: 'Site · Social · Google', screen: 'giafaliscar', text: 'Και το Giafaliscar έγινε ορατό για πρώτη φορά!', accent: ['ορατό', 'πρώτη', 'φορά!'] },
    { project: 'Jim Vlachos', name: 'Jim Vlachos', kind: 'Site · Social', screen: 'jim-vlachos', text: 'Από τους πρώτους Έλληνες μπουζουξήδες που απέκτησε ιστοσελίδα!', accent: ['μπουζουξήδες', 'ιστοσελίδα!'] },
    { project: 'Kalamaki Lab', name: 'Kalamaki Lab', kind: 'Social Media', text: 'Όλα τα links σε ένα σημείο, με στυλ!', accent: ['στυλ!'] },
    { project: 'Μεταξύ Μας', name: 'Μεταξύ Μας', kind: 'Site · Google · App', screen: 'metaxu-mas', text: 'Site, Google και app για τον κατάλογο!', accent: ['app'] },
    { project: 'Noobs BC', name: 'Noobs BC', kind: 'Χορηγία UBD', screen: 'noobs', text: 'Μια ομάδα μπάσκετ… και γίναμε χορηγοί!', accent: ['χορηγοί!'], sponsor: true },
    { project: 'SS Moto', name: 'SS Moto', kind: 'Social Media', text: 'Για τους λάτρεις των δύο τροχών!', accent: ['δύο', 'τροχών!'] },
    { project: 'AEK of Peristeri BC', name: 'ΑΕΚ Περιστερίου BC', kind: 'Social Media', text: 'Δεύτερη ομάδα μπάσκετ στο ρόστερ!', accent: ['ρόστερ!'] },
    { project: 'Mathletes', name: 'Mathletes', kind: 'Πλατφόρμα', screen: 'mathletes', text: 'Μια ολόκληρη πλατφόρμα για μαθηματικά!', accent: ['πλατφόρμα'] },
    { project: 'Koulis 1980', name: 'Koulis 1980', kind: 'Site · Κρατήσεις', screen: 'koulis', text: 'Κουρείο με online κρατήσεις σε λίγα κλικ!', accent: ['online', 'κρατήσεις'] },
    { project: 'Leader Removals', name: 'Leader Removals', kind: 'Site · Google', screen: 'leader', text: 'Μεταφορική με site που φέρνει πελάτες!', accent: ['πελάτες!'] },
  ],
  outro: [
    { after: 0.2, length: 3.1, text: 'Ευχαριστώ όσους μας εμπιστεύτηκαν!', accent: ['Ευχαριστώ'] },
    { after: 3.4, length: 4.4, text: 'Το 2027… το δικό σου;', accent: ['δικό', 'σου;'] },
  ],
  site: 'www.ubd.gr',
};
