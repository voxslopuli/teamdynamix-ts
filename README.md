# teamdynamix-ts

[![CI](https://github.com/voxslopuli/teamdynamix-ts/actions/workflows/ci.yml/badge.svg)](https://github.com/voxslopuli/teamdynamix-ts/actions/workflows/ci.yml)
[![codecov](https://codecov.io/gh/voxslopuli/teamdynamix-ts/graph/badge.svg?token=TbW25stfHD)](https://codecov.io/gh/voxslopuli/teamdynamix-ts)
[![npm](https://img.shields.io/npm/v/%40voxslopuli%2Fteamdynamix-ts)](https://www.npmjs.com/package/@voxslopuli/teamdynamix-ts)

**Type-safe TeamDynamix Web API client for Node.js** — auto-generated reads, curated mutations, runtime validation, and auth helpers.

```bash
npm install @voxslopuli/teamdynamix-ts
```

```ts
import { createTeamDynamixClient, loginWithPassword } from '@voxslopuli/teamdynamix-ts';

const { client } = await createTeamDynamixClient({
  tenant: 'mytenant',
  tokenProvider: loginWithPassword({
    tenant: 'mytenant',
    username: process.env.TD_USERNAME!,
    password: process.env.TD_PASSWORD!,
  }),
});

const accounts = await client.referenceData.accounts();
```

The client exposes **every route of the live deployment OpenAPI spec** (reads **and**
writes — 574 routes), bucketed into stable domains with generated method names. Domain
result methods return the bare API payload; transport/API errors throw as
`TeamDynamixClientError`. Runtime schema validation is fail-closed by default and can be
set to `fail-open` for doc-drift tolerance.

## Full documentation

**[teamdynamix-ts.voxslopuli.org](https://teamdynamix-ts.voxslopuli.org)** — quick start, SDK domain reference, mutation signatures, error handling, and API spec.

| Page                                                                               | Contents                                                              |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| [Quick Start](https://teamdynamix-ts.self.agency/guide/quick-start)                | Install, auth (password + service account), first queries, pagination |
| [Client Config](https://teamdynamix-ts.self.agency/guide/client-config)            | Timeout, retry policy, validation modes, sandbox                      |
| [SDK Domains](https://teamdynamix-ts.voxslopuli.org/guide/sdk-domains)             | All generated methods across 11 domains (reads and writes)            |
| [SDK Mutations](https://teamdynamix-ts.voxslopuli.org/guide/sdk-mutations)         | Create, update, delete with safety gates                              |
| [Helper Functions](https://teamdynamix-ts.voxslopuli.org/guide/helper-functions)   | projection, preview, bulk insert, report runner                       |
| [Custom Attributes](https://teamdynamix-ts.voxslopuli.org/guide/custom-attributes) | Reading and writing custom fields                                     |
| [Error Handling](https://teamdynamix-ts.voxslopuli.org/guide/error-handling)       | Error codes, HTTP errors, auth errors, validation errors              |
| [API Reference](https://teamdynamix-ts.voxslopuli.org/api)                         | Interactive OpenAPI spec                                              |
| [Developer Guide](https://teamdynamix-ts.voxslopuli.org/developer)                 | Build, test, release, project structure, spec regeneration            |

## Development

```bash
pnpm install
pnpm test          # Vitest
pnpm typecheck     # tsc --noEmit
pnpm lint          # oxlint
pnpm docs:dev      # VitePress local preview
```

## Release

```bash
git tag v1.0.0
git push origin v1.0.0
```

The Release workflow builds, OIDC-authenticates with npm, and publishes with `--provenance`.
