# Testna naloga: Frontend (Vue + OpenLayers)

- Trajanje: 6 ur
- Predviden dejanski čas: 5 ur (ostalo: predstavitev, malica, zaključek)

## Namen

Zgraditi Vue aplikacijo, ki omogoča prikaz prostorskih entitet na karti z uporabo OpenLayers, vnos
novih entitet preko obrazca in prikaz podrobnosti obstoječih entitet.

## Opis naloge

Naloga zahteva, da izgradiš enostavno Vue aplikacijo (uporabi Vite), ki omogoča:

- prikaz GeoJSON točk in poligonov na karti (OpenLayers)
- klik na entiteto in prikaz informacij (ime, višina, tip)
- preklop med prikazom karte in tabelo entitet
- obrazec za dodajanje novih točk (ime, višina, klik na karto za lokacijo)

## Tehnične zahteve

- Vue 3 + Vite
- uporaba knjižnice OpenLayers
- ločene komponente (npr. MapView.vue, FeatureForm.vue, FeatureList.vue)
- podatki naj bodo v lokalni .geojson datoteki (ali shranjeni v začasno stanje)
- osnovna odzivnost in preglednost (brez UI knjižnic)

## Bonus (neobvezno)

- validacija obrazca
- uporaba SCSS s spremenljivkami
- osnovna i18n podpora (sl/en)
- modularizirano stanje (composables ali mini Vuex modul)

## Oddaja

• ZIP datoteka z aplikacijo ali javni Git repo
• če ti zmanjka časa, opiši, kaj bi še dodal ali izboljšalw

## Priloženi podatki

Na mail bomo dostavil osnovni projekt, kjer je željeno, da ga uspešno postaviš (kljub nekaterim
pomanjkljivostim) in gradiš rešitev na tej osnovi.
