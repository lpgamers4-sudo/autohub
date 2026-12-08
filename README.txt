AUTOHUB 5.5 — PWA pakotne

Faili:
- index.html: AutoHub lietotne
- manifest.webmanifest: instalējamās tīmekļa lietotnes apraksts
- service-worker.js: kešošana un push notikumu apstrāde
- autohub-icon.svg: lietotnes ikona

Uzstādīšana telefonā:
1. Pirms pārcelšanas no vecā lokālā HTML faila atver AutoHub un izveido datu kopiju
   sadaļā Iestatījumi -> Datu kopija.
2. Ievieto šos failus vienā mapē tīmekļa serverī, kas izmanto HTTPS.
3. Atver HTTPS adresi telefonā.
4. Android: pārlūka izvēlnē izvēlies Install app / Add to Home Screen.
   iPhone: Safari Share -> Add to Home Screen.
5. Atver instalēto AutoHub, sadaļā Iestatījumi -> Atgādinājumi nospied
   “Atļaut paziņojumus”, un sākuma ekrānā ieslēdz vajadzīgo zvaniņu.
6. Importē iepriekš izveidoto AutoHub JSON datu kopiju, jo lokālā faila un HTTPS
   vietnes pārlūka krātuves ir atsevišķas.

Paziņojumu ierobežojums:
- AutoHub atgādinājumi lietotnē ir redzami vienmēr, un sistēmas paziņojumus tā var
  parādīt, kad lietotne ir atvērta un pārbauda termiņus.
- Paziņojumiem arī pēc pilnīgas lietotnes aizvēršanas vajadzīgs Web Push serveris
  (VAPID atslēgas, paziņojumu abonementu reģistrācija un servera nosūtīšana).
  Service Worker jau apstrādā saņemtos push notikumus, bet serveris šajā pakotnē
  nav pieslēgts, tāpēc aizvērtai lietotnei attālinātie paziņojumi vēl nav aktivizēti.

Dati tiek glabāti konkrētās ierīces/pārlūka lokālajā krātuvē. Regulāri veido kopijas.
