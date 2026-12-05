# Sázková nota

Statická stránka bez buildu. `index.html` je jen vzhled a výpočty, všechna data (tipy, kurzy, výsledky) jsou v `data.json`.
Stránka si `data.json` načítá bez cache při otevření, každých 5 minut a při návratu na kartu, takže stačí upravit `data.json` a pushnout.

Aktualizace dat:
- Odehrané tipy: doplň `res` (vyhra / prohra / vraceno) a `score`.
- Nový víkend: přidej položku na začátek `weeks` a tipy s `week` = jeho id. Pole tipu: id, week, grp, day, time, ko (ISO), match, short, tip, odds (číslo nebo null), min (aspoň 1/p), p, why, trade, src.
- Vždy přepiš `updated` a `note`.
- Fakta jen se zdrojem, kurzy Tipsportu nečti automaticky (blokuje roboty).

Repozitář: dv7kjkk6kd-star/sazkova-nota
