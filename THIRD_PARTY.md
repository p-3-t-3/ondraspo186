# Materiál třetích stran

Licence MIT v souboru `LICENSE` se vztahuje jen na kód emulátoru (`ondra.js`, `SN76489.js`,
`ESnap.js`, `index.html`, `tests/`) a na jeho dokumentaci. Níže uvedené soubory nejsou dílem tohoto
projektu.

| Soubory | Co to je | Licence / původ |
|---|---|---|
| `Z80.js` | interpretační jádro Z80, s místními úpravami | MIT, Molly Howell (DrGoldfire), poznámka v hlavičce souboru |
| `roms/Ondra_TESLA_V5_*.rom` | systémová ROM Tesla V5 | Tesla Liberec, licence MIT se nevztahuje |
| `roms/Ondra_BASICEXP_V5_*.rom` | Basic EXP V5 | jeho autoři, licence MIT se nevztahuje |
| `roms/Ondra_ViLi_*.rom` | ROM ViLi 2.5 a 2.7 | jejich autoři, licence MIT se nevztahuje |
| `roms/Ondra_PLUS_*.rom` | ROM Ondra PLUS | jejich autoři, licence MIT se nevztahuje |
| `bins/Ondra_mezi_balvany_OndraSD.bin` | hra Ondra mezi balvany | Jan Heřman (72ka), [github.com/72ka/Tesla_Ondra](https://github.com/72ka/Tesla_Ondra); přiloženo se svolením autora, licence MIT se nevztahuje |
| `ondra-TESLA-logo.png` | logo TESLA | ochranná známka svého vlastníka, licence MIT se nevztahuje |

## Odkud kód vychází

- Deska Ondry, video, klávesnice, interní zvuk, magnetofon a Melodik jsou napsané v tomto projektu
  podle dobové dokumentace, schémat a chování původních ROM.
- Model interního zvuku (multivibrátor) je napsaný v tomto projektu podle rady Milana Ptáčka
  (joker07cz), který souhlasí s licencí MIT.
- Zvukový čip SN76489 je napsaný podle katalogového listu TI SN76489A (útlum 2 dB na krok).
  Šumový LFSR odpovídá popisu čipu SN76489A (zpětná vazba do bitu 16, odbočky 2 a 3).
- Emulátor JOndra (GPL-3.0) posloužil jen jako technická reference pro porovnání chování.
  Žádný jeho kód projekt neobsahuje. Tabulka hlasitosti SN76489, která původně pocházela
  z kódu přibaleného k JOndře, byla 2026-12-05 nahrazena hodnotami z katalogového listu.
