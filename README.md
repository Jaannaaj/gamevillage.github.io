# GameVillage

Een statische gameportal voor GitHub Pages. De arcade bevat Neonjacht, Ijsduel,
Koekjescraft, Lantaarn en Zombie Arena 3D, en kan via Admin worden uitgebreid met eigen games.

## Games toevoegen

Open **Admin** op de website en gebruik de democode `SPLLE2026`. Je kunt games
toevoegen, wijzigen en verwijderen, en voor elke game een eigen icoon kiezen.
Voeg een game toe met een HTTP(S)-URL of upload een HTML-bestand van maximaal
500 KB. Klik op **Open groot** om de game in een nieuw tabblad te openen.
Geüploade HTML-games vullen het tabblad en hebben een fullscreenknop; games via
een URL openen direct op hun eigen pagina.

## Opslag en beveiliging

Dit project draait zonder backend. Toegevoegde games worden daarom met
`localStorage` alleen in de huidige browser opgeslagen en zijn niet automatisch
zichtbaar voor andere bezoekers. De democode staat in de client-side
JavaScriptbroncode en is geen beveiliging. Gebruik deze beheerfunctie niet voor
vertrouwelijke of publieke content. Voor gedeelde gamepublicatie en echte
beheerrechten is een backend met geauthenticeerde opslag nodig.

Geüploade HTML-games draaien in een sandboxed iframe in het nieuwe tabblad.
