import { ElementEnhancementGateway, SpawnContext } from "../assign-gingerly/types";

/** The ARIA states be-selective can move. */
export type SelectionState = 'aria-selected' | 'aria-current' | 'aria-pressed';

/**
 * An item, however the caller knows it:  the element, a WeakRef to it, its id
 * (a string), or its index within the group (a number).
 */
export type ItemRef = Element | WeakRef<Element> | string | number;

export interface EndUserProps {
    /** CSS selector for the items.  Inferred from the group's role / the items' ARIA if omitted. */
    itemSelector?: string;
    /** The ARIA state to move.  Inferred if omitted. */
    state?: SelectionState;
    /** A boolean property (or, where there's no such property, attribute) to set on each item as well. */
    itemProp?: string;
    /** Focus moving to an item chooses it. */
    followsFocus?: boolean;
    /** Don't scroll the chosen tab into view. */
    noScroll?: boolean;
    /**
     * The selected item, read from the DOM.  Set it to choose an item from code.
     * A value that names no item, or a disabled one, changes nothing.
     */
    get selectedItem(): Element | null;
    set selectedItem(value: ItemRef | null | undefined);
}

export interface AllProps extends EndUserProps {
    enhancedElement: Element & ElementEnhancementGateway;
    initialized?: boolean;
    resolved?: boolean;
}

export type AP = AllProps;
export type PAP = Partial<AP>;
export type ProPAP = Promise<PAP>;

export interface Actions {
    init(self: AP, enhancedElement: Element, ctx: SpawnContext, initVals?: PAP): Promise<void>;
    hydrate(self: AP): PAP;
}

/** Fired from the group, as `change`, once per actual change of selection. */
export interface IItemChangeEvent extends Event {
    /** The item now selected. */
    readonly item: Element;
    /** The item selected before, if there was one. */
    readonly previousItem: Element | null;
}

/** One item, as the pure model (selection.js) sees it. */
export interface ItemState {
    selected: boolean;
    disabled: boolean;
    /** Index into GroupState.panels, if the item has a panel. */
    panel?: number;
}

export interface GroupState {
    items: ItemState[];
    /** One entry per distinct panel. */
    panels: { focusable: boolean }[];
    /** The group has a focusgroup attribute. */
    focusgroup: boolean;
    followsFocus: boolean;
}

export interface SelectionEvent {
    type: 'click' | 'focus' | 'beforematch' | 'set';
    /** Index of the item.  -1, or anything else out of range, is no item. */
    index: number;
}

export interface Changes {
    items: { selected: boolean; focusgroupstart?: boolean }[];
    panels: { shown: boolean; tabStop: boolean }[];
}
