import type { ReactiveControllerHost } from './element.js';
import {
  ScopedLocalizeController,
  seedDefaults,
  translateScoped,
  type KernoLocale,
  type MessageArgs,
  type MessageKey,
} from './i18n-core.js';
import { enMessages } from './locales/en.js';

export {
  registerLocale,
  resolveLang,
  setLabels,
  type KernoLocale,
  type KernoMessages,
  type LabelEntry,
  type MessageArgs,
  type MessageKey,
} from './i18n-core.js';

/** The built-in English locale (always available, used as the final fallback). */
export const en: KernoLocale = { code: 'en', messages: enMessages };

let enSeeded = false;
const ensureEn = (): void => {
  if (!enSeeded) {
    enSeeded = true;
    seedDefaults(enMessages);
  }
};

/** Looks up and formats a message for a language tag. */
export function translate<K extends MessageKey>(
  lang: string,
  key: K,
  ...args: MessageArgs<K>
): string {
  ensureEn();
  return translateScoped(lang, key, ...args);
}

/**
 * Gives a component localized messages and `Intl` formatting for its language,
 * backed by the full built-in English catalog.
 */
export class LocalizeController extends ScopedLocalizeController {
  constructor(host: ReactiveControllerHost & HTMLElement) {
    ensureEn();
    super(host);
  }
}
