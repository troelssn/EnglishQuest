# EnglishQuest 🏠

Et engelsk-læringsspil for danske børn, der er begyndere i engelsk. Spilleren går rundt i et hus, og hvert rum har sit eget emne og fem øvelser.

**Spil det:** https://troelssn.github.io/EnglishQuest/

## Sådan spiller man

1. Opret en spiller med navn, sværhedsgrad, figur og tema (enhjørning eller fodbold). Man kan også vælge, hvilket børneværelse der er ens eget, så står ens navn på døren.
2. Tryk på et rum på kortet. Figuren går derhen gennem dørene, op ad trappen eller ud af hoveddøren til garagen.
3. Vælg en øvelse i rummet og tjen op til 3 stjerner.

## Øvelser

| Øvelse | Niveau 1 | Niveau 2 |
| --- | --- | --- |
| 🔤 Ord | Seks ord, tre valgmuligheder | Ti ord, fire valgmuligheder og stavning |
| 👂 Lyt | Hør ordet (også langsomt) og find billedet | Fire billeder at vælge mellem |
| 🎤 Sig det | Sig ordet højt, browseren lytter med | Flere ord |
| 📖 Læs | Læs en kort sætning og find billedet | Læs en lille historie og svar på spørgsmål |
| 🧱 Byg sætningen | Korte sætninger | Længere sætninger |

Oplæsning og talegenkendelse bruger browserens egne stemmer (britisk engelsk). Talegenkendelse virker i Chrome, Edge og Safari. I andre browsere svarer barnet selv, om det sagde ordet.

## Rum og emner

Stue (familie), køkken (mad), bryggers (tøj og farver), bad (kroppen), gæstetoilet (badeværelset), entré (hilsner), legerum (legetøj), kontor (skoleting), udestue (vejr og natur), garage (transport), soveværelse (tal og sengetid) og to børneværelser (dyr, og sport og fritid).

Alt indhold ligger i [`src/content.ts`](src/content.ts), og kortet i [`src/house.ts`](src/house.ts).

## Privatliv

Spillernes navne og stjerner gemmes kun i browserens localStorage og sendes ingen steder hen.

## Udvikling

```sh
npm install
npm run dev     # http://localhost:5173/EnglishQuest/
npm test
npm run lint
npm run build
```

Vite, React, TypeScript og vitest. Siden bygges og udgives til GitHub Pages af `.github/workflows/deploy-pages.yml`, når der merges til `main`.

Idéer til senere står i [FUTURE_IMPROVEMENTS.md](FUTURE_IMPROVEMENTS.md). Forslag kan sendes med knappen 💡 i spillet.
