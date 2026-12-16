# Cinema Oracle

Cinema Oracle je webová aplikácia na rezerváciu sedadiel a predaj lístkov do kina. Návštevník si vyberie film a termín predstavenia, v pláne sály označí voľné sedadlá a po simulovanej platbe dostane faktúru. Na stránke **Fun Facts** si môže pozrieť, ktoré filmy zarobili najviac, koľko divákov prilákali a ako sa mení návštevnosť počas týždňa.

Projekt vznikol ako semestrálna práca na Fakulte riadenia a informatiky Žilinskej univerzity v Žiline. Ukazuje, ako sa dá jedna databáza Oracle využiť na bežnú prevádzku kina aj na analýzu predaja.

[Dokumentácia projektu (PDF)](docs/cinema-oracle.pdf) · [Databázová schéma](backend/db/scripts/setup.sql) · [Analytické SQL dotazy](backend/cinema-oracle/src/main/java/com/fri/cinema_oracle/repository/AnalyticsRepository.java)

## Čo aplikácia ponúka

- **Filmy a program** – katalóg filmov, detaily o obsadení a žánroch, recenzie a termíny predstavení.
- **Rezervácie a lístky** – výber sedadiel v konkrétnej sále, prehľad ceny a simulácia platby bez skutočnej platobnej brány.
- **Používateľský účet** – úprava profilu, hodnotenie filmov, história platieb a faktúry s možnosťou zobraziť pôvodné XML.
- **Fun Facts** – grafy a rebríčky tržieb, obsadenosti sál, predaja lístkov, aktivity zákazníkov, jazykov, dĺžky filmov a obľúbenosti žánrov.

## Ako projekt funguje

| Časť | Technológie a úloha |
| --- | --- |
| [Frontend](frontend/src) | React, TypeScript, Vite a Tailwind CSS. Zobrazuje program, plán sály, účet a štatistiky. |
| [Backend](backend/cinema-oracle) | Java 21, Spring Boot, Spring Security a JDBC. Poskytuje REST API a overuje používateľov pomocou JWT. |
| [Databáza](backend/db) | Oracle AI Database Free. V 18 tabuľkách eviduje katalóg, program, rezervácie, lístky, platby a faktúry. |
| [Testovacie dáta](backend/db/create_seed.py) | Python a PL/SQL. Generátor kombinuje lokálne údaje z TMDB so simulovanými rezerváciami a predajmi. |

Databáza nedovolí rezervovať rovnaké sedadlo dvakrát na jedno predstavenie. Trigger kontroluje, či sa predstavenia v rovnakej sále časovo neprekrývajú. Objektové typy a kolekcie uchovávajú napríklad dĺžku filmu, jeho jazyky a obľúbené žánre používateľa. Faktúry sa ukladajú ako XML a prehľad žánrov vzniká v PL/SQL ako JSON.

[Analytické API](backend/cinema-oracle/src/main/java/com/fri/cinema_oracle/controller/AnalyticsController.java) ponúka **12 prehľadov**. Fun Facts načíta 11 z nich súbežne a zobrazí ich naraz. Denné tržby a predaj pokrývajú posledných 30 dní vrátane dneška. Prehľad veľkosti rezervácií je dostupný iba cez `GET /api/analytics/reservations/tickets`.

## Lokálne spustenie

Potrebujete Docker s Docker Compose, Python 3.10+ s `pip` a Node.js 22.12+ s `npm`. Backend aj Oracle bežia v kontajneroch, takže na spustenie netreba lokálne inštalovať Javu ani Oracle.

### 1. Nastavenie a spustenie backendu

V priečinku `backend` vytvorte `.env` podľa `.env.example`. Ak už máte vlastný `.env`, neprepisujte ho. Nastavte `ORACLE_PASSWORD`, `APP_USER`, `APP_USER_PASSWORD`, `JWT_SECRET` a `SEED_USER_PASSWORD`. Pre `JWT_SECRET` použite aspoň 32 náhodných bajtov zakódovaných v Base64. Súbor `.env` nepatrí do Gitu.

Z koreňového priečinka projektu spustite:

```bash
cd backend
docker compose up -d --build
docker compose ps
```

Pred importom počkajte, kým bude služba `oracle` v stave `healthy`.

### 2. Príprava databázy pri prvom spustení

> **Pozor:** `apply_seed.py` štandardne obnoví schému a nahradí existujúce údaje. Ak už máte naplnenú databázu, tento krok preskočte.

V priečinku `backend` spustite:

```bash
python -m pip install -r db/requirements.txt
python db/create_seed.py
python db/apply_seed.py
```

Filmy, herci a plagáty sú uložené [lokálne](backend/db/tmdb/api), takže na bežný import nepotrebujete API kľúč TMDB.

#### Objem testovacích údajov

Pri predvolenom nastavení generátor pripraví program na **731 dní** – 365 dní pred importom, deň importu a 365 dní po ňom.

| Údaje | Počet záznamov |
| --- | ---: |
| Filmy | 300 |
| Herci | 11 714 |
| Žánre | 19 |
| Používatelia | 31 000 |
| Kinosály | 10 |
| Sedadlá | 1 228 |
| Reklamy | 8 |
| Typy lístkov | 4 |

Počty predstavení a predajov sa môžu pri každom importe líšiť. V testovacej databáze sme **15. decembra 2026** zaznamenali tieto hodnoty:

| Údaje | Počet záznamov |
| --- | ---: |
| Predstavenia | 42 595 |
| Rezervácie | 82 666 |
| Rezervované sedadlá | 193 131 |
| Predané lístky | 193 131 |
| Faktúry | 82 634 |

### 3. Spustenie frontendu

V druhom termináli začnite v koreňovom priečinku projektu:

```bash
cd frontend
npm ci
npm run dev
```

Otvorte [Cinema Oracle](http://localhost:5173). Bez prihlásenia si môžete pozrieť [program](http://localhost:5173/program) a [Fun Facts](http://localhost:5173/fun_facts). Na vyskúšanie rezervácie si vytvorte účet a pri platbe použite **Auto-fill Test Card**. Nepoužívajte skutočné údaje platobnej karty.

REST API beží na `http://localhost:8080/api`. Dostupné požiadavky si môžete vyskúšať cez [Swagger UI](http://localhost:8080/swagger-ui.html).

### Zastavenie a ďalšie spustenie

Frontend zastavíte cez `Ctrl+C`. V priečinku `backend` spustite `docker compose down`. Dáta zostanú uložené v Docker zväzku `oracle-data`. Pri ďalšom spustení stačí `docker compose up -d` v `backend` a `npm run dev` vo `frontend`.

## Zostavenie a dokumentácia

Produkčnú verziu frontendu vytvoríte príkazom `npm run build` v priečinku `frontend`.

[Semestrálna práca](docs/cinema-oracle.pdf) obsahuje diagram databázy, všetkých 12 SQL dotazov a porovnanie vykonávacích plánov. Na zostavenie [zdrojového dokumentu](docs/cinema-oracle.tex) spustite v `docs` dvakrát `xelatex -halt-on-error cinema-oracle.tex`.

## Autori

Bc. Tomáš Zeleňák a Bc. Pavol Pohánka · akademický rok 2026/2027
