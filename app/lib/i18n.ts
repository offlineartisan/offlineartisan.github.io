import {en} from '~/locales/en';

type PluralForms = {one: string; other: string};
type MessageValue = string | PluralForms;
type MessageNode = {[key: string]: MessageValue | MessageNode};

//NOTE: The dotted key union for the catalog, e.g. 'tools.backToIndex', so a
//NOTE: typo in a key fails the typecheck instead of rendering the key.
export type MessagePath<T extends MessageNode> = {
  [K in keyof T & string]: T[K] extends MessageValue
    ? K
    : T[K] extends MessageNode
      ? `${K}.${MessagePath<T[K]>}`
      : never;
}[keyof T & string];

export type MessageKey = MessagePath<typeof en>;
export type Vars = Record<string, string | number> & {count?: number};

function lookup(key: string): MessageValue | undefined {
  let node: MessageValue | MessageNode | undefined = en as MessageNode;
  for (const part of key.split('.')) {
    if (!node || typeof node !== 'object') return undefined;
    node = (node as MessageNode)[part];
  }
  return node as MessageValue | undefined;
}

export function t(key: MessageKey, vars?: Vars): string {
  const value = lookup(key);
  if (value === undefined) return key;
  const template =
    typeof value === 'object' ? (vars?.count === 1 ? value.one : value.other) : value;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}

//NOTE: One locale, so the translator is a constant. The hook stays so
//NOTE: components read `const t = useT()` like any other hook.
export function useT() {
  return t;
}
