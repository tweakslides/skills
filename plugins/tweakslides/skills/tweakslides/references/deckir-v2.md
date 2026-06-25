# DeckIR v2 Reference

Use DeckIR v2 as the proposal payload. Markdown remains the canonical user
artifact after TweakSlides imports the IR.

## Deck Shape

```json
{
  "schemaVersion": 2,
  "title": "Short deck title",
  "theme": "editorial",
  "palette": "default",
  "source": "agent:codex-skill",
  "slides": []
}
```

Rules:

- Use `schemaVersion: 2`.
- Use 7-10 slides for open-ended decks unless the user specifies otherwise.
- Keep slide ids stable, ASCII, and descriptive, for example `slide-problem`.
- Use only facts present in the source. Omit missing facts instead of inventing
  traction, customers, prices, funding, dates, market sizes, or claims.
- Keep titles short and bullets dense.
- Prefer simple slide types unless a richer layout clearly improves the content.
- Use `theme: "editorial"` unless the user asks for another theme.

## Common Slide Types

Lead:

```json
{ "id": "slide-title", "type": "lead", "title": "Title", "subtitle": "Optional subtitle" }
```

Bullets:

```json
{ "id": "slide-problem", "type": "bullets", "title": "Problem", "bullets": ["Point one", "Point two"] }
```

Content:

```json
{ "id": "slide-context", "type": "content", "title": "Context", "body": "Short Markdown body." }
```

Compare:

```json
{
  "id": "slide-options",
  "type": "compare",
  "title": "Options",
  "leftTitle": "Before",
  "left": ["Pain"],
  "rightTitle": "After",
  "right": ["Benefit"]
}
```

Process:

```json
{
  "id": "slide-flow",
  "type": "process",
  "title": "Workflow",
  "steps": [{ "title": "Draft", "body": "Agent creates DeckIR" }]
}
```

Metric grid:

```json
{
  "id": "slide-metrics",
  "type": "metricGrid",
  "title": "Signals",
  "metrics": [{ "value": "3x", "label": "Only if source states it" }]
}
```

Quote:

```json
{ "id": "slide-quote", "type": "quote", "quote": "Short quote", "cite": "Source" }
```

Diagram:

```json
{
  "id": "slide-system",
  "type": "diagram",
  "title": "System",
  "mermaid": "flowchart LR\n  A[Input] --> B[TweakSlides]"
}
```

Chart:

```json
{
  "id": "slide-chart",
  "type": "chart",
  "title": "Trend",
  "chart": {
    "type": "bar",
    "unit": "%",
    "labels": ["A", "B"],
    "series": [{ "name": "Value", "values": [10, 20] }]
  }
}
```

## Rich Slide Types

Use these only when they fit the source material:

- `divider`: `{ id, type, title }`
- `stat`: `{ id, type, value, caption }`
- `fitText`: `{ id, type, lines }`
- `cols`: `{ id, type, title, bullets }`
- `cards`: `{ id, type, title, cards: [{ title, body? }] }`
- `timeline`: `{ id, type, title, events: [{ title, body? }] }`
- `matrix`: `{ id, type, title, cells: [{ title, body? }] }`
- `agenda`: `{ id, type, title, items: [{ title, body? }] }`
- `tableCard`: `{ id, type, title, columns, rows }`
- `headlineList`: `{ id, type, title, bullets }`
- `closing`: `{ id, type, title, subtitle?, bullets? }`
- `evidenceStack`: `{ id, type, title, evidence: [{ title, body?, source? }] }`
- `chartSplit`: `{ id, type, title, chart, bullets }`
- `diagramSplit`: `{ id, type, title, body?, mermaid }`
- `image`, `heroImage`, `splitImage`, `coverImage`, `imageGrid`,
  `screenshotCallout`
- `svgVisual`

## Safety And Quality

- Mermaid code must not include directives like `%%{init: ...}%%`.
- SVG must be simple allowlisted SVG only: no scripts, `foreignObject`,
  animation, external URLs, data URLs, event attributes, or `javascript:`.
- Remote image URLs should be public and directly usable by a browser.
- Do not include secrets, API keys, bearer tokens, or local absolute paths in
  slide content.
- If the user asks for a translation, preserve all factual content and use
  `kind=replace_deck` only when replacing an existing deck is clearly intended.
