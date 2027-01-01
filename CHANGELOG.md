# Changelog

All notable changes to the LangChain tool for JavaScript and TypeScript. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the package uses [Semantic Versioning](https://semver.org/).

## [1.1.8] - 2027-01-01

- An answer about another address than the one that was asked is no result: the check ends with the error
  `unexpected_response`, and nothing is remembered. Before, its verdict was told for the address that was asked. Our
  API does not send such an answer.
- A suggested address (`did_you_mean`) may have a domain in any alphabet, such as `bücher.example`. Please update to
  1.1.8.

## [1.1.7] - 2027-01-01

- The instructions in the download now install the package from npm. No change in the code. Please update to
  1.1.7.

## [1.1.6] - 2026-12-31

- Security fixes. Please update to 1.1.6.

## [1.1.5] - 2026-12-26

- A check without an answer, or with one that cannot be read, has `can_retry` false: it may have used a credit.
- The message tells the model not to repeat such a check by itself.

## [1.1.4] - 2026-12-26

- Security fixes. Please update to 1.1.4.

## [1.1.3] - 2026-12-26

- Security fixes. Please update to 1.1.3.
- Any field but `email` and `status` can be null now, `reason` too: for a value that our API does not send.

## [1.1.2] - 2026-12-23

### Changed

- Built and tested with `@langchain/core` 1.5.6 (was 1.3.5). It still works from 1.1.8 on. This tool's code is unchanged.

## [1.1.1] - 2026-12-22

### Security

- Security fixes. Please update to 1.1.1.

### Changed

- Needs `@langchain/core` 1.1.8 or later (was 1.0.0). On an older one, first run `npm install langchain@1
  @langchain/core@1`: otherwise npm moves `@langchain/core` to its newest version and leaves `langchain` as it is.
  This tool's code is unchanged.

## [1.1.0] - 2026-12-19

### Security

- Security fixes. Please update to 1.1.0. An `EV_BASE_URL` that is set but empty or blank is now refused: unset it or
  give an endpoint.

## [1.0.0] - 2026-12-05

### Added

- `EmailValidationTool`: a `@langchain/core` `StructuredTool` (`validate_email`) that checks one address with
  `POST /v1/validate` through the official JavaScript SDK and returns the API's result (five statuses, reason, action,
  details) as JSON content plus the same result as the `ToolMessage` artifact (`content_and_artifact`).
- A description and argument schema written for the model: when to call it, what each status means, and that
  `unknown` is not `invalid` (the same words as the LangChain tool for Python).
- Error results the model can read (`status: 'error'`, a JSON `error` object with no status), also for bad arguments
  from the model; one attempt per call and no retries; `checkTimeout` (default 10 s) and `timeout` (default 15 s); the
  key from `EV_API_KEY` or `apiKey`, the endpoint from `EV_BASE_URL` or `baseUrl` (US or EU only).
