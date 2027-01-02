from fastapi import APIRouter
from fastapi.responses import PlainTextResponse

router = APIRouter(tags=["providers"])


@router.get("/providers", response_class=PlainTextResponse)
def list_providers() -> str:
    return "Lists the external providers that users can connect to."


@router.post("/providers/{provider}/connect", response_class=PlainTextResponse)
def start_provider_connection(provider: str) -> str:
    return (
        f"Starts the OAuth authorization flow for {provider}; "
        "the completed endpoint will redirect the user to that provider."
    )


@router.get("/oauth/{provider}/callback", response_class=PlainTextResponse)
def provider_oauth_callback(provider: str) -> str:
    return (
        f"Handles the OAuth callback from {provider}; the completed endpoint "
        "will validate state, exchange the code, and save the provider account."
    )


@router.get("/connections", response_class=PlainTextResponse)
def list_connections() -> str:
    return "Lists the signed-in user's connected provider accounts."


@router.delete("/connections/{provider}", response_class=PlainTextResponse)
def disconnect_provider(provider: str) -> str:
    return f"Disconnects the signed-in user's {provider} account."
