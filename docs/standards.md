# Visual and interaction checklist

A concise standard for Obiter surfaces built with `@obiter/ui`. It is a design
target and review aid, not a claim of automated WCAG conformance.

## Hierarchy and focus

- The document is the focus from opening through export. Keep it large,
  legible and immediately visible in place; do not replace it with a dashboard
  or success card.
- Put file details and competing actions behind or below the document, not
  ahead of the copy.
- Use one obvious primary action per state. Secondary actions stay quiet and
  available on demand.
- Always make the version clear: original version, redacted preview, exported
  copy and authorisation state must be visible.
- Review directly on the page with contextual controls at the document edge.
- Filters, technical details and audit history belong in an on-demand panel.

## Workflow and safety

- Opening leads to redaction in one click; export is one gated step from a
  completed review.
- Preserve review gates. Never allow export with undecided items or a missing
  whole-document check.
- Never claim an all-clear. Warnings say detection finds candidates, not every
  sensitive item, and that detection is not a disclosure decision.
- Never mount an original document in a finished, shared or presentation view
  unless comparison is explicitly authorised and selected. Prefer
  `canCompare={false}` and pass no original node for shared views.
- Compare original left and redacted right only for authorised reviewers, with
  linked scroll, shared zoom, clear labels and stable reading position.
- Use a single-document toggle when space is tight; default to the redacted
  copy unless the reviewer is explicitly reviewing the original.
- Preserve safety warnings about original text visibility and schedule
  handling.

## States and language

- Provide distinct, calm states for opening, loading, failed detection,
  unsupported files, empty review, review complete and exported copy.
- Explain what is happening in loading states and what remains unchanged in
  failures.
- Use clear UK English. Avoid model jargon such as “spans”; name the category
  or item. No unexplained badges, decorative gradients, excessive cards or
  nested menus.
- Use quiet confirmation for completion. Show saving, audit details and another
  version as secondary actions.

## Accessibility and performance

- Meet WCAG 2.2 AA as a target: contrast, visible focus, keyboard-only flow,
  screen-reader labels and logical focus order.
- Do not rely on colour alone. Pair tone with text and border pattern or shape.
- Support touch targets (44px on coarse pointers), 200% zoom and narrow widths
  without page-level horizontal overflow.
- Respect `prefers-reduced-motion`; eliminate non-essential animation.
- Keep interactions immediate. Prefer small tree-shakable imports and
  self-hosted Latin font subsets.
- Verify with automated checks, keyboard walkthroughs and visual inspection;
  automated checks alone do not establish conformance.
