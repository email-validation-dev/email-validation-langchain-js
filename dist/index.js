import { ToolMessage } from '@langchain/core/messages';
import { StructuredTool, ToolInputParsingException, } from '@langchain/core/tools';
import { Checker } from './checker.js';
import { ARGS_SCHEMA, DESCRIPTION, INVALID_ARGUMENTS, TOOL_NAME } from './messages.js';
export { DEFAULT_BASE_URL, EU_BASE_URL, STATUSES } from '@email-validation/sdk';
export { DEFAULT_CHECK_TIMEOUT, DEFAULT_TIMEOUT, USER_AGENT } from './checker.js';
export { ARGS_SCHEMA, DESCRIPTION, TOOL_NAME } from './messages.js';
export { VERSION } from './version.js';
const json = (value) => JSON.stringify(value);
function isToolCall(arg) {
    return typeof arg === 'object' && arg !== null && arg.type === 'tool_call';
}
/** No config, or a config object (not the deprecated callbacks list or callback manager `call` also takes). */
function isPlainConfig(config) {
    return (config === undefined ||
        (typeof config === 'object' && config !== null && Object.getPrototypeOf(config) === Object.prototype));
}
/** The tool call's id, as LangChain picks it: from the call itself, else from the config (a truthy string only). */
function toolCallIdOf(arg, config) {
    const fromArg = isToolCall(arg) ? arg.id : undefined;
    if (typeof fromArg === 'string' && fromArg)
        return fromArg;
    const fromConfig = config?.toolCall?.id;
    return typeof fromConfig === 'string' && fromConfig ? fromConfig : undefined;
}
/**
 * Validates one email address with the email-validation.org API.
 *
 * The API key comes from `apiKey` or the `EV_API_KEY` environment variable, the endpoint from `baseUrl` or
 * `EV_BASE_URL` (default the US endpoint; `EU_BASE_URL` for EU data residency, the same key works). `checkTimeout`
 * (5 to 15 seconds, default 10) is the time the service may spend on a check; `timeout` (default 15) is how long the
 * tool waits for the answer. Each call is one attempt: nothing is retried.
 *
 * Output (`responseFormat: 'content_and_artifact'`): called with a tool call, a `ToolMessage` whose content is the
 * API's result as JSON text for the model and whose artifact is the same result as an object for your code; called
 * with plain arguments, the JSON text. A check that does not finish gives a JSON `error` object instead (with
 * `status: 'error'` on the `ToolMessage`) and no status.
 */
export class EmailValidationTool extends StructuredTool {
    static lc_name() {
        return 'EmailValidationTool';
    }
    name;
    description;
    schema = ARGS_SCHEMA;
    #checker;
    constructor(options = {}) {
        // the key, the endpoint and the transport stay out of `super`: LangChain keeps what it gets as `lc_kwargs`,
        // which `toJSON()` and the callbacks' serialized tool read
        const { apiKey, baseUrl, checkTimeout, timeout, fetch, name, description, returnDirect, ...fields } = options;
        super({ ...fields, responseFormat: 'content_and_artifact' });
        this.returnDirect = returnDirect ?? false;
        this.name = name ?? TOOL_NAME;
        this.description = description ?? DESCRIPTION;
        this.#checker = new Checker({ apiKey, baseUrl, checkTimeout, timeout, fetch });
    }
    /** The endpoint the tool sends checks to. */
    get baseUrl() {
        return this.#checker.baseUrl;
    }
    /**
     * LangChain's own argument check runs here, before the tool: its exception carries the arguments (an address), so
     * the model gets a fixed error result instead and nothing is sent.
     */
    // biome-ignore lint/suspicious/noExplicitAny: the base class's generic signature, passed through unchanged
    async call(arg, configArg, tags) {
        try {
            // a tool call given to the deprecated `call` directly: hand its id on as `invoke` does, so `_call` sees it
            if (isToolCall(arg) && isPlainConfig(configArg) && !toolCallIdOf(undefined, configArg)) {
                return await super.call(arg.args, { ...configArg, toolCall: arg }, tags);
            }
            return await super.call(arg, configArg, tags);
        }
        catch (error) {
            if (!(error instanceof ToolInputParsingException))
                throw error;
            return this.#errorOutput(INVALID_ARGUMENTS, toolCallIdOf(arg, configArg))[0];
        }
    }
    async _call(arg, _runManager, parentConfig) {
        // the pair is what `content_and_artifact` asks of `_call`; LangChain's types name only the content it returns
        return (await this.#output(arg, parentConfig));
    }
    async #output(arg, parentConfig) {
        const toolCallId = toolCallIdOf(undefined, parentConfig);
        if (typeof arg?.email !== 'string')
            return this.#errorOutput(INVALID_ARGUMENTS, toolCallId);
        const outcome = await this.#checker.check(arg.email, parentConfig?.signal);
        if (!outcome.ok)
            return this.#errorOutput(outcome.error, toolCallId);
        const result = { ...outcome.result };
        return [json(result), result];
    }
    /** An error result: a `ToolMessage` with `status: 'error'` for a tool call, the JSON text otherwise. */
    #errorOutput(error, toolCallId) {
        const content = json(error);
        if (!toolCallId)
            return [content, undefined];
        const message = new ToolMessage({
            content,
            status: 'error',
            tool_call_id: toolCallId,
            name: this.name,
            ...(this.metadata ? { metadata: this.metadata } : {}),
        });
        return [message, undefined];
    }
}
