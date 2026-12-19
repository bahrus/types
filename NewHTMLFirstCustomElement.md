


## Reference Implementations

- **[scratch-box](https://github.com/bahrus/scratch-box)** — A visual, form-associated custom element with a declarative shadow DOM template and zero custom element JavaScript. Demonstrates `cede` script definition from a static `root.html` and JSON feature configuration.

- **[plus-minus](https://github.com/bahrus/plus-minus)** -- Expand / Collapse component - More robust examples of dynamic DOM manipulation with the help of roundabout configuration.  Also demonstrates use of the DX libraries to get typing intellisense help.

- **[side-burger](https://github.com/bahrus/side-burger)** -- Side Drawer component with menu. Shows integration with many features, including swipe-dismiss, focus-trap-feature, others

- **[up-down-counter](https://github.com/bahrus/up-down-counter)** -- Shows use of toLocaleString() formatting.

- **[css-charts](https://github.com/bahrus/css-charts)** -- Wrapper around [charts.css](https://chartscss.org/). Demonstrates: reflecting boolean props onto a child element as CSS classes with the multi-invoke (`=*`) operator (see [Step 7 → "toggle a CSS class from a boolean property"](#how-can-i-toggle-a-css-class-from-a-boolean-property)); list rendering with `manageTemplateList`; and **"penciling in"** a package-local feature subclass (`CSSChartsH2OTable extends H2OTable`) via a string `spawn` when a shared feature needs element-specific logic (see [Step 7 → "give a shared feature element-specific logic"](#how-do-i-give-a-shared-feature-element-specific-logic-penciling-in)). Its `Chats/Conversion.md` is a blow-by-blow log of the trans-render → assign-gingerly conversion.


## Step 4

Add the following additional dependencies in package.json:

```json
{
...
  "dependencies": {
    ...
    "be-hive": "0.1.16",
    "imp-h": "0.0.5",
    "mount-observer": "0.1.50"
  }
}
```

## Step 5

Add the additional mappings to import.html

```json
    "be-hive/": "/node_modules/be-hive/",
    "imp-h/": "/node_modules/imp-h/",
    "mount-observer/": "/node_modules/mount-observer/",
```

## Step 6

Create an html file that provides the shadowDOM content, in a `<template shadowrootmode>` inside the element's tag.

It can contain other stuff outside that template: imp-h only takes the template (the first `<template shadowrootmode>` in the file), and its `shadowroot*` attributes (`shadowrootdelegatesfocus`, `shadowrootclonable` and so on) become the shadow root's options.

<details>
    <summary>Without Shadow DOM: the `<?start>` / `<?end>` markers</summary>

Only if the element should have **no** shadow root, leave out the `<template shadowrootmode>` and put the content between `<?start>` and `<?end>` markers instead. imp-h then appends what's between them to the element's light DOM.

```html
<my-element>
    <?start>
    <span class=label>Hello</span>
    <?end>
</my-element>
```

The markers are **ignored** whenever the file has a `<template shadowrootmode>`, so don't add them to a template: they do nothing there.

</details>


<details>
    <summary>For example:</summary>

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>plus-minus</title>
</head>
<body>
    <plus-minus>
        <template shadowrootmode="open">
            <style adopt>
                div, section {
                    display: inline;
                }
                button {
                    background-color: transparent;
                    background-repeat: no-repeat;
                    border: none;
                    cursor: pointer;
                    overflow: hidden;
                    outline: none;
                    margin: 0;
                    padding: 0;
                    position: relative;
                    top: 2px;
                }
                :host{
                    margin: 0;
                    padding: 0;
                    display: inline;
                }
            </style>
            <section>
                <button disabled type=button name=expand part="collapsed expand button" aria-label="Show Details">
                    <svg width="16px" height="16px" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" fill="currentColor" class="bi bi-plus-square">
                        <path d="M14 1a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h12zM2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2H2z"/>
                        <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z"/>
                    </svg>
                </button>
                <button disabled type=button name=collapse part="expanded collapse button" aria-label="Hide Details" hidden>
                    <svg version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px" width="16px" height="16px" viewBox="0 0 64 64" enable-background="new 0 0 64 64" xml:space="preserve">
                        <g>
                            <line fill="none" stroke="#000000" stroke-width="4" stroke-miterlimit="10" x1="14" y1="31" x2="50" y2="31"/>
                        </g>
                        <rect x="1" y="1" fill="none" stroke="#000000" stroke-width="6" stroke-miterlimit="10" width="62" height="62"/>
                    </svg>
                </button>
            </section>
        </template>
    </plus-minus>
</body>
</html>
```

</details>

If using element enhancement / custom attribute libraries, include the be-hive folder:

<details>
    <summary>For example:</summary>

```html
<html>
<head>
    <title>scratch-box</title>
    <link rel=stylesheet href="https://fonts.googleapis.com/css?family=Indie+Flower">
</head>
<body>
    <scratch-box>
        <template shadowrootmode=open>
            <style adopt>
                :host[hidden]{
                    display:none;
                }
                :host{
                    display:block;
                    background-color: HSL(250, 22%, 41%);
                    padding: 1vw;
                }
                :has(input[disabled]){
                    opacity: 0.5;
                }
                .checkbox-wrapper {
                    position: relative;

                    margin: .5em 1em;
                    font-size: 3em;
                    color: #eee;
                    font-family: Indie Flower;
                }

                svg { 
                    width: 1em;
                    height: 1em;
                    position: absolute;
                    left: 0.5em; 
                    top: .3em;
                    border: 2px solid #eee;
                }

                label {
                    display: block;
                    padding: .25em .5em .25em 2em;
                    position: relative;
                    cursor: pointer;
                }

                input[type="checkbox"] {
                    opacity: 0;
                    position: absolute;
                    left: .75em;
                    top: .75em;
                }

                label svg path {
                    transition: stroke-dashoffset .4s linear;
                }

                input[type="checkbox"]:checked ~ label svg {
                    border-color: #111;
                }

                input[type="checkbox"]:checked ~ label svg path {
                    stroke-dashoffset: 0;
                    stroke: currentColor;
                }

                input[type="checkbox"] ~ label svg path {
                    stroke: #eee;
                }

                input[type="checkbox"]:checked ~ label {
                    color: #111;
                    text-decoration: line-through;
                }

                input[type="checkbox"]:focus ~ label {
                    outline: 2px solid black;
                }
            </style>
            <form class="checkbox-wrapper">
                <!--  length of the path is 270px -->
                <input 🪢 name=value type="checkbox" id="option"/>
                <link itemprop=value>
                <label for="option">
                    <slot name="labelTxt">scratch-box</slot>
                    <svg viewBox="0 0 60 40" aria-hidden="true" focusable="false"><path d="M21,2 C13.4580219,4.16027394 1.62349378,18.3117469 3,19 C9.03653312,22.0182666 25.2482171,10.3758914 30,8 C32.9363621,6.53181896 41.321398,1.67860195 39,4 C36.1186011,6.8813989 3.11316157,27.1131616 5,29 C10.3223659,34.3223659 30.6434647,19.7426141 35,18 C41.2281047,15.5087581 46.3445303,13.6554697 46,14 C42.8258073,17.1741927 36.9154967,19.650702 33,22 C30.3136243,23.6118254 17,31.162498 17,34 C17,40.4724865 54,12.4064021 54,17 C54,23.7416728 34,27.2286213 34,37" stroke-width="4" fill="none" stroke-dasharray="270" stroke-dashoffset="270" ></path></svg>
                </label>
            </form>
            
            <be-hive>
                <script type=emc-parser 
                        src="be-hive/parsers/parse-grouped-capture-statements.js" 
                        parser-name=parse-grouped-capture-statements></script>
                <script type=emc 
                        src="be-bound/🪢.json" 
                        wait-for-parsers=parse-grouped-capture-statements></script>
            </be-hive>
        </template>
    </scratch-box>
</body>
</html>

```

Key details:

- `shadowrootmode=open` gives the element a declarative shadow DOM that the browser attaches before any script runs.
- The internal checkbox is named `value` and carries the `🪢` emoji attribute. That marks it for the `be-bound` enhancement so the host `value` property and the inner checkbox `checked` state stay in sync.
- `<link itemprop=value>` lets the `faceUp` feature expose the element as a form-associated value without any JS wiring.
- The `<slot name="labelTxt">` lets users provide the label from light DOM via `<span slot="labelTxt">...</span>`.
- `<style adopt>` with `adopt` ensures the styles are adopted into the shadow root instead of a separate `<style>` element.

</details>

So what goes in the `<template shadowrootmode>` (or between the `<?start>` and `<?end>` markers, for an element without Shadow DOM) should be all HTML and CSS, and the only script tags should be one of the types supported by mount-observer -- emc-parser, emc, mountobserver, cede.

Ideally, this standalone html file can serve as a primitive demo of the web component itself, and it's quite acceptable to add a little script or other things outside the template (or the markers) to make the demo page more functional.

## Step 7.

Create el-maker.mjs, which generates the el-maker.json file.

<details>
    <summary>For example</summary>

```JS
//@ts-check

import { writeFileSync } from 'fs';
import { resolve } from 'path';
import { fileURLToPath } from 'url';
import {akaMethods as m, aka, builtInEmoji} from 'assign-gingerly/DX/emojis.js';
import {paths, doAssign, set, smoothOver} from 'assign-gingerly/DX/paths.js';

/** @import {EndUserProps, AP, RuntimeProps} from './types'; */
/** @import {RoundaboutOptions} from './types/roundabout/types' */
/** @import {ElMakerConfig} from './types/el-maker/types' */

const withMethods = [m['🔍']];

const $ = (/** @type {typeof paths<RuntimeProps>} */ (/** @type {any} */(paths)))({withMethods});


/**
 * @type {RoundaboutOptions<AP>}
 */
const raConfig = {
    weakRef: {
        properties: ['expandButton', 'collapseButton'],
        logIfCollected: 'warn'
    },
    assignOptions: {
        akaMethods:{
            '🔍': m['🔍']
        },
    },
    compacts: {
        on_click_of_expandButton_assign: {
            [$.expandButton.hidden.Path]: true,
            [$.collapseButton.hidden.Path]: false,
            expanded: true,
            
        },
        on_click_of_collapseButton_assign: {
            expanded: false,
            [$.expandButton.hidden.Path]: false,
            [$.collapseButton.hidden.Path]: true,
        } 
    },
    merges: smoothOver([
        {
            ifKeyIn: ['clone'],
            ...doAssign(
                set($.expandButton).to($.clone.querySelector('[name=expand]')),
                set($.collapseButton).to($.clone.querySelector('[name=collapse]')),
            )
        },
        {
            ifKeyIn: ['expanded'],
            ...doAssign(
                set($.ariaExpanded).to($.expanded),
                set($.ariaControlsElements.Each.hidden.QMEq).to([$.expanded, false, 'until-found'])
            )
        },
        {
            ifKeyIn: ['disabled'],
            ifAllOf: ['clone'],
            ...doAssign(
                set($.expandButton.disabled).to($.disabled),
                set($.collapseButton.disabled).to($.disabled),
            )
        },

    ]),
    defaultPropVals: {
        disabled: false
    }
}

// withAttrs configuration for parsing element attributes
const withAttrs = {
    base: 'user-counter',
    count: '${base}-count',
    _count: {
        instanceOf: 'Number',
        valIfNull: 0,
    },
    username: '${base}-username',
};

/** @type {ElMakerConfig<AP>} */
const features = {
    assignFeatures: {
        roundabout: {
            customData: {
                raConfig,
            },
            withAttrs
        },
        templateMaker: {}
    }
}

export function render() {
    return JSON.stringify(features, null, 4);
}

const __filename = fileURLToPath(import.meta.url);
const outputFile = __filename.replace(/\.mjs$/, '.json');
writeFileSync(outputFile, render(), 'utf8');
```

</details>

Some non obvious scenarios:

### How can I perform an action when the escape key is pressed somewhere on the document?

Answer:

From the side-burger example.

```JS
const raConfig = {
    ...
    compacts: {
        on_keydown_of_ownerDocument_assignFromEvent: {
            [$.escapeKeyPressed.QMEq.Path]: [['?.key', 'Escape'], true, false]
        }
    },
    merges: smoothOver([
        {
            ifKeyIn: ['expanded'],
            ...doAssign(
                ...
                set($.escapeKeyPressed).to(false)
            )
        },
        ...
        {
            ifAllOf: ['escapeKeyPressed'],
            assign: {
                expanded: false
            }
        }
    ]),
};
```

## How can I set focus after a delay?

Work is underway to improve the DX a bit, but for now:

```JS
{
    delay:100, //milliseconds
    ifAllOf: ['expanded'],
    assign: {
        set($.querySelector('a').focus()).to({}),
    }
},
```

## How can I set externally specified elements to inert?

This is implemented with the [side-burger](https://github.com/bahrus/side-burger) custom element, to see the full context.

Suppose we define a property on the custom element, "inertTarget" which allows the developer to specify css matches from the root document to set to inert when the sidebar is open.  

```JS

// kept separate because "smoothOver" destroys typechecking
/** @type Merges<AP> */
const merges = [
    ...
    {
        ifAllOf: [props.clone, props.inertTarget, props.open],
        ...doAssign(
            set(props.inertTargetElements).to($.ownerDocument.querySelectorAll($.inertTarget)),
            set($.inertTargetElements.Each.inert).to(true)
        )
    },
    {
        ifAllOf: [props.clone, props.inertTarget],
        ifNoneOf: [props.open],
        ...doAssign(
            set($.inertTargetElements.Each.inert).to(false)
        )
    }
];

/** @type {AttrPatterns<AP>} */
const withAttrs = {
    ...
    [props.inertTarget]: 'inert-target',
    [`_${props.inertTarget}`]: {
        mapsTo: props.inertTarget,
    }
}

/**
 * @type {RoundaboutOptions<AP, Actions, AP, 'click' | 'keydown'>}
 */
const raConfig = {
    weakRef: {
        ...
        listProperties: [props.inertTargetElements],
        ...
    },
    
    assignOptions: {
        akaMethods: {
            ...
            '🧺': m['🧺'], //querySelectorAll
        },
        substitutions: {
            inertTarget: '?.inertTarget'
        }
    },
    ...
    merges: smoothOver(merges),
    ...
};
```

[Please fully digest all the attribute parsing tha assign-gingerly provides before configuring the attributes.](https://github.com/bahrus/assign-gingerly/blob/baseline/docs/withAttrs.md) 

### How should I give a property that comes from an attribute a default value?

**Use `valIfNull` in `withAttrs`, not `defaultPropVals`,** whenever the property is also an attribute.

```JS
const withAttrs = {
    variant: 'variant',
    _variant: { sourceOfTruth: true, valIfNull: 'outlined' },   // ✓ the default lives here
};

const raConfig = {
    // defaultPropVals: { variant: 'outlined' }               // ✗ not for an attribute-backed property
};
```

**Why:** for a `sourceOfTruth` property, a `defaultPropVals` entry **overwrites the author's attribute**, and then rewrites the attribute to match. `<my-field variant=filled>` comes out as `variant === 'outlined'`, with `variant="outlined"` in the DOM. (tree-mui's `tm-text-field` ran into this.)

Measured with el-maker 0.0.30, `<x-el variant=filled>` and `<x-el>`:

| Configuration | With `variant=filled` | Without the attribute |
|---|---|---|
| `sourceOfTruth` + `defaultPropVals` | **`outlined`** (attribute overwritten) | `outlined` |
| `sourceOfTruth` + `valIfNull` | `filled` | `outlined` |
| Not a source of truth + `defaultPropVals` | `filled` | `outlined` |
| `valIfNull` **and** `defaultPropVals` | `filled` | the `valIfNull` value: `defaultPropVals` is ignored |

So:

- **An attribute-backed property:** give its default with `valIfNull`. It's safe for every kind, and it's the only safe choice for a source of truth.
- **Don't give both.** With `valIfNull` present, the `defaultPropVals` entry never applies.
- **`defaultPropVals`** is for properties that have no attribute: internal state, and values only set from JavaScript (for example `disabled: false` in the plus-minus example above, which has no `withAttrs` entry).
- **Boolean attributes** also need `customData.booleanAttributes` on `truthSourcer`. Without it, a boolean attribute present in the markup is read as the string `""` (falsy). See truth-sourcer's README.

### How can I display a number with local formatting?

**Goal:** the legacy `xtal-element` transform `"% count": "localize"` wrote
`count.toLocaleString()` (e.g. `30000` → `"30,000"`) into the display element.
Reproduce it declaratively by calling `toLocaleString` from inside the RHS path
string of a `merge`.

**How it works:** the `assign-gingerly` path evaluator normally *reads* each
segment as a property. If a segment names a method that you listed in
`withMethods`, it is *invoked* instead. When that method is the **last** segment,
has **no `|` suffix**, and is **not followed by an argument segment**, it is
called with zero arguments and its **return value becomes the resolved value**.
So `'?.count?.toLocaleString'` resolves to `count.toLocaleString()` → `"30,000"`.

> Contrast with the `|` suffix (e.g. `'?.deref|'`): that also calls the method
> with no arguments but **discards** the return value — use `|` for side effects,
> omit it when you want the result.

**Wiring (in `el-maker.mjs`):**

```JS
import { akaMethods as m } from 'assign-gingerly/DX/emojis.js';

// 1. Register toLocaleString as a callable method for the path evaluator.
//    m['🌐'] is the DX alias for the string 'toLocaleString'.
const withMethods = [m['🔍'], m['🌐']];

const $ = (/** @type {typeof paths<RuntimeProps>} */ (/** @type {any} */(paths)))({ withMethods });

const raConfig = {
    assignOptions: {
        akaMethods: {
            '🔍': m['🔍'],   // querySelector
            '🌐': m['🌐'],   // toLocaleString
        },
    },
    merges: [
        {
            ifKeyIn: ['count'],
            assign: {
                // '?.count?.🌐' works too — the emoji is just an alias for the
                // 'toLocaleString' segment. Both serialize to a plain string.
                '?.countData?.textContent': '?.count?.toLocaleString',
                value: '?.count',
            },
        },
    ],
    defaultPropVals: {
        count: 30000,
        name: '',
    },
};
```

**Passing a locale or options:** append the argument as the next segment, e.g.
`'?.count?.toLocaleString?.en-US'` → `count.toLocaleString('en-US')`.

**Serialization:** `render()` emits the segment as a literal string
(`"?.count?.toLocaleString"`), so the generated `el-maker.json` stays fully
JSON-serializable — no function is ever embedded.

### How can I toggle a CSS class from a boolean property?

**Goal:** the legacy `trans-render` transform `{sa: '.show-primary-axis', o: 'showPrimaryAxis'}`
means "add class `show-primary-axis` when `showPrimaryAxis` is truthy, remove it
otherwise." Reproduce it with the assign-gingerly **multi-invoke** (`=*`)
operator, which calls one `withMethods` method **once per argument-list** on the RHS.

**How it works:** `'?.el?.classList?.toggle =*'` calls `el.classList.toggle(...)`
once for each entry in the RHS array. Each entry is `[className, condition]`. The
`!!` prefix coerces the condition to a real boolean, so a missing / falsy source
*removes* the class instead of flipping it — the whole merge is idempotent.
`toggle` must be listed in `withMethods`.

**Wiring (in `el-maker.mjs`):**

```JS
const raConfig = {
    assignOptions: {
        withMethods: ['querySelector', 'toggle'],
    },
    merges: smoothOver([
        {
            // capture the child once…
            ifAllOf: ['clone'],
            ...doAssign(set($.tableEl).to($.clone.querySelector('table'))),
        },
        {
            // …then (re)run the toggles when the ref appears or any input flips
            ifAllOf: ['tableEl'],
            ifKeyIn: ['tableEl', 'isBar', 'isColumn', 'showLabels', 'showPrimaryAxis'],
            assign: {
                '?.tableEl?.classList?.toggle =*': [
                    ['bar',               '!!?.isBar'],
                    ['column',            '!!?.isColumn'],
                    ['show-labels',       '!!?.showLabels'],
                    ['show-primary-axis', '!!?.showPrimaryAxis'],
                ],
            },
        },
    ]),
};
```

There is no DX (`$` / `set`) token for `=*` yet — write the key and the
`[class, '!!?.prop']` pairs as plain strings inside `assign`. `smoothOver` leaves
them untouched and they serialize straight to JSON.

See [multi-invoke.md](https://github.com/bahrus/assign-gingerly/blob/baseline/docs/multi-invoke.md)
and [css-charts](https://github.com/bahrus/css-charts) (a 10-class example) for more.

### How do I give a shared feature element-specific logic? ("penciling in")

Sometimes a reusable el-maker feature does *most* of what you need but not the
last mile. Example: the `h2o-table` feature scrapes a slotted `<table>` into
`[{ key, value }, …]`, but [css-charts](https://github.com/bahrus/css-charts) also
has to scale those values per `chart-type` (`Math.max`, cumulative sums) —
genuinely imperative code that can't be expressed as a merge.

Rather than fork the feature or drop back to a full custom-element class, **pencil
in a subclass defined inside your package and inject it by string `spawn`:**

1. `MyH2OTable.js` at your package root — override just the hook the base exposes:

   ```JS
   import { H2OTable } from 'h2o-table/H2OTable.js';   // the generic base

   export default class MyH2OTable extends H2OTable {
       massageData(rows) {
           const { chartType } = /** @type {any} */ (this.hostElement);
           /* …element-specific transform… */
           return rows;
       }
   }
   ```

2. Point the feature at it in `el-maker.mjs`:

   ```JS
   const features = {
       assignFeatures: {
           roundabout: { customData: { raConfig }, withAttrs },
           templateMaker: {},
           h2oTable: {
               spawn: 'my-element/MyH2OTable.js',   // resolved via the import map
               customData: { itemprops: ['key', 'value'] },
           },
       },
   };
   ```

Why it works:

- `assignFeatures` uses `featureConfig.spawn` when present and only falls back to
  the catalog `fallbackSpawn` otherwise — so your subclass wins.
- A string `spawn` is dynamically `import()`ed through the page's import map
  (`"my-element/": "/"`), and the module's `default` export (or first exported
  class) is used. `el-maker.json` stays pure JSON — the string is all that's stored.
- The base must expose the hook (`massageData()` here) and any state the subclass
  needs as **public** getters — `#private` fields are invisible across the
  subclass boundary.
- Pull the feature's output into the reactive graph with a merge, gated on
  whatever changes its inputs:
  `{ ifKeyIn: ['slotChangeCount', 'chartType'], assign: { data: '?.h2oTable?.data' } }`.
  The feature re-computes lazily on read; the merge is what makes roundabout
  re-read it.

This keeps the generic feature reusable while the element-specific bit lives where
it belongs. Once the pattern proves out, that logic can be promoted into the
feature itself (config-driven) or published as its own feature.

## Step 8

Run `node el-maker.mjs` (or `npm run build-el-maker` if your `package.json` includes a watch script) to regenerate `el-maker.json`.

Create a build instruction in package.json:

```JSON
"scripts": {
...
"build-el-maker": "node --watch el-maker.mjs",
},
```

## Create the Demo Page

**Only the first instance of the custom element on the page carries the `imp-h`
attribute and the `<script type=precede>`.** That first instance does the
one-time global setup:

- `imp-h="<name>/root.html"` imports the declarative shadow-DOM template once.
- `<script type=precede data-extends=el-maker src="<name>/el-maker.json">`
  registers the element (extends `ElementMaker`, applies the feature JSON) via
  `customElements.define`.

Once the element is defined, **every other instance is just the bare tag** —
repeating `imp-h` or the `precede` script is unnecessary (and wasteful: it
re-imports and re-registers). Subsequent instances upgrade automatically and
reuse the same template and configuration; they can still set their own
attributes.

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dev</title>
    <!-- #include virtual="/imports.html" -->

    <script type=module>
        import 'be-hive/be-hive.js';
        import 'imp-h/imp-h.js';
        import 'el-maker/def.js';
    </script>
</head>
<body>
    <be-hive></be-hive>

    <!-- FIRST instance: imp-h + precede => imports the template and defines the element -->
    <plus-minus imp-h="plus-minus/root.html">
        <script type=precede data-extends=el-maker src="plus-minus/el-maker.json"></script>
    </plus-minus>

    <!-- Every later instance is just the bare tag; attributes still work -->
    <plus-minus></plus-minus>
    <plus-minus expanded></plus-minus>

</body>
</html>
```

<details>
    <summary>How scratch-box is structured</summary>

| File | Role |
|------|------|
| `root.html` | Declarative shadow DOM template, styles, inner form, and enhancement metadata. |
| `el-maker.mjs` | Type-checked configuration generator for the ElementMaker features. |
| `el-maker.json` | Generated JSON consumed by the `cede` script. |

### The template file (`root.html`)

The host element declares its shadow root declaratively, then contains everything needed inside the shadow DOM, including styles, a form element, and a `<be-hive>` block that wires up declarative enhancements:

```html
<scratch-box>
    <template shadowrootmode=open>
        <style adopt>
            :host[hidden] { display:none; }
            :host { display:block; background-color: HSL(250, 22%, 41%); padding: 1vw; }
            /* ... remaining styles ... */
        </style>
        <form class="checkbox-wrapper">
            <input 🪢 name=value type="checkbox" id="option"/>
            <link itemprop=value>
            <label for="option">
                <slot name="labelTxt">scratch-box</slot>
                <svg viewBox="0 0 60 40" aria-hidden="true" focusable="false">
                    <path d="M21,2 ..." stroke-width="4" fill="none" stroke-dasharray="270" stroke-dashoffset="270"></path>
                </svg>
            </label>
        </form>

        <be-hive>
            <script type=emc-parser
                    src="be-hive/parsers/parse-grouped-capture-statements.js"
                    parser-name=parse-grouped-capture-statements></script>
            <script type=emc
                    src="be-bound/🪢.json"
                    wait-for-parsers=parse-grouped-capture-statements></script>
        </be-hive>
    </template>
</scratch-box>
```


Notes:

- `imp-h` observes the `imp-h` attribute and imports the declarative shadow DOM template from `root.html`.
- The `<script type=cede data-extends=el-maker>` tells the mount observer to register the host element by extending `ElementMaker` and applying the feature JSON.
- No JS class file is required because all behavior is provided by the configured ElementMaker features and the declarative shadow DOM.

### When to use this pattern

Use the declarative shadow DOM + `cede` pattern when:

- The element is primarily visual and static.
- You want server-side rendering and progressive enhancement with no client-side custom element class.
- Feature configuration (form association, attribute reflection, reactive wiring, fonts) is sufficient for all behavior.

When you need custom runtime behavior beyond the shared features, fall back to the class-based pattern in the earlier sections and add your own feature.

