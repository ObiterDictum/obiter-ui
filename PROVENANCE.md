# Provenance and licensing

`@obiter/ui` is a standalone presentation package derived from Obiter interface
work. It keeps the Obiter visual language while removing monorepo-only
dependencies so web, desktop and redaction surfaces can consume one small
package.

## Origin

- Design tokens, CSS variables, React primitives and domain components are
  original or adapted Obiter interface work, licensed under the Elastic License
  2.0 (`LICENSE`).
- Icons: the path data and React wrappers are generated from Phosphor Icons
  (`@phosphor-icons/react`), MIT licence, copyright Phosphor Icons. The full
  notice is in `THIRD_PARTY_NOTICES.md`.
- Fonts: Inter and IBM Plex Mono are consumed through the published
  `@fontsource-variable/inter` and `@fontsource/ibm-plex-mono` packages (SIL
  Open Font Licence 1.1). See `src/foundation/fonts/LICENSE.md`.
- Brand assets: `src/foundation/brand/obiter-mark.svg`, `favicon.svg`,
  `obiter-wordmark.svg`, the logo raster ladder and `redact-icon.png` are
  included for use in Obiter interfaces. The Elastic License 2.0 does not grant
  any rights to the Obiter name or logo.
- Integration marks: service logos are CC0 1.0 data from Simple Icons, used
  only to identify the relevant services. Each mark remains the trademark of
  its owner; see the header in
  `src/react/domains/settings/integrations/integration-marks.ts`.

## Modifications

Components are presentation-only: network, authentication, storage, routing,
queries, persistence, detection engines and legal decision logic were removed
or replaced with controlled props and callbacks. Tailwind utility classes were
rewritten as plain CSS on `--obiter-*` tokens.

## Fixtures

All catalogue and test data is synthetic and invented: names, organisations,
matters, documents, emails, addresses, legal citations and documents use
clearly fictional values, including `.example` hosts and example email
addresses. No real client data, document text, judgment text or credentials are
included.

## Licence boundary

The package as a whole is source-available under the Elastic License 2.0. Third
party components remain under their own licences as listed in
`THIRD_PARTY_NOTICES.md`. The Elastic License 2.0 does not grant rights to the
Obiter name or logo.
