# Official @wthek Extension – Zod Transformer for `http-error-kit`

**Convert Zod validation errors into structured `http-error-kit` errors — framework-free**

_Built for projects using [`http-error-kit`][http-error-kit], this utility transforms native Zod validation errors into rich, consistent `BadRequestError` responses._

> 💡 What the HEK?! Tired of parsing raw Zod errors? Let `@wthek/zod-transformer` convert them into usable, standardized errors — no framework needed.

![GitHub Workflow Status](https://img.shields.io/github/actions/workflow/status/skillnter/wthek-zod-transformer/main.yml)
[![npm version](https://img.shields.io/npm/v/%40wthek%2Fzod-transformer?color=brightgreen)](https://www.npmjs.com/package/@wthek/zod-transformer)
[![GitHub license](https://img.shields.io/github/license/skillnter/wthek-zod-transformer?color=brightgreen)](LICENSE)
[![GitHub Issues](https://img.shields.io/github/issues/Skillnter/wthek-zod-transformer)](https://github.com/Skillnter/wthek-zod-transformer/issues)
[![Codacy Badge](https://app.codacy.com/project/badge/Grade/96c169bcb80541b08b3667a5449833be)](https://app.codacy.com/gh/Skillnter/wthek-zod-transformer/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_grade)
[![Codacy Badge](https://app.codacy.com/project/badge/Coverage/96c169bcb80541b08b3667a5449833be)](https://app.codacy.com/gh/Skillnter/wthek-zod-transformer/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_coverage)
![npms.io (final)](https://img.shields.io/npms-io/maintenance-score/%40wthek/zod-transformer?color=brightgreen)
![npm](https://img.shields.io/npm/dy/%40wthek%2Fzod-transformer)
[![Bundle Size](https://img.shields.io/bundlejs/size/%40wthek%2Fzod-transformer)](https://bundlejs.com/?q=%40wthek%2Fzod-transformer)
![NPM Type Definitions](https://img.shields.io/npm/types/%40wthek%2Fzod-transformer)
[![Socket Badge](https://socket.dev/api/badge/npm/package/@wthek/zod-transformer/)](https://socket.dev/npm/package/@wthek/zod-transformer/overview/)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-121013?logo=github&logoColor=white)](https://skillnter.github.io/wthek-zod-transformer/)
[![Github Sponsors](https://img.shields.io/badge/GitHub%20Sponsors-30363D?&logo=GitHub-Sponsors&logoColor=EA4AAA)](https://github.com/sponsors/Skillnter)
[![Open Collective](https://img.shields.io/badge/Open%20Collective-3385FF?logo=open-collective&logoColor=white)](https://opencollective.com/skillnter)
[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?&logo=buy-me-a-coffee&logoColor=black)](https://www.buymeacoffee.com/skillnter)
[![Patreon](https://img.shields.io/badge/Patreon-F96854?logo=patreon&logoColor=white)](https://www.patreon.com/skillnter)
[![PayPal](https://img.shields.io/badge/PayPal-003087?logo=paypal&logoColor=fff)](https://www.paypal.me/skillnte)

## Features

- **Framework-Agnostic** – Works with any HTTP server: Express, Fastify, Hapi, Koa, NestJS, etc.
- **Every Zod build** – Zod 3, Zod 4, Zod Mini and the `zod/v3`, `zod/v4` and `zod/v4/core` subpaths, from ES modules and CommonJS.
- **Dual Conversion APIs** – Use `KitZodTransformer` (throwing) or `fromZodError` (non-throwing).
- **Preserves Zod Issues** – Keeps raw `ZodIssue[]` details attached to the error.
- **Configurable Options** – Customize the error message and HTTP status code (e.g. 422 Unprocessable Entity).
- **Formatter-Friendly** – Customize output using `KitHttpErrorConfig.configureFormatter`.
- **Composable** – Pairs seamlessly with `@wthek/*-middleware` extensions.

## Table of Content

- [Installation](#installation)
- [Usage](#usage)
- [Options](#options)
- [Supported Zod Versions](#supported-zod-versions)
- [Migrating from 1.x](#migrating-from-1x)
- [AI Agent Integration](#ai-agent-integration)
- [Explore More WTHek Extensions](#explore-more-wthek-extensions)
- [People](#people)
- [Donations](#donations)
- [License](#license)

## Installation

```console
npm install @wthek/zod-transformer http-error-kit
```

> **Peer dependencies:** install `http-error-kit` 2.x next to this package, as above. Your app and this package then share one copy of the kit, including its formatter configuration. Zod 3.22+ or 4 is a peer too; this package does not import it.

## Usage

### 1. `KitZodTransformer` (Throws)

Transforms any `ZodError` into a `KitHttpError` and throws it. If the error is not a `ZodError`, it is thrown unchanged.

```typescript
import { KitZodTransformer } from "@wthek/zod-transformer";
import { z } from "zod";

const schema = z.object({
  name: z.string(),
  age: z.number().min(18),
});

try {
  schema.parse({ name: "Hek", age: 14 }); // Fails validation
} catch (err) {
  KitZodTransformer(err); // Throws KitHttpError with status 400 and issues
}
```

### 2. `fromZodError` (Non-throwing)

Converts a `ZodError` into a `KitHttpError` instance or returns `null` if the error is not a `ZodError`.

```typescript
import { fromZodError } from "@wthek/zod-transformer";

const result = schema.safeParse(req.body);
if (!result.success) {
  throw fromZodError(result.error); // your @wthek middleware sends the 400
}
```

### With Options

```typescript
import { KitZodTransformer } from "@wthek/zod-transformer";

try {
  schema.parse(data);
} catch (err) {
  KitZodTransformer(err, {
    message: "Invalid payload provided",
    statusCode: 422, // Unprocessable Entity
  });
}
```

## Options

| Option       | Type     | Default                   | Description                                                |
| ------------ | -------- | ------------------------- | ---------------------------------------------------------- |
| `message`    | `string` | `"Zod Validation Failed"` | Custom error message for the transformed error.            |
| `statusCode` | `number` | `400`                     | Custom HTTP status code to assign to the validation error. |

## Supported Zod Versions

Zod errors are recognised by their shape (`name` is `ZodError` or `$ZodError`, and `issues` is an array), not with `instanceof`. So the transformer works whichever copy or build of Zod your app loads:

| Zod                                     | Recognised |
| :-------------------------------------- | :--------- |
| Zod 4 (`zod`, `zod/v4`)                 | Yes        |
| Zod Mini (`zod/mini`) and `zod/v4/core` | Yes        |
| Zod 3 (`zod` 3.22+, `zod/v3`)           | Yes        |
| ES modules and CommonJS builds of each  | Yes        |

The issues are passed on as Zod made them, as `details.issues`. Zod 4 includes the input value in an issue only when you ask for it with `reportInput`.

### With Express / Fastify / NestJS

Use the transformer early in your error-handling pipeline — before applying framework-specific middleware like:

- [@wthek/express-middleware][@wthek/express-middleware]
- [@wthek/fastify-middleware][@wthek/fastify-middleware]
- [@wthek/nestjs-middleware][@wthek/nestjs-middleware]

This ensures Zod validation errors are transformed into `http-error-kit` errors early, allowing WTHek or any other middleware to handle them cleanly.

### Optional: Custom Formatting with `KitHttpErrorConfig`

To define how your error responses look in production:

```typescript
import { KitHttpErrorConfig } from "http-error-kit";

KitHttpErrorConfig.configureFormatter(
  (statusCode, message, details, ...args) => ({
    code: statusCode,
    msg: message,
    extra: details,
    traceId: args[0] || "0fcb44cb-4f09-4900-8c4f-73ddd37ffe0a",
  }),
);
```

## Migrating from 1.x

- **More Zod builds are recognised.** 1.x checked `instanceof ZodError` against the copy of Zod it imported itself, so errors from Zod 3, `zod/v3` or `zod/mini` (or another copy of Zod) were not recognised and reached your error handler as unknown errors, usually a `500`. 2.0 recognises all of them.
- **Requires `http-error-kit` 2.x**, as a peer dependency.
- New exports: `isZodError()`, `ZOD_ERROR_NAMES`, and the `IZodErrorLike` type.

## AI Agent Integration

When building with AI coding assistants (Claude Code, Cursor, GitHub Copilot, Antigravity, Devin), add the following directive to your project's `.cursorrules`, `.github/copilot-instructions.md`, or system prompt:

```markdown
### Zod Validation Error Rule

- When validating input with Zod, transform validation failures into `http-error-kit` errors using `@wthek/zod-transformer`.
- For synchronous schema parsing: wrap in `try ... catch (err)` and invoke `KitZodTransformer(err)`.
- For `safeParse()` flows: if `!result.success`, convert directly with `fromZodError(result.error)`.
- Pair with `@wthek/*-middleware` to automatically serialize validation issues into structured HTTP responses.
```

## Explore More WTHek Extensions

The WTHek ecosystem continues to grow with new extensions to simplify error handling across various frameworks and libraries. Stay updated with the latest tools that integrate seamlessly with `http-error-kit`.

**Check out the official list of extensions**: [Official Extensions List](https://github.com/Skillnter/http-error-kit/wiki/Official-Extensions-List)

## People

The original author of the project is [Himanshu Bansal][skillnter]

## Donations

**This is all voluntary work**, so if you want to support my efforts you can

- [Buy Me A Coffee](https://www.buymeacoffee.com/skillnter)
- [Paypal](https://www.paypal.me/skillnte)
- [GitHub Sponsor](https://github.com/sponsors/Skillnter)
- [Patreon](https://www.patreon.com/skillnter)
- [Open Collective](https://opencollective.com/skillnter)

You can also use the following:

![BNB: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/BNB-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

![BTC: bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf](https://img.shields.io/badge/BTC-bc1p22h4nsad5d8ketyhuvf0vyva6unttxwzzqvkty5r839as0mlclgs72d3mf-brightgreen)

![ETH: 0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889](https://img.shields.io/badge/ETH-0x1D59a291391a3CE17C63D5dC50F258Dc0Ab62889-brightgreen)

## License

`@wthek/zod-transformer` project is open-sourced software licensed under the [MIT license](LICENSE) by [Himanshu Bansal][skillnter].

[skillnter]: https://github.com/Skillnter/
[http-error-kit]: https://www.npmjs.com/package/http-error-kit
[@wthek/express-middleware]: https://www.npmjs.com/package/@wthek/express-middleware
[@wthek/fastify-middleware]: https://www.npmjs.com/package/@wthek/fastify-middleware
[@wthek/nestjs-middleware]: https://www.npmjs.com/package/@wthek/nestjs-middleware
