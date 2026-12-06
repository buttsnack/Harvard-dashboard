# Harvard University Executive Dashboard
**Synthetic demo data only – not real Harvard figures.** Currency: USD.
Static app (HTML/CSS/JS, Chart.js + SheetJS via CDN). Uploads are parsed in-browser; nothing leaves your machine.
- `python scripts/generate_data.py` regenerates `data.js` + `Harvard_University_Synthetic_Data.xlsx` (needs `pip install openpyxl`).
- Upload sheets named Enrolment / Sales / Marketing (or single CSVs) using the template's base columns; formula columns are recomputed by the app.

Campus photos in `assets/` are credited in the dashboard footer:
- Harvard Yard by David Adam Kess and the Science Center by Rizka: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Holworthy Gate by Daderot: public domain.
- Widener Library by Joseph Williams: [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/).
- Carpenter Center by Bobak Ha'Eri: [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
- Harvard Museum of Natural History by Bostonian13: [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).

The Veritas shield is Harvard University's trademark. This independent demo is not endorsed by Harvard.
