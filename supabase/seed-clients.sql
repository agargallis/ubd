-- Αρχικοί πελάτες του UBD (τα projects του ubd.gr), με logo, site και τι κάναμε.
-- Τρέξε το ΜΕΤΑ το admin.sql: SQL Editor > New query > Run.
-- Μπορείς να το ξανατρέξεις: όποιος πελάτης υπάρχει ήδη (ίδιο όνομα) δεν ξαναμπαίνει.

alter table public.clients add column if not exists logo text;

insert into public.clients (name, business, website, logo, status, notes)
select v.name, v.business, v.website, v.logo, 'active', v.notes
from (
  values
    ('Άσπρο Πρόβατο Κρεατοφαγείον', 'Εστιατόριο', 'https://aspro-provato.gr', 'https://i.imgur.com/8mTd5fq.png',
     'Site, Instagram, Google My Business. Instagram: https://www.instagram.com/aspro_provato/'),
    ('Έπρεπε', 'Εστιατόριο', 'https://eprepe-salamina.gr', 'https://i.imgur.com/y0MDg7Y.png',
     'Site, Instagram, Google Profile. Instagram: https://www.instagram.com/eprepemplelimanaki/'),
    ('Λιοτρίβι', 'Κατάστημα', 'https://liotriviperisteri.gr', 'https://i.imgur.com/NzHvqVX.png',
     'Site, Instagram, Google Profile, React App. Instagram: https://www.instagram.com/liotrivi_peristeri/'),
    ('Giafaliscar', null, 'https://giafaliscar.gr', 'https://i.imgur.com/swE8yJq.png',
     'Site, Instagram, Google Profile. Instagram: https://www.instagram.com/giafaliscar/'),
    ('Jim Vlachos', 'Μουσικός', 'https://jimvlachos.gr', 'https://i.imgur.com/DqZTyop.png',
     'Site, Instagram. Instagram: https://www.instagram.com/jim.vlachos/'),
    ('Kalamaki Lab', null, 'https://linktr.ee/kalamakilab', 'https://i.imgur.com/lk2rBNd.png',
     'Linktree, Instagram, Google Profile. Instagram: https://www.instagram.com/kalamaki_lab/'),
    ('Aggelos Zaxariou', 'Προσωπικό portfolio', 'https://aggeloszax.github.io', 'https://www.ubd.gr/AG.png',
     'Site, Instagram. Instagram: https://www.instagram.com/_zaxariou/'),
    ('Μεταξύ Μας', 'Εστιατόριο', 'https://metaxumas.gr', 'https://www.ubd.gr/2.png',
     'Site, Instagram, Google Profile, React App. Instagram: https://www.instagram.com/metaxu.mas/'),
    ('Noobs BC', 'Ομάδα μπάσκετ', 'https://noobs.gr', 'https://i.imgur.com/r4zoNQ3.png',
     'Site, Instagram, Google Profile. Instagram: https://www.instagram.com/noobs.gr/'),
    ('SS Moto', null, 'https://ssmoto.gr', 'https://i.imgur.com/jzgQAv4.png',
     'Site, Instagram, Google Profile. Instagram: https://www.instagram.com/ssmoto.gr/'),
    ('AEK of Peristeri BC', 'Ομάδα μπάσκετ', 'https://aekperisterioubc.gr', 'https://i.imgur.com/hMB8R7q.png',
     'Site, Instagram, Google Profile. Instagram: https://www.instagram.com/aekperisterioubc/'),
    ('Mathletes', 'Πλατφόρμα μαθηματικών', 'https://mathletes.gr', 'https://www.ubd.gr/mathletes.webp',
     'Site, Instagram. Instagram: https://www.instagram.com/mathletes_gr'),
    ('Koulis 1980', 'Κουρείο', 'https://koulis80.gr', 'https://www.ubd.gr/koulis1980.webp',
     'Site, Instagram, Google Profile. Instagram: https://www.instagram.com/koulis_1980/'),
    ('Leader Removals', 'Μετακομίσεις', 'https://metakomizete.gr', 'https://www.ubd.gr/leader-removals.webp',
     'Site, Google Profile.')
) as v (name, business, website, logo, notes)
where not exists (select 1 from public.clients c where c.name = v.name);
