// [giro 755 PO-925] disturbo a scatti per macchina-755: 0-120 ms di calcolo, 0-80 ms di pausa, a caso. Lo avvia e lo ferma (per pid) il guardiano.
function giro(){ const t=Date.now()+Math.random()*120; while(Date.now()<t){} setTimeout(giro, Math.random()*80); } giro();
