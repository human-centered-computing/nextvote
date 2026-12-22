# NextVote surveys

The standalone service stores polls, the eligible-participant snapshot, and ballots in its private SQLite volume (`/data/polls.sqlite`; `NEXTVOTE_POLL_DATABASE` overrides the path). The existing attachment service and registry are unchanged.

## Reviewed audience directory

Provision a private, read-only registry for the authenticated tenant. Do not commit it or build it into the container image. Use only the reviewed institutional directory, not values supplied by browsers. At present the adapter reads this file; it does not discover institutional directory data over the network.

```json
{
  "tenant": "example-test-tenant",
  "people": [
    {"id":"person-1","subject":"synthetic-nextid-subject-1","label":"Test Person","allowedCreatorSubjects":["synthetic-organizer-subject"]}
  ],
  "groups": [
    {"id":"group-1","label":"Test Group","personIds":["person-1"],"allowedCreatorSubjects":["synthetic-organizer-subject"]}
  ]
}
```

`subject` is the exact NextID subject obtained from the organization's authenticated identity directory, distinct from the selection ID. Permissions are explicit per person/group. A creator with access to a group does not automatically get directory search access to the group's individual members. The API resolves selected IDs itself, rejecting unknown or unauthorized IDs. Search requires at least two letters/digits, returns at most 20 authorized matching labels, and cannot list the whole directory. Changes to group membership affect only newly created polls.

With the existing identity and attachment settings already configured, mount a reviewed registry using the optional Compose override:

```sh
NEXTVOTE_POLL_AUDIENCE_FILE=/private/path/poll-audience.json \
  docker compose -f compose.localhost.yaml -f compose.polls.localhost.yaml up -d --build nextvote
```

Without a valid registry, creating polls and searching the audience fail closed; existing polls continue to work for their verified participants and organizers. Keep the SQLite volume and its backups restricted: local storage contains private voter subjects and their individual ballots.

## Workflow

Search uses `GET /api/nextvote/poll-audience?query=...`. Create with `POST /api/nextvote/polls`, a title, question, two or more option labels, and one or more person/group selections. The optional `Idempotency-Key` header allows safe creation retries by the same tenant and owner for the same normalized request; a changed request with the same key returns a conflict. Directory search and creation require `nextvote.view` and `nextvote.create`. Participants with `nextvote.view` can vote once; submitting the same option twice is idempotent. Only an organizer with `nextvote.update` can close a poll. Only the organizer may fetch `GET /api/nextvote/polls/{id}/handoff` after closure; the summary contains poll metadata and aggregate counts, not individual ballots, member identities, or callback URLs. In small groups, aggregate results may still reveal someone's choice through inference. A handoff summary is not an approval or signature; those are separate NextApproval actions.

The closed poll owner with `nextvote.update` can set a future UTC timestamp or clear it with `PUT /api/nextvote/polls/{id}/publication-plan` and `{"publishAt": "..."}` or `{"publishAt": null}`. This stores only a draft plan, visible to the owner. It never publishes the results or alters the immutable handoff summary.
