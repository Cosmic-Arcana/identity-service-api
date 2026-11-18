# identity-service-api

## Endpoint registration rule

Every HTTP endpoint carries a decorator that registers it in route metadata (`@OAuthEndpoint(field)` for OAuth/OIDC endpoints).
Endpoint URLs are discovered from that metadata via `OAuthEndpointRegistry`, never hardcoded or duplicated in config.
A new endpoint without its registering decorator is incomplete.
