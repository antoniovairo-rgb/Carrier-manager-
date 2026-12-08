/* [giro 826 PO-1020] Quando un salto del pallone e' «coperto» dallo stacco nero.
   Prima (maschera di parete): v.mask = max(300, durata) ms dal timbro dello stacco, che conta come coperti anche i ms prima che
   l'animazione CSS parta (100-250 ms su telefono lento, giro 758), la salita (0-18%) e la dissolvenza d'uscita (52-100%).
   Ora (nero vero): il varco porta `op`, l'opacita' calcolata dello stacco nel fotogramma del salto; coperto solo da 0,9 in su
   (lo stesso criterio di camera-cut-mask, giro 797). `nascosto` (primo fotogramma dopo il campo 2D, giro 40) resta: li' il
   «prima» non era a schermo. Un varco senza `op` (pagina vecchia) ricade sulla maschera: mai un verde fabbricato dalla mancanza.
   Rosso `no826` (CPM_NO_G826=1) = la lettura di prima: la maschera di parete e il bit 16 dell'anello. */
export const SOGLIA_NERO_826 = 0.9;
export function copertoDaStacco826(v, fb, no826) {
  if (!v) return false;
  if (v.nascosto) return true;
  if (!no826 && typeof v.op === 'number') return v.op >= SOGLIA_NERO_826;
  return !!(v.mask || ((fb | 0) & 16));
}
