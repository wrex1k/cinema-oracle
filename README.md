# Cinema Oracle

Aplikácia kina používa Oracle Database 23 Free, Spring Boot a React.

- [Spustenie backendu a databázy](backend/README.md) – import cez `apply_seed.py` štandardne **obnoví schému a nahradí dáta**.
- Frontend: v `frontend` spustite `npm ci` a `npm run dev`. Prehľady sú na [stránke Fun Facts](http://localhost:5173/fun_facts).
- [12 dotazov](backend/cinema-oracle/src/main/java/com/fri/cinema_oracle/repository/AnalyticsRepository.java) · [REST API](backend/cinema-oracle/src/main/java/com/fri/cinema_oracle/controller/AnalyticsController.java) · [schéma](backend/db/scripts/setup.sql) · [LaTeX dokumentácia](docs/cinema-oracle.tex)

Fun Facts zobrazuje denné tržby a predaj za posledných 30 dní vrátane dneška bez výberu dátumov. Rozhrania `GET /api/analytics/revenue/daily` a `GET /api/analytics/tickets/daily` podporujú aj vlastné obdobie cez dvojicu parametrov `from` a `to`. Verejný rebríček `/api/analytics/customers/active` uvádza celé mená iba pri prvých ôsmich zákazníkoch.

## Overenie

- V `frontend`: `npm run build`.
- V `backend/cinema-oracle` s JDK 21 a Mavenom: `mvn -Dtest=AnalyticsServiceTest test`.
- Pre test všetkých 12 dotazov nastavte `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME` a `SPRING_DATASOURCE_PASSWORD` pre existujúcu testovaciu schému Oracle. Spustite `mvn -Dtest=AnalyticsRepositoryOracleTest test`. Test iba číta údaje a nespúšťa import.
- V `docs` spustite dvakrát `xelatex -halt-on-error cinema-oracle.tex` (XeLaTeX, slovenský `babel`, TikZ a `listings`). Prvý beh vytvorí obsah a odkazy, druhý ich doplní do [PDF](docs/cinema-oracle.pdf). Príloha používa zabudovaný diagram alebo vlastný export `docs/Relational_1.pdf`, ak existuje.
