# NextVote attachment pilot

A bounded attachment backend, not a new voting engine. NextVote owns the approved information resource, organizer/participant entitlements and attachment-to-resource relationship. NextStorage owns bytes, checksum, scan state and version. Confidential service credentials never enter the browser. The backend introspects each browser access token against NextID, requires the exact tenant and NextVote audience/realm role, and reloads an institution-owned approved resource registry on every entitlement check. Secret ballots are explicitly excluded.

Routes: GET /api/nextvote/attachment-resources; GET or POST /api/nextvote/resources/{id}/revisions/{revision}/attachments; POST /api/nextvote/attachments/{id}/download. POST uploads raw PDF/PNG/JPEG bytes (10 MiB maximum), X-Filename (URI encoded), X-Request-Key (opaque unique ID). Organizer material is visible to eligible participants; response attachments are visible only to their author or current organizers. A request is blocked after closure; existing authorized downloads remain available. Removing the grant denies further access. Source checks exact storage reference and checksum, never returns physical bucket addresses.

NextConfig supplies a private resources.json file, containing explicitly approved information resources with id, revision, tenant, mode=information, title, openUntil, organizers and participants (NextID subject IDs), plus confidential Keycloak client credentials, issuer, token and introspection endpoints, allowable browser clients, tenant, NextStorage URL and a persistent single-instance SQLite volume. Empty registry means no resources. No implicit grant, production ballot, external data transfer or legacy migration. Run npm test; live NextID/ClamAV and institutional release require separate validation.


## Independent startup

NextVote's authentication and resource registry remain required. NextStorage is an
optional integration: leave `NEXTSTORAGE_URL` unset to start without it. Authorized
resource and attachment-metadata lists are still available; attaching or fetching
file contents returns `503 storage_not_configured`. No storage request or service
token is generated in this mode. A malformed configured URL still prevents startup.
`/api/nextvote/health` reports process liveness and whether the integration is
configured, not remote storage readiness.
