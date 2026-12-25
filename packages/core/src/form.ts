import { KernoElement } from './element.js';
import { ScopedLocalizeController, seedDefaults } from './i18n-core.js';
import type { LocalizeController } from './i18n.js';
import { installProperties } from './properties.js';

const USER_INVALID = 'data-user-invalid';

/** Input types that block implicit submission when a form has no submit button (HTML spec). */
const BLOCKING_INPUT_TYPES = new Set(
  'text,search,url,tel,email,password,date,month,week,time,datetime-local,number'.split(','),
);

function isSubmitButton(el: Element): el is HTMLElement {
  if (el instanceof HTMLButtonElement) return el.type === 'submit';
  if (el instanceof HTMLInputElement) return el.type === 'submit' || el.type === 'image';
  return (
    (el.constructor as { formAssociated?: boolean }).formAssociated === true &&
    (el as Element & { type?: unknown }).type === 'submit'
  );
}

const isDisabledSubmitButton = (
  el: HTMLElement & { isDisabled?: boolean; disabled?: boolean },
): boolean => Boolean(el.isDisabled || el.disabled || el.matches(':disabled'));

const blocksImplicitSubmission = (el: Element): boolean =>
  el instanceof HTMLInputElement
    ? BLOCKING_INPUT_TYPES.has(el.type)
    : (el.constructor as { blocksImplicitSubmission?: boolean }).blocksImplicitSubmission === true;

/**
 * Base for form-associated controls, built on `ElementInternals`.
 *
 * Provides `name`, `disabled` (merged with ancestor `<fieldset disabled>`),
 * `required`, user-invalid state tracking (`data-user-invalid`), and
 * native-like validity accessors. Subclasses push their value with
 * `this.setFormValue()` and handle `formResetCallback()`.
 */
export abstract class FormAssociatedElement extends KernoElement {
  static readonly formAssociated = true;
  static override observeAriaAttributes = true;

  /**
   * Whether the control counts as a "field that blocks implicit submission",
   * like a native text `<input>`: a form without a submit button is only
   * submitted by Enter when it has at most one such field.
   */
  static readonly blocksImplicitSubmission: boolean = false;

  declare name: string;
  declare disabled: boolean;
  declare required: boolean;
  /** Disabled through an ancestor `<fieldset disabled>` (or own attribute). */
  declare protected formDisabled: boolean;

  #interacted = false;
  #loc: ScopedLocalizeController | null = null;

  static {
    installProperties(
      this as unknown as { readonly prototype: FormAssociatedElement & { formDisabled: boolean } },
      {
        name: ['', { reflect: true }],
        disabled: [false, { type: Boolean, reflect: true }],
        required: [false, { type: Boolean, reflect: true }],
        formDisabled: [false, {}, true],
      },
    );
  }

  /** Localized messages in the control's language (see `LocalizeController`). */
  protected get localize(): LocalizeController {
    if (!this.#loc) {
      seedDefaults({ invalidValue: 'Invalid value' });
      this.#loc = new ScopedLocalizeController(this);
    }
    return this.#loc as LocalizeController;
  }

  constructor() {
    super();
    this.addEventListener('invalid', () => {
      this.toggleAttribute(USER_INVALID, true);
    });
  }

  /** Effective disabled state: own attribute or an ancestor fieldset. */
  get isDisabled(): boolean {
    return this.disabled || this.formDisabled;
  }

  get form(): HTMLFormElement | null {
    return this.internals.form;
  }

  get labels(): NodeList {
    return this.internals.labels;
  }

  get validity(): ValidityState {
    return this.internals.validity;
  }

  get validationMessage(): string {
    return this.internals.validationMessage;
  }

  get willValidate(): boolean {
    return this.internals.willValidate;
  }

  checkValidity(): boolean {
    return this.internals.checkValidity();
  }

  reportValidity(): boolean {
    const valid = this.internals.reportValidity();
    this.toggleAttribute(USER_INVALID, !valid);
    return valid;
  }

  /** Marks that the user has edited/interacted with the control and refreshes `data-user-invalid`. */
  protected markInteracted(): void {
    this.#interacted = true;
    this.toggleAttribute(USER_INVALID, !this.internals.validity.valid);
  }

  /** Sets the element's form submission value via `ElementInternals`. */
  protected setFormValue(
    value: File | string | FormData | null,
    state?: File | string | FormData | null,
  ): void {
    this.internals.setFormValue(value, state);
  }

  /** Updates the element's validity state via `ElementInternals` and syncs `data-user-invalid`. */
  protected setValidity(
    flags: ValidityStateFlags = {},
    message?: string,
    anchor?: HTMLElement,
  ): void {
    const err = Object.values(flags).some(Boolean);
    this.internals.setValidity(
      err ? flags : {},
      err ? message || this.localize.term('invalidValue') : undefined,
      err ? anchor : undefined,
    );
    if (this.#interacted || !err) this.toggleAttribute(USER_INVALID, err);
  }

  /**
   * Runs HTML implicit submission for the owning form — what pressing Enter in
   * a native text field does. Activates the form's default (first) submit
   * button unless it is disabled; without one, submits the form only when it
   * has at most one field that blocks implicit submission.
   *
   * The browser never submits a form on Enter from an `<input>` inside a shadow
   * root, so text-entry controls call this from their Enter handler.
   */
  protected submitImplicitly(): void {
    const form = this.form;
    if (!form) return;
    let blockingFields = 0;
    for (const el of form.elements) {
      if (isSubmitButton(el)) {
        if (!isDisabledSubmitButton(el)) el.click();
        return;
      }
      if (blocksImplicitSubmission(el)) blockingFields++;
    }
    if (blockingFields <= 1) form.requestSubmit();
  }

  /** Called by the browser when the disabled state of an ancestor fieldset changes. */
  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }

  formResetCallback(): void {
    this.#interacted = false;
    this.removeAttribute(USER_INVALID);
  }
}
