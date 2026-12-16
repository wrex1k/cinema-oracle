#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Generátor seed.sql pre Oracle kino. Citlivé nastavenia sa čítajú z backend/.env.
Spustenie: python create_seed.py
Výstup: scripts/seed.sql v adresári skriptu (existujúci súbor sa nahradí).
"""

# ==============================================================================
# KONFIGURÁCIA
# ==============================================================================

# TMDB
TMDB_SOURCE = "static"             # "static" alebo "api"
TMDB_SAVE_TO_DIR = "no"           # uložiť API dáta: "yes" / "no"
TMDB_DATA_DIR = "tmdb/api"         # lokálne dáta
TMDB_LANGUAGE = "en-US"             # jazyk
TMDB_LISTS = [("popular", 20), ("top_rated", 20)]  # zoznam, počet strán
TMDB_POSTER_SIZE = "w780"           # w92, w154, w185, w342, w500, w780, original
TMDB_THREADS = 8                    # súbežné požiadavky

# TESTOVACIA KONFIGURÁCIA
""" MOVIES = 20
CAST_PER_MOVIE = 3
USERS = 200
HISTORY_DAYS = 365
FUTURE_DAYS = 7
MIN_USER_AGE = 15
USER_AGE_SPAN = 60
RANDOM_SEED = 42 """

# PÔVODNÁ KONFIGURÁCIA
MOVIES = 300
CAST_PER_MOVIE = None
USERS = 31000
HISTORY_DAYS = 365
FUTURE_DAYS = 365
MIN_USER_AGE = 15
USER_AGE_SPAN = 60
RANDOM_SEED = 42

# KINO
HALLS = [                           # sála, rady, miesta v rade
    ("Screen A1", 8, 12), ("Screen A2", 8, 12), ("Screen A3", 8, 12), ("Screen A4", 8, 12),
    ("Screen B1", 10, 14), ("Screen B2", 10, 14), ("Screen B3", 10, 14), ("Screen B4", 10, 14),
    ("Screen VIP", 4, 8), ("Screen IMAX", 14, 18),
]
TICKET_TYPES = [("Adult", 0), ("Student", 20), ("Senior", 15), ("Child", 30)]  # zľava v %
ADVERTISEMENTS = [                 # reklama, dĺžka v minútach
    ("Coca-Cola", 1), ("Pepsi", 1), ("McDonalds", 1), ("Samsung", 1),
    ("Apple", 1), ("Local Restaurant", 1), ("Upcoming Movie", 3), ("Cinema Loyalty Card", 1),
]

# VÝSTUP
OUTPUT_FILE = "scripts/seed.sql"  # prepíše seed.sql
LINE_ENDINGS = "crlf"              # "crlf" alebo "lf"
ASCII_ONLY = False                  # bez diakritiky
GENERATOR_NAME = "create_seed.py"   # názov v SQL hlavičke

import json
import os
import re
import shutil
import sys
import tempfile
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, field
from typing import Callable, Dict, List, Optional, Tuple

import bcrypt
from dotenv import dotenv_values

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ENV_FILE = os.path.join(SCRIPT_DIR, "..", ".env")

CONFIG_KEYS = [
    "TMDB_SOURCE", "TMDB_SAVE_TO_DIR", "TMDB_DATA_DIR", "TMDB_LANGUAGE", "TMDB_LISTS",
    "TMDB_POSTER_SIZE", "TMDB_THREADS", "MOVIES", "CAST_PER_MOVIE", "USERS", "HISTORY_DAYS",
    "FUTURE_DAYS", "MIN_USER_AGE", "USER_AGE_SPAN", "RANDOM_SEED", "HALLS",
    "TICKET_TYPES", "ADVERTISEMENTS", "OUTPUT_FILE", "LINE_ENDINGS", "ASCII_ONLY", "GENERATOR_NAME",
]


class SeedError(Exception):
    """Chyba, ktoru treba ukazat pouzivatelovi bez tracebacku."""


class Settings:
    """Kopia konfiguratora (po aplikovani prepinacov z prikazoveho riadka)."""

    def __init__(self, values: dict):
        self.__dict__.update(values)

    def path(self, p: str) -> str:
        return p if os.path.isabs(p) else os.path.join(SCRIPT_DIR, p)


# ==============================================================================
#  Pomocne funkcie
# ==============================================================================

def sql_str(s: str) -> str:
    return "'" + s.replace("'", "''") + "'"


_ASCII_MAP = {
    "ʻ": "'", "ʼ": "'", "‘": "'", "’": "'", "“": '"', "”": '"',
    "–": "-", "—": "-", "…": "...", " ": " ", "ß": "ss",
    "ø": "o", "Ø": "O", "ł": "l", "Ł": "L", "đ": "d", "Đ": "D",
    "æ": "ae", "Æ": "AE", "œ": "oe", "Œ": "OE", "þ": "th", "Þ": "Th",
}


def ascii_fold(s: str) -> str:
    """Najlepsi mozny prepis na ASCII (diakritika preč, znaky bez nahrady -> '?')."""
    out = []
    for ch in s:
        if ord(ch) < 128:
            out.append(ch)
        elif ch in _ASCII_MAP:
            out.append(_ASCII_MAP[ch])
        else:
            base = "".join(c for c in unicodedata.normalize("NFKD", ch) if not unicodedata.combining(c))
            out.append(base if base and all(ord(c) < 128 for c in base) else "?")
    return "".join(out)


_NAME_SUFFIXES = {"Jr.", "Jr", "Sr.", "Sr", "II", "III", "IV", "V"}


def split_name(name: str) -> Tuple[str, str]:
    """'Robert Downey Jr.' -> ('Robert', 'Downey Jr.');  'Zendaya' -> ('Zendaya', '-')."""
    t = name.split()
    if not t:
        return ("-", "-")
    if len(t) == 1:
        return (t[0], "-")
    if len(t) >= 3 and t[-1] in _NAME_SUFFIXES:
        return (" ".join(t[:-2]), " ".join(t[-2:]))
    return (" ".join(t[:-1]), t[-1])


def dump_json(obj, path: str) -> None:
    with open(path, "w", encoding="utf-8", newline="\n") as fh:
        json.dump(obj, fh, ensure_ascii=False, indent=2)
        fh.write("\n")


def chunked(items: list, n: int) -> List[list]:
    return [items[i:i + n] for i in range(0, len(items), n)]


# ==============================================================================
#  Datovy model (to, co z TMDB potrebujeme)
# ==============================================================================

@dataclass
class Actor:
    first: str
    last: str
    birth: Optional[str] = None
    death: Optional[str] = None
    place: Optional[str] = None


@dataclass
class Movie:
    title: str
    overview: str
    release_date: str                 # YYYY-MM-DD
    runtime: int                      # minuty
    languages: List[str]
    vote: float
    genres: List[str]
    cast: List[Tuple[str, str, Optional[str]]] = field(default_factory=list)   # (meno, priezvisko, postava)
    poster: Optional[bytes] = None

    @property
    def lead_name(self) -> Optional[str]:
        if not self.cast:
            return None
        first, last, _ = self.cast[0]
        return first if last == "-" else first + " " + last


@dataclass
class Dataset:
    movies: List[Movie]
    genres: List[str]                 # v poradi prveho vyskytu vo filmoch
    actors: List[Actor]               # v poradi prveho vyskytu vo filmoch


def build_dataset(raw_movies: list, raw_actors: list, read_poster: Callable[[str], Optional[bytes]],
                  cfg: Settings) -> Dataset:
    """Z 'surovych' TMDB dat (tvar ako v tmdb/data/*.json) urobi Dataset podla konfiguratora."""
    if len(raw_movies) < cfg.MOVIES:
        raise SeedError(
            "Zdroj TMDB dat obsahuje len %d filmov, ale MOVIES = %d. Zniz MOVIES, alebo spusti "
            "'python create_seed.py --seed_tmdb --movies %d' (potrebuje TMDB API kluc)."
            % (len(raw_movies), cfg.MOVIES, cfg.MOVIES))
    fold = ascii_fold if cfg.ASCII_ONLY else (lambda s: s)
    actor_info = {a["name"]: a for a in raw_actors}
    movies: List[Movie] = []
    genres: List[str] = []
    actors: Dict[Tuple[str, str], Actor] = {}
    for rm in raw_movies[:cfg.MOVIES]:
        cast, seen = [], set()
        for c in (rm.get("cast", []) if cfg.CAST_PER_MOVIE is None else rm.get("cast", [])[:cfg.CAST_PER_MOVIE]):
            info = actor_info.get(c["name"], {})
            first = info.get("first_name")
            last = info.get("last_name")
            if first is None or last is None:
                first, last = split_name(c["name"])
            first, last = fold(first), fold(last)
            if (first, last) in seen:
                continue
            seen.add((first, last))
            character = c.get("character")
            cast.append((first, last, fold(character) if character else None))
            if (first, last) not in actors:
                place = info.get("place_of_birth")
                actors[(first, last)] = Actor(first, last, info.get("birthday") or None,
                                              info.get("deathday") or None, fold(place) if place else None)
        mg = [fold(g) for g in rm.get("genres", [])]
        for g in mg:
            if g not in genres:
                genres.append(g)
        poster = read_poster(rm["poster"]) if rm.get("poster") else None
        movies.append(Movie(
            title=fold(rm["title"]), overview=fold(rm.get("overview") or ""),
            release_date=rm["release_date"], runtime=int(rm["runtime"]),
            languages=[fold(x) for x in rm.get("spoken_languages", [])],
            vote=round(float(rm.get("vote_average") or 0), 1), genres=mg, cast=cast, poster=poster))
    return Dataset(movies, genres, list(actors.values()))


# ==============================================================================
#  TMDB: staticke data (tmdb/data)
# ==============================================================================

def load_static(cfg: Settings) -> Dataset:
    d = cfg.path(cfg.TMDB_DATA_DIR)
    mp, ap = os.path.join(d, "movies.json"), os.path.join(d, "actors.json")
    if not (os.path.isfile(mp) and os.path.isfile(ap)):
        raise SeedError(
            "Chyba %s alebo %s. Vytvor ich prikazom 'python create_seed.py --seed_tmdb' "
            "(potrebuje TMDB API kluc) alebo nastav TMDB_SOURCE = \"api\"." % (mp, ap))
    with open(mp, encoding="utf-8") as fh:
        raw_movies = json.load(fh)
    with open(ap, encoding="utf-8") as fh:
        raw_actors = json.load(fh)

    def read_poster(rel: str) -> Optional[bytes]:
        p = os.path.join(d, *rel.split("/"))
        if not os.path.isfile(p):
            print("VAROVANIE: chyba plagat %s - film zostane bez plagatu." % p, file=sys.stderr)
            return None
        with open(p, "rb") as fh:
            return fh.read()

    return build_dataset(raw_movies, raw_actors, read_poster, cfg)


def write_static(raw: dict, cfg: Settings) -> str:
    """Zapise stiahnute data do TMDB_DATA_DIR a stare data NAHRADI.
    Najprv sa zapise do docasneho priecinka, takze pri chybe zostanu stare data nedotknute."""
    target = cfg.path(cfg.TMDB_DATA_DIR)
    parent = os.path.dirname(target.rstrip("/\\")) or "."
    os.makedirs(parent, exist_ok=True)
    tmp = tempfile.mkdtemp(prefix=".tmdb_new_", dir=parent)
    try:
        os.makedirs(os.path.join(tmp, "posters"))
        dump_json(raw["movies"], os.path.join(tmp, "movies.json"))
        dump_json(raw["actors"], os.path.join(tmp, "actors.json"))
        for rel, data in raw["posters"].items():
            with open(os.path.join(tmp, *rel.split("/")), "wb") as fh:
                fh.write(data)
        dump_json({
            "_comment": "Staticke TMDB data pre create_seed.py (TMDB_SOURCE = 'static'). "
                        "Znovu sa vytvoria prikazom: python create_seed.py --seed_tmdb",
            "origin": "stiahnute z TMDB API",
            "fetched_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            "lists": [list(x) for x in cfg.TMDB_LISTS],
            "language": cfg.TMDB_LANGUAGE,
            "movies": len(raw["movies"]), "actors": len(raw["actors"]),
            "poster_size": cfg.TMDB_POSTER_SIZE,
            "attribution": "This product uses the TMDB API but is not endorsed or certified by TMDB.",
        }, os.path.join(tmp, "meta.json"))
        backup = None
        if os.path.exists(target):
            backup = target.rstrip("/\\") + ".old"
            if os.path.exists(backup):
                shutil.rmtree(backup)
            os.rename(target, backup)
        os.rename(tmp, target)
        if backup:
            shutil.rmtree(backup, ignore_errors=True)
    except BaseException:
        shutil.rmtree(tmp, ignore_errors=True)
        raise
    return target


# ==============================================================================
#  TMDB: zive API
# ==============================================================================

class TmdbError(SeedError):
    pass


class TmdbClient:
    API = "https://api.themoviedb.org/3"
    IMAGES = "https://image.tmdb.org/t/p"

    def __init__(self, api_key: str = "", read_token: str = "", language: str = "en-US",
                 fetch: Optional[Callable[[str, dict], bytes]] = None):
        if not (api_key or read_token):
            raise TmdbError(
                "Chyba TMDB pristup. Nastav premennu prostredia TMDB_API_KEY (v3 API key) alebo "
                "TMDB_READ_TOKEN (v4 read access token) v backend/.env alebo v prostredi.")
        self.api_key, self.read_token, self.language = api_key, read_token, language
        self._fetch = fetch or self._urlopen

    @staticmethod
    def _urlopen(url: str, headers: dict) -> bytes:
        last = None
        for attempt in range(6):
            try:
                req = urllib.request.Request(url, headers=headers)
                with urllib.request.urlopen(req, timeout=30) as resp:
                    return resp.read()
            except urllib.error.HTTPError as e:
                if e.code == 404:
                    raise
                if e.code in (401, 403):
                    raise TmdbError("TMDB odmietlo pristup (HTTP %d) - skontroluj API kluc/token." % e.code)
                last = e
                wait = e.headers.get("Retry-After") if e.headers else None
                time.sleep(int(wait) if wait and wait.isdigit() else 2 ** attempt)
            except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
                last = e
                time.sleep(2 ** attempt)
        raise TmdbError("TMDB nie je dostupne (%s): %s" % (url.split("?")[0], last))

    def get(self, path: str, **params):
        params["language"] = self.language
        headers = {"Accept": "application/json"}
        if self.read_token:
            headers["Authorization"] = "Bearer " + self.read_token
        else:
            params["api_key"] = self.api_key
        return json.loads(self._fetch(self.API + path + "?" + urllib.parse.urlencode(params), headers))

    def image(self, size: str, file_path: str) -> bytes:
        return self._fetch("%s/%s%s" % (self.IMAGES, size, file_path), {})


def _clean_text(s: Optional[str]) -> str:
    """Prelomy riadkov v popise nahradi medzerou (INSERT musi ostat na jednom riadku)."""
    return re.sub(r"\s*[\r\n]+\s*", " ", s or "").strip()


def fetch_from_api(cfg: Settings, client: Optional[TmdbClient] = None) -> dict:
    """Stiahne filmy, hercov a plagaty. Vrati 'surove' data v tvare tmdb/data
    ({'movies': [...], 'actors': [...], 'posters': {'posters/001.jpg': bytes}})."""
    client = client or TmdbClient(cfg.TMDB_API_KEY, cfg.TMDB_READ_TOKEN, cfg.TMDB_LANGUAGE)
    threads = max(1, int(cfg.TMDB_THREADS))

    # 1) kandidati zo zoznamov, zlucenie, zoradenie podla popularity
    popularity: Dict[int, float] = {}
    for list_name, pages in cfg.TMDB_LISTS:
        for page in range(1, pages + 1):
            data = client.get("/movie/" + list_name, page=page)
            for r in data.get("results", []):
                popularity[r["id"]] = max(popularity.get(r["id"], 0.0), float(r.get("popularity") or 0))
            if page >= data.get("total_pages", page):
                break
    order = sorted(popularity, key=lambda i: -popularity[i])
    if not order:
        raise TmdbError("TMDB nevratilo ziadne filmy.")
    print("TMDB: %d kandidatov, stahujem detaily..." % len(order))

    # 2) detaily + obsadenie (pokial nenazbierame MOVIES platnych filmov)
    def movie_details(mid: int):
        try:
            return client.get("/movie/%d" % mid, append_to_response="credits")
        except urllib.error.HTTPError:
            return None

    details: List[dict] = []
    pos = 0
    with ThreadPoolExecutor(max_workers=threads) as pool:
        while len(details) < cfg.MOVIES and pos < len(order):
            batch = order[pos:pos + max(cfg.MOVIES - len(details), 1)]
            pos += len(batch)
            for d in pool.map(movie_details, batch):
                if d and d.get("release_date") and (d.get("runtime") or 0) > 0 and len(details) < cfg.MOVIES:
                    details.append(d)
    if len(details) < cfg.MOVIES:
        print("VAROVANIE: TMDB dalo len %d platnych filmov (MOVIES = %d)." % (len(details), cfg.MOVIES),
              file=sys.stderr)

    # 3) herci: top CAST_PER_MOVIE z kazdeho filmu, detaily osoby (datum narodenia, miesto...)
    cast_of = {}
    person_ids: List[int] = []
    for d in details:
        cast = sorted((d.get("credits") or {}).get("cast", []), key=lambda c: c.get("order", 10 ** 6))
        cast_of[d["id"]] = (cast if cfg.CAST_PER_MOVIE is None else cast[:cfg.CAST_PER_MOVIE])
        for c in cast_of[d["id"]]:
            if c["id"] not in person_ids:
                person_ids.append(c["id"])
    print("TMDB: %d filmov, %d hercov..." % (len(details), len(person_ids)))

    def person_details(pid: int):
        try:
            return client.get("/person/%d" % pid)
        except urllib.error.HTTPError:
            return {}

    with ThreadPoolExecutor(max_workers=threads) as pool:
        persons = dict(zip(person_ids, pool.map(person_details, person_ids)))

        # 4) plagaty
        def poster_bytes(d: dict) -> Optional[bytes]:
            if not d.get("poster_path"):
                return None
            try:
                return client.image(cfg.TMDB_POSTER_SIZE, d["poster_path"])
            except urllib.error.HTTPError:
                return None

        print("TMDB: stahujem plagaty...")
        poster_data = list(pool.map(poster_bytes, details))

    # 5) zlozenie vystupu v tvare tmdb/data
    movies, actors, posters = [], {}, {}
    for n, (d, pdata) in enumerate(zip(details, poster_data), 1):
        rel = None
        if pdata:
            rel = "posters/%03d.jpg" % n
            posters[rel] = pdata
        cast = []
        for c in cast_of[d["id"]]:
            name = c["name"].strip()
            cast.append({"tmdb_id": c["id"], "name": name, "character": (c.get("character") or "").strip() or None})
            if name not in actors:
                p = persons.get(c["id"], {})
                first, last = split_name(name)
                actors[name] = {"tmdb_id": c["id"], "name": name, "first_name": first, "last_name": last,
                                "birthday": p.get("birthday") or None, "deathday": p.get("deathday") or None,
                                "place_of_birth": (p.get("place_of_birth") or "").strip() or None}
        movies.append({
            "tmdb_id": d["id"], "title": d["title"].strip(), "overview": _clean_text(d.get("overview")),
            "release_date": d["release_date"], "runtime": d["runtime"],
            "spoken_languages": [l["english_name"] for l in d.get("spoken_languages", [])],
            "vote_average": round(float(d.get("vote_average") or 0), 1),
            "popularity": popularity.get(d["id"]),
            "genres": [g["name"] for g in d.get("genres", [])],
            "cast": cast, "poster": rel,
        })
    return {"movies": movies, "actors": list(actors.values()), "posters": posters}


def dataset_from_raw(raw: dict, cfg: Settings) -> Dataset:
    return build_dataset(raw["movies"], raw["actors"], lambda rel: raw["posters"].get(rel), cfg)


# ==============================================================================
#  Generovanie SQL
# ==============================================================================

_MOVIE_RN = ("(SELECT movie_id FROM (SELECT movie_id, ROW_NUMBER() OVER (ORDER BY movie_id) rn FROM movie)"
             " WHERE rn = %d)")


def fill(template: str, **tokens) -> str:
    for k, v in tokens.items():
        template = template.replace("@@" + k + "@@", str(v))
    assert "@@" not in template, "nevyplneny token v sablone"
    return template


def sec_header(cfg: Settings) -> str:
    dates = ["-- All dates are calculated from SYSDATE of the database when the script is run:",
             "-- screenings from today-%d to today+%d, today always has upcoming screenings."
             % (cfg.HISTORY_DAYS, cfg.FUTURE_DAYS)]
    if cfg.ASCII_ONLY:
        enc = "-- This file is ASCII only (accented characters were transliterated)."
    else:
        enc = ("-- This file is UTF-8. With SQL*Plus on Windows set NLS_LANG=.AL32UTF8 first "
               "(or set ASCII_ONLY = True).")
    return "\n".join([
        "-- Generated by %s. Review before running against any non-test database." % cfg.GENERATOR_NAME,
        "-- Source: TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.",
        "-- Run setup.sql first. This script deletes ALL data from the cinema tables before inserting new data.",
        *dates,
        "-- The whole script is ONE transaction: on any error everything is rolled back, old data stays.",
        "-- Synthetic user-driven demand, not calibrated against real cinema statistics.",
        enc,
        "SET DEFINE OFF",
        "SET SQLBLANKLINES ON",
        "SET FEEDBACK OFF",
        "SET SERVEROUTPUT ON SIZE UNLIMITED",
        "WHENEVER SQLERROR EXIT SQL.SQLCODE ROLLBACK;",
    ])


def sec_genres(ds: Dataset) -> str:
    return "\n".join(["-- Real genres from TMDB"] +
                     ["INSERT INTO genre (name) VALUES (%s);" % sql_str(g) for g in ds.genres])


def sec_infrastructure(cfg: Settings) -> str:
    out = ["-- Cinema infrastructure: halls (different layouts), ticket types, advertisements"]
    out += ["INSERT INTO auditorium (name) VALUES (%s);" % sql_str(n) for n, _, _ in cfg.HALLS]
    out += ["INSERT INTO ticket_type (name, discount_percent) VALUES (%s, %d);" % (sql_str(n), d)
            for n, d in cfg.TICKET_TYPES]
    out += ["INSERT INTO advertisement (name, duration) VALUES (%s, t_duration(%d, %d));"
            % (sql_str(n), m // 60, m % 60) for n, m in cfg.ADVERTISEMENTS]
    for name, rows, seats in cfg.HALLS:
        out.append(
            "INSERT INTO seat (auditorium_id, row_number, seat_number) SELECT a.auditorium_id, r.n, s.n "
            "FROM auditorium a CROSS JOIN (SELECT LEVEL AS n FROM dual CONNECT BY LEVEL <= %d) r "
            "CROSS JOIN (SELECT LEVEL AS n FROM dual CONNECT BY LEVEL <= %d) s "
            "WHERE a.name = %s ORDER BY r.n, s.n;" % (rows, seats, sql_str(name)))
    return "\n".join(out)


def sec_actors(ds: Dataset) -> str:
    out = ["-- Real actors from TMDB (with biography where TMDB provides one)"]
    for a in ds.actors:
        if a.birth is None and a.death is None and a.place is None:
            bio = "NULL"
        else:
            bio = "t_biography(%s, %s, %s)" % (
                "DATE '%s'" % a.birth if a.birth else "NULL",
                "DATE '%s'" % a.death if a.death else "NULL",
                sql_str(a.place) if a.place else "NULL")
        out.append("INSERT INTO actor (first_name, last_name, biography) VALUES (%s, %s, %s);"
                   % (sql_str(a.first), sql_str(a.last), bio))
    return "\n".join(out)


def sec_movies(cfg: Settings, ds: Dataset) -> str:
    tail = "posters are loaded at the end" if (any(m.poster for m in ds.movies)) \
        else "posters are not included"
    out = ["-- %d real movies from TMDB (most popular first); %s" % (len(ds.movies), tail)]
    for m in ds.movies:
        out.append(
            "INSERT INTO movie (title, description, release_date, duration, poster, languages) VALUES "
            "(%s, %s, TIMESTAMP '%s 00:00:00', t_duration(%d, %d), EMPTY_BLOB(), t_languages(%s));"
            % (sql_str(m.title), sql_str(m.overview), m.release_date, m.runtime // 60, m.runtime % 60,
               ", ".join(sql_str(x) for x in m.languages)))
    return "\n".join(out)


def sec_relations(ds: Dataset) -> str:
    out = ["-- Relationships: actual TMDB genres and cast (with character names) for each movie"]
    for rn, m in enumerate(ds.movies, 1):
        for g in m.genres:
            out.append("INSERT INTO movie_genre (movie_id, genre_id) SELECT m.movie_id, g.genre_id "
                       "FROM movie m CROSS JOIN genre g WHERE m.movie_id = %s AND g.name = %s;"
                       % (_MOVIE_RN % rn, sql_str(g)))
        for first, last, character in m.cast:
            out.append("INSERT INTO movie_actor (movie_id, actor_id, character_name) "
                       "SELECT m.movie_id, a.actor_id, %s FROM movie m CROSS JOIN actor a "
                       "WHERE m.movie_id = %s AND a.first_name = %s AND a.last_name = %s;"
                       % (sql_str(character) if character else "NULL", _MOVIE_RN % rn,
                          sql_str(first), sql_str(last)))
    return "\n".join(out)


_FIRST_NAMES = [
    "James", "Mary", "John", "Patricia", "Robert", "Jennifer", "Michael", "Linda", "William", "Elizabeth",
    "David", "Barbara", "Richard", "Susan", "Joseph", "Jessica", "Thomas", "Sarah", "Charles", "Karen",
    "Christopher", "Nancy", "Daniel", "Lisa", "Matthew", "Betty", "Anthony", "Margaret", "Mark", "Sandra",
    "Donald", "Ashley", "Steven", "Kimberly", "Paul", "Emily", "Andrew", "Donna", "Joshua", "Michelle",
    "Kenneth", "Carol", "Kevin", "Amanda", "Brian", "Dorothy", "George", "Melissa", "Edward", "Deborah",
    "Ronald", "Stephanie", "Timothy", "Rebecca", "Jason", "Laura", "Jeffrey", "Sharon", "Ryan", "Catherine",
]
_SURNAMES = [
    "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez",
    "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin",
    "Lee", "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson",
]
_STREETS = ["Main Street", "Oak Street", "Maple Avenue", "Cedar Lane", "Pine Street", "Elm Street",
            "Washington Avenue", "Lake Drive", "Park Avenue", "Hill Street", "Sunset Boulevard", "River Road"]
_CITIES = [("New York", "10001"), ("Los Angeles", "90001"), ("Chicago", "60601"), ("Houston", "77001"),
           ("Phoenix", "85001"), ("Philadelphia", "19101"), ("San Antonio", "78201"), ("San Diego", "92101"),
           ("Dallas", "75201"), ("San Jose", "95101"), ("Austin", "78701"), ("Seattle", "98101")]
_EMAIL_DOMAINS = ["gmail.com", "outlook.com", "yahoo.com"]


def sec_users(cfg: Settings, ds: Dataset) -> str:
    out = ["-- %d synthetic users (test data; email addresses may belong to real people), "
           "all at least %d years old on the day "
           "the seed is run. All users share one BCrypt hash of SEED_USER_PASSWORD."
           % (cfg.USERS, cfg.MIN_USER_AGE)]
    ng = len(ds.genres)
    pw = bcrypt.hashpw(cfg.SEED_USER_PASSWORD.encode("utf-8"), bcrypt.gensalt()).decode("ascii")
    for i in range(1, cfg.USERS + 1):
        first = _FIRST_NAMES[(i - 1) % len(_FIRST_NAMES)]
        last = _SURNAMES[(i - 1 + 13 * (i // 60)) % len(_SURNAMES)]
        email = "%s.%s%d@%s" % (first.lower(), last.lower(), i, _EMAIL_DOMAINS[(i - 1) % len(_EMAIL_DOMAINS)])
        months = 12 * (max(15, cfg.MIN_USER_AGE) + (7 * i + i // 11) % cfg.USER_AGE_SPAN)
        days = 1 + (37 * i) % 365
        city, zipc = _CITIES[(i - 1) % len(_CITIES)]
        street = "%d %s" % (1 + (3 * i) % 97, _STREETS[(i - 1) % len(_STREETS)])
        favs = [ds.genres[(5 * i + 3 * j) % ng] for j in range(i % 4)] if ng else []
        out.append(
            "INSERT INTO app_user (first_name, last_name, email, password_hash, birth_date, address, "
            "favourite_genres) VALUES (%s, %s, %s, %s, ADD_MONTHS(TRUNC(SYSDATE), -%d) - %d, "
            "t_address(%s, %s, %s, 'USA'), t_favourite_genres(%s));"
            % (sql_str(first), sql_str(last), sql_str(email), sql_str(pw), months, days,
               sql_str(street), sql_str(city), sql_str(zipc), ", ".join(sql_str(g) for g in favs)))
    return "\n".join(out)


def _list_block(values: List[str], per_line: int) -> str:
    return ",\n".join("    " + ", ".join(chunk) for chunk in chunked(values, per_line))


def sec_programme(cfg: Settings, ds: Dataset) -> str:
    return fill(TPL_PROGRAMME, HISTORY_DAYS=cfg.HISTORY_DAYS, FUTURE_DAYS=cfg.FUTURE_DAYS,
                AD_COUNT=len(cfg.ADVERTISEMENTS), MOVIE_COUNT=len(ds.movies), SEED=cfg.RANDOM_SEED)


def sec_sales(cfg: Settings) -> str:
    return fill(TPL_SALES, SEED=cfg.RANDOM_SEED, HISTORY_DAYS=cfg.HISTORY_DAYS, FUTURE_DAYS=cfg.FUTURE_DAYS)


def sec_invoices() -> str:
    return TPL_INVOICES


def sec_reviews(cfg: Settings, ds: Dataset) -> str:
    quality = ["%.1f" % m.vote for m in ds.movies]
    genre = [sql_str(m.genres[0]) if m.genres else "NULL" for m in ds.movies]
    lead = [sql_str(m.lead_name) if m.lead_name else "NULL" for m in ds.movies]
    return fill(TPL_REVIEWS, SEED=cfg.RANDOM_SEED, QUALITY=_list_block(quality, 20),
                GENRES=_list_block(genre, 6), LEADS=_list_block(lead, 4))


def sec_posters(ds: Dataset) -> str:
    out = ["-- Downloaded TMDB posters (JPEG), written in chunks into the movie.poster BLOBs"]
    for rn, m in enumerate(ds.movies, 1):
        if not m.poster:
            continue
        for block in chunked(chunked(m.poster, 1000), 8):
            out.append("DECLARE\n  v_poster BLOB;\nBEGIN\n  SELECT poster INTO v_poster FROM movie\n"
                       "  WHERE movie_id = (SELECT movie_id FROM (SELECT movie_id, ROW_NUMBER() OVER "
                       "(ORDER BY movie_id) rn FROM movie)\n                    WHERE rn = %d) FOR UPDATE;" % rn)
            for c in block:
                out.append("  DBMS_LOB.WRITEAPPEND(v_poster, %d, HEXTORAW('%s'));" % (len(c), c.hex().upper()))
            out.append("END;")
            out.append("/")
    return "\n".join(out)


def sec_integrity(ds: Dataset) -> str:
    lengths = [str(len(m.poster) if m.poster else 0) for m in ds.movies]
    return fill(TPL_INTEGRITY, POSTER_LENGTHS=_list_block(lengths, 12))


def validate(cfg: Settings) -> None:
    if not cfg.SEED_USER_PASSWORD:
        raise SeedError("Nastav SEED_USER_PASSWORD v backend/.env alebo v prostredi.")
    if len(cfg.SEED_USER_PASSWORD.encode("utf-8")) > 72:
        raise SeedError("SEED_USER_PASSWORD moze mat najviac 72 bajtov v UTF-8 (limit BCrypt).")
    if cfg.TMDB_SOURCE not in ("static", "api"):
        raise SeedError('TMDB_SOURCE musi byt "static" alebo "api".')
    if cfg.LINE_ENDINGS not in ("crlf", "lf"):
        raise SeedError('LINE_ENDINGS musi byt "crlf" alebo "lf".')
    if cfg.TMDB_SAVE_TO_DIR not in ("yes", "no"):
        raise SeedError('TMDB_SAVE_TO_DIR musi byt "yes" alebo "no".')
    for name in ("MOVIES", "USERS", "HISTORY_DAYS", "FUTURE_DAYS", "MIN_USER_AGE"):
        if int(getattr(cfg, name)) < 0:
            raise SeedError("%s nesmie byt zaporne." % name)
    if cfg.CAST_PER_MOVIE is not None and cfg.CAST_PER_MOVIE < 0:
        raise SeedError("CAST_PER_MOVIE nesmie byt zaporne.")
    if cfg.MOVIES < 1:
        raise SeedError("MOVIES musi byt aspon 1.")
    if cfg.USER_AGE_SPAN < 1:
        raise SeedError("USER_AGE_SPAN musi byt aspon 1.")
    if cfg.USERS < 1:
        raise SeedError("USERS musi byt aspon 1.")
    if not cfg.HALLS:
        raise SeedError("Programa potrebuje aspon jednu salu v HALLS.")
    if not cfg.ADVERTISEMENTS:
        raise SeedError("Programa potrebuje aspon jednu reklamu v ADVERTISEMENTS.")
    if any(r * s > 999 for _, r, s in cfg.HALLS):
        raise SeedError("Sala moze mat najviac 999 miest.")
    if len(cfg.TICKET_TYPES) != 4:
        raise SeedError("Predaj pocita presne so 4 typmi listkov (Adult, Student, Senior, Child).")


def build_sql(cfg: Settings, ds: Dataset) -> str:
    sections = [
        sec_header(cfg), TPL_DELETE, sec_genres(ds), sec_infrastructure(cfg),
        sec_actors(ds), sec_movies(cfg, ds), sec_relations(ds),
        sec_users(cfg, ds), sec_programme(cfg, ds), sec_sales(cfg),
        r"""-- CINEMA_TICKET_MIN_GUARD
DECLARE
  n NUMBER;
BEGIN
  SELECT COUNT(*) INTO n FROM ticket;
  DBMS_OUTPUT.PUT_LINE('Generated tickets: ' || n);
  IF n < 170000 THEN
    RAISE_APPLICATION_ERROR(-20108, 'Expected at least 170000 tickets; found ' || n || '. Seed rolled back.');
  END IF;
END;
/""",
        sec_invoices(), sec_reviews(cfg, ds),
    ]
    if any(m.poster for m in ds.movies):
        sections.extend([sec_posters(ds), sec_integrity(ds)])
    sections.extend(["COMMIT;", TPL_STATS_SUMMARY, TPL_FOOTER])
    return "\n\n".join(sections) + "\n"


# ==============================================================================
#  Hlavny program
# ==============================================================================

def make_settings() -> Settings:
    """Premenné prostredia majú prednosť pred backend/.env."""
    values = {k: globals()[k] for k in CONFIG_KEYS}
    env_file = dotenv_values(ENV_FILE)
    for key in ("TMDB_API_KEY", "TMDB_READ_TOKEN", "SEED_USER_PASSWORD"):
        values[key] = os.environ.get(key, env_file.get(key) or "")
    return Settings(values)


def obtain_dataset(cfg: Settings) -> Dataset:
    if cfg.TMDB_SOURCE == "api":
        raw = fetch_from_api(cfg)
        if cfg.TMDB_SAVE_TO_DIR == "yes":
            # Ukladáme do tmdb/api; pôvodný tmdb/data zostáva nedotknutý.
            api_cfg = Settings(dict(cfg.__dict__))
            api_cfg.TMDB_DATA_DIR = "tmdb/api"
            target = write_static(raw, api_cfg)
            print("TMDB API data ulozene: %s" % target)
        return dataset_from_raw(raw, cfg)
    return load_static(cfg)


def main(argv=None) -> int:
    try:
        cfg = make_settings()
        validate(cfg)
        ds = obtain_dataset(cfg)
        sql = build_sql(cfg, ds)
        if cfg.LINE_ENDINGS == "crlf":
            sql = sql.replace("\n", "\r\n")
        out = cfg.path(cfg.OUTPUT_FILE)
        with open(out, "wb") as fh:
            fh.write(sql.encode("utf-8"))
    except SeedError as e:
        print("CHYBA: %s" % e, file=sys.stderr)
        return 1
    except KeyboardInterrupt:
        print("Prerusene.", file=sys.stderr)
        return 130
    with_posters = sum(1 for m in ds.movies if m.poster)
    print("Hotovo: %s (%.1f MB)" % (out, os.path.getsize(out) / 1e6))
    print("  filmy %d (plagaty %d), herci %d, zanre %d, pouzivatelia %d, TMDB zdroj: %s"
          % (len(ds.movies), with_posters, len(ds.actors), len(ds.genres),
             cfg.USERS,
             "api (zivo)" if cfg.TMDB_SOURCE == "api" else cfg.TMDB_DATA_DIR))
    return 0


# ==============================================================================
#  SQL SABLONY - doslovny PL/SQL povodneho seed.sql (@@TOKEN@@ sa nahradza hodnotami z konfiguratora)
# ==============================================================================

TPL_DELETE = r"""BEGIN
    DELETE FROM review;
    DELETE FROM invoice;
    DELETE FROM payment;
    DELETE FROM ticket;
    DELETE FROM reserved_seat;
    DELETE FROM reservation;
    DELETE FROM screening_advertisement;
    DELETE FROM screening;
    DELETE FROM movie_actor;
    DELETE FROM movie_genre;
    DELETE FROM seat;
    DELETE FROM movie;
    DELETE FROM app_user;
    DELETE FROM actor;
    DELETE FROM advertisement;
    DELETE FROM ticket_type;
    DELETE FROM auditorium;
    DELETE FROM genre;
END;
/"""

TPL_PROGRAMME = r"""-- Programme: screenings from (today - history) to (today + future), calculated from SYSDATE when the seed runs
-- Every screening is created by create_screening (end_time = start + movie + advertisements + 15 min break)
DECLARE
  c_history_days  CONSTANT PLS_INTEGER := @@HISTORY_DAYS@@;
  c_future_days   CONSTANT PLS_INTEGER := @@FUTURE_DAYS@@;
  c_first_start   CONSTANT NUMBER := 600;   -- 10:00, minutes after midnight
  c_last_start    CONSTANT NUMBER := 1350;  -- 22:30 last regular start
  c_hard_last     CONSTANT NUMBER := 1560;  -- 02:00 next day, only used to top up today when the seed runs late in the evening
  c_min_upcoming  CONSTANT PLS_INTEGER := 2; -- every hall keeps at least this many upcoming screenings today
  c_ad_count      CONSTANT PLS_INTEGER := @@AD_COUNT@@;
  c_movie_count   CONSTANT PLS_INTEGER := @@MOVIE_COUNT@@;
  TYPE t_movie IS RECORD (
    movie_id  movie.movie_id%TYPE,
    released  DATE
  );
  TYPE t_movie_tab IS TABLE OF t_movie INDEX BY PLS_INTEGER;
  TYPE t_weight_tab IS TABLE OF NUMBER INDEX BY PLS_INTEGER;
  v_movies        t_movie_tab;
  v_weight        t_weight_tab;
  v_ad_ids        t_id_list;
  v_cnt           PLS_INTEGER;
  v_now           DATE;
  v_today         DATE;
  v_now_off       NUMBER;
  v_day           DATE;
  v_dow           VARCHAR2(3);
  v_min           NUMBER;
  v_rn            PLS_INTEGER;
  v_prev          PLS_INTEGER;
  v_upcoming      PLS_INTEGER;
  v_movie_id      NUMBER;
  v_start         TIMESTAMP;
  v_end           TIMESTAMP;
  v_price         NUMBER;
  v_screening_id  NUMBER;
  v_counter       PLS_INTEGER := 0;
  FUNCTION movie_weight(p_rn PLS_INTEGER, p_day DATE) RETURN NUMBER IS
    v_age NUMBER;
    v_w   NUMBER;
  BEGIN
    v_age := p_day - v_movies(p_rn).released;
    IF v_age < 0 THEN
      RETURN 0;
    END IF;
    v_w := CASE WHEN v_age <= 21 THEN 8 WHEN v_age <= 60 THEN 5 WHEN v_age <= 180 THEN 3 WHEN v_age <= 730 THEN 2 ELSE 1 END;
    IF p_rn <= 20 THEN
      v_w := v_w * 3;
    ELSIF p_rn <= 60 THEN
      v_w := v_w * 2;
    END IF;
    RETURN v_w;
  END;
  PROCEDURE load_weights(p_day DATE) IS
  BEGIN
    FOR i IN 1 .. v_movies.COUNT LOOP
      v_weight(i) := movie_weight(i, p_day);
    END LOOP;
  END;
  FUNCTION pick_movie(p_max_rn PLS_INTEGER, p_avoid PLS_INTEGER) RETURN PLS_INTEGER IS
    v_limit PLS_INTEGER := LEAST(p_max_rn, v_movies.COUNT);
    v_total NUMBER := 0;
    v_acc   NUMBER := 0;
    v_r     NUMBER;
  BEGIN
    FOR i IN 1 .. v_limit LOOP
      IF i <> NVL(p_avoid, 0) THEN
        v_total := v_total + v_weight(i);
      END IF;
    END LOOP;
    IF v_total = 0 THEN
      IF v_limit < v_movies.COUNT THEN
        RETURN pick_movie(v_movies.COUNT, p_avoid);
      END IF;
      RETURN 1;
    END IF;
    v_r := DBMS_RANDOM.VALUE(0, v_total);
    FOR i IN 1 .. v_limit LOOP
      IF i <> NVL(p_avoid, 0) THEN
        v_acc := v_acc + v_weight(i);
        IF v_weight(i) > 0 AND v_r < v_acc THEN
          RETURN i;
        END IF;
      END IF;
    END LOOP;
    RETURN 1;
  END;
BEGIN
  DBMS_RANDOM.SEED(@@SEED@@);
  SELECT COUNT(*) INTO v_cnt FROM movie;
  IF v_cnt <> c_movie_count THEN
    RAISE_APPLICATION_ERROR(-20101, 'Expected ' || c_movie_count || ' movies; found ' || v_cnt || '.');
  END IF;
  FOR m IN (SELECT movie_id, ROW_NUMBER() OVER (ORDER BY movie_id) AS rn, CAST(release_date AS DATE) AS released
            FROM movie ORDER BY movie_id) LOOP
    v_movies(m.rn).movie_id := m.movie_id;
    v_movies(m.rn).released := m.released;
  END LOOP;
  v_now := SYSDATE;
  v_today := TRUNC(v_now);
  v_now_off := ROUND((v_now - v_today) * 1440);
  FOR day_off IN -c_history_days .. c_future_days LOOP
    v_day := v_today + day_off;
    v_dow := TO_CHAR(v_day, 'DY', 'NLS_DATE_LANGUAGE=ENGLISH');
    load_weights(v_day);
    FOR h IN (SELECT auditorium_id, name, ROW_NUMBER() OVER (ORDER BY auditorium_id) AS h_idx
              FROM auditorium ORDER BY auditorium_id) LOOP
      v_min := c_first_start + MOD(h.h_idx * 10, 30);
      v_prev := NULL;
      v_upcoming := 0;
      LOOP
        EXIT WHEN v_min > c_hard_last;
        EXIT WHEN v_min > c_last_start AND (day_off <> 0 OR v_upcoming >= c_min_upcoming);
        v_rn := pick_movie(CASE WHEN h.name LIKE '%VIP%' OR h.name LIKE '%IMAX%' THEN 60 ELSE 100000 END, v_prev);
        v_movie_id := v_movies(v_rn).movie_id;
        v_start := CAST(v_day AS TIMESTAMP) + NUMTODSINTERVAL(v_min, 'MINUTE');
        v_price := 7.5
                   + CASE WHEN v_min < 900 THEN -1 WHEN v_min >= 1020 THEN 1 ELSE 0 END
                   + CASE WHEN v_dow IN ('SAT', 'SUN') THEN 1 ELSE 0 END
                   + CASE WHEN h.name LIKE '%IMAX%' THEN 4 WHEN h.name LIKE '%VIP%' THEN 8 ELSE 0 END;
        v_counter := v_counter + 1;
        SELECT advertisement_id BULK COLLECT INTO v_ad_ids
        FROM (SELECT advertisement_id, ROW_NUMBER() OVER (ORDER BY advertisement_id) rn FROM advertisement)
        WHERE rn IN (MOD(v_counter - 1, c_ad_count) + 1, MOD(v_counter + 1, c_ad_count) + 1, MOD(v_counter + 3, c_ad_count) + 1)
        ORDER BY advertisement_id;
        create_screening(v_movie_id, h.auditorium_id, v_start, v_price, v_ad_ids, v_screening_id, v_end);
        IF day_off * 1440 + v_min > v_now_off THEN
          v_upcoming := v_upcoming + 1;
        END IF;
        v_prev := v_rn;
        v_min := CEIL(ROUND((CAST(v_end AS DATE) - v_day) * 1440) / 5) * 5;
      END LOOP;
    END LOOP;
  END LOOP;
  DBMS_OUTPUT.PUT_LINE('Screenings generated: ' || v_counter);
END;
/"""

TPL_SALES = r"""-- User-driven cinema attendance simulation. All purchases are made by registered users.
DECLARE
  TYPE t_num_tab IS TABLE OF NUMBER INDEX BY PLS_INTEGER;
  TYPE t_flag_tab IS TABLE OF BOOLEAN INDEX BY PLS_INTEGER;
  TYPE t_date_tab IS TABLE OF DATE INDEX BY PLS_INTEGER;
  v_users t_num_tab;
  v_profile t_num_tab;
  v_last t_date_tab;
  v_year_count t_num_tab;
  v_user_cnt PLS_INTEGER := 0;
  v_tt_id t_num_tab;
  v_tt_disc t_num_tab;
  v_tt_cnt PLS_INTEGER := 0;
  v_hall_idx t_num_tab;
  v_hall_cnt PLS_INTEGER := 0;
  v_cap t_num_tab;
  v_seat_id t_num_tab;
  v_seat_row t_num_tab;
  v_used t_flag_tab;
  v_now TIMESTAMP := CAST(SYSDATE AS TIMESTAMP);
  v_start_date DATE;
  v_h PLS_INTEGER;
  v_pos PLS_INTEGER;
  v_k PLS_INTEGER;
  v_u PLS_INTEGER;
  v_type PLS_INTEGER;
  v_tt NUMBER;
  v_res NUMBER;
  v_rs NUMBER;
  v_pay_ts TIMESTAMP;
  v_book_ts TIMESTAMP;
  v_total NUMBER;
  v_price NUMBER;
  v_screenings PLS_INTEGER := 0;
  v_reservations PLS_INTEGER := 0;
  v_tickets PLS_INTEGER := 0;
  v_cancelled PLS_INTEGER := 0;
  v_pending PLS_INTEGER := 0;
  v_capacity PLS_INTEGER;
  v_bookings PLS_INTEGER;
  v_weight NUMBER;
  v_probability NUMBER;
  v_age_days NUMBER;
  v_dayfactor NUMBER;
  v_timefactor NUMBER;
  v_popfactor NUMBER;
  v_presale NUMBER;
  v_days NUMBER;
  v_r NUMBER;
  v_status VARCHAR2(20);
  v_payment_status VARCHAR2(20);
  FUNCTION party_size RETURN PLS_INTEGER IS
    x NUMBER := DBMS_RANDOM.VALUE;
  BEGIN
    RETURN CASE WHEN x < .20 THEN 1 WHEN x < .65 THEN 2 WHEN x < .80 THEN 3
                WHEN x < .94 THEN 4 WHEN x < .98 THEN 5 ELSE 6 END;
  END;
  FUNCTION ticket_kind(p_party PLS_INTEGER) RETURN PLS_INTEGER IS
    x NUMBER := DBMS_RANDOM.VALUE;
  BEGIN
    RETURN CASE WHEN x < .60 THEN 1 WHEN x < .83 THEN 2 WHEN x < .93 THEN 3
                WHEN p_party > 1 THEN 4 ELSE 1 END;
  END;
  FUNCTION block_free(p_h PLS_INTEGER, p_pos PLS_INTEGER, p_k PLS_INTEGER) RETURN BOOLEAN IS
  BEGIN
    IF v_seat_row(p_h * 1000 + p_pos) <> v_seat_row(p_h * 1000 + p_pos + p_k - 1) THEN RETURN FALSE; END IF;
    FOR j IN 0 .. p_k - 1 LOOP
      IF v_used.EXISTS(p_pos + j) THEN RETURN FALSE; END IF;
    END LOOP;
    RETURN TRUE;
  END;
  FUNCTION find_block(p_h PLS_INTEGER, p_k PLS_INTEGER) RETURN PLS_INTEGER IS
    x PLS_INTEGER;
  BEGIN
    IF p_k > v_cap(p_h) THEN RETURN 0; END IF;
    FOR tries IN 1 .. 30 LOOP
      x := TRUNC(DBMS_RANDOM.VALUE(1, v_cap(p_h) - p_k + 2));
      IF block_free(p_h, x, p_k) THEN RETURN x; END IF;
    END LOOP;
    FOR i IN 1 .. v_cap(p_h) - p_k + 1 LOOP
      IF block_free(p_h, i, p_k) THEN RETURN i; END IF;
    END LOOP;
    RETURN 0;
  END;
  FUNCTION choose_user(p_day DATE) RETURN PLS_INTEGER IS
    idx PLS_INTEGER;
    gap_days NUMBER;
    limit_year PLS_INTEGER;
  BEGIN
    FOR attempt IN 1 .. 30 LOOP
      idx := TRUNC(DBMS_RANDOM.VALUE(1, v_user_cnt + 1));
      -- Profiles: inactive (35%), occasional (45%), regular (17%), enthusiasts (3%).
      IF v_profile(idx) = 0 THEN CONTINUE; END IF;
      limit_year := CASE v_profile(idx) WHEN 1 THEN 3 WHEN 2 THEN 12 ELSE 24 END;
      IF v_year_count(idx) >= limit_year * GREATEST(1, CEIL((@@HISTORY_DAYS@@ + @@FUTURE_DAYS@@ + 1) / 365)) THEN CONTINUE; END IF;
      IF v_last.EXISTS(idx) THEN
        gap_days := p_day - v_last(idx);
        IF gap_days < CASE v_profile(idx) WHEN 1 THEN 45 WHEN 2 THEN 10 ELSE 4 END THEN CONTINUE; END IF;
      END IF;
      RETURN idx;
    END LOOP;
    RETURN 0;
  END;
BEGIN
  DBMS_RANDOM.SEED(@@SEED@@ + 1);
  FOR u IN (SELECT user_id FROM app_user ORDER BY user_id) LOOP
    v_user_cnt := v_user_cnt + 1;
    v_users(v_user_cnt) := u.user_id;
    v_r := DBMS_RANDOM.VALUE;
    v_profile(v_user_cnt) := CASE WHEN v_r < .35 THEN 0 WHEN v_r < .80 THEN 1
                                  WHEN v_r < .97 THEN 2 ELSE 3 END;
    v_year_count(v_user_cnt) := 0;
  END LOOP;
  IF v_user_cnt = 0 THEN RAISE_APPLICATION_ERROR(-20103, 'No registered users.'); END IF;
  FOR t IN (SELECT ticket_type_id, discount_percent FROM ticket_type ORDER BY ticket_type_id) LOOP
    v_tt_cnt := v_tt_cnt + 1;
    v_tt_id(v_tt_cnt) := t.ticket_type_id;
    v_tt_disc(v_tt_cnt) := t.discount_percent;
  END LOOP;
  IF v_tt_cnt <> 4 THEN RAISE_APPLICATION_ERROR(-20104, 'Expected four ticket types.'); END IF;
  FOR st IN (SELECT auditorium_id, seat_id, row_number FROM seat
             ORDER BY auditorium_id, row_number, seat_number) LOOP
    IF NOT v_hall_idx.EXISTS(st.auditorium_id) THEN
      v_hall_cnt := v_hall_cnt + 1;
      v_hall_idx(st.auditorium_id) := v_hall_cnt;
      v_cap(v_hall_cnt) := 0;
    END IF;
    v_h := v_hall_idx(st.auditorium_id);
    v_cap(v_h) := v_cap(v_h) + 1;
    IF v_cap(v_h) > 999 THEN RAISE_APPLICATION_ERROR(-20105, 'Hall exceeds 999 seats.'); END IF;
    v_seat_id(v_h * 1000 + v_cap(v_h)) := st.seat_id;
    v_seat_row(v_h * 1000 + v_cap(v_h)) := st.row_number;
  END LOOP;
  -- Booking demand is generated from registered-user activity, not desired hall occupancy.
  -- Screenings are ordered chronologically, preserving each customer's booking frequency.
  FOR sc IN (SELECT s.screening_id, s.auditorium_id, s.start_time, s.price,
                    a.name hall_name, m.release_date,
                    ROW_NUMBER() OVER (PARTITION BY TRUNC(s.start_time) ORDER BY s.start_time, s.screening_id) daily_rank,
                    COUNT(*) OVER (PARTITION BY TRUNC(s.start_time)) daily_screenings
             FROM screening s JOIN auditorium a ON a.auditorium_id = s.auditorium_id
             JOIN movie m ON m.movie_id = s.movie_id
             ORDER BY s.start_time, s.screening_id) LOOP
    v_screenings := v_screenings + 1;
    v_h := v_hall_idx(sc.auditorium_id);
    v_capacity := v_cap(v_h);
    v_start_date := CAST(sc.start_time AS DATE);
    v_age_days := v_start_date - CAST(sc.release_date AS DATE);
    v_dayfactor := CASE TO_CHAR(sc.start_time, 'DY', 'NLS_DATE_LANGUAGE=ENGLISH')
                     WHEN 'SAT' THEN 1.35 WHEN 'SUN' THEN 1.25 WHEN 'FRI' THEN 1.20 ELSE .85 END;
    v_timefactor := CASE WHEN TO_NUMBER(TO_CHAR(sc.start_time, 'HH24')) BETWEEN 17 AND 21 THEN 1.35
                         WHEN TO_NUMBER(TO_CHAR(sc.start_time, 'HH24')) BETWEEN 13 AND 16 THEN 1.00 ELSE .55 END;
    v_popfactor := CASE WHEN v_age_days < 0 THEN .10 WHEN v_age_days <= 21 THEN 1.7
                        WHEN v_age_days <= 90 THEN 1.25 ELSE .75 END;
    -- Approx. 2.5 cinema bookings per registered account/year before inactivity;
    -- only a fraction of these are directed to each of the day's screenings.
    v_weight := v_user_cnt * 2.5 / 365 * v_dayfactor * v_timefactor * v_popfactor
                / GREATEST(1, sc.daily_screenings);
    IF sc.start_time > v_now THEN
      v_days := v_start_date - CAST(v_now AS DATE);
      v_presale := EXP(-GREATEST(0, v_days) / 12);
      v_weight := v_weight * v_presale;
    END IF;
    -- Poisson-style arrival count (Knuth for small lambda, Gaussian approximation for large).
    v_bookings := 0;
    IF v_weight < 25 THEN
      DECLARE prod NUMBER := 1; threshold NUMBER := EXP(-v_weight); BEGIN
        LOOP
          prod := prod * DBMS_RANDOM.VALUE;
          EXIT WHEN prod <= threshold;
          v_bookings := v_bookings + 1;
        END LOOP;
      END;
    ELSE
      v_bookings := GREATEST(0, ROUND(v_weight + SQRT(v_weight) * DBMS_RANDOM.NORMAL));
    END IF;
    v_used.DELETE;
    FOR b IN 1 .. LEAST(v_bookings, v_capacity) LOOP
      v_u := choose_user(v_start_date);
      EXIT WHEN v_u = 0;
      v_k := LEAST(party_size, v_capacity);
      v_pos := find_block(v_h, v_k);
      WHILE v_pos = 0 AND v_k > 1 LOOP
        v_k := v_k - 1;
        v_pos := find_block(v_h, v_k);
      END LOOP;
      EXIT WHEN v_pos = 0;
      -- Purchase must be before screening and not in the future.
      IF sc.start_time <= v_now THEN
        v_book_ts := sc.start_time - NUMTODSINTERVAL(TRUNC(DBMS_RANDOM.VALUE(30, 5 * 1440)), 'MINUTE');
      ELSE
        v_book_ts := LEAST(v_now - NUMTODSINTERVAL(TRUNC(DBMS_RANDOM.VALUE(1, 48 * 60)), 'MINUTE'),
                           sc.start_time - INTERVAL '30' MINUTE);
      END IF;
      v_pay_ts := v_book_ts + NUMTODSINTERVAL(TRUNC(DBMS_RANDOM.VALUE(1, 5)), 'MINUTE');
      v_r := DBMS_RANDOM.VALUE;
      v_status := CASE WHEN v_r < .035 THEN 'CANCELLED'
                       WHEN sc.start_time > v_now AND v_r < .045 THEN 'CREATED' ELSE 'CONFIRMED' END;
      v_payment_status := CASE v_status WHEN 'CANCELLED' THEN 'REFUNDED'
                                           WHEN 'CREATED' THEN 'PENDING' ELSE 'PAID' END;
      INSERT INTO reservation(user_id, screening_id, reservation_date, status)
      VALUES (v_users(v_u), sc.screening_id, v_book_ts, v_status)
      RETURNING reservation_id INTO v_res;
      v_total := 0;
      FOR j IN 0 .. v_k - 1 LOOP
        v_type := ticket_kind(v_k);
        v_price := ROUND(sc.price * (1 - v_tt_disc(v_type) / 100), 2);
        v_total := v_total + v_price;
        IF v_status = 'CONFIRMED' THEN
          INSERT INTO reserved_seat(reservation_id, screening_id, seat_id, auditorium_id)
          VALUES (v_res, sc.screening_id, v_seat_id(v_h * 1000 + v_pos + j), sc.auditorium_id)
          RETURNING reserved_seat_id INTO v_rs;
          INSERT INTO ticket(reserved_seat_id, ticket_type_id, price, sale_date)
          VALUES (v_rs, v_tt_id(v_type), v_price, v_pay_ts);
          v_used(v_pos + j) := TRUE;
          v_tickets := v_tickets + 1;
        END IF;
      END LOOP;
      INSERT INTO payment(reservation_id, amount, payment_date, status)
      VALUES(v_res, v_total, v_pay_ts, v_payment_status);
      v_reservations := v_reservations + 1;
      IF v_status = 'CANCELLED' THEN v_cancelled := v_cancelled + 1; END IF;
      IF v_status = 'CREATED' THEN v_pending := v_pending + 1; END IF;
      v_year_count(v_u) := v_year_count(v_u) + 1;
      v_last(v_u) := v_start_date;
    END LOOP;
  END LOOP;
  DBMS_OUTPUT.PUT_LINE('Screenings processed: ' || v_screenings || ', reservations: ' || v_reservations ||
                       ', tickets sold: ' || v_tickets || ', cancelled: ' || v_cancelled ||
                       ', pending: ' || v_pending);
END;
/"""
TPL_INVOICES = r"""-- Invoices: batch generation with progress every 2000 payments.
-- One transaction is preserved; no COMMIT inside the loop.
DECLARE
  c_batch_size CONSTANT PLS_INTEGER := 2000;
  v_from NUMBER;
  v_to NUMBER;
  v_max NUMBER;
  v_done NUMBER := 0;
  v_rows NUMBER;
BEGIN
  SELECT NVL(MIN(payment_id), 0), NVL(MAX(payment_id), -1)
    INTO v_from, v_max
    FROM payment
   WHERE status IN ('PAID', 'REFUNDED');
  WHILE v_from <= v_max LOOP
    v_to := LEAST(v_from + c_batch_size - 1, v_max);
    -- Invoices: XML documents (XMLTYPE) linked to payments; invoices of refunded payments are cancelled
    INSERT INTO invoice (payment_id, invoice_number, issue_date, status, cancelled_at, invoice_xml)
    SELECT x.payment_id, x.invoice_number, x.issue_date, x.status, x.cancelled_at,
           XMLELEMENT("invoice",
             XMLATTRIBUTES(x.invoice_number AS "invoiceNumber", x.status AS "status"),
             XMLELEMENT("issueDate", TO_CHAR(x.issue_date, 'YYYY-MM-DD"T"HH24:MI:SS')),
             XMLELEMENT("customer", XMLFOREST(x.first_name AS "firstName", x.last_name AS "lastName", x.email AS "email")),
             XMLELEMENT("screening", XMLFOREST(x.movie_title AS "movie", x.hall_name AS "auditorium",
                                               TO_CHAR(x.start_time, 'YYYY-MM-DD"T"HH24:MI:SS') AS "startTime")),
             XMLELEMENT("items",
               (SELECT XMLAGG(XMLELEMENT("item", XMLFOREST(st.row_number AS "row", st.seat_number AS "seat",
                                                           tt.name AS "ticketType", t.price AS "price"))
                              ORDER BY st.row_number, st.seat_number)
                FROM reserved_seat rs
                JOIN seat st ON st.seat_id = rs.seat_id
                JOIN ticket t ON t.reserved_seat_id = rs.reserved_seat_id
                JOIN ticket_type tt ON tt.ticket_type_id = t.ticket_type_id
                WHERE rs.reservation_id = x.reservation_id)),
             XMLELEMENT("total", XMLATTRIBUTES('EUR' AS "currency"), TO_CHAR(x.amount, 'FM999990.00')))
    FROM (SELECT p.payment_id, p.amount, p.payment_date AS issue_date, r.reservation_id,
                 u.first_name, u.last_name, u.email, m.title AS movie_title, a.name AS hall_name, s.start_time,
                 'INV-' || TO_CHAR(p.payment_date, 'YYYY') || '-' || LPAD(p.payment_id, 8, '0') AS invoice_number,
                 CASE WHEN p.status = 'REFUNDED' THEN 'CANCELLED' ELSE 'ISSUED' END AS status,
                 CASE WHEN p.status = 'REFUNDED'
                      THEN LEAST(p.payment_date + NUMTODSINTERVAL(MOD(p.payment_id * 37, 2820) + 60, 'MINUTE'),
                                 CAST(SYSDATE AS TIMESTAMP))
                 END AS cancelled_at
          FROM payment p
          JOIN reservation r ON r.reservation_id = p.reservation_id
          JOIN app_user u ON u.user_id = r.user_id
          JOIN screening s ON s.screening_id = r.screening_id
          JOIN movie m ON m.movie_id = s.movie_id
          JOIN auditorium a ON a.auditorium_id = s.auditorium_id
          WHERE p.status IN ('PAID', 'REFUNDED')
            AND p.payment_id BETWEEN v_from AND v_to) x;
    v_rows := SQL%ROWCOUNT;
    v_done := v_done + v_rows;
    DBMS_OUTPUT.PUT_LINE('Invoices generated: ' || v_done || ' (payment IDs through ' || v_to || '/' || v_max || ')');
    v_from := v_to + 1;
  END LOOP;
  DBMS_OUTPUT.PUT_LINE('Invoices completed: ' || v_done);
END;
/"""
TPL_REVIEWS = r"""-- Reviews: written by people who attended the movie; ratings follow the TMDB rating of the movie
DECLARE
  TYPE t_txt_tab IS TABLE OF VARCHAR2(400);
  TYPE t_num_tab IS TABLE OF NUMBER;
  TYPE t_ts_tab IS TABLE OF TIMESTAMP;
  TYPE t_flag_tab IS TABLE OF BOOLEAN INDEX BY PLS_INTEGER;
  v_quality    t_num_tab := t_num_tab(
@@QUALITY@@);
  v_genre      t_txt_tab := t_txt_tab(
@@GENRES@@);
  v_lead       t_txt_tab := t_txt_tab(
@@LEADS@@);
  v_text1      t_txt_tab := t_txt_tab(
    'I wanted to like this, but I checked the time twice.',
    'The ending lost me. I was mostly just waiting for it to wrap up.',
    'A couple of decent scenes, but the rest felt like a slog.',
    'The characters made some baffling choices and I stopped caring.',
    'The trailer had me more interested than the actual movie did.',
    'It never really came together for me. Pretty forgettable.',
    'The pacing was all over the place and the dialogue felt stiff.',
    'Not for me. I was ready to leave about halfway through.');
  v_text2      t_txt_tab := t_txt_tab(
    'There were a few good bits, but overall it felt like a missed opportunity.',
    'I liked the idea more than the movie. The middle really dragged.',
    'Not terrible, just kind of flat. I probably won''t remember it next week.',
    'Some of the acting worked, but the script needed another pass.',
    'It was fine for a night out, though I expected a lot more.',
    'A few scenes landed, then it kept losing momentum.',
    'The first half was promising; the rest didn''t do much for me.',
    'Watchable, but I wouldn''t go out of my way to recommend it.');
  v_text3      t_txt_tab := t_txt_tab(
    'I had a good time with it, even if it didn''t all click.',
    'Some really good moments in there. The rest is just okay.',
    'Pretty enjoyable, though the last act felt a bit rushed.',
    'I liked the cast and the atmosphere. The story was a little familiar.',
    'A decent watch. I wouldn''t call it a favourite, but no regrets.',
    'It starts slowly but gets better once it finds its rhythm.',
    'Nothing groundbreaking, but there are a couple of scenes I''ll remember.',
    'Some highs and some lulls. I''d say it''s worth a watch.');
  v_text4      t_txt_tab := t_txt_tab(
    'That was a lot of fun. A couple of slow patches, but I''d watch it again.',
    'Really liked the performances, especially in the quieter scenes.',
    'Better than I expected. The final stretch had me hooked.',
    'Great atmosphere and a few genuinely memorable moments.',
    'I went in pretty blind and ended up having a great time.',
    'The story takes a little while to get going, but it pays off.',
    'Not perfect, but the characters and visuals carried it for me.',
    'Solid movie-night pick. Glad I saw it on the big screen.');
  v_text5      t_txt_tab := t_txt_tab(
    'That ending is going to stay with me for a while. Loved it.',
    'Absolutely worth seeing in a cinema. The sound alone was incredible.',
    'I went with friends and we talked about it all the way home.',
    'The kind of film that makes you forget to check your phone.',
    'Everything clicked for me: the cast, the music, the whole mood.',
    'Didn''t expect to get that invested, but here we are. Fantastic.',
    'One of those rare movies where I didn''t want it to end.',
    'Already want to watch it again. Easily my favourite this year.');
  v_movie_ids  t_num_tab;
  v_user_ids   t_num_tab;
  v_uids       t_num_tab;
  v_seen       t_ts_tab;
  v_chosen     t_flag_tab;
  v_now        DATE;
  v_now_ts     TIMESTAMP;
  v_movie_id   NUMBER;
  v_released   DATE;
  v_att        PLS_INTEGER;
  v_n          PLS_INTEGER;
  v_cnt        PLS_INTEGER;
  v_u          NUMBER;
  v_span       NUMBER;
  v_reviews    PLS_INTEGER := 0;
  FUNCTION genre_line(p_genre VARCHAR2, p_positive BOOLEAN) RETURN VARCHAR2 IS
  BEGIN
    RETURN CASE p_genre
      WHEN 'Action' THEN CASE WHEN p_positive THEN 'The action set pieces are staged really well.' ELSE 'The action got repetitive fast.' END
      WHEN 'Adventure' THEN CASE WHEN p_positive THEN 'It has that big adventurous feel that works best on a cinema screen.' ELSE 'The adventure felt strangely low on stakes.' END
      WHEN 'Animation' THEN CASE WHEN p_positive THEN 'The animation is gorgeous and full of small details.' ELSE 'The animation is nice, but the story did not keep up.' END
      WHEN 'Comedy' THEN CASE WHEN p_positive THEN 'I actually laughed out loud several times.' ELSE 'Too many of the jokes simply didn''t land.' END
      WHEN 'Crime' THEN CASE WHEN p_positive THEN 'The plot keeps you guessing right until the end.' ELSE 'The crime plot was predictable and a bit sloppy.' END
      WHEN 'Documentary' THEN CASE WHEN p_positive THEN 'Fascinating from start to finish.' ELSE 'Interesting subject, but it felt too long and dry.' END
      WHEN 'Drama' THEN CASE WHEN p_positive THEN 'The emotional moments feel earned.' ELSE 'The drama felt forced and a bit melodramatic.' END
      WHEN 'Family' THEN CASE WHEN p_positive THEN 'A great pick for the whole family.' ELSE 'Kids might enjoy it more than adults will.' END
      WHEN 'Fantasy' THEN CASE WHEN p_positive THEN 'The world-building is wonderful.' ELSE 'The fantasy world never felt properly explained.' END
      WHEN 'History' THEN CASE WHEN p_positive THEN 'It brings the period to life nicely.' ELSE 'The period dressing is nice, but the story is thin.' END
      WHEN 'Horror' THEN CASE WHEN p_positive THEN 'Genuinely tense, with a few proper scares.' ELSE 'It was not scary and leaned on cheap jump scares.' END
      WHEN 'Music' THEN CASE WHEN p_positive THEN 'The soundtrack is fantastic and carries the film.' ELSE 'The musical numbers dragged the pace down.' END
      WHEN 'Mystery' THEN CASE WHEN p_positive THEN 'The mystery kept me hooked all the way through.' ELSE 'The mystery fell apart once the twist arrived.' END
      WHEN 'Romance' THEN CASE WHEN p_positive THEN 'The chemistry between the leads is lovely.' ELSE 'The romance felt rushed and a bit cliched.' END
      WHEN 'Science Fiction' THEN CASE WHEN p_positive THEN 'The sci-fi ideas are clever and look great on screen.' ELSE 'Big sci-fi ideas, but not much behind them.' END
      WHEN 'TV Movie' THEN CASE WHEN p_positive THEN 'Better than most TV movies, honestly.' ELSE 'It feels like a TV movie in the worst sense.' END
      WHEN 'Thriller' THEN CASE WHEN p_positive THEN 'The tension builds nicely and rarely lets up.' ELSE 'A thriller that never really thrills.' END
      WHEN 'War' THEN CASE WHEN p_positive THEN 'Powerful and sobering without being preachy.' ELSE 'The war scenes were solid but the story around them wasn''t.' END
      WHEN 'Western' THEN CASE WHEN p_positive THEN 'A confident, atmospheric western.' ELSE 'Slow and dusty, even by western standards.' END
      ELSE NULL
    END;
  END;
  FUNCTION pick_text(p_rating NUMBER) RETURN VARCHAR2 IS
  BEGIN
    RETURN CASE p_rating
      WHEN 1 THEN v_text1(TRUNC(DBMS_RANDOM.VALUE(1, v_text1.COUNT + 1)))
      WHEN 2 THEN v_text2(TRUNC(DBMS_RANDOM.VALUE(1, v_text2.COUNT + 1)))
      WHEN 3 THEN v_text3(TRUNC(DBMS_RANDOM.VALUE(1, v_text3.COUNT + 1)))
      WHEN 4 THEN v_text4(TRUNC(DBMS_RANDOM.VALUE(1, v_text4.COUNT + 1)))
      ELSE v_text5(TRUNC(DBMS_RANDOM.VALUE(1, v_text5.COUNT + 1)))
    END;
  END;
  PROCEDURE add_review(p_movie_id NUMBER, p_idx PLS_INTEGER, p_user_id NUMBER, p_date TIMESTAMP) IS
    v_base   NUMBER;
    v_rating NUMBER;
    v_text   VARCHAR2(1000);
    v_line   VARCHAR2(400);
  BEGIN
    v_base := CASE WHEN v_quality(p_idx) > 0 THEN v_quality(p_idx) / 2 ELSE 3.2 END;
    v_rating := LEAST(5, GREATEST(1, ROUND(v_base + DBMS_RANDOM.NORMAL * 0.85)));
    v_text := pick_text(v_rating);
    IF v_genre(p_idx) IS NOT NULL AND DBMS_RANDOM.VALUE < 0.55 THEN
      v_line := genre_line(v_genre(p_idx), v_rating >= 3);
      IF v_line IS NOT NULL THEN
        v_text := v_text || ' ' || v_line;
      END IF;
    END IF;
    IF v_rating >= 4 AND v_lead(p_idx) IS NOT NULL AND DBMS_RANDOM.VALUE < 0.35 THEN
      v_text := v_text || ' ' || v_lead(p_idx) || ' is a big part of why it works.';
    END IF;
    INSERT INTO review (movie_id, user_id, rating, review_text, review_date)
    VALUES (p_movie_id, p_user_id, v_rating, v_text, p_date);
    v_reviews := v_reviews + 1;
  END;
BEGIN
  DBMS_RANDOM.SEED(@@SEED@@ + 2);
  v_now := SYSDATE;
  v_now_ts := CAST(v_now AS TIMESTAMP);
  SELECT movie_id BULK COLLECT INTO v_movie_ids FROM movie ORDER BY movie_id;
  SELECT user_id BULK COLLECT INTO v_user_ids FROM app_user ORDER BY user_id;
  IF v_movie_ids.COUNT <> v_quality.COUNT THEN
    RAISE_APPLICATION_ERROR(-20106, 'Expected ' || v_quality.COUNT || ' movies; found ' || v_movie_ids.COUNT || '.');
  END IF;
  FOR i IN 1 .. v_movie_ids.COUNT LOOP
    v_movie_id := v_movie_ids(i);
    SELECT CAST(release_date AS DATE) INTO v_released FROM movie WHERE movie_id = v_movie_id;
    SELECT COUNT(DISTINCT r.user_id) INTO v_att
    FROM reservation r JOIN screening s ON s.screening_id = r.screening_id
    WHERE s.movie_id = v_movie_id AND r.status = 'CONFIRMED' AND s.start_time < v_now_ts;
    v_n := LEAST(v_att, ROUND(v_att * 0.30));
    SELECT user_id, first_seen BULK COLLECT INTO v_uids, v_seen
    FROM (SELECT user_id, first_seen
          FROM (SELECT r.user_id, MIN(s.start_time) AS first_seen
                FROM reservation r JOIN screening s ON s.screening_id = r.screening_id
                WHERE s.movie_id = v_movie_id AND r.status = 'CONFIRMED' AND s.start_time < v_now_ts
                GROUP BY r.user_id)
          ORDER BY DBMS_RANDOM.VALUE)
    WHERE ROWNUM <= v_n;
    v_chosen.DELETE;
    FOR j IN 1 .. v_uids.COUNT LOOP
      v_chosen(v_uids(j)) := TRUE;
      add_review(v_movie_id, i, v_uids(j),
                 LEAST(v_now_ts, v_seen(j) + NUMTODSINTERVAL(TRUNC(DBMS_RANDOM.VALUE(180, 14 * 1440)), 'MINUTE')));
    END LOOP;

  END LOOP;
  DBMS_OUTPUT.PUT_LINE('Reviews generated: ' || v_reviews);
END;
/"""

TPL_INTEGRITY = r"""-- Integrity check: every movie must have exactly the poster that was downloaded for it
DECLARE
  TYPE t_num_tab IS TABLE OF NUMBER;
  v_len     t_num_tab := t_num_tab(
@@POSTER_LENGTHS@@);
  v_ids     t_num_tab;
  v_actual  NUMBER;
  v_bad     PLS_INTEGER := 0;
BEGIN
  SELECT movie_id BULK COLLECT INTO v_ids FROM movie ORDER BY movie_id;
  IF v_ids.COUNT <> v_len.COUNT THEN
    RAISE_APPLICATION_ERROR(-20107, 'Expected ' || v_len.COUNT || ' movies; found ' || v_ids.COUNT || '.');
  END IF;
  FOR i IN 1 .. v_ids.COUNT LOOP
    SELECT NVL(DBMS_LOB.GETLENGTH(poster), 0) INTO v_actual FROM movie WHERE movie_id = v_ids(i);
    IF v_actual <> v_len(i) THEN
      v_bad := v_bad + 1;
      DBMS_OUTPUT.PUT_LINE('Poster size mismatch for movie #' || i || ': expected ' || v_len(i) || ', found ' || v_actual);
    END IF;
  END LOOP;
  IF v_bad > 0 THEN
    RAISE_APPLICATION_ERROR(-20102, v_bad || ' poster(s) were not loaded correctly.');
  END IF;
END;
/"""

TPL_STATS_SUMMARY = r"""-- Optimizer statistics (needed for execution-plan analysis); a failure here is not fatal
BEGIN
  DBMS_STATS.GATHER_SCHEMA_STATS(ownname => USER, cascade => TRUE);
EXCEPTION
  WHEN OTHERS THEN
    DBMS_OUTPUT.PUT_LINE('Statistics were not gathered: ' || SQLERRM);
END;
/
DECLARE
  PROCEDURE show(p_label VARCHAR2, p_sql VARCHAR2) IS
    v_n NUMBER;
  BEGIN
    EXECUTE IMMEDIATE p_sql INTO v_n;
    DBMS_OUTPUT.PUT_LINE(RPAD(p_label, 38) || v_n);
  END;
  PROCEDURE show_tickets IS
    v_n NUMBER;
  BEGIN
    SELECT COUNT(*) INTO v_n FROM ticket;
    IF v_n < 100000 THEN
      DBMS_OUTPUT.PUT_LINE('WARNING: only ' || v_n || ' tickets; use a longer --history-days for >= 100 000 rows.');
    END IF;
  END;
BEGIN
  DBMS_OUTPUT.PUT_LINE('--- Seed summary (database time ' || TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI') || ') ---');
  show('movies', 'SELECT COUNT(*) FROM movie');
  show('actors', 'SELECT COUNT(*) FROM actor');
  show('actors with biography', 'SELECT COUNT(*) FROM actor WHERE biography IS NOT NULL');
  show('users', 'SELECT COUNT(*) FROM app_user');
  show('seats', 'SELECT COUNT(*) FROM seat');
  show('screenings (all)', 'SELECT COUNT(*) FROM screening');
  show('screenings today', 'SELECT COUNT(*) FROM screening WHERE TRUNC(CAST(start_time AS DATE)) = TRUNC(SYSDATE)');
  show('screenings today, still upcoming', 'SELECT COUNT(*) FROM screening WHERE CAST(start_time AS DATE) > SYSDATE AND TRUNC(CAST(start_time AS DATE)) = TRUNC(SYSDATE)');
  show('reservations', 'SELECT COUNT(*) FROM reservation');
  show('reserved seats', 'SELECT COUNT(*) FROM reserved_seat');
  show('tickets', 'SELECT COUNT(*) FROM ticket');
  show('payments', 'SELECT COUNT(*) FROM payment');
  show('invoices', 'SELECT COUNT(*) FROM invoice');
  show('invoices cancelled', 'SELECT COUNT(*) FROM invoice WHERE status = ''CANCELLED''');
  show('reviews', 'SELECT COUNT(*) FROM review');
  show_tickets;
END;
/
SET FEEDBACK ON"""

TPL_FOOTER = r"""-- TMDB attribution: This product uses the TMDB API but is not endorsed or certified by TMDB.
-- Run with SQL*Plus/SQLcl: @seed.sql"""


if __name__ == "__main__":
    sys.exit(main())
