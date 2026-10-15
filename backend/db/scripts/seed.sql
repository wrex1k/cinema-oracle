BEGIN
    DELETE FROM review;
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
    DELETE FROM customer;
    DELETE FROM actor;
    DELETE FROM advertisement;
    DELETE FROM ticket_type;
    DELETE FROM auditorium;
    DELETE FROM genre;
    COMMIT;
END;
/

-- 1. REFERENCE DATA

INSERT INTO genre (name) VALUES ('Sci-Fi');
INSERT INTO genre (name) VALUES ('Thriller');
INSERT INTO genre (name) VALUES ('Action');
INSERT INTO genre (name) VALUES ('Drama');
INSERT INTO genre (name) VALUES ('Comedy');
INSERT INTO genre (name) VALUES ('Animation');
INSERT INTO genre (name) VALUES ('Horror');
INSERT INTO genre (name) VALUES ('Romance');
INSERT INTO genre (name) VALUES ('Fantasy');
INSERT INTO genre (name) VALUES ('Adventure');
INSERT INTO genre (name) VALUES ('Crime');
INSERT INTO genre (name) VALUES ('Mystery');

INSERT INTO auditorium (name) VALUES ('Auditorium 1');
INSERT INTO auditorium (name) VALUES ('Auditorium 2');
INSERT INTO auditorium (name) VALUES ('VIP');

INSERT INTO ticket_type (name, discount_percent) VALUES ('Adult', 0);
INSERT INTO ticket_type (name, discount_percent) VALUES ('Student', 20);
INSERT INTO ticket_type (name, discount_percent) VALUES ('Senior', 15);
INSERT INTO ticket_type (name, discount_percent) VALUES ('Child', 30);

INSERT INTO advertisement (name, duration) VALUES ('Coca-Cola', t_duration(0, 30));
INSERT INTO advertisement (name, duration) VALUES ('Pepsi', t_duration(0, 25));
INSERT INTO advertisement (name, duration) VALUES ('McDonalds', t_duration(0, 30));
INSERT INTO advertisement (name, duration) VALUES ('Samsung', t_duration(0, 20));
INSERT INTO advertisement (name, duration) VALUES ('Apple', t_duration(0, 25));
INSERT INTO advertisement (name, duration) VALUES ('Local Restaurant', t_duration(0, 20));
INSERT INTO advertisement (name, duration) VALUES ('Upcoming Movie', t_duration(0, 35));
INSERT INTO advertisement (name, duration) VALUES ('Cinema Loyalty Card', t_duration(0, 15));

INSERT INTO actor (first_name, last_name) VALUES ('Leonardo', 'DiCaprio');
INSERT INTO actor (first_name, last_name) VALUES ('Tom', 'Hardy');
INSERT INTO actor (first_name, last_name) VALUES ('Christian', 'Bale');
INSERT INTO actor (first_name, last_name) VALUES ('Heath', 'Ledger');
INSERT INTO actor (first_name, last_name) VALUES ('Matthew', 'McConaughey');
INSERT INTO actor (first_name, last_name) VALUES ('Anne', 'Hathaway');
INSERT INTO actor (first_name, last_name) VALUES ('Joseph', 'Gordon-Levitt');
INSERT INTO actor (first_name, last_name) VALUES ('Morgan', 'Freeman');
INSERT INTO actor (first_name, last_name) VALUES ('Tom', 'Hanks');
INSERT INTO actor (first_name, last_name) VALUES ('Tim', 'Allen');
INSERT INTO actor (first_name, last_name) VALUES ('Robin', 'Wright');
INSERT INTO actor (first_name, last_name) VALUES ('Emma', 'Watson');
INSERT INTO actor (first_name, last_name) VALUES ('Daniel', 'Radcliffe');
INSERT INTO actor (first_name, last_name) VALUES ('Rupert', 'Grint');
INSERT INTO actor (first_name, last_name) VALUES ('Robert', 'Downey Jr.');
INSERT INTO actor (first_name, last_name) VALUES ('Chris', 'Evans');
INSERT INTO actor (first_name, last_name) VALUES ('Scarlett', 'Johansson');
INSERT INTO actor (first_name, last_name) VALUES ('Chris', 'Hemsworth');
INSERT INTO actor (first_name, last_name) VALUES ('Mark', 'Ruffalo');
INSERT INTO actor (first_name, last_name) VALUES ('Benedict', 'Cumberbatch');
INSERT INTO actor (first_name, last_name) VALUES ('Timothee', 'Chalamet');
INSERT INTO actor (first_name, last_name) VALUES ('Zendaya', 'Coleman');
INSERT INTO actor (first_name, last_name) VALUES ('Florence', 'Pugh');
INSERT INTO actor (first_name, last_name) VALUES ('Ryan', 'Gosling');
INSERT INTO actor (first_name, last_name) VALUES ('Emma', 'Stone');
INSERT INTO actor (first_name, last_name) VALUES ('Brad', 'Pitt');
INSERT INTO actor (first_name, last_name) VALUES ('Edward', 'Norton');
INSERT INTO actor (first_name, last_name) VALUES ('Keanu', 'Reeves');
INSERT INTO actor (first_name, last_name) VALUES ('Carrie-Anne', 'Moss');
INSERT INTO actor (first_name, last_name) VALUES ('Hugo', 'Weaving');
INSERT INTO actor (first_name, last_name) VALUES ('Sam', 'Worthington');
INSERT INTO actor (first_name, last_name) VALUES ('Zoe', 'Saldana');
INSERT INTO actor (first_name, last_name) VALUES ('Sigourney', 'Weaver');
INSERT INTO actor (first_name, last_name) VALUES ('Johnny', 'Depp');
INSERT INTO actor (first_name, last_name) VALUES ('Helena', 'Bonham Carter');
INSERT INTO actor (first_name, last_name) VALUES ('Joaquin', 'Phoenix');
INSERT INTO actor (first_name, last_name) VALUES ('Margot', 'Robbie');
INSERT INTO actor (first_name, last_name) VALUES ('Cillian', 'Murphy');
INSERT INTO actor (first_name, last_name) VALUES ('Emily', 'Blunt');
INSERT INTO actor (first_name, last_name) VALUES ('Jack', 'Black');

INSERT INTO customer (first_name, last_name, email, password_hash, address)
VALUES ('Jan', 'Novak', 'jan.novak@example.com', 'HASH', t_address('Hlavna 1', 'Bratislava', '81101', 'Slovakia'));

INSERT INTO customer (first_name, last_name, email, password_hash, address)
VALUES ('Maria', 'Kovacova', 'maria.kovacova@example.com', 'HASH', t_address('Mlynska 12', 'Kosice', '04001', 'Slovakia'));

INSERT INTO customer (first_name, last_name, email, password_hash, address)
VALUES ('Peter', 'Horvath', 'peter.horvath@example.com', 'HASH', t_address('Namestie 4', 'Zilina', '01001', 'Slovakia'));

INSERT INTO customer (first_name, last_name, email, password_hash, address)
VALUES ('Eva', 'Szabova', 'eva.szabova@example.com', 'HASH', t_address('Jarna 7', 'Nitra', '94901', 'Slovakia'));

INSERT INTO customer (first_name, last_name, email, password_hash, address)
VALUES ('Martin', 'Balaz', 'martin.balaz@example.com', 'HASH', t_address('Skolska 18', 'Trnava', '91701', 'Slovakia'));

INSERT INTO customer (first_name, last_name, email, password_hash, address)
VALUES ('Lucia', 'Kralova', 'lucia.kralova@example.com', 'HASH', t_address('Lesna 21', 'Presov', '08001', 'Slovakia'));

INSERT INTO customer (first_name, last_name, email, password_hash, address)
VALUES ('Tomas', 'Varga', 'tomas.varga@example.com', 'HASH', t_address('Dlha 6', 'Trencin', '91101', 'Slovakia'));

INSERT INTO customer (first_name, last_name, email, password_hash, address)
VALUES ('Zuzana', 'Hudakova', 'zuzana.hudakova@example.com', 'HASH', t_address('Nova 9', 'Banska Bystrica', '97401', 'Slovakia'));

INSERT INTO customer (first_name, last_name, email, password_hash, address)
VALUES ('Michal', 'Polak', 'michal.polak@example.com', 'HASH', t_address('Kvetna 15', 'Bratislava', '82101', 'Slovakia'));

INSERT INTO customer (first_name, last_name, email, password_hash, address)
VALUES ('Katarina', 'Mikova', 'katarina.mikova@example.com', 'HASH', t_address('Slnecna 3', 'Kosice', '04011', 'Slovakia'));

INSERT INTO customer (first_name, last_name, email, password_hash, address)
VALUES ('Adam', 'Benko', 'adam.benko@example.com', 'HASH', t_address('Javorova 10', 'Zilina', '01004', 'Slovakia'));

INSERT INTO customer (first_name, last_name, email, password_hash, address)
VALUES ('Nina', 'Urbanova', 'nina.urbanova@example.com', 'HASH', t_address('Lipova 8', 'Nitra', '94905', 'Slovakia'));

INSERT INTO customer (first_name, last_name, email, password_hash, address)
VALUES ('Filip', 'Marek', 'filip.marek@example.com', 'HASH', t_address('Potocna 14', 'Trnava', '91702', 'Slovakia'));

INSERT INTO customer (first_name, last_name, email, password_hash, address)
VALUES ('Sofia', 'Blahova', 'sofia.blahova@example.com', 'HASH', t_address('Horska 11', 'Presov', '08005', 'Slovakia'));

INSERT INTO customer (first_name, last_name, email, password_hash, address)
VALUES ('David', 'Kovac', 'david.kovac@example.com', 'HASH', t_address('Polna 22', 'Trencin', '91105', 'Slovakia'));

INSERT INTO customer (first_name, last_name, email, password_hash, address)
VALUES ('Laura', 'Nemcova', 'laura.nemcova@example.com', 'HASH', t_address('Zahradna 5', 'Bratislava', '83101', 'Slovakia'));

INSERT INTO customer (first_name, last_name, email, password_hash, address)
VALUES ('Samuel', 'Fedor', 'samuel.fedor@example.com', 'HASH', t_address('Krizna 17', 'Kosice', '04012', 'Slovakia'));

INSERT INTO customer (first_name, last_name, email, password_hash, address)
VALUES ('Veronika', 'Kovacikova', 'veronika.kovacikova@example.com', 'HASH', t_address('Parkova 2', 'Zilina', '01008', 'Slovakia'));

INSERT INTO customer (first_name, last_name, email, password_hash, address)
VALUES ('Patrik', 'Sima', 'patrik.sima@example.com', 'HASH', t_address('Mierova 19', 'Nitra', '94911', 'Slovakia'));

INSERT INTO customer (first_name, last_name, email, password_hash, address)
VALUES ('Barbora', 'Kucerova', 'barbora.kucerova@example.com', 'HASH', t_address('Druzstevna 16', 'Trnava', '91704', 'Slovakia'));

<<<<<<< HEAD
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Inception', TIMESTAMP '2010-01-01 00:00:00', t_duration(2, 28), t_tags('dreams', 'mind', 'heist', 'reality', 'memory', 'teamwork'), t_languages('English', 'Japanese', 'French'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Dark Knight', TIMESTAMP '2008-01-01 00:00:00', t_duration(2, 32), t_tags('gotham', 'crime', 'justice', 'revenge', 'identity', 'chaos'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Interstellar', TIMESTAMP '2014-01-01 00:00:00', t_duration(2, 49), t_tags('space', 'time-travel', 'family', 'survival', 'black-hole', 'science'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Grand Budapest Hotel', TIMESTAMP '2014-01-01 00:00:00', t_duration(1, 39), t_tags('hotel', 'friendship', 'mystery', 'adventure', 'Europe', 'comedy'), t_languages('English', 'German', 'French'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Forrest Gump', TIMESTAMP '1994-01-01 00:00:00', t_duration(2, 22), t_tags('friendship', 'family', 'history', 'love', 'life', 'war'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Toy Story', TIMESTAMP '1995-01-01 00:00:00', t_duration(1, 21), t_tags('friendship', 'toys', 'family', 'identity', 'adventure', 'loyalty'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Matrix', TIMESTAMP '1999-01-01 00:00:00', t_duration(2, 16), t_tags('artificial-intelligence', 'reality', 'simulation', 'rebellion', 'identity', 'technology'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Pulp Fiction', TIMESTAMP '1994-01-01 00:00:00', t_duration(2, 34), t_tags('crime', 'revenge', 'violence', 'gangsters', 'dialogue', 'mystery'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Shawshank Redemption', TIMESTAMP '1994-01-01 00:00:00', t_duration(2, 22), t_tags('prison', 'friendship', 'hope', 'justice', 'survival', 'freedom'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Godfather', TIMESTAMP '1972-01-01 00:00:00', t_duration(2, 55), t_tags('crime', 'family', 'power', 'loyalty', 'revenge', 'mafia'), t_languages('English', 'Italian'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Gladiator', TIMESTAMP '2000-01-01 00:00:00', t_duration(2, 35), t_tags('revenge', 'war', 'Rome', 'honor', 'power', 'survival'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Titanic', TIMESTAMP '1997-01-01 00:00:00', t_duration(3, 15), t_tags('love', 'ship', 'disaster', 'survival', 'class', 'tragedy'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Jurassic Park', TIMESTAMP '1993-01-01 00:00:00', t_duration(2, 7), t_tags('dinosaurs', 'science', 'island', 'survival', 'technology', 'adventure'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Lord of the Rings: The Fellowship of the Ring', TIMESTAMP '2001-01-01 00:00:00', t_duration(2, 58), t_tags('friendship', 'magic', 'journey', 'war', 'destiny', 'fantasy'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Lord of the Rings: The Two Towers', TIMESTAMP '2002-01-01 00:00:00', t_duration(2, 59), t_tags('friendship', 'magic', 'journey', 'war', 'sacrifice', 'fantasy'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Lord of the Rings: The Return of the King', TIMESTAMP '2003-01-01 00:00:00', t_duration(3, 21), t_tags('friendship', 'magic', 'war', 'sacrifice', 'destiny', 'fantasy'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Harry Potter and the Philosopher''s Stone', TIMESTAMP '2001-01-01 00:00:00', t_duration(2, 32), t_tags('magic', 'friendship', 'school', 'family', 'destiny', 'fantasy'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Harry Potter and the Chamber of Secrets', TIMESTAMP '2002-01-01 00:00:00', t_duration(2, 41), t_tags('magic', 'friendship', 'school', 'mystery', 'family', 'fantasy'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Avatar', TIMESTAMP '2009-01-01 00:00:00', t_duration(2, 42), t_tags('space', 'aliens', 'nature', 'war', 'family', 'survival'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Avatar: The Way of Water', TIMESTAMP '2022-01-01 00:00:00', t_duration(3, 12), t_tags('space', 'aliens', 'ocean', 'family', 'survival', 'nature'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Dune', TIMESTAMP '2021-01-01 00:00:00', t_duration(2, 35), t_tags('space', 'desert', 'politics', 'prophecy', 'power', 'survival'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Dune: Part Two', TIMESTAMP '2024-01-01 00:00:00', t_duration(2, 46), t_tags('space', 'desert', 'revenge', 'prophecy', 'war', 'power'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Avengers', TIMESTAMP '2012-01-01 00:00:00', t_duration(2, 23), t_tags('superheroes', 'teamwork', 'aliens', 'battle', 'friendship', 'sacrifice'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Avengers: Infinity War', TIMESTAMP '2018-01-01 00:00:00', t_duration(2, 29), t_tags('superheroes', 'space', 'sacrifice', 'battle', 'power', 'family'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Avengers: Endgame', TIMESTAMP '2019-01-01 00:00:00', t_duration(3, 1), t_tags('superheroes', 'time-travel', 'sacrifice', 'family', 'friendship', 'battle'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Iron Man', TIMESTAMP '2008-01-01 00:00:00', t_duration(2, 6), t_tags('superheroes', 'technology', 'artificial-intelligence', 'redemption', 'invention', 'identity'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Spider-Man: Into the Spider-Verse', TIMESTAMP '2018-01-01 00:00:00', t_duration(1, 57), t_tags('superheroes', 'multiverse', 'friendship', 'identity', 'family', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Spider-Man: Across the Spider-Verse', TIMESTAMP '2023-01-01 00:00:00', t_duration(2, 20), t_tags('superheroes', 'multiverse', 'identity', 'family', 'friendship', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Finding Nemo', TIMESTAMP '2003-01-01 00:00:00', t_duration(1, 40), t_tags('ocean', 'family', 'friendship', 'journey', 'survival', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Inside Out', TIMESTAMP '2015-01-01 00:00:00', t_duration(1, 35), t_tags('emotions', 'family', 'memory', 'identity', 'growing-up', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Coco', TIMESTAMP '2017-01-01 00:00:00', t_duration(1, 45), t_tags('family', 'music', 'memory', 'tradition', 'friendship', 'animation'), t_languages('English', 'Spanish'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Up', TIMESTAMP '2009-01-01 00:00:00', t_duration(1, 36), t_tags('adventure', 'friendship', 'journey', 'family', 'grief', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('WALL-E', TIMESTAMP '2008-01-01 00:00:00', t_duration(1, 38), t_tags('robots', 'space', 'environment', 'love', 'artificial-intelligence', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Ratatouille', TIMESTAMP '2007-01-01 00:00:00', t_duration(1, 51), t_tags('cooking', 'food', 'dreams', 'friendship', 'Paris', 'animation'), t_languages('English', 'French'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Incredibles', TIMESTAMP '2004-01-01 00:00:00', t_duration(1, 55), t_tags('superheroes', 'family', 'identity', 'teamwork', 'secrets', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Shrek', TIMESTAMP '2001-01-01 00:00:00', t_duration(1, 30), t_tags('fairy-tale', 'friendship', 'identity', 'love', 'parody', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Kung Fu Panda', TIMESTAMP '2008-01-01 00:00:00', t_duration(1, 32), t_tags('martial-arts', 'friendship', 'training', 'destiny', 'comedy', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Lion King', TIMESTAMP '1994-01-01 00:00:00', t_duration(1, 28), t_tags('family', 'animals', 'kingdom', 'responsibility', 'friendship', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Frozen', TIMESTAMP '2013-01-01 00:00:00', t_duration(1, 42), t_tags('ice', 'family', 'sisters', 'magic', 'love', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Moana', TIMESTAMP '2016-01-01 00:00:00', t_duration(1, 47), t_tags('ocean', 'island', 'journey', 'courage', 'family', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Batman', TIMESTAMP '2022-01-01 00:00:00', t_duration(2, 56), t_tags('detective', 'crime', 'gotham', 'revenge', 'justice', 'mystery'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Joker', TIMESTAMP '2019-01-01 00:00:00', t_duration(2, 2), t_tags('psychological', 'crime', 'identity', 'society', 'revenge', 'drama'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Mad Max: Fury Road', TIMESTAMP '2015-01-01 00:00:00', t_duration(2, 0), t_tags('desert', 'chase', 'survival', 'dystopia', 'war', 'action'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('John Wick', TIMESTAMP '2014-01-01 00:00:00', t_duration(1, 41), t_tags('assassin', 'revenge', 'crime', 'underworld', 'survival', 'action'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Mission: Impossible - Fallout', TIMESTAMP '2018-01-01 00:00:00', t_duration(2, 27), t_tags('espionage', 'conspiracy', 'mission', 'betrayal', 'survival', 'action'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Top Gun: Maverick', TIMESTAMP '2022-01-01 00:00:00', t_duration(2, 10), t_tags('aviation', 'military', 'training', 'friendship', 'legacy', 'action'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Whiplash', TIMESTAMP '2014-01-01 00:00:00', t_duration(1, 47), t_tags('music', 'ambition', 'obsession', 'perfectionism', 'competition', 'drama'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('La La Land', TIMESTAMP '2016-01-01 00:00:00', t_duration(2, 8), t_tags('music', 'romance', 'dreams', 'ambition', 'love', 'drama'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Social Network', TIMESTAMP '2010-01-01 00:00:00', t_duration(2, 0), t_tags('technology', 'ambition', 'friendship', 'betrayal', 'business', 'drama'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Imitation Game', TIMESTAMP '2014-01-01 00:00:00', t_duration(1, 54), t_tags('cryptography', 'war', 'mathematics', 'history', 'identity', 'drama'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Prestige', TIMESTAMP '2006-01-01 00:00:00', t_duration(2, 10), t_tags('magic', 'rivalry', 'obsession', 'illusion', 'mystery', 'revenge'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Shutter Island', TIMESTAMP '2010-01-01 00:00:00', t_duration(2, 18), t_tags('psychological', 'investigation', 'island', 'memory', 'mystery', 'identity'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Gone Girl', TIMESTAMP '2014-01-01 00:00:00', t_duration(2, 29), t_tags('marriage', 'disappearance', 'deception', 'crime', 'mystery', 'psychological'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('A Quiet Place', TIMESTAMP '2018-01-01 00:00:00', t_duration(1, 30), t_tags('monsters', 'silence', 'family', 'survival', 'fear', 'horror'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Get Out', TIMESTAMP '2017-01-01 00:00:00', t_duration(1, 44), t_tags('secrets', 'psychological', 'society', 'identity', 'mystery', 'horror'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Conjuring', TIMESTAMP '2013-01-01 00:00:00', t_duration(1, 52), t_tags('haunting', 'paranormal', 'family', 'investigation', 'fear', 'horror'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Scream', TIMESTAMP '1996-01-01 00:00:00', t_duration(1, 51), t_tags('slasher', 'mystery', 'masked-killer', 'secrets', 'survival', 'horror'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Truman Show', TIMESTAMP '1998-01-01 00:00:00', t_duration(1, 43), t_tags('reality', 'television', 'freedom', 'identity', 'secrets', 'comedy'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Groundhog Day', TIMESTAMP '1993-01-01 00:00:00', t_duration(1, 41), t_tags('time-loop', 'small-town', 'self-improvement', 'love', 'repetition', 'comedy'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Wolf of Wall Street', TIMESTAMP '2013-01-01 00:00:00', t_duration(3, 0), t_tags('finance', 'fraud', 'wealth', 'ambition', 'crime', 'biography'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Catch Me If You Can', TIMESTAMP '2002-01-01 00:00:00', t_duration(2, 21), t_tags('con-artist', 'fraud', 'investigation', 'identity', 'family', 'biography'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Green Mile', TIMESTAMP '1999-01-01 00:00:00', t_duration(3, 9), t_tags('prison', 'justice', 'supernatural', 'compassion', 'friendship', 'drama'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Saving Private Ryan', TIMESTAMP '1998-01-01 00:00:00', t_duration(2, 49), t_tags('world-war-two', 'soldiers', 'rescue', 'sacrifice', 'friendship', 'war'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('1917', TIMESTAMP '2019-01-01 00:00:00', t_duration(1, 59), t_tags('world-war-one', 'mission', 'soldiers', 'survival', 'sacrifice', 'war'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Oppenheimer', TIMESTAMP '2023-01-01 00:00:00', t_duration(3, 0), t_tags('physics', 'nuclear-weapons', 'politics', 'history', 'ambition', 'biography'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Everything Everywhere All at Once', TIMESTAMP '2022-01-01 00:00:00', t_duration(2, 19), t_tags('multiverse', 'family', 'identity', 'absurdism', 'time-travel', 'science'), t_languages('English', 'Mandarin'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Blade Runner 2049', TIMESTAMP '2017-01-01 00:00:00', t_duration(2, 44), t_tags('artificial-intelligence', 'identity', 'memory', 'future', 'reality', 'science'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Arrival', TIMESTAMP '2016-01-01 00:00:00', t_duration(1, 56), t_tags('aliens', 'language', 'time-travel', 'communication', 'memory', 'science'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Terminator', TIMESTAMP '1984-01-01 00:00:00', t_duration(1, 47), t_tags('artificial-intelligence', 'robots', 'time-travel', 'future', 'survival', 'action'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Back to the Future', TIMESTAMP '1985-01-01 00:00:00', t_duration(1, 56), t_tags('time-travel', 'family', 'friendship', 'future', 'adventure', 'comedy'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Pirates of the Caribbean: The Curse of the Black Pearl', TIMESTAMP '2003-01-01 00:00:00', t_duration(2, 23), t_tags('pirates', 'treasure', 'adventure', 'curse', 'friendship', 'fantasy'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Hunger Games', TIMESTAMP '2012-01-01 00:00:00', t_duration(2, 22), t_tags('survival', 'rebellion', 'competition', 'dystopia', 'justice', 'action'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Princess Bride', TIMESTAMP '1987-01-01 00:00:00', t_duration(1, 38), t_tags('adventure', 'love', 'friendship', 'revenge', 'fairy-tale', 'fantasy'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Martian', TIMESTAMP '2015-01-01 00:00:00', t_duration(2, 24), t_tags('space', 'survival', 'science', 'teamwork', 'isolation', 'adventure'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Thing', TIMESTAMP '1982-01-01 00:00:00', t_duration(1, 49), t_tags('isolation', 'paranoia', 'survival', 'identity', 'mystery', 'horror'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Notebook', TIMESTAMP '2004-01-01 00:00:00', t_duration(2, 3), t_tags('love', 'memory', 'family', 'romance', 'separation', 'drama'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Pride and Prejudice', TIMESTAMP '2005-01-01 00:00:00', t_duration(2, 9), t_tags('love', 'family', 'social-class', 'romance', 'misunderstanding', 'drama'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Hangover', TIMESTAMP '2009-01-01 00:00:00', t_duration(1, 40), t_tags('friendship', 'wedding', 'memory', 'chaos', 'comedy', 'adventure'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Devil Wears Prada', TIMESTAMP '2006-01-01 00:00:00', t_duration(1, 49), t_tags('fashion', 'ambition', 'career', 'friendship', 'identity', 'comedy'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Exorcist', TIMESTAMP '1973-01-01 00:00:00', t_duration(2, 2), t_tags('paranormal', 'possession', 'faith', 'fear', 'family', 'horror'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Sixth Sense', TIMESTAMP '1999-01-01 00:00:00', t_duration(1, 47), t_tags('ghosts', 'secrets', 'psychological', 'memory', 'mystery', 'supernatural'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Mummy', TIMESTAMP '1999-01-01 00:00:00', t_duration(2, 4), t_tags('ancient-egypt', 'treasure', 'adventure', 'curse', 'mystery', 'action'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Lego Movie', TIMESTAMP '2014-01-01 00:00:00', t_duration(1, 40), t_tags('creativity', 'friendship', 'identity', 'teamwork', 'comedy', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('How to Train Your Dragon', TIMESTAMP '2010-01-01 00:00:00', t_duration(1, 38), t_tags('dragons', 'friendship', 'family', 'courage', 'adventure', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Incredibles 2', TIMESTAMP '2018-01-01 00:00:00', t_duration(1, 58), t_tags('superheroes', 'family', 'identity', 'teamwork', 'secrets', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Iron Giant', TIMESTAMP '1999-01-01 00:00:00', t_duration(1, 26), t_tags('robots', 'friendship', 'identity', 'sacrifice', 'family', 'animation'), t_languages('English'));

INSERT INTO movie_genre (movie_id, genre_id)
SELECT m.movie_id, g.genre_id
FROM (
         SELECT movie_id, ROW_NUMBER() OVER (ORDER BY movie_id) rn
         FROM movie
     ) m
         JOIN (
    SELECT genre_id, ROW_NUMBER() OVER (ORDER BY genre_id) rn
    FROM genre
) g ON g.rn = MOD(m.rn - 1, 12) + 1;

INSERT INTO movie_genre (movie_id, genre_id)
SELECT m.movie_id, g.genre_id
FROM (
         SELECT movie_id, ROW_NUMBER() OVER (ORDER BY movie_id) rn
         FROM movie
     ) m
         JOIN (
    SELECT genre_id, ROW_NUMBER() OVER (ORDER BY genre_id) rn
    FROM genre
) g ON g.rn = MOD(m.rn + 3, 12) + 1;

INSERT INTO movie_actor (movie_id, actor_id)
SELECT m.movie_id, a.actor_id
FROM (
         SELECT movie_id, ROW_NUMBER() OVER (ORDER BY movie_id) rn
         FROM movie
     ) m
         JOIN (
    SELECT actor_id, ROW_NUMBER() OVER (ORDER BY actor_id) rn
    FROM actor
) a ON a.rn = MOD(m.rn - 1, 40) + 1;

INSERT INTO movie_actor (movie_id, actor_id)
SELECT m.movie_id, a.actor_id
FROM (
         SELECT movie_id, ROW_NUMBER() OVER (ORDER BY movie_id) rn
         FROM movie
     ) m
         JOIN (
    SELECT actor_id, ROW_NUMBER() OVER (ORDER BY actor_id) rn
    FROM actor
) a ON a.rn = MOD(m.rn + 6, 40) + 1;

BEGIN
    FOR a IN (SELECT auditorium_id FROM auditorium ORDER BY auditorium_id) LOOP
            FOR r IN 1..6 LOOP
                    FOR s IN 1..10 LOOP
                            INSERT INTO seat (auditorium_id, row_number, seat_number)
                            VALUES (a.auditorium_id, r, s);
                        END LOOP;
                END LOOP;
        END LOOP;
END;
/

DECLARE
    v_movie_id movie.movie_id%TYPE;
    v_minutes NUMBER;
    v_screening_id screening.screening_id%TYPE;
    v_start TIMESTAMP;
    v_counter NUMBER := 0;
    v_movie_count NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_movie_count FROM movie;

    FOR d IN 0..6 LOOP
            FOR a IN (SELECT auditorium_id FROM auditorium ORDER BY auditorium_id) LOOP
                    FOR slot IN 1..3 LOOP
                            v_counter := v_counter + 1;

                            SELECT movie_id, (duration).minutes
                            INTO v_movie_id, v_minutes
                            FROM (
                                     SELECT movie_id, duration,
                                            ROW_NUMBER() OVER (ORDER BY movie_id) rn
                                     FROM movie
                                 )
                            WHERE rn = MOD(v_counter - 1, v_movie_count) + 1;

                            v_start := TIMESTAMP '2026-10-20 00:00:00'
                                + NUMTODSINTERVAL(d, 'DAY')
                                + NUMTODSINTERVAL(
                                               CASE slot
                                                   WHEN 1 THEN 10 * 60
                                                   WHEN 2 THEN 14 * 60
                                                   ELSE 18 * 60
                                                   END,
                                               'MINUTE'
                                  );

                            INSERT INTO screening (
                                movie_id, auditorium_id, start_time, end_time, price
                            )
                            VALUES (
                                       v_movie_id,
                                       a.auditorium_id,
                                       v_start,
                                       v_start + NUMTODSINTERVAL(v_minutes, 'MINUTE'),
                                       CASE
                                           WHEN a.auditorium_id = (SELECT MIN(auditorium_id) FROM auditorium)
                                               THEN 8.50
                                           ELSE 10.00
                                           END
                                   )
                            RETURNING screening_id INTO v_screening_id;

                            INSERT INTO screening_advertisement (screening_id, advertisement_id, display_order)
                            SELECT v_screening_id, advertisement_id,
                                   ROW_NUMBER() OVER (ORDER BY advertisement_id)
                            FROM advertisement
                            WHERE advertisement_id IN (
                                SELECT advertisement_id
                                FROM (
                                         SELECT advertisement_id,
                                                ROW_NUMBER() OVER (ORDER BY advertisement_id) rn
                                         FROM advertisement
                                     )
                                WHERE rn IN (
                                             MOD(v_counter - 1, 8) + 1,
                                             MOD(v_counter + 1, 8) + 1,
                                             MOD(v_counter + 3, 8) + 1
                                    )
                            );
                        END LOOP;
                END LOOP;
        END LOOP;
END;
/

DECLARE
    v_customer_id customer.customer_id%TYPE;
    v_seat_id seat.seat_id%TYPE;
    v_reservation_id reservation.reservation_id%TYPE;
    v_reserved_seat_id reserved_seat.reserved_seat_id%TYPE;
    v_ticket_type_id ticket_type.ticket_type_id%TYPE;
    v_status reservation.status%TYPE;
    v_payment_status payment.status%TYPE;
    v_count NUMBER := 0;
    v_customer_count NUMBER;
    v_ticket_type_count NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_customer_count FROM customer;
    SELECT COUNT(*) INTO v_ticket_type_count FROM ticket_type;

    FOR sc IN (
        SELECT screening_id, auditorium_id, price
        FROM screening
        ORDER BY screening_id
        ) LOOP
            v_count := v_count + 1;

            SELECT customer_id
            INTO v_customer_id
            FROM (
                     SELECT customer_id,
                            ROW_NUMBER() OVER (ORDER BY customer_id) rn
                     FROM customer
                 )
            WHERE rn = MOD(v_count - 1, v_customer_count) + 1;

            v_status := CASE
                            WHEN MOD(v_count, 10) = 0 THEN 'CANCELLED'
                            WHEN MOD(v_count, 7) = 0 THEN 'CREATED'
                            ELSE 'CONFIRMED'
                END;

            INSERT INTO reservation (customer_id, screening_id, reservation_date, status)
            VALUES (
                       v_customer_id,
                       sc.screening_id,
                       SYSTIMESTAMP - NUMTODSINTERVAL(MOD(v_count, 20), 'DAY'),
                       v_status
                   )
            RETURNING reservation_id INTO v_reservation_id;

            IF v_status = 'CONFIRMED' THEN
                SELECT seat_id
                INTO v_seat_id
                FROM (
                         SELECT seat_id,
                                ROW_NUMBER() OVER (ORDER BY seat_id) rn
                         FROM seat
                         WHERE auditorium_id = sc.auditorium_id
                     )
                WHERE rn = MOD(v_count - 1, 60) + 1;

                INSERT INTO reserved_seat (reservation_id, screening_id, seat_id)
                VALUES (v_reservation_id, sc.screening_id, v_seat_id)
                RETURNING reserved_seat_id INTO v_reserved_seat_id;

                SELECT ticket_type_id
                INTO v_ticket_type_id
                FROM (
                         SELECT ticket_type_id,
                                ROW_NUMBER() OVER (ORDER BY ticket_type_id) rn
                         FROM ticket_type
                     )
                WHERE rn = MOD(v_count - 1, v_ticket_type_count) + 1;

                INSERT INTO ticket (reserved_seat_id, ticket_type_id, price, sale_date)
                SELECT v_reserved_seat_id,
                       tt.ticket_type_id,
                       ROUND(sc.price * (1 - tt.discount_percent / 100), 2),
                       SYSTIMESTAMP - NUMTODSINTERVAL(MOD(v_count, 15), 'DAY')
                FROM ticket_type tt
                WHERE tt.ticket_type_id = v_ticket_type_id;
            END IF;

            v_payment_status := CASE
                                    WHEN v_status = 'CANCELLED' THEN 'REFUNDED'
                                    WHEN v_status = 'CREATED' THEN 'PENDING'
                                    WHEN MOD(v_count, 11) = 0 THEN 'FAILED'
                                    ELSE 'PAID'
                END;

            INSERT INTO payment (reservation_id, amount, payment_date, status)
            VALUES (
                       v_reservation_id,
                       CASE WHEN v_status = 'CONFIRMED' THEN sc.price ELSE 0 END,
                       SYSTIMESTAMP - NUMTODSINTERVAL(MOD(v_count, 15), 'DAY'),
                       v_payment_status
                   );
        END LOOP;
END;
/
BEGIN
    DELETE FROM review;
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
    DELETE FROM customer;
    DELETE FROM actor;
    DELETE FROM advertisement;
    DELETE FROM ticket_type;
    DELETE FROM auditorium;
    DELETE FROM genre;
    COMMIT;
END;
/

INSERT INTO genre (name) VALUES ('Sci-Fi');
INSERT INTO genre (name) VALUES ('Thriller');
INSERT INTO genre (name) VALUES ('Action');
INSERT INTO genre (name) VALUES ('Drama');
INSERT INTO genre (name) VALUES ('Comedy');
INSERT INTO genre (name) VALUES ('Animation');
INSERT INTO genre (name) VALUES ('Horror');
INSERT INTO genre (name) VALUES ('Romance');
INSERT INTO genre (name) VALUES ('Fantasy');
INSERT INTO genre (name) VALUES ('Adventure');
INSERT INTO genre (name) VALUES ('Crime');
INSERT INTO genre (name) VALUES ('Mystery');

INSERT INTO auditorium (name) VALUES ('Auditorium 1');
INSERT INTO auditorium (name) VALUES ('Auditorium 2');
INSERT INTO auditorium (name) VALUES ('VIP');

INSERT INTO ticket_type (name, discount_percent) VALUES ('Adult', 0);
INSERT INTO ticket_type (name, discount_percent) VALUES ('Student', 20);
INSERT INTO ticket_type (name, discount_percent) VALUES ('Senior', 15);
INSERT INTO ticket_type (name, discount_percent) VALUES ('Child', 30);

INSERT INTO advertisement (name, duration) VALUES ('Coca-Cola', t_duration(0, 30));
INSERT INTO advertisement (name, duration) VALUES ('Pepsi', t_duration(0, 25));
INSERT INTO advertisement (name, duration) VALUES ('McDonalds', t_duration(0, 30));
INSERT INTO advertisement (name, duration) VALUES ('Samsung', t_duration(0, 20));
INSERT INTO advertisement (name, duration) VALUES ('Apple', t_duration(0, 25));
INSERT INTO advertisement (name, duration) VALUES ('Local Restaurant', t_duration(0, 20));
INSERT INTO advertisement (name, duration) VALUES ('Upcoming Movie', t_duration(0, 35));
INSERT INTO advertisement (name, duration) VALUES ('Cinema Loyalty Card', t_duration(0, 15));

INSERT INTO actor (first_name, last_name) VALUES ('Leonardo', 'DiCaprio');
INSERT INTO actor (first_name, last_name) VALUES ('Tom', 'Hardy');
INSERT INTO actor (first_name, last_name) VALUES ('Christian', 'Bale');
INSERT INTO actor (first_name, last_name) VALUES ('Heath', 'Ledger');
INSERT INTO actor (first_name, last_name) VALUES ('Matthew', 'McConaughey');
INSERT INTO actor (first_name, last_name) VALUES ('Anne', 'Hathaway');
INSERT INTO actor (first_name, last_name) VALUES ('Joseph', 'Gordon-Levitt');
INSERT INTO actor (first_name, last_name) VALUES ('Morgan', 'Freeman');
INSERT INTO actor (first_name, last_name) VALUES ('Tom', 'Hanks');
INSERT INTO actor (first_name, last_name) VALUES ('Tim', 'Allen');
INSERT INTO actor (first_name, last_name) VALUES ('Robin', 'Wright');
INSERT INTO actor (first_name, last_name) VALUES ('Emma', 'Watson');
INSERT INTO actor (first_name, last_name) VALUES ('Daniel', 'Radcliffe');
INSERT INTO actor (first_name, last_name) VALUES ('Rupert', 'Grint');
INSERT INTO actor (first_name, last_name) VALUES ('Robert', 'Downey Jr.');
INSERT INTO actor (first_name, last_name) VALUES ('Chris', 'Evans');
INSERT INTO actor (first_name, last_name) VALUES ('Scarlett', 'Johansson');
INSERT INTO actor (first_name, last_name) VALUES ('Chris', 'Hemsworth');
INSERT INTO actor (first_name, last_name) VALUES ('Mark', 'Ruffalo');
INSERT INTO actor (first_name, last_name) VALUES ('Benedict', 'Cumberbatch');
INSERT INTO actor (first_name, last_name) VALUES ('Timothee', 'Chalamet');
INSERT INTO actor (first_name, last_name) VALUES ('Zendaya', 'Coleman');
INSERT INTO actor (first_name, last_name) VALUES ('Florence', 'Pugh');
INSERT INTO actor (first_name, last_name) VALUES ('Ryan', 'Gosling');
INSERT INTO actor (first_name, last_name) VALUES ('Emma', 'Stone');
INSERT INTO actor (first_name, last_name) VALUES ('Brad', 'Pitt');
INSERT INTO actor (first_name, last_name) VALUES ('Edward', 'Norton');
INSERT INTO actor (first_name, last_name) VALUES ('Keanu', 'Reeves');
INSERT INTO actor (first_name, last_name) VALUES ('Carrie-Anne', 'Moss');
INSERT INTO actor (first_name, last_name) VALUES ('Hugo', 'Weaving');
INSERT INTO actor (first_name, last_name) VALUES ('Sam', 'Worthington');
INSERT INTO actor (first_name, last_name) VALUES ('Zoe', 'Saldana');
INSERT INTO actor (first_name, last_name) VALUES ('Sigourney', 'Weaver');
INSERT INTO actor (first_name, last_name) VALUES ('Johnny', 'Depp');
INSERT INTO actor (first_name, last_name) VALUES ('Helena', 'Bonham Carter');
INSERT INTO actor (first_name, last_name) VALUES ('Joaquin', 'Phoenix');
INSERT INTO actor (first_name, last_name) VALUES ('Margot', 'Robbie');
INSERT INTO actor (first_name, last_name) VALUES ('Cillian', 'Murphy');
INSERT INTO actor (first_name, last_name) VALUES ('Emily', 'Blunt');
INSERT INTO actor (first_name, last_name) VALUES ('Jack', 'Black');
=======
-- 2. MOVIES
>>>>>>> 961aafdd6369a6a120c49cee75431faa014f2708

INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Inception', TIMESTAMP '2010-01-01 00:00:00', t_duration(2, 28), t_tags('dreams', 'mind', 'heist', 'reality', 'memory', 'teamwork'), t_languages('English', 'Japanese', 'French'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Dark Knight', TIMESTAMP '2008-01-01 00:00:00', t_duration(2, 32), t_tags('gotham', 'crime', 'justice', 'revenge', 'identity', 'chaos'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Interstellar', TIMESTAMP '2014-01-01 00:00:00', t_duration(2, 49), t_tags('space', 'time-travel', 'family', 'survival', 'black-hole', 'science'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Grand Budapest Hotel', TIMESTAMP '2014-01-01 00:00:00', t_duration(1, 39), t_tags('hotel', 'friendship', 'mystery', 'adventure', 'Europe', 'comedy'), t_languages('English', 'German', 'French'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Forrest Gump', TIMESTAMP '1994-01-01 00:00:00', t_duration(2, 22), t_tags('friendship', 'family', 'history', 'love', 'life', 'war'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Toy Story', TIMESTAMP '1995-01-01 00:00:00', t_duration(1, 21), t_tags('friendship', 'toys', 'family', 'identity', 'adventure', 'loyalty'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Matrix', TIMESTAMP '1999-01-01 00:00:00', t_duration(2, 16), t_tags('artificial-intelligence', 'reality', 'simulation', 'rebellion', 'identity', 'technology'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Pulp Fiction', TIMESTAMP '1994-01-01 00:00:00', t_duration(2, 34), t_tags('crime', 'revenge', 'violence', 'gangsters', 'dialogue', 'mystery'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Shawshank Redemption', TIMESTAMP '1994-01-01 00:00:00', t_duration(2, 22), t_tags('prison', 'friendship', 'hope', 'justice', 'survival', 'freedom'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Godfather', TIMESTAMP '1972-01-01 00:00:00', t_duration(2, 55), t_tags('crime', 'family', 'power', 'loyalty', 'revenge', 'mafia'), t_languages('English', 'Italian'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Gladiator', TIMESTAMP '2000-01-01 00:00:00', t_duration(2, 35), t_tags('revenge', 'war', 'Rome', 'honor', 'power', 'survival'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Titanic', TIMESTAMP '1997-01-01 00:00:00', t_duration(3, 15), t_tags('love', 'ship', 'disaster', 'survival', 'class', 'tragedy'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Jurassic Park', TIMESTAMP '1993-01-01 00:00:00', t_duration(2, 7), t_tags('dinosaurs', 'science', 'island', 'survival', 'technology', 'adventure'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Lord of the Rings: The Fellowship of the Ring', TIMESTAMP '2001-01-01 00:00:00', t_duration(2, 58), t_tags('friendship', 'magic', 'journey', 'war', 'destiny', 'fantasy'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Lord of the Rings: The Two Towers', TIMESTAMP '2002-01-01 00:00:00', t_duration(2, 59), t_tags('friendship', 'magic', 'journey', 'war', 'sacrifice', 'fantasy'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Lord of the Rings: The Return of the King', TIMESTAMP '2003-01-01 00:00:00', t_duration(3, 21), t_tags('friendship', 'magic', 'war', 'sacrifice', 'destiny', 'fantasy'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Harry Potter and the Philosopher''s Stone', TIMESTAMP '2001-01-01 00:00:00', t_duration(2, 32), t_tags('magic', 'friendship', 'school', 'family', 'destiny', 'fantasy'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Harry Potter and the Chamber of Secrets', TIMESTAMP '2002-01-01 00:00:00', t_duration(2, 41), t_tags('magic', 'friendship', 'school', 'mystery', 'family', 'fantasy'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Avatar', TIMESTAMP '2009-01-01 00:00:00', t_duration(2, 42), t_tags('space', 'aliens', 'nature', 'war', 'family', 'survival'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Avatar: The Way of Water', TIMESTAMP '2022-01-01 00:00:00', t_duration(3, 12), t_tags('space', 'aliens', 'ocean', 'family', 'survival', 'nature'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Dune', TIMESTAMP '2021-01-01 00:00:00', t_duration(2, 35), t_tags('space', 'desert', 'politics', 'prophecy', 'power', 'survival'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Dune: Part Two', TIMESTAMP '2024-01-01 00:00:00', t_duration(2, 46), t_tags('space', 'desert', 'revenge', 'prophecy', 'war', 'power'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Avengers', TIMESTAMP '2012-01-01 00:00:00', t_duration(2, 23), t_tags('superheroes', 'teamwork', 'aliens', 'battle', 'friendship', 'sacrifice'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Avengers: Infinity War', TIMESTAMP '2018-01-01 00:00:00', t_duration(2, 29), t_tags('superheroes', 'space', 'sacrifice', 'battle', 'power', 'family'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Avengers: Endgame', TIMESTAMP '2019-01-01 00:00:00', t_duration(3, 1), t_tags('superheroes', 'time-travel', 'sacrifice', 'family', 'friendship', 'battle'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Iron Man', TIMESTAMP '2008-01-01 00:00:00', t_duration(2, 6), t_tags('superheroes', 'technology', 'artificial-intelligence', 'redemption', 'invention', 'identity'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Spider-Man: Into the Spider-Verse', TIMESTAMP '2018-01-01 00:00:00', t_duration(1, 57), t_tags('superheroes', 'multiverse', 'friendship', 'identity', 'family', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Spider-Man: Across the Spider-Verse', TIMESTAMP '2023-01-01 00:00:00', t_duration(2, 20), t_tags('superheroes', 'multiverse', 'identity', 'family', 'friendship', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Finding Nemo', TIMESTAMP '2003-01-01 00:00:00', t_duration(1, 40), t_tags('ocean', 'family', 'friendship', 'journey', 'survival', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Inside Out', TIMESTAMP '2015-01-01 00:00:00', t_duration(1, 35), t_tags('emotions', 'family', 'memory', 'identity', 'growing-up', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Coco', TIMESTAMP '2017-01-01 00:00:00', t_duration(1, 45), t_tags('family', 'music', 'memory', 'tradition', 'friendship', 'animation'), t_languages('English', 'Spanish'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Up', TIMESTAMP '2009-01-01 00:00:00', t_duration(1, 36), t_tags('adventure', 'friendship', 'journey', 'family', 'grief', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('WALL-E', TIMESTAMP '2008-01-01 00:00:00', t_duration(1, 38), t_tags('robots', 'space', 'environment', 'love', 'artificial-intelligence', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Ratatouille', TIMESTAMP '2007-01-01 00:00:00', t_duration(1, 51), t_tags('cooking', 'food', 'dreams', 'friendship', 'Paris', 'animation'), t_languages('English', 'French'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Incredibles', TIMESTAMP '2004-01-01 00:00:00', t_duration(1, 55), t_tags('superheroes', 'family', 'identity', 'teamwork', 'secrets', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Shrek', TIMESTAMP '2001-01-01 00:00:00', t_duration(1, 30), t_tags('fairy-tale', 'friendship', 'identity', 'love', 'parody', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Kung Fu Panda', TIMESTAMP '2008-01-01 00:00:00', t_duration(1, 32), t_tags('martial-arts', 'friendship', 'training', 'destiny', 'comedy', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Lion King', TIMESTAMP '1994-01-01 00:00:00', t_duration(1, 28), t_tags('family', 'animals', 'kingdom', 'responsibility', 'friendship', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Frozen', TIMESTAMP '2013-01-01 00:00:00', t_duration(1, 42), t_tags('ice', 'family', 'sisters', 'magic', 'love', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Moana', TIMESTAMP '2016-01-01 00:00:00', t_duration(1, 47), t_tags('ocean', 'island', 'journey', 'courage', 'family', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Batman', TIMESTAMP '2022-01-01 00:00:00', t_duration(2, 56), t_tags('detective', 'crime', 'gotham', 'revenge', 'justice', 'mystery'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Joker', TIMESTAMP '2019-01-01 00:00:00', t_duration(2, 2), t_tags('psychological', 'crime', 'identity', 'society', 'revenge', 'drama'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Mad Max: Fury Road', TIMESTAMP '2015-01-01 00:00:00', t_duration(2, 0), t_tags('desert', 'chase', 'survival', 'dystopia', 'war', 'action'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('John Wick', TIMESTAMP '2014-01-01 00:00:00', t_duration(1, 41), t_tags('assassin', 'revenge', 'crime', 'underworld', 'survival', 'action'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Mission: Impossible - Fallout', TIMESTAMP '2018-01-01 00:00:00', t_duration(2, 27), t_tags('espionage', 'conspiracy', 'mission', 'betrayal', 'survival', 'action'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Top Gun: Maverick', TIMESTAMP '2022-01-01 00:00:00', t_duration(2, 10), t_tags('aviation', 'military', 'training', 'friendship', 'legacy', 'action'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Whiplash', TIMESTAMP '2014-01-01 00:00:00', t_duration(1, 47), t_tags('music', 'ambition', 'obsession', 'perfectionism', 'competition', 'drama'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('La La Land', TIMESTAMP '2016-01-01 00:00:00', t_duration(2, 8), t_tags('music', 'romance', 'dreams', 'ambition', 'love', 'drama'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Social Network', TIMESTAMP '2010-01-01 00:00:00', t_duration(2, 0), t_tags('technology', 'ambition', 'friendship', 'betrayal', 'business', 'drama'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Imitation Game', TIMESTAMP '2014-01-01 00:00:00', t_duration(1, 54), t_tags('cryptography', 'war', 'mathematics', 'history', 'identity', 'drama'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Prestige', TIMESTAMP '2006-01-01 00:00:00', t_duration(2, 10), t_tags('magic', 'rivalry', 'obsession', 'illusion', 'mystery', 'revenge'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Shutter Island', TIMESTAMP '2010-01-01 00:00:00', t_duration(2, 18), t_tags('psychological', 'investigation', 'island', 'memory', 'mystery', 'identity'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Gone Girl', TIMESTAMP '2014-01-01 00:00:00', t_duration(2, 29), t_tags('marriage', 'disappearance', 'deception', 'crime', 'mystery', 'psychological'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('A Quiet Place', TIMESTAMP '2018-01-01 00:00:00', t_duration(1, 30), t_tags('monsters', 'silence', 'family', 'survival', 'fear', 'horror'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Get Out', TIMESTAMP '2017-01-01 00:00:00', t_duration(1, 44), t_tags('secrets', 'psychological', 'society', 'identity', 'mystery', 'horror'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Conjuring', TIMESTAMP '2013-01-01 00:00:00', t_duration(1, 52), t_tags('haunting', 'paranormal', 'family', 'investigation', 'fear', 'horror'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Scream', TIMESTAMP '1996-01-01 00:00:00', t_duration(1, 51), t_tags('slasher', 'mystery', 'masked-killer', 'secrets', 'survival', 'horror'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Truman Show', TIMESTAMP '1998-01-01 00:00:00', t_duration(1, 43), t_tags('reality', 'television', 'freedom', 'identity', 'secrets', 'comedy'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Groundhog Day', TIMESTAMP '1993-01-01 00:00:00', t_duration(1, 41), t_tags('time-loop', 'small-town', 'self-improvement', 'love', 'repetition', 'comedy'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Wolf of Wall Street', TIMESTAMP '2013-01-01 00:00:00', t_duration(3, 0), t_tags('finance', 'fraud', 'wealth', 'ambition', 'crime', 'biography'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Catch Me If You Can', TIMESTAMP '2002-01-01 00:00:00', t_duration(2, 21), t_tags('con-artist', 'fraud', 'investigation', 'identity', 'family', 'biography'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Green Mile', TIMESTAMP '1999-01-01 00:00:00', t_duration(3, 9), t_tags('prison', 'justice', 'supernatural', 'compassion', 'friendship', 'drama'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Saving Private Ryan', TIMESTAMP '1998-01-01 00:00:00', t_duration(2, 49), t_tags('world-war-two', 'soldiers', 'rescue', 'sacrifice', 'friendship', 'war'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('1917', TIMESTAMP '2019-01-01 00:00:00', t_duration(1, 59), t_tags('world-war-one', 'mission', 'soldiers', 'survival', 'sacrifice', 'war'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Oppenheimer', TIMESTAMP '2023-01-01 00:00:00', t_duration(3, 0), t_tags('physics', 'nuclear-weapons', 'politics', 'history', 'ambition', 'biography'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Everything Everywhere All at Once', TIMESTAMP '2022-01-01 00:00:00', t_duration(2, 19), t_tags('multiverse', 'family', 'identity', 'absurdism', 'time-travel', 'science'), t_languages('English', 'Mandarin'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Blade Runner 2049', TIMESTAMP '2017-01-01 00:00:00', t_duration(2, 44), t_tags('artificial-intelligence', 'identity', 'memory', 'future', 'reality', 'science'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Arrival', TIMESTAMP '2016-01-01 00:00:00', t_duration(1, 56), t_tags('aliens', 'language', 'time-travel', 'communication', 'memory', 'science'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Terminator', TIMESTAMP '1984-01-01 00:00:00', t_duration(1, 47), t_tags('artificial-intelligence', 'robots', 'time-travel', 'future', 'survival', 'action'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Back to the Future', TIMESTAMP '1985-01-01 00:00:00', t_duration(1, 56), t_tags('time-travel', 'family', 'friendship', 'future', 'adventure', 'comedy'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Pirates of the Caribbean: The Curse of the Black Pearl', TIMESTAMP '2003-01-01 00:00:00', t_duration(2, 23), t_tags('pirates', 'treasure', 'adventure', 'curse', 'friendship', 'fantasy'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Hunger Games', TIMESTAMP '2012-01-01 00:00:00', t_duration(2, 22), t_tags('survival', 'rebellion', 'competition', 'dystopia', 'justice', 'action'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Princess Bride', TIMESTAMP '1987-01-01 00:00:00', t_duration(1, 38), t_tags('adventure', 'love', 'friendship', 'revenge', 'fairy-tale', 'fantasy'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Martian', TIMESTAMP '2015-01-01 00:00:00', t_duration(2, 24), t_tags('space', 'survival', 'science', 'teamwork', 'isolation', 'adventure'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Thing', TIMESTAMP '1982-01-01 00:00:00', t_duration(1, 49), t_tags('isolation', 'paranoia', 'survival', 'identity', 'mystery', 'horror'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Notebook', TIMESTAMP '2004-01-01 00:00:00', t_duration(2, 3), t_tags('love', 'memory', 'family', 'romance', 'separation', 'drama'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('Pride and Prejudice', TIMESTAMP '2005-01-01 00:00:00', t_duration(2, 9), t_tags('love', 'family', 'social-class', 'romance', 'misunderstanding', 'drama'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Hangover', TIMESTAMP '2009-01-01 00:00:00', t_duration(1, 40), t_tags('friendship', 'wedding', 'memory', 'chaos', 'comedy', 'adventure'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Devil Wears Prada', TIMESTAMP '2006-01-01 00:00:00', t_duration(1, 49), t_tags('fashion', 'ambition', 'career', 'friendship', 'identity', 'comedy'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Exorcist', TIMESTAMP '1973-01-01 00:00:00', t_duration(2, 2), t_tags('paranormal', 'possession', 'faith', 'fear', 'family', 'horror'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Sixth Sense', TIMESTAMP '1999-01-01 00:00:00', t_duration(1, 47), t_tags('ghosts', 'secrets', 'psychological', 'memory', 'mystery', 'supernatural'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Mummy', TIMESTAMP '1999-01-01 00:00:00', t_duration(2, 4), t_tags('ancient-egypt', 'treasure', 'adventure', 'curse', 'mystery', 'action'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Lego Movie', TIMESTAMP '2014-01-01 00:00:00', t_duration(1, 40), t_tags('creativity', 'friendship', 'identity', 'teamwork', 'comedy', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('How to Train Your Dragon', TIMESTAMP '2010-01-01 00:00:00', t_duration(1, 38), t_tags('dragons', 'friendship', 'family', 'courage', 'adventure', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Incredibles 2', TIMESTAMP '2018-01-01 00:00:00', t_duration(1, 58), t_tags('superheroes', 'family', 'identity', 'teamwork', 'secrets', 'animation'), t_languages('English'));
INSERT INTO movie (title, release_date, duration, tags, languages) VALUES ('The Iron Giant', TIMESTAMP '1999-01-01 00:00:00', t_duration(1, 26), t_tags('robots', 'friendship', 'identity', 'sacrifice', 'family', 'animation'), t_languages('English'));

INSERT INTO movie_genre (movie_id, genre_id)
SELECT m.movie_id, g.genre_id
FROM (
         SELECT movie_id, ROW_NUMBER() OVER (ORDER BY movie_id) rn
         FROM movie
     ) m
         JOIN (
    SELECT genre_id, ROW_NUMBER() OVER (ORDER BY genre_id) rn
    FROM genre
) g ON g.rn = MOD(m.rn - 1, 12) + 1;

INSERT INTO movie_genre (movie_id, genre_id)
SELECT m.movie_id, g.genre_id
FROM (
         SELECT movie_id, ROW_NUMBER() OVER (ORDER BY movie_id) rn
         FROM movie
     ) m
         JOIN (
    SELECT genre_id, ROW_NUMBER() OVER (ORDER BY genre_id) rn
    FROM genre
) g ON g.rn = MOD(m.rn + 3, 12) + 1;

INSERT INTO movie_actor (movie_id, actor_id)
SELECT m.movie_id, a.actor_id
FROM (
         SELECT movie_id, ROW_NUMBER() OVER (ORDER BY movie_id) rn
         FROM movie
     ) m
         JOIN (
    SELECT actor_id, ROW_NUMBER() OVER (ORDER BY actor_id) rn
    FROM actor
) a ON a.rn = MOD(m.rn - 1, 40) + 1;

INSERT INTO movie_actor (movie_id, actor_id)
SELECT m.movie_id, a.actor_id
FROM (
         SELECT movie_id, ROW_NUMBER() OVER (ORDER BY movie_id) rn
         FROM movie
     ) m
         JOIN (
    SELECT actor_id, ROW_NUMBER() OVER (ORDER BY actor_id) rn
    FROM actor
) a ON a.rn = MOD(m.rn + 6, 40) + 1;

-- 3. SEATS

BEGIN
    FOR a IN (SELECT auditorium_id FROM auditorium ORDER BY auditorium_id) LOOP
            FOR r IN 1..6 LOOP
                    FOR s IN 1..10 LOOP
                            INSERT INTO seat (auditorium_id, row_number, seat_number)
                            VALUES (a.auditorium_id, r, s);
                        END LOOP;
                END LOOP;
        END LOOP;
END;
/

-- 4. SCREENINGS + ADVERTISEMENTS

DECLARE
    v_movie_id movie.movie_id%TYPE;
    v_minutes NUMBER;
    v_screening_id screening.screening_id%TYPE;
    v_start TIMESTAMP;
    v_counter NUMBER := 0;
    v_movie_count NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_movie_count FROM movie;

    FOR d IN 0..6 LOOP
            FOR a IN (SELECT auditorium_id FROM auditorium ORDER BY auditorium_id) LOOP
                    FOR slot IN 1..3 LOOP
                            v_counter := v_counter + 1;

                            SELECT movie_id, (duration).minutes
                            INTO v_movie_id, v_minutes
                            FROM (
                                     SELECT movie_id, duration,
                                            ROW_NUMBER() OVER (ORDER BY movie_id) rn
                                     FROM movie
                                 )
                            WHERE rn = MOD(v_counter - 1, v_movie_count) + 1;

                            v_start := TIMESTAMP '2026-10-20 00:00:00'
                                + NUMTODSINTERVAL(d, 'DAY')
                                + NUMTODSINTERVAL(
                                               CASE slot
                                                   WHEN 1 THEN 10 * 60
                                                   WHEN 2 THEN 14 * 60
                                                   ELSE 18 * 60
                                                   END,
                                               'MINUTE'
                                  );

                            INSERT INTO screening (
                                movie_id, auditorium_id, start_time, end_time, price
                            )
                            VALUES (
                                       v_movie_id,
                                       a.auditorium_id,
                                       v_start,
                                       v_start + NUMTODSINTERVAL(v_minutes, 'MINUTE'),
                                       CASE
                                           WHEN a.auditorium_id = (SELECT MIN(auditorium_id) FROM auditorium)
                                               THEN 8.50
                                           ELSE 10.00
                                           END
                                   )
                            RETURNING screening_id INTO v_screening_id;

                            INSERT INTO screening_advertisement (screening_id, advertisement_id, display_order)
                            SELECT v_screening_id, advertisement_id,
                                   ROW_NUMBER() OVER (ORDER BY advertisement_id)
                            FROM advertisement
                            WHERE advertisement_id IN (
                                SELECT advertisement_id
                                FROM (
                                         SELECT advertisement_id,
                                                ROW_NUMBER() OVER (ORDER BY advertisement_id) rn
                                         FROM advertisement
                                     )
                                WHERE rn IN (
                                             MOD(v_counter - 1, 8) + 1,
                                             MOD(v_counter + 1, 8) + 1,
                                             MOD(v_counter + 3, 8) + 1
                                    )
                            );
                        END LOOP;
                END LOOP;
        END LOOP;
END;
/

-- 5. RESERVATIONS, RESERVED SEATS, TICKETS, PAYMENTS

DECLARE
    v_customer_id customer.customer_id%TYPE;
    v_seat_id seat.seat_id%TYPE;
    v_reservation_id reservation.reservation_id%TYPE;
    v_reserved_seat_id reserved_seat.reserved_seat_id%TYPE;
    v_ticket_type_id ticket_type.ticket_type_id%TYPE;
    v_status reservation.status%TYPE;
    v_payment_status payment.status%TYPE;
    v_count NUMBER := 0;
    v_customer_count NUMBER;
    v_ticket_type_count NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_customer_count FROM customer;
    SELECT COUNT(*) INTO v_ticket_type_count FROM ticket_type;

    IF v_customer_count = 0 OR v_ticket_type_count = 0 THEN
        RAISE_APPLICATION_ERROR(-20100, 'Customers or ticket types are missing - cannot create reservations.');
    END IF;

    FOR sc IN (
        SELECT screening_id, auditorium_id, price
        FROM screening
        ORDER BY screening_id
        ) LOOP
            v_count := v_count + 1;

            SELECT customer_id
            INTO v_customer_id
            FROM (
                     SELECT customer_id,
                            ROW_NUMBER() OVER (ORDER BY customer_id) rn
                     FROM customer
                 )
            WHERE rn = MOD(v_count - 1, v_customer_count) + 1;

            v_status := CASE
                            WHEN MOD(v_count, 10) = 0 THEN 'CANCELLED'
                            WHEN MOD(v_count, 7) = 0 THEN 'CREATED'
                            ELSE 'CONFIRMED'
                END;

            INSERT INTO reservation (customer_id, screening_id, reservation_date, status)
            VALUES (
                       v_customer_id,
                       sc.screening_id,
                       SYSTIMESTAMP - NUMTODSINTERVAL(MOD(v_count, 20), 'DAY'),
                       v_status
                   )
            RETURNING reservation_id INTO v_reservation_id;

            IF v_status = 'CONFIRMED' THEN
                SELECT seat_id
                INTO v_seat_id
                FROM (
                         SELECT seat_id,
                                ROW_NUMBER() OVER (ORDER BY seat_id) rn
                         FROM seat
                         WHERE auditorium_id = sc.auditorium_id
                     )
                WHERE rn = MOD(v_count - 1, 60) + 1;

                INSERT INTO reserved_seat (reservation_id, screening_id, seat_id)
                VALUES (v_reservation_id, sc.screening_id, v_seat_id)
                RETURNING reserved_seat_id INTO v_reserved_seat_id;

                SELECT ticket_type_id
                INTO v_ticket_type_id
                FROM (
                         SELECT ticket_type_id,
                                ROW_NUMBER() OVER (ORDER BY ticket_type_id) rn
                         FROM ticket_type
                     )
                WHERE rn = MOD(v_count - 1, v_ticket_type_count) + 1;

                INSERT INTO ticket (reserved_seat_id, ticket_type_id, price, sale_date)
                SELECT v_reserved_seat_id,
                       tt.ticket_type_id,
                       ROUND(sc.price * (1 - tt.discount_percent / 100), 2),
                       SYSTIMESTAMP - NUMTODSINTERVAL(MOD(v_count, 15), 'DAY')
                FROM ticket_type tt
                WHERE tt.ticket_type_id = v_ticket_type_id;
            END IF;

            v_payment_status := CASE
                                    WHEN v_status = 'CANCELLED' THEN 'REFUNDED'
                                    WHEN v_status = 'CREATED' THEN 'PENDING'
                                    WHEN MOD(v_count, 11) = 0 THEN 'FAILED'
                                    ELSE 'PAID'
                END;

            INSERT INTO payment (reservation_id, amount, payment_date, status)
            VALUES (
                       v_reservation_id,
                       CASE WHEN v_status = 'CONFIRMED' THEN sc.price ELSE 0 END,
                       SYSTIMESTAMP - NUMTODSINTERVAL(MOD(v_count, 15), 'DAY'),
                       v_payment_status
                   );
        END LOOP;
END;
/

-- 6. REVIEWS

DECLARE
    v_rating NUMBER;
    v_count NUMBER := 0;
BEGIN
    FOR m IN (SELECT movie_id FROM movie ORDER BY movie_id) LOOP
            FOR c IN (
                SELECT customer_id
                FROM (
                         SELECT customer_id,
                                ROW_NUMBER() OVER (ORDER BY customer_id) rn
                         FROM customer
                     )
                WHERE rn <= 5
                ORDER BY customer_id
                ) LOOP
                    v_count := v_count + 1;
                    v_rating := MOD(v_count * 7, 5) + 1;

                    INSERT INTO review (movie_id, customer_id, rating, review_date)
                    VALUES (
                               m.movie_id,
                               c.customer_id,
                               v_rating,
                               SYSTIMESTAMP - NUMTODSINTERVAL(MOD(v_count, 180), 'DAY')
                           );
                END LOOP;
        END LOOP;
END;
/

COMMIT;

-- 7. VERIFICATION

SELECT 'GENRES' AS table_name, COUNT(*) AS row_count FROM genre
UNION ALL
SELECT 'ACTORS', COUNT(*) FROM actor
UNION ALL
SELECT 'CUSTOMERS', COUNT(*) FROM customer
UNION ALL
SELECT 'MOVIES', COUNT(*) FROM movie
UNION ALL
SELECT 'MOVIE_GENRE', COUNT(*) FROM movie_genre
UNION ALL
SELECT 'MOVIE_ACTOR', COUNT(*) FROM movie_actor
UNION ALL
SELECT 'AUDITORIUMS', COUNT(*) FROM auditorium
UNION ALL
SELECT 'SEATS', COUNT(*) FROM seat
UNION ALL
SELECT 'SCREENINGS', COUNT(*) FROM screening
UNION ALL
SELECT 'RESERVATIONS', COUNT(*) FROM reservation
UNION ALL
SELECT 'RESERVED_SEATS', COUNT(*) FROM reserved_seat
UNION ALL
SELECT 'TICKETS', COUNT(*) FROM ticket
UNION ALL
SELECT 'PAYMENTS', COUNT(*) FROM payment
UNION ALL
SELECT 'REVIEWS', COUNT(*) FROM review
UNION ALL
SELECT 'SCREENING_ADVERTISEMENTS', COUNT(*) FROM screening_advertisement
ORDER BY table_name;

SELECT
    m.movie_id,
    m.title,
    m.release_date,
    m.duration.to_text() AS duration,
    m.tags
FROM movie m
<<<<<<< HEAD
ORDER BY m.title;


DECLARE
    v_rating NUMBER;
    v_count NUMBER := 0;
BEGIN
    FOR m IN (SELECT movie_id FROM movie ORDER BY movie_id) LOOP
            FOR c IN (
                SELECT customer_id
                FROM (
                         SELECT customer_id,
                                ROW_NUMBER() OVER (ORDER BY customer_id) rn
                         FROM customer
                     )
                WHERE rn <= 5
                ORDER BY customer_id
                ) LOOP
                    v_count := v_count + 1;
                    v_rating := MOD(v_count * 7, 5) + 1;

                    INSERT INTO review (movie_id, customer_id, rating, review_date)
                    VALUES (
                               m.movie_id,
                               c.customer_id,
                               v_rating,
                               SYSTIMESTAMP - NUMTODSINTERVAL(MOD(v_count, 180), 'DAY')
                           );
                END LOOP;
        END LOOP;
END;
/

COMMIT;

SELECT 'GENRES' AS table_name, COUNT(*) AS row_count FROM genre
UNION ALL
SELECT 'ACTORS', COUNT(*) FROM actor
UNION ALL
SELECT 'CUSTOMERS', COUNT(*) FROM customer
UNION ALL
SELECT 'MOVIES', COUNT(*) FROM movie
UNION ALL
SELECT 'MOVIE_GENRE', COUNT(*) FROM movie_genre
UNION ALL
SELECT 'MOVIE_ACTOR', COUNT(*) FROM movie_actor
UNION ALL
SELECT 'AUDITORIUMS', COUNT(*) FROM auditorium
UNION ALL
SELECT 'SEATS', COUNT(*) FROM seat
UNION ALL
SELECT 'SCREENINGS', COUNT(*) FROM screening
UNION ALL
SELECT 'RESERVATIONS', COUNT(*) FROM reservation
UNION ALL
SELECT 'RESERVED_SEATS', COUNT(*) FROM reserved_seat
UNION ALL
SELECT 'TICKETS', COUNT(*) FROM ticket
UNION ALL
SELECT 'PAYMENTS', COUNT(*) FROM payment
UNION ALL
SELECT 'REVIEWS', COUNT(*) FROM review
UNION ALL
SELECT 'SCREENING_ADVERTISEMENTS', COUNT(*) FROM screening_advertisement
ORDER BY table_name;

SELECT
    m.movie_id,
    m.title,
    m.release_date,
    m.duration.to_text() AS duration,
    m.tags
FROM movie m
ORDER BY m.title;
=======
ORDER BY m.title;
>>>>>>> 961aafdd6369a6a120c49cee75431faa014f2708
