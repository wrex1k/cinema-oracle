-- 1. LOOKUP TABLES

INSERT INTO genre (name) VALUES ('Sci-Fi');
INSERT INTO genre (name) VALUES ('Thriller');
INSERT INTO genre (name) VALUES ('Action');
INSERT INTO genre (name) VALUES ('Drama');
INSERT INTO genre (name) VALUES ('Comedy');
INSERT INTO genre (name) VALUES ('Animation');

INSERT INTO auditorium (name) VALUES ('Auditorium 1');
INSERT INTO auditorium (name) VALUES ('Auditorium 2');
INSERT INTO auditorium (name) VALUES ('VIP');

INSERT INTO ticket_type (name, discount_percent) VALUES ('Adult', 0);
INSERT INTO ticket_type (name, discount_percent) VALUES ('Student', 20);
INSERT INTO ticket_type (name, discount_percent) VALUES ('Senior', 30);
INSERT INTO ticket_type (name, discount_percent) VALUES ('Child', 50);

INSERT INTO advertisement (name, duration) VALUES ('Popcorn Combo', t_duration(0, 1));
INSERT INTO advertisement (name, duration) VALUES ('Coming Soon to Cinemas', t_duration(0, 3));
INSERT INTO advertisement (name, duration) VALUES ('Cinema Card', t_duration(0, 1));
INSERT INTO advertisement (name, duration) VALUES ('Mobile Operator', t_duration(0, 2));

-- 2. ACTORS AND CUSTOMERS

INSERT INTO actor (first_name, last_name) VALUES ('Leonardo', 'DiCaprio');
INSERT INTO actor (first_name, last_name) VALUES ('Tom', 'Hardy');
INSERT INTO actor (first_name, last_name) VALUES ('Christian', 'Bale');
INSERT INTO actor (first_name, last_name) VALUES ('Heath', 'Ledger');
INSERT INTO actor (first_name, last_name) VALUES ('Michael', 'Caine');
INSERT INTO actor (first_name, last_name) VALUES ('Matthew', 'McConaughey');
INSERT INTO actor (first_name, last_name) VALUES ('Anne', 'Hathaway');
INSERT INTO actor (first_name, last_name) VALUES ('Ralph', 'Fiennes');
INSERT INTO actor (first_name, last_name) VALUES ('Tom', 'Hanks');
INSERT INTO actor (first_name, last_name) VALUES ('Tim', 'Allen');
INSERT INTO actor (first_name, last_name) VALUES ('Robin', 'Wright');

INSERT INTO customer (first_name, last_name, email, address)
VALUES ('Jan', 'Novak', 'jan.novak@example.com', t_address('Hlavna 12', 'Zilina', '01001', 'Slovakia'));

INSERT INTO customer (first_name, last_name, email, address)
VALUES ('Maria', 'Kovacova', 'maria.kovacova@example.com', t_address('Dlha 5', 'Bratislava', '81101', 'Slovakia'));

INSERT INTO customer (first_name, last_name, email, address)
VALUES ('Peter', 'Horvath', 'peter.horvath@example.com', t_address('Mierova 33', 'Kosice', '04001', 'Slovakia'));

INSERT INTO customer (first_name, last_name, email, address)
VALUES ('Eva', 'Szabova', 'eva.szabova@example.com', t_address('Sturova 8', 'Nitra', '94901', 'Slovakia'));

INSERT INTO customer (first_name, last_name, email, address)
VALUES ('Martin', 'Balaz', 'martin.balaz@example.com', t_address('Kollarova 21', 'Zilina', '01001', 'Slovakia'));

INSERT INTO customer (first_name, last_name, email, address)
VALUES ('Lucia', 'Kralova', 'lucia.kralova@example.com', t_address('Nabrezna 4', 'Trencin', '91101', 'Slovakia'));

INSERT INTO customer (first_name, last_name, email, address)
VALUES ('Tomas', 'Varga', 'tomas.varga@example.com', t_address('Hviezdoslavova 17', 'Presov', '08001', 'Slovakia'));

INSERT INTO customer (first_name, last_name, email, address)
VALUES ('Zuzana', 'Hudakova', 'zuzana.hudakova@example.com', t_address('Zahradna 9', 'Banska Bystrica', '97401', 'Slovakia'));

-- 3. MOVIES

INSERT INTO movie (title, release_year, duration, tags, languages)
VALUES (
           'Inception',
           2010,
           t_duration(2, 28),
           t_tags('dreams', 'heist', 'mind'),
           t_languages('EN', 'SK', 'CZ')
       );

INSERT INTO movie (title, release_year, duration, tags, languages)
VALUES (
           'The Dark Knight',
           2008,
           t_duration(2, 32),
           t_tags('superhero', 'joker', 'gotham'),
           t_languages('EN', 'SK', 'CZ')
       );

INSERT INTO movie (title, release_year, duration, tags, languages)
VALUES (
           'Interstellar',
           2014,
           t_duration(2, 49),
           t_tags('space', 'time', 'family'),
           t_languages('EN', 'SK', 'CZ')
       );

INSERT INTO movie (title, release_year, duration, tags, languages)
VALUES (
           'The Grand Budapest Hotel',
           2014,
           t_duration(1, 39),
           t_tags('hotel', 'central europe', 'humor'),
           t_languages('EN', 'DE')
       );

INSERT INTO movie (title, release_year, duration, tags, languages)
VALUES (
           'Forrest Gump',
           1994,
           t_duration(2, 22),
           t_tags('america', 'friendship', 'history'),
           t_languages('EN', 'SK')
       );

INSERT INTO movie (title, release_year, duration, tags, languages)
VALUES (
           'Toy Story',
           1995,
           t_duration(1, 21),
           t_tags('toys', 'family', 'animation'),
           t_languages('EN', 'SK', 'CZ', 'DE')
       );

-- Placeholder 1x1 pixel image for all movies

UPDATE movie
SET poster = TO_BLOB(
        UTL_ENCODE.BASE64_DECODE(
                UTL_RAW.CAST_TO_RAW(
                        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
                )
        )
             );

INSERT INTO movie_genre (movie_id, genre_id)
SELECT m.movie_id, g.genre_id
FROM (
         SELECT 'Inception' movie_title, 'Sci-Fi' genre_name FROM dual UNION ALL
         SELECT 'Inception', 'Thriller' FROM dual UNION ALL
         SELECT 'The Dark Knight', 'Action' FROM dual UNION ALL
         SELECT 'The Dark Knight', 'Thriller' FROM dual UNION ALL
         SELECT 'Interstellar', 'Sci-Fi' FROM dual UNION ALL
         SELECT 'Interstellar', 'Drama' FROM dual UNION ALL
         SELECT 'The Grand Budapest Hotel', 'Comedy' FROM dual UNION ALL
         SELECT 'The Grand Budapest Hotel', 'Drama' FROM dual UNION ALL
         SELECT 'Forrest Gump', 'Drama' FROM dual UNION ALL
         SELECT 'Forrest Gump', 'Comedy' FROM dual UNION ALL
         SELECT 'Toy Story', 'Animation' FROM dual UNION ALL
         SELECT 'Toy Story', 'Comedy' FROM dual
     ) x
         JOIN movie m ON m.title = x.movie_title
         JOIN genre g ON g.name = x.genre_name;

INSERT INTO movie_actor (movie_id, actor_id)
SELECT m.movie_id, a.actor_id
FROM (
         SELECT 'Inception' movie_title, 'DiCaprio' actor_last_name FROM dual UNION ALL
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
         JOIN movie m ON m.title = x.movie_title
         JOIN actor a ON a.last_name = x.actor_last_name;

-- 4. SEATS AND SCREENINGS

INSERT INTO seat (auditorium_id, row_number, seat_number)
SELECT a.auditorium_id, r.n, c.n
FROM auditorium a
         CROSS JOIN (SELECT LEVEL n FROM dual CONNECT BY LEVEL <= 5) r
         CROSS JOIN (SELECT LEVEL n FROM dual CONNECT BY LEVEL <= 8) c;

-- Calculate the screening end time using the T_DURATION object method

INSERT INTO screening (movie_id, auditorium_id, start_time, end_time, price)
SELECT m.movie_id,
       a.auditorium_id,
       d.start_time,
       d.start_time + m.duration.to_interval(),
       d.price
FROM (
         SELECT 'Inception' movie_title, 'Auditorium 1' auditorium_name,
                TIMESTAMP '2026-10-09 18:00:00' start_time, 7.50 price FROM dual UNION ALL
         SELECT 'The Dark Knight', 'Auditorium 2',
                TIMESTAMP '2026-10-09 20:30:00', 7.50 FROM dual UNION ALL
         SELECT 'Interstellar', 'Auditorium 1',
                TIMESTAMP '2026-10-10 17:30:00', 8.00 FROM dual UNION ALL
         SELECT 'Toy Story', 'VIP',
                TIMESTAMP '2026-10-10 15:00:00', 6.00 FROM dual UNION ALL
         SELECT 'Forrest Gump', 'Auditorium 2',
                TIMESTAMP '2026-10-11 19:00:00', 7.00 FROM dual UNION ALL
         SELECT 'The Grand Budapest Hotel', 'VIP',
                TIMESTAMP '2026-10-12 20:00:00', 7.00 FROM dual UNION ALL
         SELECT 'Inception', 'Auditorium 1',
                TIMESTAMP '2026-10-16 19:00:00', 8.00 FROM dual UNION ALL
         SELECT 'Interstellar', 'VIP',
                TIMESTAMP '2026-10-17 18:00:00', 10.00 FROM dual UNION ALL
         SELECT 'The Dark Knight', 'Auditorium 2',
                TIMESTAMP '2026-10-16 21:00:00', 7.50 FROM dual UNION ALL
         SELECT 'Toy Story', 'Auditorium 1',
                TIMESTAMP '2026-10-17 14:00:00', 6.00 FROM dual
     ) d
         JOIN movie m ON m.title = d.movie_title
         JOIN auditorium a ON a.name = d.auditorium_name;

-- Assign advertisements to screenings based on order

INSERT INTO screening_advertisement (screening_id, advertisement_id, display_order)
SELECT s.screening_id,
       a.advertisement_id,
       CASE a.name
           WHEN 'Popcorn Combo' THEN 1
           ELSE 2
           END
FROM screening s
         CROSS JOIN advertisement a
WHERE a.name IN ('Popcorn Combo', 'Coming Soon to Cinemas');

INSERT INTO screening_advertisement (screening_id, advertisement_id, display_order)
SELECT s.screening_id, a.advertisement_id, 3
FROM screening s
         JOIN auditorium au ON au.auditorium_id = s.auditorium_id
         CROSS JOIN advertisement a
WHERE au.name = 'Auditorium 1'
  AND a.name = 'Cinema Card';

INSERT INTO screening_advertisement (screening_id, advertisement_id, display_order)
SELECT s.screening_id, a.advertisement_id, 3
FROM screening s
         JOIN auditorium au ON au.auditorium_id = s.auditorium_id
         CROSS JOIN advertisement a
WHERE au.name = 'Auditorium 2'
  AND a.name = 'Mobile Operator';

-- 5. REVIEWS

INSERT INTO review (movie_id, customer_id, rating, review_date)
SELECT m.movie_id, c.customer_id, r.rating, r.review_date
FROM (
         SELECT 'jan.novak@example.com' email, 'Inception' movie_title,
                5 rating, TIMESTAMP '2026-10-10 10:15:00' review_date FROM dual UNION ALL
         SELECT 'maria.kovacova@example.com', 'Inception',
                5, TIMESTAMP '2026-10-10 20:40:00' FROM dual UNION ALL
         SELECT 'peter.horvath@example.com', 'Inception',
                5, TIMESTAMP '2026-10-11 09:05:00' FROM dual UNION ALL
         SELECT 'eva.szabova@example.com', 'The Dark Knight',
                5, TIMESTAMP '2026-10-10 11:30:00' FROM dual UNION ALL
         SELECT 'martin.balaz@example.com', 'The Dark Knight',
                4, TIMESTAMP '2026-10-10 18:00:00' FROM dual UNION ALL
         SELECT 'lucia.kralova@example.com', 'Interstellar',
                5, TIMESTAMP '2026-10-11 12:10:00' FROM dual UNION ALL
         SELECT 'tomas.varga@example.com', 'Interstellar',
                3, TIMESTAMP '2026-10-11 14:45:00' FROM dual UNION ALL
         SELECT 'jan.novak@example.com', 'Interstellar',
                4, TIMESTAMP '2026-10-12 08:20:00' FROM dual UNION ALL
         SELECT 'zuzana.hudakova@example.com', 'Toy Story',
                5, TIMESTAMP '2026-10-11 10:00:00' FROM dual UNION ALL
         SELECT 'maria.kovacova@example.com', 'Toy Story',
                4, TIMESTAMP '2026-10-11 17:30:00' FROM dual UNION ALL
         SELECT 'peter.horvath@example.com', 'Forrest Gump',
                4, TIMESTAMP '2026-10-12 10:10:00' FROM dual UNION ALL
         SELECT 'eva.szabova@example.com', 'Forrest Gump',
                5, TIMESTAMP '2026-10-12 22:00:00' FROM dual UNION ALL
         SELECT 'lucia.kralova@example.com', 'The Grand Budapest Hotel',
                4, TIMESTAMP '2026-10-13 09:30:00' FROM dual UNION ALL
         SELECT 'tomas.varga@example.com', 'The Grand Budapest Hotel',
                3, TIMESTAMP '2026-10-13 12:00:00' FROM dual
     ) r
         JOIN customer c ON c.email = r.email
         JOIN movie m ON m.title = r.movie_title;

-- 6. RESERVATIONS, SEATS, TICKETS AND PAYMENTS

-- This procedure creates a reservation, reserves seats,
-- and creates tickets and a payment depending on the reservation status.

DECLARE
TYPE t_ticket_names IS TABLE OF VARCHAR2(50);

    PROCEDURE make_reservation (
        p_email VARCHAR2,
        p_movie VARCHAR2,
        p_start_time TIMESTAMP,
        p_status VARCHAR2,
        p_days_before NUMBER,
        p_row NUMBER,
        p_first_seat NUMBER,
        p_seat_count NUMBER,
        p_ticket_types t_ticket_names
    ) IS
        v_customer_id customer.customer_id%TYPE;
        v_screening_id screening.screening_id%TYPE;
        v_auditorium_id screening.auditorium_id%TYPE;
        v_screening_price screening.price%TYPE;
        v_reservation_id reservation.reservation_id%TYPE;
        v_seat_id seat.seat_id%TYPE;
        v_reserved_seat_id reserved_seat.reserved_seat_id%TYPE;
        v_ticket_type_name ticket_type.name%TYPE;
        v_ticket_type_id ticket_type.ticket_type_id%TYPE;
        v_discount ticket_type.discount_percent%TYPE;
        v_ticket_price NUMBER(8,2);
        v_total_amount NUMBER(8,2) := 0;
        v_reservation_date TIMESTAMP;
BEGIN
SELECT customer_id
INTO v_customer_id
FROM customer
WHERE email = p_email;

SELECT s.screening_id, s.auditorium_id, s.price
INTO v_screening_id, v_auditorium_id, v_screening_price
FROM screening s
         JOIN movie m ON m.movie_id = s.movie_id
WHERE m.title = p_movie
  AND s.start_time = p_start_time;

v_reservation_date :=
            p_start_time - NUMTODSINTERVAL(p_days_before, 'DAY');

INSERT INTO reservation (
    customer_id,
    screening_id,
    reservation_date,
    status
)
VALUES (
           v_customer_id,
           v_screening_id,
           v_reservation_date,
           p_status
       )
    RETURNING reservation_id INTO v_reservation_id;

IF p_status = 'CANCELLED' THEN
            RETURN;
END IF;

FOR i IN 1 .. p_seat_count LOOP
SELECT seat_id
INTO v_seat_id
FROM seat
WHERE auditorium_id = v_auditorium_id
  AND row_number = p_row
  AND seat_number = p_first_seat + i - 1;

INSERT INTO reserved_seat (
    reservation_id,
    screening_id,
    seat_id
)
VALUES (
           v_reservation_id,
           v_screening_id,
           v_seat_id
       )
    RETURNING reserved_seat_id INTO v_reserved_seat_id;

v_ticket_type_name :=
                p_ticket_types(LEAST(i, p_ticket_types.COUNT));

SELECT ticket_type_id, discount_percent
INTO v_ticket_type_id, v_discount
FROM ticket_type
WHERE name = v_ticket_type_name;

v_ticket_price :=
                ROUND(v_screening_price * (100 - v_discount) / 100, 2);

            v_total_amount := v_total_amount + v_ticket_price;

            IF p_status = 'CONFIRMED' THEN
                INSERT INTO ticket (
                    reserved_seat_id,
                    ticket_type_id,
                    price,
                    sale_date
                )
                VALUES (
                    v_reserved_seat_id,
                    v_ticket_type_id,
                    v_ticket_price,
                    v_reservation_date + NUMTODSINTERVAL(10, 'MINUTE')
                );
END IF;
END LOOP;

INSERT INTO payment (
    reservation_id,
    amount,
    payment_date,
    status
)
VALUES (
           v_reservation_id,
           v_total_amount,
           v_reservation_date + NUMTODSINTERVAL(10, 'MINUTE'),
           CASE p_status
               WHEN 'CONFIRMED' THEN 'PAID'
               ELSE 'PENDING'
               END
       );
END make_reservation;

BEGIN
    make_reservation(
        'jan.novak@example.com', 'Inception',
        TIMESTAMP '2026-10-09 18:00:00', 'CONFIRMED',
        2, 3, 4, 2, t_ticket_names('Adult')
    );

    make_reservation(
        'maria.kovacova@example.com', 'Inception',
        TIMESTAMP '2026-10-09 18:00:00', 'CONFIRMED',
        1, 5, 1, 3, t_ticket_names('Adult', 'Adult', 'Child')
    );

    make_reservation(
        'peter.horvath@example.com', 'The Dark Knight',
        TIMESTAMP '2026-10-09 20:30:00', 'CONFIRMED',
        3, 2, 3, 2, t_ticket_names('Adult', 'Student')
    );

    make_reservation(
        'eva.szabova@example.com', 'The Dark Knight',
        TIMESTAMP '2026-10-09 20:30:00', 'CONFIRMED',
        1, 4, 5, 2, t_ticket_names('Student')
    );

    make_reservation(
        'martin.balaz@example.com', 'Interstellar',
        TIMESTAMP '2026-10-10 17:30:00', 'CONFIRMED',
        4, 1, 1, 2, t_ticket_names('Senior')
    );

    make_reservation(
        'lucia.kralova@example.com', 'Interstellar',
        TIMESTAMP '2026-10-10 17:30:00', 'CONFIRMED',
        1, 3, 4, 3, t_ticket_names('Adult')
    );

    make_reservation(
        'jan.novak@example.com', 'Interstellar',
        TIMESTAMP '2026-10-10 17:30:00', 'CANCELLED',
        2, 0, 0, 0, t_ticket_names('Adult')
    );

    make_reservation(
        'zuzana.hudakova@example.com', 'Toy Story',
        TIMESTAMP '2026-10-10 15:00:00', 'CONFIRMED',
        2, 2, 3, 4, t_ticket_names('Adult', 'Adult', 'Child')
    );

    make_reservation(
        'tomas.varga@example.com', 'Forrest Gump',
        TIMESTAMP '2026-10-11 19:00:00', 'CONFIRMED',
        1, 5, 7, 2, t_ticket_names('Adult')
    );

    make_reservation(
        'peter.horvath@example.com', 'Forrest Gump',
        TIMESTAMP '2026-10-11 19:00:00', 'CONFIRMED',
        2, 1, 4, 2, t_ticket_names('Adult', 'Senior')
    );

    make_reservation(
        'maria.kovacova@example.com', 'The Grand Budapest Hotel',
        TIMESTAMP '2026-10-12 20:00:00', 'CONFIRMED',
        1, 3, 4, 2, t_ticket_names('Adult')
    );

    make_reservation(
        'eva.szabova@example.com', 'The Grand Budapest Hotel',
        TIMESTAMP '2026-10-12 20:00:00', 'CONFIRMED',
        1.5, 3, 6, 2, t_ticket_names('Student')
    );

    make_reservation(
        'lucia.kralova@example.com', 'Inception',
        TIMESTAMP '2026-10-16 19:00:00', 'CREATED',
        3, 4, 3, 3, t_ticket_names('Adult')
    );

    make_reservation(
        'martin.balaz@example.com', 'Inception',
        TIMESTAMP '2026-10-16 19:00:00', 'CREATED',
        2, 4, 6, 2, t_ticket_names('Adult')
    );

    make_reservation(
        'jan.novak@example.com', 'Interstellar',
        TIMESTAMP '2026-10-17 18:00:00', 'CREATED',
        4, 3, 1, 2, t_ticket_names('Adult')
    );

    make_reservation(
        'peter.horvath@example.com', 'The Dark Knight',
        TIMESTAMP '2026-10-16 21:00:00', 'CONFIRMED',
        2, 3, 3, 2, t_ticket_names('Adult')
    );

    make_reservation(
        'tomas.varga@example.com', 'The Dark Knight',
        TIMESTAMP '2026-10-16 21:00:00', 'CANCELLED',
        3, 0, 0, 0, t_ticket_names('Adult')
    );

    make_reservation(
        'zuzana.hudakova@example.com', 'Toy Story',
        TIMESTAMP '2026-10-17 14:00:00', 'CONFIRMED',
        3, 2, 2, 4, t_ticket_names('Adult', 'Adult', 'Child')
    );

COMMIT;
END;
/

-- 7. VERIFY RECORD COUNTS

SELECT 'genre' table_name, COUNT(*) record_count FROM genre
UNION ALL
SELECT 'actor', COUNT(*) FROM actor
UNION ALL
SELECT 'movie', COUNT(*) FROM movie
UNION ALL
SELECT 'movie_genre', COUNT(*) FROM movie_genre
UNION ALL
SELECT 'movie_actor', COUNT(*) FROM movie_actor
UNION ALL
SELECT 'auditorium', COUNT(*) FROM auditorium
UNION ALL
SELECT 'seat', COUNT(*) FROM seat
UNION ALL
SELECT 'screening', COUNT(*) FROM screening
UNION ALL
SELECT 'ticket_type', COUNT(*) FROM ticket_type
UNION ALL
SELECT 'customer', COUNT(*) FROM customer
UNION ALL
SELECT 'reservation', COUNT(*) FROM reservation
UNION ALL
SELECT 'reserved_seat', COUNT(*) FROM reserved_seat
UNION ALL
SELECT 'ticket', COUNT(*) FROM ticket
UNION ALL
SELECT 'payment', COUNT(*) FROM payment
UNION ALL
SELECT 'review', COUNT(*) FROM review
UNION ALL
SELECT 'advertisement', COUNT(*) FROM advertisement
UNION ALL
SELECT 'screening_advertisement', COUNT(*) FROM screening_advertisement;

-- Sort movies by duration using the MAP method of T_DURATION

SELECT m.title,
       m.duration.to_text() AS duration,
       DBMS_LOB.GETLENGTH(m.poster) AS poster_bytes
FROM movie m
ORDER BY m.duration;