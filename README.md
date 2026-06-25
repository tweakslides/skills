# TweakSlides Skills

Public skills and plugin marketplace manifests for TweakSlides.

TweakSlides is a Markdown-native deck workspace for people and agents. This
repository publishes the production `tweakslides` skill only. It submits deck
proposals to `https://app.tweakslides.com` for user review and never accepts a
local or staging endpoint override.

Developer-only test skills such as `tweakslides-test` are intentionally kept out
of this public package.

## Install In Codex

Add this repository as a Codex plugin marketplace, then install the plugin:

```bash
codex plugin marketplace add tweakslides/skills
codex plugin add tweakslides@tweakslides
```

To refresh the marketplace after a new release:

```bash
codex plugin marketplace upgrade tweakslides
codex plugin add tweakslides@tweakslides
```

## Install In Claude Code

From Claude Code, add the marketplace and install the plugin:

```text
/plugin marketplace add tweakslides/skills
/plugin install tweakslides@tweakslides
```

CLI form:

```bash
claude plugin marketplace add tweakslides/skills
claude plugin install tweakslides@tweakslides
```

## Runtime Behavior

The skill fetches the current DeckIR contract from:

```text
https://app.tweakslides.com/api/agent/contract
```

If the contract endpoint is unavailable, the skill falls back to its bundled
`references/deckir-v2.md` contract. Proposal submission remains fixed to:

```text
https://app.tweakslides.com/api/agent/proposals
```

The only production runtime knobs are:

```text
TWEAKSLIDES_SUBMIT_ATTEMPTS
TWEAKSLIDES_SUBMIT_TIMEOUT_MS
```

## Repository Layout

```text
.agents/plugins/marketplace.json
.claude-plugin/marketplace.json
plugins/tweakslides/
  .codex-plugin/plugin.json
  .claude-plugin/plugin.json
  skills/tweakslides/
    SKILL.md
    agents/openai.yaml
    references/deckir-v2.md
    scripts/fetch_contract.mjs
    scripts/submit_proposal.mjs
```
