// Reel "Τι φτιάξαμε το 2026": all animated, no face. 30 fps, 1080×1920.
// Every cue is a subtitle line; [start, end] in seconds. Words in `accent` light up blue.

export const REEL_2026 = {
  fps: 30,
  duration: 30,
  cues: [
    { start: 0.5, end: 3.8, text: 'Πριν ένα χρόνο, το UBD ήταν μια ιδέα.', accent: ['ιδέα.'] },
    { start: 4.1, end: 6.8, text: 'Φέτος έγινε πολύ παραπάνω…', accent: ['πολύ', 'παραπάνω…'] },
    { start: 7.1, end: 14.6, text: 'Επιχειρήσεις που βγήκαν online μαζί μας!', accent: ['online'] },
    { start: 15.1, end: 16.9, text: 'Κουρείο με online κρατήσεις.', accent: ['κρατήσεις.'] },
    { start: 17.1, end: 18.9, text: 'Μεταφορική με το δικό της site.', accent: ['site.'] },
    { start: 19.3, end: 22.8, text: 'Και γίναμε χορηγοί! Το UBD πάνω στις φανέλες!', accent: ['χορηγοί!', 'φανέλες!'] },
    { start: 23.1, end: 25.8, text: 'Ευχαριστώ όσους μας εμπιστεύτηκαν.', accent: ['Ευχαριστώ'] },
    { start: 26.1, end: 29.8, text: 'Το 2027… το δικό σου;', accent: ['δικό', 'σου;'] },
  ],
  showcase: [
    { at: 15, project: 'Koulis 1980', label: 'Κουρείο', screen: 'koulis' },
    { at: 17, project: 'Leader Removals', label: 'Μεταφορική', screen: 'leader' },
  ],
  sponsor: { project: 'Noobs BC', label: 'Χορηγία UBD' },
  site: 'www.ubd.gr',
};
