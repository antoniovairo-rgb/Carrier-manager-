# assets/teste470 — provenienza e licenza (giro 470, PO-700)

| File | Che cos'è | Origine | Licenza |
|---|---|---|---|
| `testa-lod0.glb`, `testa-lod1.glb`, `testa-lod2.glb` | la sola maglia della testa, ripulita (cranio liscio, mezzeria cucita, bocca e sopracciglia attenuate, UV reimpaginate, colore dei vertici). Nessuna immagine, nessuno scheletro | **opera derivata** dalla maglia `Mesh.011` di `assets/cgtrader-review-lod{0,1,2}-kit-adapter.glb` (pacchetto CGTrader «Soccer Player - Rigged Low-poly 3D model»), con `tools/teste-470.py` | **Royalty Free License (no AI)** del pacchetto |
| `pelle.webp` | la pelle della testa senza capelli dipinti, senza barba di fondo, senza luce di studio (1024²) | **opera derivata** dalla trama `HEAD` dello stesso pacchetto, con `tools/teste-470-pelle.py` | come sopra |
| `figurine.json` | misure dei nostri ritratti (giro 467) + classe di volume dei capelli e «barba sulla mandibola» dal nostro catalogo | nostro (`tools/teste-470-figurine.py`) | nostro |
| `derivazione.json` | numeri dell'ultima derivazione (vertici, impronte, impaginazione) | nostro | nostro |

## La licenza del pacchetto

Verificata dal PO il 28/11/2026 sulla pagina del prodotto nella sua libreria CGTrader (foto: `docs/collaudo-po/licenza-cgtrader-prodotto.jpg`,
`docs/collaudo-po/licenza-cgtrader-royalty-free.jpg`): **Royalty Free License (no AI)**.

- Permesso: modificare, adattare, combinare con altri asset («Remixing»); uso commerciale.
- Vietato: vendere o ripubblicare il file («Redistribution»); usarlo per addestrare o rifinire modelli («AI Use»).

Conseguenze per questi file:

1. sono derivati che **contengono geometria e trama del pacchetto**: valgono per loro gli stessi divieti. Non si pubblicano da soli, non si
   vendono, non si usano per addestrare modelli;
2. gli **originali restano intatti** dove sono (`assets/cgtrader-review-*.glb`, `assets/hair-colors/`): gli strumenti li leggono soltanto;
3. si rigenerano con `python3 tools/teste-470.py && python3 tools/teste-470-figurine.py` (`--controlla` confronta coi file su disco).

Punto già aperto e non di questo giro: i GLB del pacchetto (e ora questi derivati) sono serviti in chiaro dal sito. Se questo rispetti il
divieto di ridistribuzione è una valutazione legale: **non posso confermarlo** (rischio registrato in `tests/character-lab/CLIP_REGISTRY.md`,
decisione PO «Lascia com'è»).
