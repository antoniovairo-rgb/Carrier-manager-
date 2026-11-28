# Licenze degli asset del prototipo 466 (teste nostre, PO-700)

Registro leggibile; quello per file è `assets/teste466/LICENZE.json`. Pagine lette il **28/11/2026**. La riga nei Crediti
(`docs/governo/CREDITI-fonti.md`) spetta a un giro di governo: questo giro non tocca `docs/governo`.
**Nessun asset CGTrader modificato**: il prototipo sposta la testa CGTrader su un livello che la camera non disegna (`layers.set(31)`), senza
cambiare né la maglia né la trama.

| Asset usato | Da dove (scaricato il 28/11) | Licenza (testo citato) | Dove l'ho letta |
|---|---|---|---|
| Mesh base `hm08` (`base.obj`, 1.749.303 byte) | `raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data/3dobjs/base.obj` | «The assets are defined as any data contributing to the graphical output of MakeHuman. This includes: The base mesh and proxies · Targets and modifiers · Textures · Clothes … These assets have been released under CC0 1.0 Universal.» Sezione D: nessuna pretesa sugli export («Exports to files … Graphical data generated via scripting or plugins»). | `LICENSE.md` del repository ufficiale MakeHuman (letto via raw.githubusercontent.com; github.com non è raggiungibile da questa sessione) |
| Target (`macrodetails`, `head`, `chin`, `nose`, `cheek`) | estensione MPFB 2.0.18, `extensions.blender.org/add-ons/mpfb/` (sha256 `c075b3e9…2dad`) | intestazione di ogni `.target`: «This asset was explicitly released as CC0 in september 2020» | file stessi + `LICENSE.ASSETS.md` di MPFB2 (CC0 1.0, letto dal sottoagente di ricerca) |
| Capelli `short02`, `afro01`, `ponytail01`; occhi `low-poly` + `brown_eye.png`; sopracciglio `eyebrow001`; pelli `young_{caucasian,african,asian}_male` | `files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip` (280.737.770 byte, sha256 `b542127a…0107`) | ogni voce del pacchetto: «CC0» (afro01, short02, ponytail01, eyebrow001… «makehuman_system asset repo CC0»); intestazione dei `.mhclo`/`.mhmat`: «explicitly released as CC0 in september 2020» | `static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html` |
| Barbe `wdg_scruffy_beard`, `rehmanpolanski_moustache_viking` (**provate e scartate**, non nel prototipo finale) | `files.makehumancommunity.org/asset_packs/bodyparts05/bodyparts05_cc0.zip` (sha256 `262bba42…28fd`) | pagina dei pacchetti: «Bodyparts 05» CC0 | `static.makehumancommunity.org/assets/assetpacks/index.html` |
| Maschere di capelli/barba, «fili», scheda delle figurine (`figurine466.json`) | **nostri**: calcolati da `tools/teste-466.py` (geometria + rumore con seme 466) e dal manifest delle nostre figurine | nostri | — |

Attenzione, verificate dal sottoagente e non da me direttamente:
- **MPFB, pacchetti della comunità**: licenze miste. `Hair 02`, `Hair 03`, `Bodyparts 06` sono **CC-BY** (attribuzione obbligatoria). Il prototipo non li usa.
- **Export MakeHuman**: una fonte secondaria dice che la clausola vale per gli export di una versione «OFFICIAL and UNMODIFIED». Sulla pagina ufficiale **non posso confermarlo**. Il nostro caso è coperto comunque, perché usiamo direttamente gli asset CC0 e non un export.
