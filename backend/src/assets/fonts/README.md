# PDF fonts

The budget PDF uses SolaimanLipi for Bangla text when these files are here:

- `SolaimanLipi.ttf` — regular
- `SolaimanLipi-Bold.ttf` — bold (any file whose name starts with "Solaiman" and contains "bold")

If they are missing, the PDF falls back to Noto Sans Bengali.
Restart the backend after changing them (in Docker: `docker compose up -d --build backend`).

## Source and license

SolaimanLipi v2.002, designed by Solaiman Karim, © 2022 Ekushey (https://ekushey.org/font/solaimanlipi/).
Licensed under the SIL Open Font License 1.1 (stated in the font files themselves), which allows
embedding the font in documents such as these PDFs and redistributing it with the application.
Files taken from https://github.com/maateen/bangla-web-fonts (fonts/solaiman-lipi,
solaimanlipi-normal-v1.0.ttf and solaimanlipi-bold-v1.0.ttf), renamed.
