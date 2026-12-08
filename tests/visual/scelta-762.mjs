/* ============================================================================
   scelta-762.mjs — L'ATTESA DOPO LA SCELTA D'EVENTO DIPENDE DA COSA E' SUCCESSO (giro 762, PO-959 + PO-1002)

   Causa misurata (misura-762.mjs, banco 7.999.272): «Vivi la Settimana» apre un modale ESTRATTO A CASO. Se e' un impulso o un
   momento di spogliatoio, la scelta cambia il giocatore e il gioco salva. Se e' il riepilogo della settimana («✅ Capito»: chiude
   il modale e basta, gli effetti erano gia' salvati) oppure se nessun bottone e' stato trovato, il giocatore NON cambia e il gioco
   NON salva: aspettare «una scrittura dopo la scelta» li' aspetta un evento che per costruzione non arriva, e il tetto di 15 s scade
   (misurato: «allineato true · scritture 1 > 1? · fermo 44374 ms», tap.evt 0). eventoConImpulso scarta comunque quel tentativo
   e riprova, ma il «non giudicato» restava registrato e faceva uscire career-critical con codice 1.

   Regola: se la scelta e' stata APPLICATA (contatore test-only __CPM_TAP449.evt > 0, scritto in modo sincrono da handleImpulseChoice)
   si aspetta il salvataggio DOPO la scelta, come prima, stesso tetto. Se non e' stata applicata (tentativo che verra' scartato) si
   aspetta solo il salvataggio allineato e fermo, senza pretendere una scrittura nuova. Il tetto non cambia.
   Rosso: CPM_NO_G762=1 = l'attesa di prima (scrittura nuova pretesa sempre).
   ============================================================================ */
import { attendiSalvataggio543 } from './lib/attese-543.mjs';

export async function attendiDopoScelta762(page, n4, info) {
  const evt = await page.evaluate(() => (window.__CPM_TAP449 || {}).evt || 0);
  if (process.env.CPM_NO_G762 !== '1' && (!info || evt === 0))
    return { applicata: false, ...(await attendiSalvataggio543(page, { motivo: 'scelta senza applicazione (tentativo scartato)' })) };
  return { applicata: evt > 0, ...(await attendiSalvataggio543(page, { dopo: n4, motivo: 'scelta d\'evento applicata' })) };
}
