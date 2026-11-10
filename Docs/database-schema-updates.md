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
