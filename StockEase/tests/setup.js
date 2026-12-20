/**
 * Minimal in-memory localStorage so business-logic modules
 * can be unit tested in Node without a browser.
 */
export function installLocalStorage() {
    let store = {};
    globalThis.localStorage = {
        getItem: key => (key in store ? store[key] : null),
        setItem: (key, value) => { store[key] = String(value); },
        removeItem: key => { delete store[key]; },
        clear: () => { store = {}; }
    };
}

export function resetStorage() {
    globalThis.localStorage.clear();
}

installLocalStorage();
