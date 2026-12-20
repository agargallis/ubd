// Reel "Τι φτιάξαμε το 2026": all animated, no face, light mode. 30 fps, 1080×1920.
// Projects run from the first to the latest. `screen` = a recorded phone scroll of the site
// (social/reel/capture-sites.cjs); without one, the phone shows the client's logo as a social
// profile (social media work).

export const REEL_2026 = {
  fps: 30,
  intro: [
    { start: 0.4, end: 3.1, text: 'Πριν ένα χρόνο, η UBD ήταν μια ιδέα.', accent: ['ιδέα.'] },
    { start: 3.2, end: 4.9, text: 'Δες πώς μεγαλώσαμε!', accent: ['μεγαλώσαμε!'] },
  ],
  perProject: 4.2,
  projects: [
    { project: 'Άσπρο Πρόβατο Κρεατοφαγείον', name: 'Άσπρο Πρόβατο', screen: 'aspro-provato', text: 'Η αρχή μας, σε ένα από τα καλύτερα κρεατοφαγεία του Αιγαλέου!', accent: ['αρχή', 'μας,'] },
    { project: 'Έπρεπε', name: 'Έπρεπε', screen: 'eprepe', text: 'Το μαγευτικό Μπλε Λιμανάκι & το Έπρεπε πήραν ψηφιακή εικόνα!', accent: ['ψηφιακή', 'εικόνα!'] },
    { project: 'Λιοτρίβι', name: 'Λιοτρίβι', screen: 'liotrivi', text: 'Το Λιοτρίβι είναι ορατό πρώτη φορά στην ιστορία του!', accent: ['ορατό', 'πρώτη', 'φορά'] },
    { project: 'Giafaliscar', name: 'Giafaliscar', screen: 'giafaliscar', text: 'Και ο Giafaliscar έγινε ορατός για πρώτη φορά!', accent: ['ορατός', 'πρώτη', 'φορά!'] },
    { project: 'Jim Vlachos', name: 'Jim Vlachos', screen: 'jim-vlachos', text: 'Από τους πρώτους Έλληνες μπουζουξήδες που απέκτησε ιστοσελίδα!', accent: ['μπουζουξήδες', 'ιστοσελίδα!'] },
    { project: 'Kalamaki Lab', name: 'Kalamaki Lab', text: 'Όλα τα links σε ένα σημείο, με στυλ!', accent: ['στυλ!'] },
    { project: 'Μεταξύ Μας', name: 'Μεταξύ Μας', screen: 'metaxu-mas', text: 'Site, Google και app για τον κατάλογο!', accent: ['app'] },
    { project: 'Noobs BC', name: 'Noobs BC', screen: 'noobs', text: 'Μια ομάδα μπάσκετ… και γίναμε χορηγοί!', accent: ['χορηγοί!'] },
    { project: 'SS Moto', name: 'SS Moto', text: 'Για τους λάτρεις των δύο τροχών!', accent: ['δύο', 'τροχών!'] },
    { project: 'AEK of Peristeri BC', name: 'ΑΕΚ Περιστερίου BC', text: 'Δεύτερη ομάδα μπάσκετ στο ρόστερ!', accent: ['ρόστερ!'] },
    { project: 'Mathletes', name: 'Mathletes', screen: 'mathletes', text: 'Μια ολόκληρη πλατφόρμα για μαθηματικά!', accent: ['πλατφόρμα'] },
    { project: 'Koulis 1980', name: 'Koulis 1980', screen: 'koulis', text: 'Κουρείο με online κρατήσεις σε λίγα κλικ!', accent: ['online', 'κρατήσεις'] },
    { project: 'Leader Removals', name: 'Leader Removals', screen: 'leader', text: 'Μεταφορική με site που φέρνει πελάτες!', accent: ['πελάτες!'] },
  ],
  outro: [
    { after: 0.2, length: 3.1, text: 'Ευχαριστώ όσους μας εμπιστεύτηκαν!', accent: ['Ευχαριστώ'] },
    { after: 3.6, length: 5.6, text: 'Το 2027… μήπως ήρθε η δική σου ώρα;', accent: ['δική', 'σου', 'ώρα;'] },
  ],
  site: 'www.ubd.gr',
};
