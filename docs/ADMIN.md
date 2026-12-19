# UBD admin: στήσιμο

Το admin ζει σε κρυφό path του ubd.gr, θέλει email, κωδικό και 2FA, και τα δεδομένα
είναι κλειδωμένα στη βάση (RLS): χωρίς admin ρόλο και 2FA δεν διαβάζεται τίποτα, ακόμα κι αν
κάποιος βρει το path. Κωδικοί και API keys δεν αποθηκεύονται εκεί.

## Μία φορά

1. **Supabase:** supabase.com > New project (π.χ. `ubd-admin`, region Frankfurt).
2. **Κλείσε τις εγγραφές:** Authentication > Sign In / Providers > απενεργοποίησε το
   "Allow new users to sign up".
3. **Ο λογαριασμός σου:** Authentication > Users > Add user > email + κωδικός, με "Auto Confirm".
4. **Βάση:** SQL Editor > New query > επικόλλησε όλο το `supabase/admin.sql` > Run.
   Μετά τρέξε μόνο την εντολή `update auth.users ...` του τέλους, με το δικό σου email.
5. **Κλειδιά:** Project Settings > API > αντίγραψε το Project URL και το `anon` key.
6. **Vercel** (project του ubd.gr) > Settings > Environment Variables, για Production:
   - `VITE_ADMIN_PATH` = το κρυφό path (είναι στο τοπικό `.env`, ξεκινάει με `/`)
   - `VITE_UBD_SUPABASE_URL` = το Project URL
   - `VITE_UBD_SUPABASE_ANON_KEY` = το anon key

   Μετά Deployments > Redeploy.
7. Άνοιξε `https://ubd.gr` + το κρυφό path, κάνε login και σκάναρε το QR με το Google
   Authenticator (ή όποιο authenticator έχεις). Από εκεί και πέρα θα ζητάει τον 6ψήφιο κωδικό.

Το κρυφό path δεν μπαίνει ποτέ στο repo (είναι δημόσιο). Για να το αλλάξεις, άλλαξε το
`VITE_ADMIN_PATH` στο Vercel και κάνε Redeploy.

## Τι έχει

- **Επισκόπηση:** έσοδα / έξοδα / καθαρά της χρονιάς, σταθερά μηνιαία, ανανεώσεις και domains
  που λήγουν στις επόμενες 60 μέρες, τηλέφωνα σε εκκρεμότητα.
- **Πελάτες:** καρτέλα ανά πελάτη με ανανεώσεις, πληρωμές, domains, admin links,
  λογαριασμούς και τηλέφωνα του.
- **Ανανεώσεις, Έσοδα, Domains, Admin links, Λογαριασμοί, Έξοδα, Τηλέφωνα, Ιδέες.**
