/* [giro 542 PO-529] IL BROWSER DEL BANCO NON PARLA CON NESSUNO FUORI DAL GIOCO.
   Decisione PO 18/11 17:15 (dubbi dei giri 237 e 271): Chromium del banco che si collega a servizi di Google → «Spegnerlo».
   Riporta su main, rimisurato, il lavoro del giro 394 (ramo mai unito). Il Chromium «come distribuito» — quello del treno su
   GitHub Actions e di ogni macchina senza lo script dell'immagine cloud — apre da solo connessioni a servizi di Google che nessuna
   pagina del gioco ha chiesto (misura in docs/sviluppo/RAPPORTO-giro542.md). Playwright mette gia' --disable-background-networking,
   che NON li copre tutti.
   Ogni servizio e' mandato a un indirizzo locale chiuso (127.0.0.1:9), lo stesso schema dello script dell'immagine cloud.
   Niente --disable-features: Chromium obbedisce solo all'ULTIMO e cancellerebbe la lista che Playwright mette per conto suo.
   Solo servizi del browser: pagina, disegno e tempi restano quelli.
   Rosso: CPM_NO_G542=1 (o __CPM_NO_G542=1) = opzioni di prima, nessuna aggiunta. */
const CHIUSO = 'https://127.0.0.1:9';

export const ARGS_PRIVACY_542 = [
  `--autofill-server-url=${CHIUSO}/`,              // content-autofill.googleapis.com (riempimento automatico dei moduli)
  `--gcm-mcs-endpoint=${CHIUSO}`,                  // mtalk.google.com:5228 (notifiche push, visto dal proxy nei giri 187/237)
  `--gcm-checkin-url=${CHIUSO}/checkin`,           // registrazione GCM
  `--gcm-registration-url=${CHIUSO}/register`,
  `--component-updater=url-source=${CHIUSO}/`,     // aggiornamento componenti
  '--disable-component-update',
  '--disable-background-networking',
  '--disable-domain-reliability',
  '--disable-client-side-phishing-detection',
  '--safebrowsing-disable-auto-update',
  '--no-pings',
  '--disable-sync',
  '--no-first-run',
  '--metrics-recording-only',
];

export const privacySpenta542 = () => process.env.CPM_NO_G542 === '1' || process.env.__CPM_NO_G542 === '1';

/* Aggiunge le opzioni a un oggetto di lancio di Playwright (lo modifica e lo restituisce); non duplica cio' che c'e' gia'. */
export function conPrivacy542(opts = {}) {
  if (privacySpenta542()) return opts;
  const a = Array.isArray(opts.args) ? opts.args.slice() : [];
  for (const x of ARGS_PRIVACY_542) if (!a.includes(x)) a.push(x);
  opts.args = a;
  return opts;
}
