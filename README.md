# EnglishQuest 🏠

Et engelsk-læringsspil for danske børn, der er begyndere i engelsk. Spilleren går rundt i et hus, og hvert rum har sit eget emne og fem øvelser.

**Spil det:** https://troelssn.github.io/EnglishQuest/

## Sådan spiller man

1. Vælg, om det er Sia (niveau 1) eller Theo (niveau 2), der spiller. Sværhedsgraden følger spilleren, og hver har sit eget værelse på kortet.
   Med **🎨 Min figur** vælger barnet sin figurs udseende i 3D-huset: hud, frisure, hårfarve, trøje, bukser og noget på hovedet (kasket, krone, sløjfe, høretelefoner). Hvert valg bliver sagt på engelsk ("purple hair", "a crown"), og figuren gemmes med resten.
2. Tryk på gulvet i et rum, så går figuren derhen gennem dørene, op ad trappen eller ud af hoveddøren til garagen. Spillene åbner kun, når man trykker på rummets navn (fx **Stue**) eller på **▶ Øvelser i …**, ikke bare fordi man går ind i et rum.
   Med knappen **🧊 3D-hus** kan man i stedet gå rundt i et 3D-hus. **🗺️ 2D-kort** skifter tilbage. I 3D-huset:
   - Man går frit rundt med joysticket nederst til venstre eller med piletasterne/WASD. Man kan ikke gå gennem vægge, og man skifter etage ved at gå op eller ned ad trappen.
   - Man kan også trykke på et rum for at gå derhen.
   - Huset har vinduer i ydervæggene. Dørene går op, når man kommer tæt på, garageporten kører op, og der er en åben gennemgang fra stuen til udestuen.
   - **👀 Mine øjne** viser huset fra barnets egne øjne, med rigtige vægge og loft. Joysticket eller piletasterne går frem og tilbage og drejer. Træk i billedet for at se dig omkring. **🗺️ Oversigt** skifter tilbage, og spillet husker valget.
   - **▶ Øvelser i …** åbner øvelserne i det rum, man står i.
   - Tingene i rummet har et lille mærke. Tryk på dem for at høre det engelske ord (fx *fridge*, *wardrobe*). Tællet 🔍 viser, hvor mange af de 35 ting man har fundet, og det gemmes som stjernerne.
   - **🔎 Find it!** er en leg med fem runder. Man hører fx "Find the fridge!" og skal gå hen og trykke på den rigtige ting.
     - Sia ser ordet og leder på den etage, hun står på.
     - Theo hører kun ordet og leder i hele huset.
     - Efter et forkert tryk kommer det danske ord. Efter tre forkerte tryk lyser tingen.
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

Alt indhold ligger i [`src/content.ts`](src/content.ts), kortet i [`src/house.ts`](src/house.ts) og tingene i 3D-huset i [`src/furniture.ts`](src/furniture.ts). 3D-huset bygges ud fra det samme kort ([`src/geometry.ts`](src/geometry.ts) laver gulve og vægge med dørhuller) med Three.js og indlæses først, når man vælger 3D.

## Gem og fortsæt

Spillet gemmer automatisk stjerner, hvor man står, og hvilket rum der var åbent, så man fortsætter, hvor man slap. Alt ligger i browserens localStorage og sendes ingen steder hen.

- **💾 Gem og hent** laver en gem-fil eller en gem-kode, som kan indlæses på en anden enhed. Stjernerne lægges sammen, så intet går tabt.
- På iPad: Føj spillet til hjemmeskærmen (Del → Føj til hjemmeskærm). Så kører det som en app, og Safari sletter ikke det gemte efter en pause.

## Udvikling

```sh
npm install
npm run dev     # http://localhost:5173/EnglishQuest/
npm test
npm run lint
npm run build
```

Vite, React, TypeScript, Three.js (via @react-three/fiber og drei) og vitest. Siden bygges og udgives til GitHub Pages af `.github/workflows/deploy-pages.yml`, når der merges til `main`.

Idéer til senere står i [FUTURE_IMPROVEMENTS.md](FUTURE_IMPROVEMENTS.md). Forslag kan sendes med knappen 💡 i spillet.
