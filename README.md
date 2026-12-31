# Stand Mașini Electrice: Simulator montaj laborator

Simulator web interactiv pentru exersarea schemelor de montaj din laboratorul de mașini electrice (MS, MI, MCC).

## Funcționalități
- Panouri de stand modelate după bornele de laborator (`Alimentare` 400 Vca / 220 Vcc / 110 Vcc / Avarie, `Mașina sincronă`, `Mașina asincronă`, `Mașina de curent continuu`, `Modmeca`).
- 17 variante de exersare: 13 variante cu o singură mașină (inclusiv jumătățile schemelor cu 2 mașini) și 4 scheme complete.
- Moduri de lucru: **Examen** (cu schema afișată direct în pagină, identificare obligatorie a mașinii și buton **Hint**), **Pas cu pas** (cu schema afișată și zona pasului curent evidențiată), și **Soluție**.
- Bară de culori fixată (sticky) și taste rapide `1–5` pentru schimbarea culorii firului fără scroll.
- Verificare electrică bazată pe noduri (Union-Find): acceptă ordinea liberă a punții stea (Y) și detectează scurtcircuite directe sau ampermetre puse în paralel pe sursă.
- Resetare automată a progresului salvat local atunci când se actualizează versiunea schemelor.
- Fără dependențe externe și fără colectare de date (totul rulează local în browser).

## Utilizare locală
```bash
python3 -m http.server 8765
```
Apoi deschide `http://127.0.0.1:8765/`.
