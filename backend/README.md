# Cinema Oracle – Backend

## Požiadavky

- Docker a Docker Compose
- Python 3.10+
- pip

## Spustenie

V priečinku `backend` vytvorte súbor `.env` podľa `.env.example`.

```bash
docker compose up -d --build
```

## Seedovanie databázy

Nainštalujte závislosti:

```bash
python -m pip install -r db/requirements.txt
```

Vygenerujte a aplikujte testovacie dáta:

```bash
python db/create_seed.py
python db/apply_seed.py
```

Seedovanie nahrádza existujúce testovacie dáta.

## Zastavenie

```bash
docker compose down
```