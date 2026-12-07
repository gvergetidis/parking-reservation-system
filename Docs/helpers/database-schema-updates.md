# Database schema updates

## Add the user role column

Run this command in the PostgreSQL database used by the application:

```sql
ALTER TABLE users
ADD COLUMN IF NOT EXISTS role VARCHAR(20) NOT NULL DEFAULT 'USER';
```

This adds the `role` column required by the `User` entity. Existing users receive
the default role `USER`.

### Using pgAdmin

1. Open pgAdmin and connect to the application's PostgreSQL database.
2. Open **Query Tool**.
3. Paste and execute the SQL command above.
4. Restart the Spring Boot application.

### Using Docker

Find the PostgreSQL container:

```powershell
docker ps
```

Connect to the database:

```powershell
docker exec -it <postgres-container-name> psql -U <username> -d <database-name>
docker exec -it ad2c8d997b81 psql -U postgres -d parking
```

Then execute the SQL command and exit with:

```sql
\q
```
To see user scema 
```
\d users
```

The command is safe to run more than once because it uses
`ADD COLUMN IF NOT EXISTS`.

## Development database quick reference

The project uses PostgreSQL with these Docker defaults:

```text
host: localhost
port: 5432
database: parking
username: postgres
password: postgres
```

Start the database and connect to it with Docker:

```powershell
docker compose up -d postgres
docker compose exec postgres psql -U postgres -d parking
```

Useful `psql` commands:

```sql
\dt                         -- list tables
\d areas                    -- show the areas table
\d parkingfacilities       -- show the facilities table
\d parkingspots             -- show the parking spots table
\d reservations             -- show the reservations table
\d users                    -- show the users table
\d+ parkingfacilities       -- show columns, indexes, and storage details
\q                          -- exit psql
```

View the current data:

```sql
SELECT * FROM areas ORDER BY id;

SELECT id, name, area_id, latitude, longitude
FROM parkingfacilities
ORDER BY id;

SELECT id, name, parkingfacility_id
FROM parkingspots
ORDER BY id;

SELECT id, username, role
FROM users
ORDER BY id;
```

Add development data:

```sql
INSERT INTO areas (id, name)
VALUES (100, 'Test Area')
RETURNING *;

INSERT INTO parkingfacilities
    (id, name, telephone, email, area_id, latitude, longitude)
VALUES
    (100, 'Test Facility', '2100000000', 'test@example.com',
     100, 37.9838, 23.7275)
RETURNING *;
```

The exact contact column names can be checked with `\d parkingfacilities`,
because `telephone` and `email` are embedded by JPA.

Delete one facility safely:

```sql
BEGIN;

-- Check what will be affected.
SELECT * FROM parkingfacilities WHERE id = 100;
SELECT * FROM parkingspots WHERE parkingfacility_id = 100;

-- Delete dependent reservations/payments first if they exist.
DELETE FROM payment
WHERE reservation_id IN (
    SELECT id FROM reservations
    WHERE parkingspot_id IN (
        SELECT id FROM parkingspots WHERE parkingfacility_id = 100
    )
);

DELETE FROM reservations
WHERE parkingspot_id IN (
    SELECT id FROM parkingspots WHERE parkingfacility_id = 100
);

DELETE FROM parkingspots WHERE parkingfacility_id = 100;
DELETE FROM parkingfacilities WHERE id = 100;

COMMIT;
-- Use ROLLBACK instead of COMMIT if the preview was not correct.
```

Delete one area and everything belonging to it:

```sql
BEGIN;

-- Replace 100 with the area id. Review these rows first.
SELECT * FROM areas WHERE id = 100;
SELECT * FROM parkingfacilities WHERE area_id = 100;

DELETE FROM payment
WHERE reservation_id IN (
    SELECT r.id
    FROM reservations r
    JOIN parkingspots s ON s.id = r.parkingspot_id
    JOIN parkingfacilities f ON f.id = s.parkingfacility_id
    WHERE f.area_id = 100
);

DELETE FROM reservations
WHERE parkingspot_id IN (
    SELECT s.id
    FROM parkingspots s
    JOIN parkingfacilities f ON f.id = s.parkingfacility_id
    WHERE f.area_id = 100
);

DELETE FROM parkingspots
WHERE parkingfacility_id IN (
    SELECT id FROM parkingfacilities WHERE area_id = 100
);

DELETE FROM parkingfacilities WHERE area_id = 100;
DELETE FROM areas WHERE id = 100;

COMMIT;
```

Delete all facilities while keeping areas:

```sql
BEGIN;
DELETE FROM payment;
DELETE FROM reservations;
DELETE FROM parkingspots;
DELETE FROM parkingfacilities;
COMMIT;
```

Delete all areas, facilities, spots, reservations, and payments:

```sql
BEGIN;
DELETE FROM payment;
DELETE FROM reservations;
DELETE FROM parkingspots;
DELETE FROM parkingfacilities;
DELETE FROM areas;
COMMIT;
```

For a complete disposable development reset, this is shorter but more
aggressive. It also resets generated IDs and must not be run against a
production database:

```sql
TRUNCATE TABLE payment, reservations, parkingspots,
    parkingfacilities, areas RESTART IDENTITY CASCADE;
```

If a delete fails because of a foreign-key constraint, inspect the table
definition with `\d <table>` and delete the dependent rows first. Always run
the `SELECT` statements before a destructive command and use a transaction so
you can choose `ROLLBACK` instead of `COMMIT`.
