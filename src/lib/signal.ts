/** Tells components that a value saved in this browser changed, here or in another tab. */
export function createSignal() {
  const listeners = new Set<() => void>();
  return {
    notify() {
      listeners.forEach((listener) => listener());
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      window.addEventListener('storage', listener);
      return () => {
        listeners.delete(listener);
        window.removeEventListener('storage', listener);
      };
    },
  };
}
