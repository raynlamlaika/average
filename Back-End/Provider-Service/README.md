# Provider Service

This FastAPI service owns the provider catalog and linked provider accounts.
The current routes are intentionally placeholders: they return plain text
describing their future behavior and do not perform OAuth or require login yet.

| Method and path | Purpose |
| --- | --- |
| `GET /providers` | List providers the UI can offer |
| `POST /providers/{provider}/connect` | Start the provider's OAuth authorization flow |
| `GET /oauth/{provider}/callback` | Receive the authorization code and finish OAuth |
| `GET /connections` | List the signed-in user's linked provider accounts |
| `DELETE /connections/{provider}` | Disconnect a provider account |

The providers can later include `github`, `medium`, and `42`. Each provider
needs its own OAuth client ID, client secret, callback URL, scopes, and provider
specific API handling. Do not send provider client secrets to the browser.

## Run the database and service

Every service is configured from the one root `.env` next to `compose.yaml`.
Compose maps service-specific root names to the variable names each app expects.
Auth uses the `database` Postgres container and its `average` database; this
service uses `provider-database` and its own `average_provider` database and
volume. Both database passwords are currently `rayane` for local development.
Start the backend services from the repository root:

```sh
docker compose up --build database auth-service provider-service
```

The Provider Service container runs `alembic upgrade head` before Uvicorn. It is
available on `http://localhost:8002`; API docs are at `/docs`.

To run Provider Service directly on your machine instead:

```sh
docker compose up -d provider-database
cd Back-End/Provider-Service
uv sync
uv run alembic upgrade head
uv run uvicorn app.main:app --reload --host 127.0.0.1 --port 8002
```

The Auth Service Compose configuration no longer loads `Back-End/.env`; its
runtime settings and GitHub OAuth client settings are taken from the root file.
The frontend also gets both API base URLs from the root file.

`app/database.py` creates the SQLAlchemy engine and session dependency.
`app/models.py` defines `ProviderConnection`, and `migrations/` contains the
Alembic schema migration. Use Alembic revisions for future schema changes;
avoid `create_all()` in production.

## OAuth connection flow to implement

The connect and callback routes are a provider connection flow for a user who
is already signed in to this app. They are different from using GitHub or
another provider to log the user into this app. The real flow should:

1. Require the app's access token on connect and identify the app user.
2. Create a random, one-time OAuth `state`, bind it to that user, and redirect
   to that provider's authorization URL.
3. On callback, validate and consume `state`, exchange the code on the server,
   fetch the provider account identity, and save a `ProviderConnection` row
   associated with the same app user.
4. Keep access and refresh tokens out of API responses. If the app must retain
   them, encrypt them before storage and account for expiry and revocation.

The ORM table currently stores account metadata only. The frontend should call
the connect route as a browser navigation once its OAuth redirect is in place;
it should not receive provider client secrets or raw OAuth tokens.
