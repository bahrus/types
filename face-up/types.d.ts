/**
 * Shared context passed via getSharedContext — contains the
 * ElementInternals instance needed for form control APIs.
 */
export interface FaceUpSharedContext {
    /** The ElementInternals instance for form control APIs */
    internals: ElementInternals;
}

/**
 * Context passed to the FaceUp feature constructor
 */
export interface FeatureSpawnContext {
    key: string;
    optIn: any;
    injection: any;
    featuresRegistry: any;
    shared?: FaceUpSharedContext;
}

/**
 * Validation flags matching the ValidityStateFlags interface.
 * Used with setValidity() to indicate the type of validation error.
 */
export interface ValidationFlags {
    valueMissing?: boolean;
    typeMismatch?: boolean;
    patternMismatch?: boolean;
    tooLong?: boolean;
    tooShort?: boolean;
    rangeUnderflow?: boolean;
    rangeOverflow?: boolean;
    stepMismatch?: boolean;
    badInput?: boolean;
    customError?: boolean;
}

/**
 * Properties that the FaceUp feature exposes.
 * These allow the host custom element to participate in HTML forms
 * via the ElementInternals API.
 *
 * Because the feature is installed as a getter-only property,
 * assignGingerly merges directly into the instance. The consumer
 * simply sets properties (e.g., el.faceUp.value = x) and the
 * setters handle syncing to ElementInternals automatically.
 */
export interface FaceUpProps {
    /**
     * The current form value of the control.
     * Setting this calls setFormValue() on the internals.
     */
    value: string | File | FormData | null;

    /**
     * The control name used when submitting the form.
     */
    name: string;

    /**
     * Internal state for form restoration (optional).
     * If provided, passed as the second argument to setFormValue().
     */
    state: string | File | FormData | null;

    /**
     * Whether the control is currently disabled.
     */
    disabled: boolean;

    /**
     * Whether the control requires a value for form submission.
     */
    required: boolean;

    /**
     * Custom validation message. Setting a non-empty string
     * marks the control as invalid with customError.
     */
    validationMessage: string;
}

/**
 * Internal state
 */
export interface AllProps extends FaceUpProps {
    /**
     * WeakRef to the host custom element
     */
    hostRef: WeakRef<HTMLElement> | null;

    /**
     * The ElementInternals instance from the host (for form control APIs)
     */
    internals: ElementInternals | null;
}

export type AP = AllProps;
export type PAP = Partial<AP>;



export interface CustomData {
    integrateWithRoundabout: boolean;
    /**
     * A selector, run in the host's shadow root, for the native control the
     * value comes from (e.g. "input, textarea"). With it, face-up:
     * - sets host.value from the control on `input`, before the host's own listeners;
     * - re-dispatches the control's `change` from the host;
     * - anchors validation messages at the control;
     * - mirrors the control's validity (flags and message). Call
     *   faceUp.revalidate() after changing a constraint on the control.
     */
    control?: string;
    /**
     * The control has no value of its own (a button, say). face-up then:
     * - doesn't define host.defaultValue or watch the `value` attribute;
     * - leaves the value (null) and state alone on form reset and restore;
     * - ignores `required`.
     * With integrateWithRoundabout, the value, state and required merges and
     * withAttrs entries are left out.
     */
    valueless?: boolean;
}

/**
 * Properties face-up gives the host, or sets on it.
 */
export interface FaceUpHostProps {
    /**
     * Reads and writes the `value` attribute, which is the default value,
     * as on a native input. null when there is no attribute.
     * Defined by onAssigned unless the host already has one.
     */
    defaultValue: string | null;
    /**
     * Set by formDisabledCallback: true while the element is disabled,
     * including by an ancestor <fieldset>.
     */
    formDisabled: boolean;
}
