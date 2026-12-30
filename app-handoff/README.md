# Elowalls mobile handoff

Website revision: 44e0fd0ee8f0d0b15ba85c036cdb95240dcf7ca9

This is a portable snapshot of the website’s implemented API, with export-only schemas added for models that had no shared Zod definitions. No app code, deployment credentials or live customer records are included.

1. Start with [APP-STACK](APP-STACK.md), [environment access](environments.md) and [backend gaps](backend-todo.md). Staging hostname and Figma inputs need owner confirmation.
2. Generate a client from [OpenAPI](api/openapi.json). See [endpoint examples](api/API-GUIDE.md) and [authentication](api/auth.md). The 26 v1 operations include three dashboard-only operations. Five more describe Better Auth visitor flows outside v1. Never expose dashboard tools in the app.
3. Copy shared/schemas into the app with Zod 4 installed (verified with 4.6.7). mobile-contracts.ts describes response data and accepted client events. catalog.ts handles query parsing. errors.ts has the error envelope. entitlements.ts models domain dates, not a live endpoint.
4. Review [image delivery](content/images.md), [links](deep-links.md), [configuration](config/remote-config.md), [analytics](analytics/events.md), [access](monetization/model.md) and [ads](monetization/ads-config.md). See design/tokens.json, design/tokens.ts and [brand notes](design/brand/README.md).

## Refresh in the website repository

Use the repository Node and pnpm versions with installed dependencies. From a reviewed checkout run **pnpm handoff:export**. This reads the current Git HEAD, copies and stamps the schemas, combines the two catalogue helpers, and rewrites tokens, OpenAPI and API-GUIDE. It does not connect to production. The generated inventory checks v1 route methods, not every handler’s semantics.

For changes, review packages/shared/scripts/handoff.mts, packages/shared/src/mobile-contracts.ts, the actual route handlers and scripts/handoff/seed.json (reduced synthetic fixtures). Update models and examples at source, never edit generated output. Review hand-written guides and wordmark separately. Validate the spec with a 3.1 parser, generate consumer types, compile each schema in a clean Zod-only workspace and scan all files for secrets. Copy the whole folder to the app team. Do not retrieve the future online spec until it is deployed.
