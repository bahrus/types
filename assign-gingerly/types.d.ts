import {ParserOptions} from '../nested-regex-groups/types.js';

export type EnhKey = string | symbol;

// type NoUnderscore<T extends string> = T extends `_${string}` ? never : T;

// type YesUnderscore = `_${string}`;

// export type StringWithAutocompleteOptions<TOptions> = 
//     | (string & {})
//     | TOptions;

// export type StringNotStartWithUnderscoreAutocompleteOptions<TOptions> = 
//     | (NoUnderscore<string> & {})
//     | TOptions;

// export type StringStartWithUnderscoreAutocompleteOptions<TOptions> = 
//     | (YesUnderscore & {})
//     | TOptions;

//used by mount-observer, not by assign-gingerly
type DisposeEvent = 
    | 'disconnect' 
    | 'dismount'
    // cannot polyfill
    | 'exit' // element moved outside customElementRegistry
    //reference count outside any enhancements goes to zero
    | 'dispose'

export type Spawner<T = any, Obj = Element> = {
  new (obj?: Obj, ctx?: SpawnContext<T>, initVals?: Partial<T>): T;
  canSpawn?: (obj: any, ctx?: SpawnContext<T>) => boolean;
}

export interface EnhancementConfigBase<T = any> {
    //Allow unprefixed attributes for custom elements and SVG when element tag name matches pattern
    allowUnprefixed?: string | RegExp;
    
    //keys of type symbol are used for dependency injection
    //and are used by assign-gingerly
    symlinks?: { [key: symbol]: keyof T };
    
    lifecycleKeys?: 
    | true  // Use standard names: "dispose" method, "resolved" property/event
    | {
        dispose?: string | symbol,
        resolved?: string | symbol
      }
    //used by mount-observer, not by assign-gingerly
    //impossible to polyfill, but will always be disposed
    //when oElement's reference count goes to zero
    disposeOn?: DisposeEvent | DisposeEvent[]
}

/**
 * Configuration for enhancing elements with class instances
 * Defines how to spawn and initialize enhancement classes
 */
export interface EnhancementConfig<T = any, Obj = Element> extends EnhancementConfigBase<T> {
  
  spawn: Spawner<T, Obj>;
  
  //Applicable to passing in the initVals during the spawn lifecycle event
  withAttrs?: AttrPatterns<T>;
  

  //only applicable when spawning from a DOM Element reference
  enhKey?: EnhKey;

  /**
   * Optional features to associate with the spawn class.
   * Calls assignFeatures(spawn, features) automatically on registration.
   */
  features?: FeatureConfigsMap;

  customData?: any;
    
}

export type Constructor = new (...args: any[]) => any;

export type pathString = `?.${string}`;

export type CustomElementName = string;
export type CustomElementConstructorStaticMethodName = string;

/**
 * Context passed to parser functions
 * Provides access to configuration and spawn context for advanced parsing scenarios
 */
export interface ParserContext<T = any> {
  /**
   * The attribute configuration that matched this attribute
   * Useful for parsers that need to access additional config properties
   */
  attrConfig: AttrConfig<T>;
  
  /**
   * The spawn context containing enhancement config and synthesizer element
   * Useful for parsers that need access to the enhancement or synthesizer context
   */
  spawnContext?: SpawnContext<T>;
  
  /**
   * The element being enhanced
   * Useful for parsers that need to read other attributes or element properties
   */
  element: Element;
  
  /**
   * The attribute name that was matched (resolved from template)
   * Useful for parsers that handle multiple attributes
   */
  attrName: string;
}

/**
 * Tuple reference for custom element static method parsers
 * [elementName, methodName]
 */
export type ParserTuple = [CustomElementName, CustomElementConstructorStaticMethodName];

/**
 * Class-based parser interface
 * Classes registered as named parsers are instantiated per attribute parse
 * and their parse method is called with the attribute value and context
 */
export interface AttrParser<T = any> {
  parse(attrValue: string | null, context?: ParserContext<T>): any;
}

/**
 * Constructor signature for class-based parsers
 */
export type AttrParserConstructor<T = any> = {
  new (options?: any): AttrParser<T>;
};

/**
 * Object form for referencing a registered named parser with constructor options
 */
export interface NamedParserRef {
  name: string;
  options?: any;
}

/**
 * Parser function signature
 * Can accept just the attribute value (simple form) or value + context (advanced form)
 */
export type ParserFunction<T = any> = 
  | ((attrValue: string | null) => any)
  | ((attrValue: string | null, context?: ParserContext<T>) => any);

/**
 * Any valid parser specification for AttrConfig.parser
 */
export type ParserSpec<T = any> =
  | ParserFunction<T>
  | string
  | ParserTuple
  | NamedParserRef;

export interface AttrConfig<T = unknown, TParserConfig = unknown> {
  /**
   * Type of the property value (JSON-serializable string format)
   */
  instanceOf?: 'Object' | 'String' | 'Number' | 'Boolean' | 'Array' 
              | typeof Object | typeof String | typeof Number | typeof Boolean | typeof Array;

  
  /**
   * Property name on the spawned class instance to map to
   * Use '.' to map to the root object using assignGingerly
   * Is optional.
   * If not specified, we assume it is the key without the underscore first
   * character, unless the key is _base in which case it assume mapsTo = "."
   */
  mapsTo?: 
    | '.' 
    | keyof T 
    | pathString 
    | `${pathString} +=`
    | `${pathString} -=`
  
  /**
   * Parser to transform attribute string value
   * - Function: Inline parser function (not JSON serializable)
   *   - Simple form: (attrValue: string | null) => any
   *   - Advanced form: (attrValue: string | null, context: ParserContext) => any
   * - String: Named parser reference (JSON serializable) - looks up in scoped registry (if available) then global parser registry (e.g., 'timestamp', 'splitter')
   * - Tuple: [CustomElementName, StaticMethodName] - looks up a static method on a custom element constructor
   * - Object: { name: string; options?: any } - looks up a registered class parser and instantiates it with the given options
   * 
   * Parser functions can optionally accept a second parameter (ParserContext) which provides:
   * - attrConfig: The full AttrConfig object for this attribute
   * - spawnContext: The SpawnContext with enhancement config and synthesizer element
   * - element: The element being enhanced
   * - attrName: The resolved attribute name
   */
  parser?: ParserSpec<T>;

  /**
   * configuration information needed by a custom parser to properly
   * parse the attribute.
   */
  parserConfig?: TParserConfig;
  
  /**
   * Default value to use when attribute is missing
   * If defined, bypasses parser when attribute is not present
   * If undefined, property is not added to initVals when attribute is missing
   */
  valIfNull?: any;
  
  /**
   * Enable caching of parsed attribute values
   * - 'shared': Cache and reuse the same parsed object (fast, but enhancements must not mutate)
   * - 'cloned': Cache and return a structural clone (safer, but slower)
   * Note: Parsers should be pure functions when using caching
   */
  parseCache?: 'shared' | 'cloned';
  
  // /**
  //  * Whether to only read the initial value (true) or continue observing changes (false)
  //  * Defaults to true (initial read only)
  //  */
  // initialOnly?: boolean;

  /**
   * Should make sure it is added to static observedAttribrutes
   */
  sourceOfTruth?: boolean;

  /**
   * Options to pass to the parser function (e.g., splitStatements behavior).
   * For named parsers like 'parse-pattern-statements', this is forwarded
   * as the options argument to the underlying parse function.
   */
  parserOptions?: ParserOptions;
}

export type AttrPatterns<T = any> = {
  /**
   * Base prefix for attribute names
   */
  base?: string;

  /**
   * Configuration for the base pattern
   */
  _base?: AttrConfig<T>;
} & {
  // Provide autocomplete for all properties of T (optional)
  [K in keyof T]?: string | AttrConfig<T>;
} & {
  // Provide autocomplete for underscore-prefixed config keys
  [K in keyof T as `_${string & K}`]?: AttrConfig<T>;
} & {
  // Allow any other string keys for custom patterns
  [key: string]: string | AttrConfig<T>;
};


export interface SpawnContext<T = any, TMountContext = any> {
  config: EnhancementConfig<T>;
  mountCtx?: TMountContext;
  /**
   * Reference to the synthesizer element (be-hive, htmx-container, alpine-scope, etc.)
   * that contains the EMC script defining this enhancement.
   * Used for scoped parser registry access during attribute parsing.
   */
  synthesizerElement?: Element;
  /**
   * The full EMC configuration object that triggered this spawn.
   * Passed through so enhancement classes can access their full configuration
   * (including customData) without needing to separately import the JSON file.
   * This avoids duplicate JSON imports when using emoji shorthand aliases.
   */
  emc?: any;
}

/**
 * @deprecated Use EnhancementConfig instead
 */
export type IEnhancementRegistryItem<T = any> = EnhancementConfig<T>;

/**
 * The `registry` option: registries for one call, with the same property names as the
 * addenda on CustomElementRegistry. Each kind is looked up here first, then on the
 * target's `customElementRegistry`, then on `customElements`.
 * - `enhancementRegistry`: symbol keys and `enh` paths (assignGingerly).
 * - `itemscopeRegistry`: manager names (the `ish` property, Tree's `{ tag, ish: 'name' }`).
 * - `featuresRegistry`: accepted for symmetry; nothing consults it per call yet.
 */
export interface RegistryOption {
  enhancementRegistry?: EnhancementRegistry;
  itemscopeRegistry?: ItemscopeRegistry;
  featuresRegistry?: FeaturesRegistry;
}

/**
 * Interface for the options passed to assignGingerly
 */
export interface IAssignGingerlyOptions {
  /**
   * Registries for this call, shaped like a CustomElementRegistry's addenda (so a scoped
   * `customElementRegistry` can be passed as is). Each kind present here takes precedence;
   * see RegistryOption.
   */
  registry?: RegistryOption;
  bypassChecks?: boolean;
  /**
   * Method names to call during path evaluation (e.g., for `?.method()` calls)
   *
   * Append `|` to a path segment (e.g., `?.deref|?.classList?.add`) to call a
   * listed method with zero arguments instead of consuming the next path segment
   * as its argument. On the last segment, `|` calls the method with no arguments
   * and ignores the value. The `|` suffix only applies to names listed here —
   * for any other segment it is treated as part of a literal property name.
   */
  withMethods?: string[] | Set<string>;
  /**
   * Alias mappings for property and method names.
   */
  aka?: Record<string, string>;

  /**
   * Value substitutions for path segments.
   * Each key names a placeholder; the value is a `?.`-delimited path resolved
   * against the source (`from`) object. The resolved string value replaces any
   * matching whole path segment in RHS path strings before path evaluation.
   * 
   * Substitution values must be strings and must not contain the `?.` sequence,
   * otherwise an error is thrown.
   */
  substitutions?: Record<string, string>;

  /**
   * Shorthand for binding method aliases from the source object.
   * Each entry maps an alias to a method name and is normalized into
   * the existing withMethods + aka behavior.
   */
  akaMethods?: Record<string, string>;
  
  /**
   * AbortSignal for cleaning up reactive subscriptions (@eachTime)
   * Required when using @eachTime symbol for reactive iteration
   * When the signal is aborted, all event listeners are automatically removed
   */
  signal?: AbortSignal;

  /**
   * List of property names that should be treated as async methods.
   * Works together with withMethods — async methods are awaited before
   * continuing the chain.
   * 
   * The path evaluation for keys containing async methods is fire-and-forget:
   * assignGingerly remains synchronous and returns immediately. The async
   * chain completes in the background.
   * 
   * NOTE: Interaction with @each and @eachTime is not yet implemented.
   * 
   * Example:
   * assignGingerly(el, {
   *   '?.whenFeatureReady?.photoTaker?.someProp': 'hello'
   * }, { withAsyncMethods: ['whenFeatureReady'] });
   * // Calls: (await el.whenFeatureReady('photoTaker')).someProp = 'hello'
   */
  withAsyncMethods?: string[] | Set<string>;

    /**
   * Bulk enhancement application via EMC JSON configs.
   * Finds matching elements and spawns enhancements on them.
   * Fire-and-forget (async) — assignGingerly remains synchronous.
   * 
   * @example
   * enhance: [
   *     { emc: 'be-bound/emc.json', matching: '[name]' },
   * ]
   */
  enhance?: Array<{ emc: string; matching?: string; parse?: boolean }>;

  /**
   * Enhance on first interaction, via EMC JSON configs: one capture listener per
   * event type on the target, spawning the enhancement on the matching element
   * an event comes from. Fire-and-forget. Listeners are removed when `signal`
   * aborts; without a signal they stay for the life of the page.
   *
   * @example
   * enhanceOn: [
   *     { emc: 'be-selective/emc.json', event: 'click' },
   * ]
   */
  enhanceOn?: EnhanceOnConfig[];

  /**
   * Handler implementations scoped to this call, forwarded to `assignFrom` when
   * these options are reused by higher-level features (e.g. roundabout merges).
   * Key: the `do` name referenced in handler configs. Value: a class
   * constructor, an import path, or a `builtIns.*` alias string.
   */
  handlers?: Record<string, AssignFromHandlerConstructor | string>;
}

/**
 * Options for assignTentatively — reversible assignment with change tracking.
 * 
 * Supports a subset of assignGingerly's path features (nested paths, +=, =!, -=)
 * with the addition of reversal tracking.
 */
export interface IAssignTentativelyOptions {
  /**
   * Object to accumulate reversal entries into.
   * If omitted, a new object is created internally.
   * Pass an existing object to accumulate reversals across multiple calls.
   * 
   * The reversal object can be passed to assignGingerly to undo all changes:
   * @example
   * const reversal = {};
   * assignTentatively(obj, { name: 'Bob' }, { reversal });
   * // Later:
   * assignGingerly(obj, reversal); // restores name to original value
   */
  reversal?: Record<string | symbol, any>;

  /**
   * Alias mappings for property and method names.
   * Same semantics as IAssignGingerlyOptions.aka — substituted before path evaluation.
   */
  aka?: Record<string, string>;
}

/**
 * Options for assignFrom / assignFromAsync.
 */
export interface AssignFromOptions {
  /** Source object to resolve RHS path strings against */
  from: any;

  /**
   * Enclosing `from`s, outermost first (excluding the current `from`).
   * `$root` resolves against `fromStack[0]` (or `from` when empty), `$parent`
   * against `fromStack.at(-1)` (or undefined when empty).
   *
   * Nested call sites (builtIns.tree, builtIns.manageTemplateList) push the outer
   * `from` when they switch to a nested value. Code that nests its own assignFrom
   * calls can do the same: `{ from: inner, fromStack: [...(fromStack ?? []), from] }`.
   */
  fromStack?: any[];

  /** Named unary functions usable as RHS path segments, or descriptors of them (see PipeEntries) */
  pipes?: PipeEntries;

  /**
   * Static HTML by name: for builtIns.tree's `{ snippet: 'name' }` specifications, and for the
   * built-in `snippets://name` protocol, which resolves to the snippet's `<template>` wherever a
   * handler takes one (e.g. `instantiate`). Author content: checked when first parsed (no
   * `<script>`, `on*` attributes or `javascript:` URLs).
   */
  snippets?: Record<string, string>;

  /** Protocol handlers (sync or async) */
  protocols?: ProtocolHandlers;

  /** Method names to call during path evaluation (append `|` to a path segment for a zero-argument call) */
  withMethods?: string[] | Set<string>;

  /** Alias mappings for path segments */
  aka?: Record<string, string>;

  /**
   * Value substitutions for path segments.
   * Each key names a placeholder; the value is a `?.`-delimited path resolved
   * against `from`. The resolved string value replaces any matching whole path
   * segment in RHS path strings before path evaluation.
   * 
   * Substitution values must be strings and must not contain `?.`.
   */
  substitutions?: Record<string, string>;

  /** AbortSignal for cleanup */
  signal?: AbortSignal;

  /** Loop variable bindings — expand pattern entries containing ${x} */
  where_x_in?: string[];
  /** Loop variable bindings — expand pattern entries containing ${y} */
  where_y_in?: string[];
  /** Loop variable bindings — expand pattern entries containing ${z} */
  where_z_in?: string[];

  /**
   * Pin element references by variable name.
   * Used with `#[varName]` syntax in LHS keys for fast repeated element access.
   * 
   * - String value: existing element ID (uses getElementById)
   * - Object value: { qry: 'selector' } — finds element via querySelector on target, auto-assigns an ID
   * - Object value: { path: [...], expect?, fallback? } — child index path + auto-ID + optional validation
   */
  pin?: Record<string, string | { qry: string } | { path: number[]; expect?: string; fallback?: boolean }>;

  /**
   * Positional element references for use with `#[varName]` syntax.
   * Resolves elements by child index path — no IDs assigned, no caching.
   */
  at?: Record<string, number[] | { path: number[]; expect?: string; fallback?: boolean }>;

  /**
   * Handler implementations scoped to this call.
   * Key: the `do` name referenced in handler configs.
   * Value: a class constructor, an import path, or a builtIns.* alias string.
   */
  handlers?: Record<string, AssignFromHandlerConstructor | string>;

  /**
   * Inferred assignments — automatically distribute source values to matching
   * DOM elements based on structural conventions (itemprop, name, etc.).
   */
  infer?: {
    byItemprop?: string[] | true;
    '|'?: string[] | true;
    byName?: string[] | true | { props: string[] | true; outside: string };
    '@'?: string[] | true | { props: string[] | true; outside: string };
    beVigilant?: boolean;
  };

  /**
   * Bulk enhancement application via EMC JSON configs.
   */
  enhance?: Array<{ emc: string; matching?: string; parse?: boolean }>;

  /** Enhance on first interaction (see IAssignGingerlyOptions.enhanceOn) */
  enhanceOn?: EnhanceOnConfig[];

  /** Registries for this call: { enhancementRegistry?, itemscopeRegistry?, featuresRegistry? } (see RegistryOption) */
  registry?: RegistryOption;

  [key: string]: any;
}

/**
 * A protocol handler resolves the key portion of a protocol-prefixed value
 * (the text between `://` and the first `?.`) to a value. May be sync or async.
 */
export type ProtocolHandler = (key: string) => any | Promise<any>;

/**
 * A synchronous-only protocol handler, as accepted by getValues / getValue /
 * assignFrom. For handlers that may return a Promise, use ProtocolHandler.
 */
export type SyncProtocolHandler = (key: string) => any;

/** Map of protocol name (the text before `://`) to a handler (sync or async). */
export type ProtocolHandlers = Record<string, ProtocolHandler>;

/** Map of protocol name to a synchronous handler. */
export type SyncProtocolHandlers = Record<string, SyncProtocolHandler>;

/**
 * Named unary functions usable as RHS path segments: `'?.date?.parseDate?.longUtc'`
 * calls `pipes.parseDate(date)`, then `pipes.longUtc(result)`. A pipe takes
 * precedence over a property of the same name, and is never called with null/undefined
 * (path navigation stops there first). Called with `this` undefined — pass bound functions.
 */
export type Pipes = Record<string, (value: any) => any>;

// ── Data pipes (pipes/dataPipes.js): pipes described as data, so they survive structuredClone ──

/** An `Intl` formatter as a pipe (the formatter is built once per descriptor). */
export interface IntlPipeDescriptor {
    intl: 'DateTimeFormat' | 'NumberFormat' | 'RelativeTimeFormat' | 'PluralRules' | 'ListFormat';
    /** Omitted: the runtime's default locale (which can differ between a server or worker and the browser) */
    locale?: string | string[];
    options?: Record<string, any>;
    /** RelativeTimeFormat: the unit the value counts (default `'day'`) */
    unit?: string;
    /** PluralRules: the text for each plural category (`other` is the fallback) */
    cases?: Record<string, string>;
}

/** A lookup: `String(value)` → a result, else `default`. */
export interface MapPipeDescriptor {
    map: Record<string, any>;
    default?: any;
}

/** One of the built-ins: parseDate, number, string, trim, upper, lower, length, toFixed, slice, join, default. */
export interface UsePipeDescriptor {
    use: string;
    /** Arguments after the value, e.g. `[2]` for toFixed */
    args?: any[];
}

/** Other pipes in sequence, by name: pipes of the same object (functions or descriptors), or built-ins. */
export interface ChainPipeDescriptor {
    chain: string[];
}

/**
 * A total over an array: each element's `?.` path added up, or with several paths, their product per element
 * (`['?.quantity', '?.price']`). An element whose path leads nowhere, or isn't a number, adds 0.
 */
export interface SumPipeDescriptor {
    sum: string | string[];
}

/**
 * The smallest or largest of an array's values at a `?.` path per element (e.g. to scale a chart). Numbers and
 * numeric strings count; anything else (a blank, `"-"`) is skipped. No numbers: undefined.
 */
export interface MinPipeDescriptor {
    min: string;
}

/** See MinPipeDescriptor. */
export interface MaxPipeDescriptor {
    max: string;
}

/**
 * The value at a `?.` path for each item of any iterable object (an array, a Set, a NodeList), as an array. Missing
 * values (null, undefined) are dropped. Not an iterable object: undefined.
 */
export interface PluckPipeDescriptor {
    pluck: string;
}

export type PipeDescriptor = IntlPipeDescriptor | MapPipeDescriptor | UsePipeDescriptor | ChainPipeDescriptor | SumPipeDescriptor | MinPipeDescriptor | MaxPipeDescriptor | PluckPipeDescriptor;

/**
 * What a `pipes` option takes: functions (see Pipes), descriptors, or both. A descriptor becomes a function when a
 * path first needs one, through dataPipes, which must be loaded by then: assignFromAsync loads it; otherwise import
 * pipes/dataPipes.js. Entries are read once per object, so don't change one afterwards.
 */
export type PipeEntries = Record<string, ((value: any) => any) | PipeDescriptor>;

/**
 * The outer grammar of a protocol-prefixed value string,
 * `‹protocol›://‹key›?.‹path›`, as produced by `parseProtocolRef`.
 */
export interface ParsedProtocolRef {
    /** Text before `://`; `''` when the value contains no `://`. */
    protocol: string;
    /** Text between `://` and the first `?.` (or the end of the string). */
    key: string;
    /** Text from the first `?.` onward (always starts with `?.`), or `null`. */
    path: string | null;
}

/**
 * Options for synchronous value resolution (getValues / getValue).
 * Extends IAssignGingerlyOptions with synchronous protocol handlers.
 */
export interface GetValuesOptions extends IAssignGingerlyOptions {
  /**
   * Internal root object for special $0 references.
   * This is used by assignFrom to resolve values relative to the target object.
   */
  root?: any;

  /** Enclosing `from`s for `$root` / `$parent` references (see AssignFromOptions.fromStack) */
  fromStack?: any[];

  /** Named unary functions usable as path segments, or descriptors of them (see PipeEntries) */
  pipes?: PipeEntries;

  /**
   * Optional permission processor for guarding method calls during RHS resolution.
   */
  permissionProcessor?: PermissionProcessor;

  /**
   * Synchronous protocol handlers for resolving protocol-prefixed values.
   * Each handler receives the key portion and MUST return synchronously.
   * For async protocols, use ResolveValuesOptions / resolveValues instead.
   * 
   * @example
   * protocols: {
   *     globalThis: (key) => globalThis[key],
   *     localStorage: (key) => JSON.parse(localStorage.getItem(key) || 'null')
   * }
   */
  protocols?: SyncProtocolHandlers;
}

/**
 * Options for async value resolution (resolveValues).
 * Same as GetValuesOptions but protocol handlers may return Promises.
 */
export interface ResolveValuesOptions extends IAssignGingerlyOptions {
  /**
   * Internal root object for special $0 references.
   * This is used by assignFrom to resolve values relative to the target object.
   */
  root?: any;

  /** Enclosing `from`s for `$root` / `$parent` references (see AssignFromOptions.fromStack) */
  fromStack?: any[];

  /** Named unary functions usable as path segments, or descriptors of them (see PipeEntries) */
  pipes?: PipeEntries;

  /**
   * Optional permission processor for guarding method calls during RHS resolution.
   */
  permissionProcessor?: PermissionProcessor;

  /**
   * Protocol handlers for resolving protocol-prefixed values (e.g., 'globalThis://key').
   * Each handler receives the key portion and returns the resolved value (sync or async).
   */
  protocols?: ProtocolHandlers;
}

/**
 * Event dispatched when enhancement configs are registered
 */
export declare class EnhancementRegisteredEvent extends Event {
  static eventName: string;
  config: EnhancementConfig | EnhancementConfig[];
  constructor(config: EnhancementConfig | EnhancementConfig[]);
}

/**
 * Base registry class for managing enhancement configurations
 * Extends EventTarget to dispatch events when configs are registered
 */
export declare class EnhancementRegistry extends EventTarget {
  /** Optional configs to register right away (same as `push`) */
  constructor(items?: EnhancementConfig | EnhancementConfig[]);
  push(items: EnhancementConfig | EnhancementConfig[]): void;
  getItems(): EnhancementConfig[];
  findBySymbol(symbol: symbol | string): EnhancementConfig | undefined;
  findByEnhKey(enhKey: string | symbol): EnhancementConfig | undefined;
  whenDefined(enhKey: string | symbol): Promise<void>;
  _trackSetup(name: string | symbol, promise: Promise<void>): void;
}

/**
 * Constructor signature for ItemScope Manager classes
 */
export type ItemscopeManager<T = any> = {
  /**
   * `ctx` is present when the manager is attached by builtIns.tree (it carries `rebind`).
   */
  new (element: HTMLElement, initVals?: Partial<T>, ctx?: IshManagerContext): T;
  /**
   * Optional explicit registration name, used by builtIns.tree for class headers
   * (`{ tag, ish: Class }`) in preference to the class's `.name` (which
   * bundlers/minifiers may rename).
   */
  is?: string;
  /**
   * Optional hook deciding how a value assigned to `element.ish` is applied.
   * When present, the manager is constructed without initVals and every assigned
   * value (any type, including the first) is passed here instead of being merged.
   * Called synchronously; if it returns a thenable, later values wait for it to
   * settle so they are applied in order.
   */
  onAssigned?(instance: T, value: any, ctx: IshAssignContext): void | PromiseLike<void>;
}

/**
 * Context passed to a manager's static `onAssigned` when `element.ish` is set.
 */
export interface IshAssignContext {
  /** The element whose `ish` was set */
  element: HTMLElement;
  /** Whether this is the value that constructed the instance */
  initial: boolean;
  /** The options in effect */
  options: IAssignGingerlyOptions | undefined;
  /** Present when attached by builtIns.tree: re-applies the element's subtree (see IshManagerContext) */
  rebind?: () => void;
}

/**
 * Context given to a manager attached by builtIns.tree: passed as the constructor's
 * third argument, and merged into `onAssigned`'s context.
 */
export interface IshManagerContext {
  /**
   * Re-apply the element's own pattern and its children's patterns against the
   * manager instance. Call it after changing the manager's state outside a tree
   * rerun (e.g. from a setter). Tree calls it itself after an async `onAssigned` settles.
   */
  rebind(): void;
}

/**
 * Context passed to a ` =&` sync op (third argument), alongside its resolved args and extra keys.
 */
export interface SyncOpContext {
  /**
   * What the ` =&` key's left-hand path resolves to (the target itself for `'?. =&'`).
   * Ops that render into an element (e.g. `microJoin`) use it and return undefined;
   * ops that compute a value (e.g. `join`) ignore it and return the value to assign.
   */
  lhsTarget: any;
  /** The object holding the LHS path's last segment, and that segment (e.g. an element and `'textContent'`) */
  lhsParent?: any;
  lhsKey?: string;
  /**
   * The op's arguments *before* resolution (same shape as the resolved args), so an op can
   * tell a resolved reference (`'?.name'`) from a literal string with the same text.
   */
  rawArgs?: any;
  /** Protocol handlers in effect, for recognizing protocol references in rawArgs */
  protocols?: SyncProtocolHandlers;
}

/** A `microJoin` item rendered as an element: from a segment (with `prop`) or a reference (without). */
export interface MicroJoinElementItem {
  prop?: string;
  val: any;
  text?: any;
}

/** A `microJoin` item: text, or an element item. */
export type MicroJoinItem = string | MicroJoinElementItem;

/** What a `microJoin` element item renders as. */
export interface MicroJoinShape {
  tag: 'time' | 'data' | 'span';
  attr?: 'datetime' | 'value';
  attrValue?: string;
  text: string;
}

/** `microJoin`'s rendering plan for one set of resolved args (see planMicroJoin). */
export interface MicroJoinPlan {
  /** Text and element items, adjacent text merged and empty text dropped */
  items: MicroJoinItem[];
  /** Each element item's shape (undefined for text items) */
  shapes: (MicroJoinShape | undefined)[];
  /** Whether every item was present: nothing nullish, no optional group dropped */
  complete: boolean;
}

/**
 * Optional extension to defineIshCore, used by builtIns.tree.
 */
export interface IshExtension {
  /** Passed to the manager's constructor (third argument) and merged into `onAssigned`'s context */
  ctx?: IshManagerContext;
  /** Called after an async `onAssigned` (and any values queued behind it) has settled */
  onSettled?: () => void;
}

/**
 * Configuration for ItemScope Manager registration
 */
export interface ItemscopeManagerConfig<T = any> {
  /**
   * Manager class constructor
   */
  manager: ItemscopeManager<T>;
  
  /**
   * Optional lifecycle method keys
   * - dispose: Method name to call when manager is disposed
   * - resolved: Property/event name indicating manager is ready
   */
  lifecycleKeys?: {
    dispose?: string | symbol;
    resolved?: string | symbol;
  };

  /**
   * Optional features to associate with the manager class.
   * Calls assignFeatures(manager, features) automatically on registration.
   */
  features?: FeatureConfigsMap;
}

/**
 * Registry for ItemScope Manager configurations
 * Extends EventTarget to support lazy registration via events
 */
export declare class ItemscopeRegistry extends EventTarget {
  /** Optional managers to define right away, by name: a class (shorthand for `{ manager: Class }`) or a config */
  constructor(managers?: Record<string, ItemscopeManager | ItemscopeManagerConfig>);
  /** A manager class is shorthand for `{ manager: Class }` */
  define(name: string, config: ItemscopeManagerConfig | ItemscopeManager): void;
  get(name: string): ItemscopeManagerConfig | undefined;
  whenDefined(name: string): Promise<void>;
}

/**
 * Main assignGingerly function
 */
export declare function assignGingerly(
  target: any,
  source: Record<string | symbol, any>,
  options?: IAssignGingerlyOptions
): any;

export default assignGingerly;

export declare class ElementEnhancementGateway{
  //TODO:  this isn't right
  enh: ElementEnhancement;
}

export interface ElementEnhancement{
  get(registryItem: EnhancementConfig | string | symbol, mountCtx?: any): any;
  dispose(registryItem: EnhancementConfig | string | symbol): void;
  whenResolved(registryItem: EnhancementConfig | string | symbol, mountCtx?: any): Promise<any>;
}

// =============================================================================
// Custom Element Features types
// =============================================================================

/**
 * Context passed to feature spawn constructors
 */
export interface FeatureSpawnContext {
    /** The feature key (e.g., 'photoTaker') */
    key: string;
    /** The SupportedFeatureConfig from static supportedFeatures */
    optIn: SupportedFeatureConfig;
    /** The FeatureConfig from assignFeatures */
    injection: FeatureConfig;
    /** The features registry reference */
    featuresRegistry: FeaturesRegistry;
    /** Shared context from the host element (via getSharedContext callback) */
    shared?: any;
}

/**
 * Configuration for a supported feature slot declared via static supportedFeatures
 */
export interface SupportedFeatureConfig {
    /**
     * Optional fallback class (or async spawner) to use if no implementation is injected.
     */
    fallbackSpawn?:
        | { new(hostElement: any, ctx: FeatureSpawnContext, initVals?: any): any }
        | (() => Promise<{ new(hostElement: any, ctx: FeatureSpawnContext, initVals?: any): any }>);

    /**
     * Optional runtime shape validation for the spawned instance.
     * Return true if the instance is valid, false to throw.
     */
    validateShape?: (spawnedInstance: any) => boolean;

    /**
     * Optional callback to provide shared context (e.g., ElementInternals, private state)
     * to the feature at construction time.
     */
    getSharedContext?: (instance: any) => any;

    /**
     * Lifecycle callbacks that this feature requires.
     * Serves as the default — the consumer can add more via FeatureConfig.callbackForwarding.
     */
    callbackForwarding?: string[];
}

/**
 * Configuration for a feature passed to assignFeatures.
 */
export interface FeatureConfig {
    /**
     * The class to instantiate, or an async function returning one.
     */
    spawn?:
        | { new(hostElement: any, ctx: FeatureSpawnContext, initVals?: any): any }
        | (() => Promise<{ new(hostElement: any, ctx: FeatureSpawnContext, initVals?: any): any }>)
        | string // import path or builtIns.* alias

    /** Attribute patterns for parsing element attributes into initVals. */
    withAttrs?: AttrPatterns<any>;

    /** Pass-through custom configuration data (accessible via ctx.injection.customData). */
    customData?: any;

    /** Lifecycle callbacks to forward to this feature. */
    callbackForwarding?: string[];
}

export type SupportedFeaturesMap = Record<string, SupportedFeatureConfig>;
export type FeatureConfigsMap = Record<string, FeatureConfig>;

/**
 * Registry for feature configs, keyed by constructor.
 */
export declare class FeaturesRegistry {
    has(ctr: Function): boolean;
    get(ctr: Function): Map<string, FeatureConfig> | undefined;
    set(ctr: Function, key: string, config: FeatureConfig): void;
    hasKey(ctr: Function, key: string): boolean;
}

/**
 * A suggestion from one feature to another.
 */
export interface FeatureInfoSuggestion {
    from: Function;
    withAttrs?: any;
    customData?: any;
}

/**
 * Core assignFeatures function.
 */
export declare function assignFeatures(
    ctr: Function,
    features: FeatureConfigsMap,
    featuresRegistry: FeaturesRegistry
): Promise<void>;

/**
 * Captures own-properties that shadow feature getters.
 */
export declare function captureFeatureInitVals(instance: any): void;

/**
 * Suggest configuration to another feature during registration.
 */
export declare function suggestFeatureInfo(
    fromFeatureCtr: Function,
    toFeatureSymbol: symbol,
    featureInfo: { withAttrs?: any; customData?: any },
    targetClass: Function
): void;

/**
 * Retrieve suggestions made to a feature by other features.
 */
export declare function getFeatureInfoSuggestions(
    toFeatureSymbol: symbol,
    targetClass: Function
): FeatureInfoSuggestion[];

/**
 * Base class for nested feature containers.
 */
export declare class PropertyBag {
    customElementRegistry: any;
    constructor(hostElement: any, ctx?: FeatureSpawnContext, initVals?: any);
}

// =============================================================================
// assignFrom handler types
// =============================================================================

/**
 * Base configuration for an assignFrom handler invocation.
 * The `do` field identifies the handler; `resolve` maps named parameters to path strings.
 */
export interface HandlerConfig {
    /** The registered handler name */
    do: string;
    /** Named parameters to resolve against the `from` source before passing to the handler */
    resolve?: Record<string, string>;
}

/**
 * How builtIns.scope binds the element's scope: an assignFrom call on the element, with
 * `from` set to the scope's view model (the manager, or else the value). `pattern` is its
 * pattern; the other keys are its options (`infer`, `withMethods`, `pin`, …).
 */
export interface ScopeBinding extends Partial<Omit<AssignFromOptions, 'from' | 'fromStack'>> {
    pattern?: Record<string, any>;
}

/**
 * Configuration for builtIns.scope: bind an existing element's scope (e.g. server-rendered
 * markup) against a sub-value of `from`, optionally through an itemscope manager.
 */
export interface ScopeConfig extends HandlerConfig {
    do: 'builtIns.scope';
    /** `value`: what the scope binds to (default: `from[itemprop]`, from the element's itemprop) */
    get?: Record<string, any>;
    /** The manager, overriding the itemscope attribute's name: a registered name or a class */
    ish?: string | ItemscopeManager;
    bind?: ScopeBinding;
}

/**
 * Interface for assignFrom handler classes.
 * Handlers are invoked when a LHS key ends with ' =>'.
 */
export interface AssignFromHandler {
    assign(lhsTarget: any, resolvedParams: Record<string, any>, options: any, permissionProcessor?: PermissionProcessor): Promise<void> | void;
}

/**
 * Constructor signature for assignFrom handler classes.
 */
export interface AssignFromHandlerConstructor {
    new (config: HandlerConfig): AssignFromHandler;
    /**
     * Optional: called before each instantiation, so a handler can load what this config
     * needs (e.g. builtIns.tree loads its compiler only for `compile` configs). Return a
     * promise only when something must be awaited; returning nothing keeps the call cheap.
     */
    prepare?(config: HandlerConfig): Promise<void> | void;
}

// =============================================================================
// Built-in handler config types
// =============================================================================

/**
 * Configuration for the builtIns.lazyLoad handler.
 */
export interface LazyLoadConfig extends HandlerConfig {
    do: 'builtIns.lazyLoad';
    resolve: {
        /** Condition to show/hide (resolved from VM) */
        if: string;
        /** Template element to clone (resolved via protocol or path) */
        instantiate: string;
        /** Insert method: 'appendChild' (default), 'prepend', or 'after' (sibling after target) */
        method?: string;
        /** If true, removes nodes when hiding instead of adding hidden attribute */
        forget?: boolean | string;
        /** Enable view transitions */
        transitional?: boolean | string;
        /** CSS class for hiding (default: 'ag-hide', only used when transitional: true) */
        hideClass?: string;
        /** Custom CSS for the hide class (default: 'display: none') */
        hideCss?: string;
        /** Optional async callback invoked after cloning, resolved from the VM */
        onInstantiated?: string;
        /** Override auto-derived marker name */
        markerName?: string;
        /** Set inert attribute on hidden elements */
        toggleInert?: boolean | string;
        /** Set disabled property on hidden form elements */
        toggleDisabled?: boolean | string;
    };
}

/**
 * Resolved parameters received by LazyLoadHandler.assign() after resolveValues processing.
 */
export interface LazyLoadResolvedParams {
    /** Condition — resolved to actual truthy/falsy value */
    if: any;
    /** Template element — resolved to HTMLTemplateElement or DocumentFragment */
    instantiate: HTMLTemplateElement | DocumentFragment;
    /** Insertion method (default: 'appendChild') */
    method?: 'appendChild' | 'prepend' | 'after';
    /** Remove nodes on hide instead of using hidden attribute */
    forget?: boolean;
    /** Enable view transitions */
    transitional?: boolean;
    /** CSS class for hiding (default: 'ag-hide', only used when transitional: true) */
    hideClass?: string;
    /** Custom CSS for the hide class (default: 'display: none') */
    hideCss?: string;
    /** Callback after clone+insert */
    onInstantiated?: (ctx: LazyLoadInstantiatedContext) => void | Promise<void>;
    /** Override auto-derived marker name */
    markerName?: string;
    /** Set inert attribute on hidden elements (removes from a11y tree + interaction) */
    toggleInert?: boolean;
    /** Set disabled property on hidden form elements */
    toggleDisabled?: boolean;
    /** Name of a pre-existing marker pair whose content should be removed on first activation.
     *  Used for SSR placeholder content (e.g., "Loading..." text) that disappears once real content loads. */
    placeholder?: string;
    /** Assignment config applied to cloned content before insertion.
     *  Same shape as manageTemplateList's fromEachItem: { toClone, withOptions } or { configs: [...] } */
    assign?: {
        toClone?: Record<string, any>;
        withOptions?: Record<string, any>;
        configs?: Array<{ toClone?: Record<string, any>; withOptions?: Record<string, any> }>;
    };
}

/**
 * Configuration for the builtIns.lazyLoadSwitch handler.
 */
export interface LazyLoadSwitchConfig extends HandlerConfig {
    do: 'builtIns.lazyLoadSwitch';
    resolve: {
        /** Left-hand side of comparison (resolved from VM) */
        lhs: string;
        /** Comparison operator (default: '===') */
        op?: '===' | '!==' | '==' | '!=' | '<' | '>' | '<=' | '>=';
        /** Right-hand side of comparison (resolved from VM or literal) */
        rhs: string;
        /** Template element to clone (resolved via protocol or path) */
        instantiate: string;
        /** Insert method: 'appendChild' (default), 'prepend', or 'after' */
        method?: string;
        /** If true, removes nodes when hiding instead of adding hidden attribute */
        forget?: boolean | string;
        /** Enable view transitions */
        transitional?: boolean | string;
        /** CSS class for hiding (default: 'ag-hide', only used when transitional: true) */
        hideClass?: string;
        /** Custom CSS for the hide class (default: 'display: none') */
        hideCss?: string;
        /** Optional async callback invoked after cloning, resolved from the VM */
        onInstantiated?: string;
    };
}

/**
 * Resolved parameters received by LazyLoadSwitchHandler.assign() after resolveValues processing.
 */
export interface LazyLoadSwitchResolvedParams extends Omit<LazyLoadResolvedParams, 'if'> {
    /** Left-hand side — resolved to actual value */
    lhs: any;
    /** Comparison operator (default: '===') */
    op?: '===' | '!==' | '==' | '!=' | '<' | '>' | '<=' | '>=';
    /** Right-hand side — resolved to actual value */
    rhs: any;
}

export interface FromEachItemConfig {
    toClone?: Record<string, any>;
    withOptions?: AssignFromOptions;
    resolve?: {
      key?: string;
    }
}

export interface ManageTemplateListConfig extends HandlerConfig {
    do: 'builtIns.manageTemplateList';
    resolve: ManageTemplateListResolvedParams;
    fromEachItem: FromEachItemConfig;
}


/**
 * Resolved parameters received by ManageTemplateListHandler.assign().
 */
export interface ManageTemplateListResolvedParams {
    /** The iterable to loop over (resolved from VM) */
    forEach: Iterable<any>;
    /** Template element to clone per item */
    instantiate: HTMLTemplateElement | DocumentFragment;
    /** Insertion method (default: 'appendChild') */
    method?: 'appendChild' | 'prepend' | 'after';
    /** Remove nodes on hide instead of using hidden attribute */
    forget?: boolean;
    /** Override auto-derived marker name */
    markerName?: string;
    /** Wait for async rendering before DOM commit */
    waitForSettled?: boolean | { idleMs?: number; timeout?: number };
    /** Yield to browser every N items to prevent jank (default: undefined = no yielding) */
    yieldEvery?: number;
}

/**
 * Context passed to onInstantiated callbacks after template cloning.
 */
export interface LazyLoadInstantiatedContext {
    /** The inserted child nodes */
    nodes: Node[];
    /** The target element containing the markers */
    target: Element;
    /** The full handler config */
    config: any;
    /** The resolved parameters */
    resolvedParams: Record<string, any>;
}

/**
 * The LazyLoadHandler class (exported for subclassing).
 */
export declare class LazyLoadHandler implements AssignFromHandler {
    config: any;
    constructor(config: any);
    assign(lhsTarget: any, resolvedParams: Record<string, any>, options?: any, permissionProcessor?: PermissionProcessor): Promise<void>;
    protected onCloneInserted(nodes: Node[], lhsTarget: Element, resolvedParams: Record<string, any>): Promise<void>;
}

//#region Event Handler

export interface AssignDispatchVector {
    toTarget?: Record<string, any>,
    toHost?: Record<string, any>,
    toLHS?: Record<string, any>,
    withOptions?: AssignFromOptions,
    toTargetOptions?: AssignFromOptions,
    toHostOptions?: AssignFromOptions,
    toLHSOptions?: AssignFromOptions,
    dispatch?: DispatchEventConfig
}

export interface DispatchEventConfig{
    type?: string,
    /**
     * What to dispatch at: a path (`?.`, `$parent`, `$root`, `$0`) resolved against the host when the
     * event fires, before `call` and the assignments run, or an EventTarget.
     * Default: the element with the listener.
     */
    at?: string | EventTarget,
    /** The event's constructor, or its name ('Event' or 'CustomEvent'), for JSON. Default: CustomEvent. */
    eventCtr?: string | typeof Event | typeof CustomEvent,
    detail?: any,
    bubbles?: boolean,
    cancelable?: boolean,
    composed?: boolean
}


export interface AddEventListenerConfig extends AssignDispatchVector  {
  on: string,
  /**
   * Name of a method on the host (`options.from`) to call with the event, before the
   * assignment vectors run — e.g. `{ on: 'click', call: 'increaseHeightByOne' }`.
   */
  call?: string,
  get?: {
      /** Stops the listener when aborted — with or without a `key`. */
      abortController?: string | AbortController,
      /** Dedup: a new binding with this key replaces the previous one on the same element. */
      key?: string,
      /** 'host': the key replaces only a binding from the same host (`options.from`). Default: from any host. */
      keyScope?: 'host',
      
      nudge?: boolean,
      options?: AddEventListenerOptions,
      //make this part of dispatch?
      stopPropagation?: boolean,
      preventDefault?: boolean
      dispatch?: DispatchEventConfig
   },
   
   fromLHS?: AssignDispatchVector,
   fromHost?: AssignDispatchVector,
   fromEvent?: AssignDispatchVector,
   fromTarget?: AssignDispatchVector,
   
   
}
//#endregion


// =============================================================================
// Permissions
// =============================================================================

/**
 * Phase II+: object form for a restricted property setting.
 */
export interface RestrictedPropSetting {
    props: string | string[];
    useMethod?: string;            // Phase II: redirect to a safe method
    attr?: boolean | string | string[]; // Phase III: also watch setAttribute for these attrs
    allowFromSameDomain?: boolean; // Phase III: allow same-origin URLs
    allowCrossDomain?: boolean;    // Phase III: allow any URL
}

/**
 * Phase IV+: object form for a restricted method setting.
 */
export interface RestrictedMethodConfig {
    method: string;
    appendArgs?: string[];       // Phase II: append args to each method call
    addArgs?: string[];           // Deprecated alias for appendArgs
}

/**
 * Permissions interface for controlling security-sensitive operations.
 * Only trusted script can set these — never parsed from HTML attributes.
 */
export interface AssignPermissions {
    /** Allow imports from cross-domain URLs (default: false) */
    crossDomainImports?: boolean;

    /**
     * Restricted property settings.
     * Phase I: string entries are property names that cannot be assigned.
     * Phase II: an object with useMethod redirects ordinary assignment to that
     * method; command operations remain blocked. Phase III+ adds props, attr,
     * allowFromSameDomain, and allowCrossDomain support.
     *
     * NOTE: This is a property-assignment guard only. Method calls (setAttribute, etc.)
     * are not blocked — see Phase III+. Event listeners can still be registered, but
     * assignments performed by their vectors inherit these permissions.
     */
    restrictedPropSettings?: Array<string | RestrictedPropSetting>;

    /** Sanitizer options (Phase III+) */
    sanitizerOptions?: Record<string, any>;

    customSettings?: any;

    /** Restricted method settings (Phase IV+) */
    restrictedMethodSettings?: Array<string | RestrictedMethodConfig>;
}

//#region Permissions
export interface RestrictedPropSettingsMap {
    props: Map<string, RestrictedPropSetting | undefined>;
    attrs: Map<string, RestrictedPropSetting | undefined>;
}

export declare class PermissionProcessor {
    constructor(permissions: AssignPermissions | undefined);
    get crossDomainImports(): boolean;
    get hasProps(): boolean;
    get hasAttrs(): boolean;
    checkRestrictedProp(key: string): boolean;
    checkRestrictedMethod(methodName: string): boolean;
    getMethodAppendArgs(methodName: string): any[] | undefined;
    redirectRestrictedProp(target: any, key: string, value: any): boolean;
    checkRestrictedAttributeCall(methodName: string, args: any[]): { blocked: boolean; attrName?: string };
}
//#endregion

//#region enhanceOn
/**
 * One event that can start an enhancement, with how to find the element to
 * enhance from the event.
 */
export interface SpawnOnEvent {
    /** The event type, e.g. 'click', 'focusin', 'beforematch' */
    type: string;
    /**
     * How to find the element to enhance. Default 'closest': `closest(matching)`
     * from the event's target (as retargeted at the root).
     * - 'byIdrefs': `closest` first; then the elements named by the target's
     *   `aria-labelledby`, then the elements whose `aria-controls` names the
     *   target's id (each checked with `matches`, then `closest`).
     * - 'static': `SpawnClass.locate(target, matching, root)`, once the spawn
     *   module is loaded.
     */
    locate?: 'closest' | 'byIdrefs' | 'static';
}

/**
 * Defaults an enhancement's EMC can declare for `enhanceOn`, in
 * `enhConfig.spawnOn`. A page's `EnhanceOnConfig` overrides each field.
 */
export interface SpawnOnConfig {
    /** Events that can start the enhancement. A string means `{ type, locate: 'closest' }`. */
    events?: string | SpawnOnEvent | Array<string | SpawnOnEvent>;
    /** Name of the instance method that receives the triggering event(s). See SpawnEventRecord. */
    handOff?: string;
    /** 'idle': import the spawn module in requestIdleCallback, before any event. Default false. */
    preload?: 'idle' | false;
}

/**
 * One entry of `enhanceOn(root, configs)`, or of the `enhanceOn` option of
 * assignGingerly / assignFrom. Plain JSON. Each field but `emc` overrides the
 * EMC's default (`enhConfig.matching`, `enhConfig.spawnOn.*`).
 */
export interface EnhanceOnConfig {
    /** Path to the EMC JSON file (dynamically imported) */
    emc: string;
    /** The event(s) that can start the enhancement. Overrides `enhConfig.spawnOn.events`. */
    event?: string | SpawnOnEvent | Array<string | SpawnOnEvent>;
    /** CSS selector for the elements to enhance. Overrides `enhConfig.matching`. */
    matching?: string;
    /** Overrides `enhConfig.spawnOn.handOff`. */
    handOff?: string;
    /** Overrides `enhConfig.spawnOn.preload`. */
    preload?: 'idle' | false;
}

/**
 * Options for `enhanceOn`.
 */
export interface EnhanceOnOptions {
    /** Removes every listener when aborted. Without one, the listeners stay for the life of the page. */
    signal?: AbortSignal;
    /** Permission settings; `crossDomainImports` allows cross-domain EMC paths. */
    permissionProcessor?: PermissionProcessor;
}

/**
 * What `enhanceOn` passes to the instance's hand-off method (`spawnOn.handOff`,
 * e.g. `takeSpawnEvent`), once per event that arrived before the instance was
 * ready, in order. Captured while the event was dispatching, since
 * `composedPath()` and `currentTarget` are gone afterwards.
 */
export interface SpawnEventRecord {
    /** The triggering event. Its dispatch is over: don't call preventDefault on it. */
    event: Event;
    /** `event.composedPath()[0]`, the innermost target, even inside a shadow root */
    origin: EventTarget;
    /** The element the enhancement was spawned on */
    matched: Element;
}
//#endregion
