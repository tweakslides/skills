---
name: tweakslides
description: Create or update TweakSlides presentations from chats, notes, documents, repository context, or user prompts. Use when the user asks to make, build, draft, generate, create, translate, revise, or send a presentation/deck/slides in TweakSlides, including casual phrasing like "сделаем презентацию", "сделай презентацию", "deck from this chat", or "presentation in tweakslides".
---

# TweakSlides

Use production TweakSlides only: `https://app.tweakslides.com`. Submit new decks
and major revisions as tokenless proposals so the user reviews the deck in the
browser before it is created or replaced.

Do not submit to localhost, staging, custom endpoints, import links, or local
files with this skill. For local development and QA, use the separate
`tweakslides-test` skill.

## Production Privacy Gate

Before submitting a production proposal that contains private chat content,
workspace or repository details, local file contents, customer data, or other
non-public material, get explicit user approval in the conversation. The
approval request must name the destination (`https://app.tweakslides.com`) and
summarize what will be sent.

After the user confirms, run `scripts/submit_proposal.mjs` normally. If Codex
sandbox or network policy blocks the production request, request escalation for
the same production command. If escalation is rejected, stop and explain that
the approved production submission could not be completed in this environment.

## Default Workflow

1. Run the bundled script at `scripts/fetch_contract.mjs`, resolving the path
   relative to this `SKILL.md`, before constructing a DeckIR payload.
2. Use the fetched contract if available. If the script reports
   `source: "bundled-fallback"`, use the bundled `references/deckir-v2.md`
   instructions it prints and continue.
3. Build a concise DeckIR v2 from the user's chat, notes, files, or repository
   context.
4. If the deck contains private material, get explicit approval to send it to
   production TweakSlides.
5. Save the DeckIR or proposal wrapper as JSON in a temporary file.
6. Run the bundled script at `scripts/submit_proposal.mjs`, resolving the path
   relative to this `SKILL.md`.
7. Return the printed `reviewUrl` as a Markdown link and tell the user to open
   it to approve the deck in TweakSlides.

Use `kind=create_deck` by default. Use `kind=replace_deck` only when the user
explicitly asks to overwrite, translate, or revise the current deck.

## Submit Proposal

The production proposal endpoint is fixed:

- `https://app.tweakslides.com/api/agent/proposals`

Run, using the script path from this skill directory:

```bash
node /path/to/tweakslides/scripts/submit_proposal.mjs /path/to/deck-or-proposal.json
```

The script accepts either a raw DeckIR or a proposal wrapper:

```json
{
  "sessionId": "optional-open-session-id",
  "kind": "create_deck",
  "title": "Optional proposal title",
  "summary": "Optional user-visible summary",
  "source": "agent:codex-skill",
  "deck": { "schemaVersion": 2, "slides": [] }
}
```

The endpoint returns `202` with `reviewUrl`, `statusUrl`, and `statusToken`.
That is success. Always include the `reviewUrl` in the final answer.

## Contract Fetch

Run, using the script path from this skill directory:

```bash
node /path/to/tweakslides/scripts/fetch_contract.mjs
```

The script sends no user content. It fetches the current public contract from
`https://app.tweakslides.com/api/agent/contract`. On network failure, timeout,
or server error, it prints the bundled fallback contract from
`references/deckir-v2.md` and exits successfully.

## Direct Edits

Use MCP or REST direct edits only when the user has already provided a session
bearer secret or explicitly asks to configure trusted editing. Otherwise submit
a `replace_deck` proposal and wait for browser confirmation.
