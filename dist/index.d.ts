/**
 * A LangChain.js tool that validates email addresses with the email-validation.org API.
 *
 *   import { EmailValidationTool } from '@email-validation/langchain';
 *
 *   const tool = new EmailValidationTool(); // the API key from EV_API_KEY
 *   console.log(await tool.invoke({ email: 'accepted@sandbox.email-validation.org' }));
 *
 * The tool is a `StructuredTool` of `@langchain/core` (a peer dependency, 1.x), so it works wherever LangChain tools
 * do: `createAgent`, a LangGraph tool node, or a chat model's `bindTools`.
 */
import type { CallbackManagerForToolRun } from '@langchain/core/callbacks/manager';
import { StructuredTool, type ToolParams, type ToolRunnableConfig } from '@langchain/core/tools';
import { type CheckerOptions } from './checker.ts';
import { ARGS_SCHEMA } from './messages.ts';
export { DEFAULT_BASE_URL, EU_BASE_URL, STATUSES, type ValidationResult } from '@email-validation/sdk';
export { DEFAULT_CHECK_TIMEOUT, DEFAULT_TIMEOUT, USER_AGENT } from './checker.ts';
export { ARGS_SCHEMA, DESCRIPTION, TOOL_NAME, type ToolErrorDetail, type ToolErrorResult } from './messages.ts';
export { VERSION } from './version.ts';
export interface EmailValidationToolOptions extends CheckerOptions, Omit<ToolParams, 'responseFormat'> {
    /** The tool's name for the model (default `validate_email`). */
    name?: string;
    /** The tool's description for the model (default: when to call it and what each status means). */
    description?: string;
    /** Whether an agent stops after this tool's answer (default `false`). */
    returnDirect?: boolean;
}
/** The tool's argument after LangChain checked it against {@link ARGS_SCHEMA}. */
export interface ValidateEmailInput {
    email: string;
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
export declare class EmailValidationTool extends StructuredTool<typeof ARGS_SCHEMA, ValidateEmailInput, ValidateEmailInput, string> {
    #private;
    static lc_name(): string;
    name: string;
    description: string;
    schema: {
        type: 'object';
        properties: {
            email: {
                type: 'string';
                description: string;
            };
        };
        required: string[];
    };
    constructor(options?: EmailValidationToolOptions);
    /** The endpoint the tool sends checks to. */
    get baseUrl(): string;
    /**
     * LangChain's own argument check runs here, before the tool: its exception carries the arguments (an address), so
     * the model gets a fixed error result instead and nothing is sent.
     */
    call(arg: any, configArg?: any, tags?: string[]): Promise<any>;
    protected _call(arg: ValidateEmailInput, _runManager?: CallbackManagerForToolRun, parentConfig?: ToolRunnableConfig): Promise<string>;
}
