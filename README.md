# average
project is opensource that will map your activities and give you rating base on your work and see your friends rating

## Local services

The root `compose.yaml` connects the Auth Service to a PostgreSQL container.
Start both services from the repository root with:

```bash
docker compose up --build
```

PostgreSQL data is stored in the `average-postgres-data` Docker volume. The Auth
Service waits for PostgreSQL to become healthy and applies pending Prisma
migrations before it starts. The default local database settings are `average`
for the database and user, with `average_dev_password` as the password. Set
`POSTGRES_DB`, `POSTGRES_USER`, or `POSTGRES_PASSWORD` in the root `.env` file to
change them. App settings such as OAuth credentials are read from
`Back-End/.env`.
