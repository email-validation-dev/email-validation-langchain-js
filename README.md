# email-validation.org tool for LangChain.js

`@email-validation/langchain` is a LangChain tool for JavaScript and TypeScript that lets an agent check whether an
email address can receive mail, with the [email-validation.org](https://email-validation.org/) API. One address per
call, built on the `@langchain/core` tool interface (`StructuredTool`), so it works anywhere LangChain.js tools do:
`createAgent`, a LangGraph tool node, or a chat model's `bindTools`.

The tool returns the API's result: one of five statuses (`valid`, `invalid`, `catch_all`, `unknown`, `disposable`),
the `reason`, the recommended `action` and the details (`did_you_mean`, `free_email`, `role_account`, …). Its
description tells the model when to call it, what each status means and that `unknown` is not `invalid`. When a check
does not finish (a wrong key, no credits, a timeout), the tool returns an error result instead of throwing, so the
agent goes on and can tell the user.

The guide: https://email-validation.org/docs/guides/langchain-js/

## Install

```bash
npm install @email-validation/langchain @langchain/core
```

`@langchain/core` (1.1.8 or later, below 2) is a peer dependency: your app brings it, so the tool and your agent share
one copy. Have an older one? Update it first, together with `langchain`: `npm install langchain@1 @langchain/core@1`.
npm installs the official JavaScript SDK (`@email-validation/sdk`) with the tool. Node.js 24 or later; ESM only, with
its TypeScript types.

Create an API key on the [API keys page](https://email-validation.org/app/api-keys/) (the default "Validate
addresses" permission is enough) and set it in the environment as `EV_API_KEY`, never in code.

## Quick start

```js
import { EmailValidationTool } from '@email-validation/langchain';

const tool = new EmailValidationTool(); // reads EV_API_KEY
console.log(await tool.invoke({ email: 'accepted@sandbox.email-validation.org' }));
```

This prints the result as JSON, with `"status":"valid"`. Addresses on `sandbox.email-validation.org` are free test
addresses: `<reason>@sandbox.email-validation.org` answers that reason (for example `no_mailbox@…` is `invalid`,
`timeout@…` is `unknown`), so you can try every status without spending credits.

## With an agent

```js
import { createAgent } from 'langchain';
import { EmailValidationTool } from '@email-validation/langchain';

const agent = createAgent({ model, tools: [new EmailValidationTool()] }); // model: any chat model with tool calling
await agent.invoke({ messages: [{ role: 'user', content: 'Is jane@example.com a real address?' }] });
```

`createAgent` comes from the `langchain` package and `model` from a provider package such as `@langchain/anthropic`
or `@langchain/openai`; neither is a dependency of this tool. `model.bindTools([new EmailValidationTool()])` works the
same way for your own loop.

## Options

`new EmailValidationTool(options)` takes:

| Option | Default | |
|---|---|---|
| `apiKey` | the `EV_API_KEY` environment variable | your key; missing, the tool refuses to build (`TypeError`) |
| `baseUrl` | `EV_BASE_URL`, else `https://api.email-validation.org` | `EU_BASE_URL` (`https://api-eu.email-validation.org`) for EU data residency; the same key works; set but empty or blank (`EV_BASE_URL=`), the tool refuses to build (`base_url_empty`), never the US default |
| `checkTimeout` | `10` | seconds the service may spend on a check (a whole number from 5 to 15) |
| `timeout` | `15` | seconds the tool waits for the whole answer; must be above `checkTimeout` |
| `fetch` | the global `fetch` | replaces the HTTP transport (a proxy, or a test's stub) |

The other `StructuredTool` fields (`name`, `description`, `tags`, `callbacks`, …) can be passed as well.

## Credits and privacy

Each completed check uses one credit of the account whose key the tool uses; `unknown` results, malformed addresses
and the sandbox test addresses are free. One attempt per call, no retries, no cache. The tool logs nothing, and the key
is never in a result, an error text or the tool's serialization. LangChain's own callbacks and tracers (LangSmith, if
you turn it on) receive every tool's input and output, which here include the address: to keep addresses out of
LangSmith, leave tracing off or set `LANGSMITH_HIDE_INPUTS=true` and `LANGSMITH_HIDE_OUTPUTS=true`.

## Licence

MIT: see [LICENSE](LICENSE) (copyright Email Validation LLC).
