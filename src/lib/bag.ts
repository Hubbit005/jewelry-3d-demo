import {useSyncExternalStore} from 'react';

/**
 * The bag: a tiny external store, so the configurator, the collection and
 * the drawer share it without lifting state. No checkout; prices are fictional.
 */

export type BagItem = {key: string; name: string; detail: string; price: number; image: string; qty: number};
type BagState = {items: BagItem[]; open: boolean};

let state: BagState = {items: [], open: false};
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const bag = {
  get: () => state,
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  add(item: Omit<BagItem, 'qty'>) {
    const found = state.items.find((i) => i.key === item.key);
    const items = found
      ? state.items.map((i) => (i.key === item.key ? {...i, qty: i.qty + 1} : i))
      : [...state.items, {...item, qty: 1}];
    state = {items, open: true};
    emit();
  },
  setQty(key: string, qty: number) {
    state = {...state, items: state.items.flatMap((i) => (i.key !== key ? [i] : qty > 0 ? [{...i, qty}] : []))};
    emit();
  },
  setOpen(open: boolean) {
    state = {...state, open};
    emit();
  },
};

export function useBag() {
  return useSyncExternalStore(bag.subscribe, bag.get, bag.get);
}

export const formatPrice = (eur: number) =>
  new Intl.NumberFormat('en-IE', {style: 'currency', currency: 'EUR', maximumFractionDigits: 0}).format(eur);
