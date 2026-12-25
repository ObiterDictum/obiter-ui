import { JSDOM } from 'jsdom'

const runtimeGlobals = new Set([
  'console',
  'process',
  'global',
  'globalThis',
  'Buffer',
  'setTimeout',
  'clearTimeout',
  'setInterval',
  'clearInterval',
  'setImmediate',
  'clearImmediate',
  'queueMicrotask',
  'structuredClone',
  'fetch',
  'WebSocket',
  'crypto',
  'performance',
  'MessageChannel',
  'MessagePort',
  'AbortController',
  'AbortSignal',
  'URL',
  'URLSearchParams',
  'TextEncoder',
  'TextDecoder',
  'atob',
  'btoa',
])

const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  url: 'http://localhost:3000',
  pretendToBeVisual: true,
})

const { window } = dom

const matchMedia = (query: string): MediaQueryList => ({
  matches: false,
  media: query,
  onchange: null,
  addListener: () => {},
  removeListener: () => {},
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => false,
})

Object.defineProperty(window, 'matchMedia', {
  value: matchMedia,
  configurable: true,
  writable: true,
})

for (const key of Object.getOwnPropertyNames(window)) {
  if (runtimeGlobals.has(key)) continue
  const descriptor = Object.getOwnPropertyDescriptor(window, key)
  if (!descriptor) continue
  try {
    Object.defineProperty(globalThis, key, {
      ...descriptor,
      configurable: true,
    })
  } catch {
    continue
  }
}

for (const [key, value] of [
  ['window', window],
  ['document', window.document],
  ['navigator', window.navigator],
  ['location', window.location],
  ['history', window.history],
] as const) {
  try {
    Object.defineProperty(globalThis, key, {
      value,
      configurable: true,
      writable: true,
    })
  } catch {
    continue
  }
}

const elementPrototype = window.Element.prototype
if (typeof elementPrototype.scrollIntoView !== 'function') {
  Object.defineProperty(elementPrototype, 'scrollIntoView', {
    value: () => {},
    configurable: true,
    writable: true,
  })
}

const htmlElementPrototype = window.HTMLElement.prototype
if (typeof htmlElementPrototype.setPointerCapture !== 'function') {
  Object.defineProperty(htmlElementPrototype, 'setPointerCapture', {
    value: () => {},
    configurable: true,
    writable: true,
  })
}
if (typeof htmlElementPrototype.releasePointerCapture !== 'function') {
  Object.defineProperty(htmlElementPrototype, 'releasePointerCapture', {
    value: () => {},
    configurable: true,
    writable: true,
  })
}
if (typeof htmlElementPrototype.hasPointerCapture !== 'function') {
  Object.defineProperty(htmlElementPrototype, 'hasPointerCapture', {
    value: () => false,
    configurable: true,
    writable: true,
  })
}
