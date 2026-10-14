-- 1. CISELNIKY

INSERT INTO zaner (nazov) VALUES ('Sci-Fi');
INSERT INTO zaner (nazov) VALUES ('Triler');
INSERT INTO zaner (nazov) VALUES ('Akcny');
INSERT INTO zaner (nazov) VALUES ('Drama');
INSERT INTO zaner (nazov) VALUES ('Komedia');
INSERT INTO zaner (nazov) VALUES ('Animovany');

INSERT INTO sala (nazov) VALUES ('Sala 1');
INSERT INTO sala (nazov) VALUES ('Sala 2');
INSERT INTO sala (nazov) VALUES ('VIP');

INSERT INTO typ_vstupenky (nazov, zlava_percent) VALUES ('Dospely', 0);
INSERT INTO typ_vstupenky (nazov, zlava_percent) VALUES ('Student', 20);
INSERT INTO typ_vstupenky (nazov, zlava_percent) VALUES ('Dochodca', 30);
INSERT INTO typ_vstupenky (nazov, zlava_percent) VALUES ('Dieta', 50);

INSERT INTO reklama (nazov, dlzka) VALUES ('Popcorn Combo', t_trvanie(0, 1));
INSERT INTO reklama (nazov, dlzka) VALUES ('Pripravujeme v kine', t_trvanie(0, 3));
INSERT INTO reklama (nazov, dlzka) VALUES ('Kino Karta', t_trvanie(0, 1));
INSERT INTO reklama (nazov, dlzka) VALUES ('Mobilny operator', t_trvanie(0, 2));

-- 2. HERCI A ZAKAZNICI

INSERT INTO herec (meno, priezvisko) VALUES ('Leonardo', 'DiCaprio');
INSERT INTO herec (meno, priezvisko) VALUES ('Tom', 'Hardy');
INSERT INTO herec (meno, priezvisko) VALUES ('Christian', 'Bale');
INSERT INTO herec (meno, priezvisko) VALUES ('Heath', 'Ledger');
INSERT INTO herec (meno, priezvisko) VALUES ('Michael', 'Caine');
INSERT INTO herec (meno, priezvisko) VALUES ('Matthew', 'McConaughey');
INSERT INTO herec (meno, priezvisko) VALUES ('Anne', 'Hathaway');
INSERT INTO herec (meno, priezvisko) VALUES ('Ralph', 'Fiennes');
INSERT INTO herec (meno, priezvisko) VALUES ('Tom', 'Hanks');
INSERT INTO herec (meno, priezvisko) VALUES ('Tim', 'Allen');
INSERT INTO herec (meno, priezvisko) VALUES ('Robin', 'Wright');

INSERT INTO zakaznik (meno, priezvisko, email, adresa)
VALUES ('Jan', 'Novak', 'jan.novak@example.com', t_adresa('Hlavna 12', 'Zilina', '01001', 'Slovensko'));

INSERT INTO zakaznik (meno, priezvisko, email, adresa)
VALUES ('Maria', 'Kovacova', 'maria.kovacova@example.com', t_adresa('Dlha 5', 'Bratislava', '81101', 'Slovensko'));

INSERT INTO zakaznik (meno, priezvisko, email, adresa)
VALUES ('Peter', 'Horvath', 'peter.horvath@example.com', t_adresa('Mierova 33', 'Kosice', '04001', 'Slovensko'));

INSERT INTO zakaznik (meno, priezvisko, email, adresa)
VALUES ('Eva', 'Szabova', 'eva.szabova@example.com', t_adresa('Sturova 8', 'Nitra', '94901', 'Slovensko'));

INSERT INTO zakaznik (meno, priezvisko, email, adresa)
VALUES ('Martin', 'Balaz', 'martin.balaz@example.com', t_adresa('Kollarova 21', 'Zilina', '01001', 'Slovensko'));

INSERT INTO zakaznik (meno, priezvisko, email, adresa)
VALUES ('Lucia', 'Kralova', 'lucia.kralova@example.com', t_adresa('Nabrezna 4', 'Trencin', '91101', 'Slovensko'));

INSERT INTO zakaznik (meno, priezvisko, email, adresa)
VALUES ('Tomas', 'Varga', 'tomas.varga@example.com', t_adresa('Hviezdoslavova 17', 'Presov', '08001', 'Slovensko'));

INSERT INTO zakaznik (meno, priezvisko, email, adresa)
VALUES ('Zuzana', 'Hudakova', 'zuzana.hudakova@example.com', t_adresa('Zahradna 9', 'Banska Bystrica', '97401', 'Slovensko'));

-- 3. FILMY

INSERT INTO film (nazov, rok_vydania, dlzka, tagy, jazyk_filmu)
VALUES ('Inception', 2010, t_trvanie(2, 28),
        t_tagy('sny', 'heist', 'mysl'), t_jazyky('EN', 'SK', 'CZ'));

INSERT INTO film (nazov, rok_vydania, dlzka, tagy, jazyk_filmu)
VALUES ('The Dark Knight', 2008, t_trvanie(2, 32),
        t_tagy('superhrdina', 'joker', 'gotham'), t_jazyky('EN', 'SK', 'CZ'));

INSERT INTO film (nazov, rok_vydania, dlzka, tagy, jazyk_filmu)
VALUES ('Interstellar', 2014, t_trvanie(2, 49),
        t_tagy('vesmir', 'cas', 'rodina'), t_jazyky('EN', 'SK', 'CZ'));

INSERT INTO film (nazov, rok_vydania, dlzka, tagy, jazyk_filmu)
VALUES ('The Grand Budapest Hotel', 2014, t_trvanie(1, 39),
        t_tagy('hotel', 'stredna europa', 'humor'), t_jazyky('EN', 'DE'));

INSERT INTO film (nazov, rok_vydania, dlzka, tagy, jazyk_filmu)
VALUES ('Forrest Gump', 1994, t_trvanie(2, 22),
        t_tagy('amerika', 'priatelstvo', 'historia'), t_jazyky('EN', 'SK'));

INSERT INTO film (nazov, rok_vydania, dlzka, tagy, jazyk_filmu)
VALUES ('Toy Story', 1995, t_trvanie(1, 21),
        t_tagy('hracky', 'rodinny', 'animovany'), t_jazyky('EN', 'SK', 'CZ', 'DE'));

-- Zastupny obrazok 1x1 px pre vsetky filmy
UPDATE film
   SET plagat = TO_BLOB(UTL_ENCODE.BASE64_DECODE(UTL_RAW.CAST_TO_RAW(
       'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==')));

INSERT INTO film_zaner (id_film, id_zaner)
SELECT f.id_film, z.id_zaner
FROM (
    SELECT 'Inception' n_film, 'Sci-Fi' n_zaner FROM dual UNION ALL
    SELECT 'Inception', 'Triler' FROM dual UNION ALL
    SELECT 'The Dark Knight', 'Akcny' FROM dual UNION ALL
    SELECT 'The Dark Knight', 'Triler' FROM dual UNION ALL
    SELECT 'Interstellar', 'Sci-Fi' FROM dual UNION ALL
    SELECT 'Interstellar', 'Drama' FROM dual UNION ALL
    SELECT 'The Grand Budapest Hotel', 'Komedia' FROM dual UNION ALL
    SELECT 'The Grand Budapest Hotel', 'Drama' FROM dual UNION ALL
    SELECT 'Forrest Gump', 'Drama' FROM dual UNION ALL
    SELECT 'Forrest Gump', 'Komedia' FROM dual UNION ALL
    SELECT 'Toy Story', 'Animovany' FROM dual UNION ALL
    SELECT 'Toy Story', 'Komedia' FROM dual
) x
JOIN film f ON f.nazov = x.n_film
JOIN zaner z ON z.nazov = x.n_zaner;

INSERT INTO film_herec (id_film, id_herec)
SELECT f.id_film, h.id_herec
FROM (
    SELECT 'Inception' n_film, 'DiCaprio' n_priezvisko FROM dual UNION ALL
    SELECT 'Inception', 'Hardy' FROM dual UNION ALL
    SELECT 'Inception', 'Caine' FROM dual UNION ALL
    SELECT 'The Dark Knight', 'Bale' FROM dual UNION ALL
    SELECT 'The Dark Knight', 'Ledger' FROM dual UNION ALL
    SELECT 'The Dark Knight', 'Caine' FROM dual UNION ALL
    SELECT 'Interstellar', 'McConaughey' FROM dual UNION ALL
    SELECT 'Interstellar', 'Hathaway' FROM dual UNION ALL
    SELECT 'Interstellar', 'Caine' FROM dual UNION ALL
    SELECT 'The Grand Budapest Hotel', 'Fiennes' FROM dual UNION ALL
    SELECT 'Forrest Gump', 'Hanks' FROM dual UNION ALL
    SELECT 'Forrest Gump', 'Wright' FROM dual UNION ALL
    SELECT 'Toy Story', 'Hanks' FROM dual UNION ALL
    SELECT 'Toy Story', 'Allen' FROM dual
) x
JOIN film f ON f.nazov = x.n_film
JOIN herec h ON h.priezvisko = x.n_priezvisko;

-- 4. SEDADLA A PREMIETANIA

INSERT INTO sedadlo (id_sala, rad, cislo)
SELECT s.id_sala, r.n, c.n
FROM sala s
CROSS JOIN (SELECT LEVEL n FROM dual CONNECT BY LEVEL <= 5) r
CROSS JOIN (SELECT LEVEL n FROM dual CONNECT BY LEVEL <= 8) c;

-- Koniec premietania sa vypocita pomocou metody objektoveho typu T_TRVANIE
INSERT INTO premietanie (id_film, id_sala, zaciatok, koniec, cena)
SELECT f.id_film, s.id_sala, d.zaciatok, d.zaciatok + f.dlzka.ako_interval(), d.cena
FROM (
    SELECT 'Inception' n_film, 'Sala 1' n_sala, TIMESTAMP '2026-10-09 18:00:00' zaciatok, 7.50 cena FROM dual UNION ALL
    SELECT 'The Dark Knight', 'Sala 2', TIMESTAMP '2026-10-09 20:30:00', 7.50 FROM dual UNION ALL
    SELECT 'Interstellar', 'Sala 1', TIMESTAMP '2026-10-10 17:30:00', 8.00 FROM dual UNION ALL
    SELECT 'Toy Story', 'VIP', TIMESTAMP '2026-10-10 15:00:00', 6.00 FROM dual UNION ALL
    SELECT 'Forrest Gump', 'Sala 2', TIMESTAMP '2026-10-11 19:00:00', 7.00 FROM dual UNION ALL
    SELECT 'The Grand Budapest Hotel', 'VIP', TIMESTAMP '2026-10-12 20:00:00', 7.00 FROM dual UNION ALL
    SELECT 'Inception', 'Sala 1', TIMESTAMP '2026-10-16 19:00:00', 8.00 FROM dual UNION ALL
    SELECT 'Interstellar', 'VIP', TIMESTAMP '2026-10-17 18:00:00', 10.00 FROM dual UNION ALL
    SELECT 'The Dark Knight', 'Sala 2', TIMESTAMP '2026-10-16 21:00:00', 7.50 FROM dual UNION ALL
    SELECT 'Toy Story', 'Sala 1', TIMESTAMP '2026-10-17 14:00:00', 6.00 FROM dual
) d
JOIN film f ON f.nazov = d.n_film
JOIN sala s ON s.nazov = d.n_sala;

-- Priradenie reklam k premietaniam podla poradia a saly
INSERT INTO premietanie_reklama (id_premietanie, id_reklama, poradie)
SELECT p.id_premietanie, r.id_reklama, CASE r.nazov WHEN 'Popcorn Combo' THEN 1 ELSE 2 END
FROM premietanie p
CROSS JOIN reklama r
WHERE r.nazov IN ('Popcorn Combo', 'Pripravujeme v kine');

INSERT INTO premietanie_reklama (id_premietanie, id_reklama, poradie)
SELECT p.id_premietanie, r.id_reklama, 3
FROM premietanie p
JOIN sala s ON s.id_sala = p.id_sala
CROSS JOIN reklama r
WHERE s.nazov = 'Sala 1' AND r.nazov = 'Kino Karta';

INSERT INTO premietanie_reklama (id_premietanie, id_reklama, poradie)
SELECT p.id_premietanie, r.id_reklama, 3
FROM premietanie p
JOIN sala s ON s.id_sala = p.id_sala
CROSS JOIN reklama r
WHERE s.nazov = 'Sala 2' AND r.nazov = 'Mobilny operator';

-- 5. HODNOTENIA

INSERT INTO hodnotenie (id_film, id_zakaznik, hodnota, datum)
SELECT f.id_film, z.id_zakaznik, h.hodnota, h.datum
FROM (
    SELECT 'jan.novak@example.com' email, 'Inception' n_film, 5 hodnota, TIMESTAMP '2026-10-10 10:15:00' datum FROM dual UNION ALL
    SELECT 'maria.kovacova@example.com', 'Inception', 5, TIMESTAMP '2026-10-10 20:40:00' FROM dual UNION ALL
    SELECT 'peter.horvath@example.com', 'Inception', 5, TIMESTAMP '2026-10-11 09:05:00' FROM dual UNION ALL
    SELECT 'eva.szabova@example.com', 'The Dark Knight', 5, TIMESTAMP '2026-10-10 11:30:00' FROM dual UNION ALL
    SELECT 'martin.balaz@example.com', 'The Dark Knight', 4, TIMESTAMP '2026-10-10 18:00:00' FROM dual UNION ALL
    SELECT 'lucia.kralova@example.com', 'Interstellar', 5, TIMESTAMP '2026-10-11 12:10:00' FROM dual UNION ALL
    SELECT 'tomas.varga@example.com', 'Interstellar', 3, TIMESTAMP '2026-10-11 14:45:00' FROM dual UNION ALL
    SELECT 'jan.novak@example.com', 'Interstellar', 4, TIMESTAMP '2026-10-12 08:20:00' FROM dual UNION ALL
    SELECT 'zuzana.hudakova@example.com', 'Toy Story', 5, TIMESTAMP '2026-10-11 10:00:00' FROM dual UNION ALL
    SELECT 'maria.kovacova@example.com', 'Toy Story', 4, TIMESTAMP '2026-10-11 17:30:00' FROM dual UNION ALL
    SELECT 'peter.horvath@example.com', 'Forrest Gump', 4, TIMESTAMP '2026-10-12 10:10:00' FROM dual UNION ALL
    SELECT 'eva.szabova@example.com', 'Forrest Gump', 5, TIMESTAMP '2026-10-12 22:00:00' FROM dual UNION ALL
    SELECT 'lucia.kralova@example.com', 'The Grand Budapest Hotel', 4, TIMESTAMP '2026-10-13 09:30:00' FROM dual UNION ALL
    SELECT 'tomas.varga@example.com', 'The Grand Budapest Hotel', 3, TIMESTAMP '2026-10-13 12:00:00' FROM dual
) h
JOIN zakaznik z ON z.email = h.email
JOIN film f ON f.nazov = h.n_film;

-- 6. REZERVACIE, SEDADLA, VSTUPENKY A PLATBY

-- Procedura vytvori rezervaciu, rezervuje sedadla a podla stavu vytvori vstupenky a platbu
DECLARE
    TYPE t_nazvy IS TABLE OF VARCHAR2(50);

    PROCEDURE rezervuj (
        p_email VARCHAR2,
        p_film VARCHAR2,
        p_zaciatok TIMESTAMP,
        p_stav VARCHAR2,
        p_vopred NUMBER,
        p_rad NUMBER,
        p_cislo_od NUMBER,
        p_pocet NUMBER,
        p_typy t_nazvy
    ) IS
        v_id_zakaznik zakaznik.id_zakaznik%TYPE;
        v_id_premietanie premietanie.id_premietanie%TYPE;
        v_id_sala premietanie.id_sala%TYPE;
        v_cena_prem premietanie.cena%TYPE;
        v_id_rezervacia rezervacia.id_rezervacia%TYPE;
        v_id_sedadlo sedadlo.id_sedadlo%TYPE;
        v_id_rez_sedadlo rezervovane_sedadlo.id_rez_sedadlo%TYPE;
        v_typ_nazov typ_vstupenky.nazov%TYPE;
        v_id_typ typ_vstupenky.id_typ%TYPE;
        v_zlava typ_vstupenky.zlava_percent%TYPE;
        v_cena NUMBER(8,2);
        v_suma NUMBER(8,2) := 0;
        v_dat TIMESTAMP;
    BEGIN
        SELECT id_zakaznik
          INTO v_id_zakaznik
          FROM zakaznik
         WHERE email = p_email;

        SELECT p.id_premietanie, p.id_sala, p.cena
          INTO v_id_premietanie, v_id_sala, v_cena_prem
          FROM premietanie p
          JOIN film f ON f.id_film = p.id_film
         WHERE f.nazov = p_film
           AND p.zaciatok = p_zaciatok;

        v_dat := p_zaciatok - NUMTODSINTERVAL(p_vopred, 'DAY');

        INSERT INTO rezervacia (id_zakaznik, id_premietanie, datum_rezervacie, stav)
        VALUES (v_id_zakaznik, v_id_premietanie, v_dat, p_stav)
        RETURNING id_rezervacia INTO v_id_rezervacia;

        IF p_stav = 'ZRUSENA' THEN
            RETURN;
        END IF;

        FOR i IN 1 .. p_pocet LOOP
            SELECT id_sedadlo
              INTO v_id_sedadlo
              FROM sedadlo
             WHERE id_sala = v_id_sala
               AND rad = p_rad
               AND cislo = p_cislo_od + i - 1;

            INSERT INTO rezervovane_sedadlo (id_rezervacia, id_premietanie, id_sedadlo)
            VALUES (v_id_rezervacia, v_id_premietanie, v_id_sedadlo)
            RETURNING id_rez_sedadlo INTO v_id_rez_sedadlo;

            v_typ_nazov := p_typy(LEAST(i, p_typy.COUNT));

            SELECT id_typ, zlava_percent
              INTO v_id_typ, v_zlava
              FROM typ_vstupenky
             WHERE nazov = v_typ_nazov;

            v_cena := ROUND(v_cena_prem * (100 - v_zlava) / 100, 2);
            v_suma := v_suma + v_cena;

            IF p_stav = 'POTVRDENA' THEN
                INSERT INTO vstupenka (id_rez_sedadlo, id_typ, cena, datum_predaja)
                VALUES (v_id_rez_sedadlo, v_id_typ, v_cena, v_dat + NUMTODSINTERVAL(10, 'MINUTE'));
            END IF;
        END LOOP;

        INSERT INTO platba (id_rezervacia, suma, datum_platby, stav)
        VALUES (
            v_id_rezervacia,
            v_suma,
            v_dat + NUMTODSINTERVAL(10, 'MINUTE'),
            CASE p_stav WHEN 'POTVRDENA' THEN 'ZAPLATENA' ELSE 'CAKA' END
        );
    END rezervuj;

BEGIN
    rezervuj('jan.novak@example.com', 'Inception', TIMESTAMP '2026-10-09 18:00:00', 'POTVRDENA', 2, 3, 4, 2, t_nazvy('Dospely'));
    rezervuj('maria.kovacova@example.com', 'Inception', TIMESTAMP '2026-10-09 18:00:00', 'POTVRDENA', 1, 5, 1, 3, t_nazvy('Dospely', 'Dospely', 'Dieta'));

    rezervuj('peter.horvath@example.com', 'The Dark Knight', TIMESTAMP '2026-10-09 20:30:00', 'POTVRDENA', 3, 2, 3, 2, t_nazvy('Dospely', 'Student'));
    rezervuj('eva.szabova@example.com', 'The Dark Knight', TIMESTAMP '2026-10-09 20:30:00', 'POTVRDENA', 1, 4, 5, 2, t_nazvy('Student'));

    rezervuj('martin.balaz@example.com', 'Interstellar', TIMESTAMP '2026-10-10 17:30:00', 'POTVRDENA', 4, 1, 1, 2, t_nazvy('Dochodca'));
    rezervuj('lucia.kralova@example.com', 'Interstellar', TIMESTAMP '2026-10-10 17:30:00', 'POTVRDENA', 1, 3, 4, 3, t_nazvy('Dospely'));
    rezervuj('jan.novak@example.com', 'Interstellar', TIMESTAMP '2026-10-10 17:30:00', 'ZRUSENA', 2, 0, 0, 0, t_nazvy('Dospely'));

    rezervuj('zuzana.hudakova@example.com', 'Toy Story', TIMESTAMP '2026-10-10 15:00:00', 'POTVRDENA', 2, 2, 3, 4, t_nazvy('Dospely', 'Dospely', 'Dieta'));

    rezervuj('tomas.varga@example.com', 'Forrest Gump', TIMESTAMP '2026-10-11 19:00:00', 'POTVRDENA', 1, 5, 7, 2, t_nazvy('Dospely'));
    rezervuj('peter.horvath@example.com', 'Forrest Gump', TIMESTAMP '2026-10-11 19:00:00', 'POTVRDENA', 2, 1, 4, 2, t_nazvy('Dospely', 'Dochodca'));

    rezervuj('maria.kovacova@example.com', 'The Grand Budapest Hotel', TIMESTAMP '2026-10-12 20:00:00', 'POTVRDENA', 1, 3, 4, 2, t_nazvy('Dospely'));
    rezervuj('eva.szabova@example.com', 'The Grand Budapest Hotel', TIMESTAMP '2026-10-12 20:00:00', 'POTVRDENA', 1.5, 3, 6, 2, t_nazvy('Student'));

    rezervuj('lucia.kralova@example.com', 'Inception', TIMESTAMP '2026-10-16 19:00:00', 'VYTVORENA', 3, 4, 3, 3, t_nazvy('Dospely'));
    rezervuj('martin.balaz@example.com', 'Inception', TIMESTAMP '2026-10-16 19:00:00', 'VYTVORENA', 2, 4, 6, 2, t_nazvy('Dospely'));
    rezervuj('jan.novak@example.com', 'Interstellar', TIMESTAMP '2026-10-17 18:00:00', 'VYTVORENA', 4, 3, 1, 2, t_nazvy('Dospely'));
    rezervuj('peter.horvath@example.com', 'The Dark Knight', TIMESTAMP '2026-10-16 21:00:00', 'POTVRDENA', 2, 3, 3, 2, t_nazvy('Dospely'));
    rezervuj('tomas.varga@example.com', 'The Dark Knight', TIMESTAMP '2026-10-16 21:00:00', 'ZRUSENA', 3, 0, 0, 0, t_nazvy('Dospely'));
    rezervuj('zuzana.hudakova@example.com', 'Toy Story', TIMESTAMP '2026-10-17 14:00:00', 'POTVRDENA', 3, 2, 2, 4, t_nazvy('Dospely', 'Dospely', 'Dieta'));

    COMMIT;
END;
/

-- 7. KONTROLA POCTOV ZAZNAMOV

SELECT 'zaner' tabulka, COUNT(*) pocet FROM zaner UNION ALL
SELECT 'herec', COUNT(*) FROM herec UNION ALL
SELECT 'film', COUNT(*) FROM film UNION ALL
SELECT 'film_zaner', COUNT(*) FROM film_zaner UNION ALL
SELECT 'film_herec', COUNT(*) FROM film_herec UNION ALL
SELECT 'sala', COUNT(*) FROM sala UNION ALL
SELECT 'sedadlo', COUNT(*) FROM sedadlo UNION ALL
SELECT 'premietanie', COUNT(*) FROM premietanie UNION ALL
SELECT 'typ_vstupenky', COUNT(*) FROM typ_vstupenky UNION ALL
SELECT 'zakaznik', COUNT(*) FROM zakaznik UNION ALL
SELECT 'rezervacia', COUNT(*) FROM rezervacia UNION ALL
SELECT 'rezervovane_sedadlo', COUNT(*) FROM rezervovane_sedadlo UNION ALL
SELECT 'vstupenka', COUNT(*) FROM vstupenka UNION ALL
SELECT 'platba', COUNT(*) FROM platba UNION ALL
SELECT 'hodnotenie', COUNT(*) FROM hodnotenie UNION ALL
SELECT 'reklama', COUNT(*) FROM reklama UNION ALL
SELECT 'premietanie_reklama', COUNT(*) FROM premietanie_reklama;

-- Zoradenie filmov podla dlzky pomocou MAP metody typu T_TRVANIE
SELECT f.nazov,
       f.dlzka.ako_text() AS dlzka,
       DBMS_LOB.GETLENGTH(f.plagat) AS plagat_bajty
FROM film f
ORDER BY f.dlzka;