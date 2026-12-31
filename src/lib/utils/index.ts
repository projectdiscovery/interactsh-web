import type { StoredData } from '@/lib/types/storedData';

export type TupleToRecord<X extends readonly string[]> = {
  [K in X[number]]: null;
};

/**
 * Creates a record from an array of strings
 * @example
 * createRecord(["dns", "http", "https"] as const)
 */
export const createRecord = <X extends readonly string[]>(arr: X): TupleToRecord<X> =>
  arr.reduce(
    (acc, key) => ({ ...acc, [key]: null }),
    {} as TupleToRecord<X>
  );

/**
 * Returns a list of "true" keys in a record
 */
export const trueKeys = <K extends string>(r: Record<K, boolean>): K[] =>
  (Object.keys(r) as K[]).filter((key) => r[key]);

/**
 * Capitalizes the first letter of a string
 */
export const capitalize = (str: string): string =>
  str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();

// interactsh-server matches only ids whose correlation part uses the xid
// alphabet and whose nonce uses z-base-32 (isCorrelationID in
// projectdiscovery/interactsh's pkg/server/util.go).
const xidAlphabet = '0123456789abcdefghijklmnopqrstuv';
const zbase32Alphabet = 'ybndrfg8ejkmcpqxot1uwisza345h769';

/**
 * Reports whether a stored correlation id uses only the xid alphabet. An id
 * generated before the alphabets were fixed can hold w-z, which
 * interactsh-server never matches, so such an id has to be registered again.
 */
export const isXidCorrelationId = (id: string): boolean =>
  id.length > 0 && [...id].every((c) => xidAlphabet.includes(c));

/**
 * Returns the data of a new registration with what the user saved before it:
 * the old tabs with their notes and interactions, notification settings,
 * response export and filter. The tab of the new id is added after the old
 * tabs and selected.
 */
export const keepSavedData = (registered: StoredData, saved: StoredData): StoredData => {
  const increment = saved.increment + 1;
  const newTabs = registered.tabs.map((tab) => ({ ...tab, name: increment.toString() }));
  return {
    ...registered,
    tabs: saved.tabs.concat(newTabs),
    selectedTab: newTabs[0] ?? registered.selectedTab,
    increment,
    data: saved.data,
    notes: saved.notes,
    telegram: saved.telegram,
    slack: saved.slack,
    discord: saved.discord,
    responseExport: saved.responseExport,
    filter: saved.filter,
  };
};

/**
 * Generates a random string of specified length: an xid correlation id when
 * lettersOnly is set, otherwise a z-base-32 nonce
 */
export const generateRandomString = (length: number, lettersOnly: boolean = false): string => {
  const characters = lettersOnly ? xidAlphabet : zbase32Alphabet;
  let result = '';
  for (let i = 0; i < length; i += 1) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
};
