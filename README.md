# Harvard University Executive Dashboard
**Synthetic demo data only – not real Harvard figures.** Currency: USD.
Static app (HTML/CSS/JS, Chart.js + SheetJS via CDN). Uploads are parsed in-browser; nothing leaves your machine.
- `python scripts/generate_data.py` regenerates `data.js` + `Harvard_University_Synthetic_Data.xlsx` (needs `pip install openpyxl`).
- Upload sheets named Enrolment / Sales / Marketing (or single CSVs) using the template's base columns; formula columns are recomputed by the app.
