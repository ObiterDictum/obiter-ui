import { afterEach, beforeEach, describe, expect, it } from 'bun:test'
import {
  expectNoOverflow,
  findOverflow,
  overflowReport,
  type OverflowPage,
} from '../testing/overflow-check'

const BOX = 'border: 1px solid black'

function rectOf(value: string | null | undefined): DOMRect {
  const [left = 0, top = 0, width = 0, height = 0] = (value ?? '')
    .split(' ')
    .map(Number)
  return new DOMRect(left, top, width, height)
}

const originalElementRect = Element.prototype.getBoundingClientRect
const originalRangeRect = Object.getOwnPropertyDescriptor(
  Range.prototype,
  'getBoundingClientRect',
)

beforeEach(() => {
  Object.defineProperty(document.documentElement, 'clientWidth', {
    configurable: true,
    value: 390,
  })
  Element.prototype.getBoundingClientRect = function () {
    return rectOf(this.getAttribute('data-rect'))
  }
  Object.defineProperty(Range.prototype, 'getBoundingClientRect', {
    configurable: true,
    value(this: Range) {
      return rectOf(
        this.startContainer.parentElement?.getAttribute('data-text-rect'),
      )
    },
  })
  Object.defineProperty(document, 'fonts', {
    configurable: true,
    value: { ready: Promise.resolve() },
  })
  globalThis.requestAnimationFrame = (callback) => {
    queueMicrotask(() => callback(0))
    return 0
  }
})

afterEach(() => {
  document.body.innerHTML = ''
  Reflect.deleteProperty(document.documentElement, 'clientWidth')
  Element.prototype.getBoundingClientRect = originalElementRect
  if (originalRangeRect)
    Object.defineProperty(
      Range.prototype,
      'getBoundingClientRect',
      originalRangeRect,
    )
  else Reflect.deleteProperty(Range.prototype, 'getBoundingClientRect')
})

function check(html: string, options = {}) {
  document.body.innerHTML = html
  return findOverflow(options)
}

describe('findOverflow', () => {
  it('passes a layout whose content stays inside its card and the viewport', () => {
    expect(
      check(
        `<section style="${BOX}" data-rect="16 0 358 80">
          <p data-rect="32 16 326 20" data-text-rect="32 16 200 20">Inside</p>
        </section>`,
      ),
    ).toEqual([])
  })

  it('reports an element past the viewport edge', () => {
    expect(check('<div id="wide" data-rect="0 0 420 20"></div>')).toEqual([
      { element: 'div#wide', container: 'viewport', sides: ['right'] },
    ])
  })

  it('reports an element that leaves its card while still inside the viewport', () => {
    expect(
      check(
        `<section id="card" style="${BOX}" data-rect="16 0 200 40">
          <div><button id="action" data-rect="180 30 80 30"></button></div>
        </section>`,
      ),
    ).toEqual([
      {
        element: 'button#action',
        container: 'section#card',
        sides: ['right', 'bottom'],
      },
    ])
  })

  it('reports text wider than the button that holds it', () => {
    expect(
      check(
        `<button id="save" style="${BOX}" data-rect="16 0 60 32" data-text-rect="8 6 120 20">Save everything</button>`,
      ),
    ).toEqual([
      {
        element: 'text "Save everything" in button#save',
        container: 'button#save',
        sides: ['left', 'right'],
      },
    ])
  })

  it('reports content cut off by a clipping container but accepts an ellipsis', () => {
    const cell = (style: string) =>
      `<div id="cell" style="overflow-x: hidden; overflow-y: hidden; ${style}" data-rect="0 0 100 20" data-text-rect="0 0 300 20">A long invented name</div>`
    expect(check(cell(''))).toHaveLength(1)
    expect(check(cell('text-overflow: ellipsis'))).toEqual([])
  })

  it('reports sideways scrolling unless the container is marked as a scrolling row', () => {
    const row = (attribute: string) =>
      `<div id="row" ${attribute} style="overflow-x: auto; overflow-y: auto" data-rect="0 0 390 44">
        <button id="last" data-rect="380 0 90 44"></button>
      </div>`
    expect(check(row(''))).toHaveLength(1)
    expect(check(row('data-scroll-x'))).toEqual([])
  })

  it('still reports a marked scrolling row that is itself too wide', () => {
    expect(
      check(
        '<div id="row" data-scroll-x style="overflow-x: auto" data-rect="0 0 500 44"></div>',
      ),
    ).toHaveLength(1)
  })

  it('accepts content below the fold of a vertical scroller', () => {
    expect(
      check(
        `<div style="overflow-x: hidden; overflow-y: auto" data-rect="0 0 390 100">
          <p data-rect="0 400 390 20"></p>
        </div>`,
      ),
    ).toEqual([])
  })

  it('skips hidden, screen-reader-only and ignored elements', () => {
    expect(
      check(
        `<div style="display: none" data-rect="0 0 900 20"></div>
        <div style="visibility: hidden" data-rect="0 0 900 20"></div>
        <div style="opacity: 0" data-rect="0 0 900 20"></div>
        <div style="overflow-x: hidden; overflow-y: hidden" data-rect="0 0 1 1"><p data-rect="0 0 900 20"></p></div>
        <div class="known" data-rect="0 0 900 20"></div>`,
        { ignore: ['.known'] },
      ),
    ).toEqual([])
  })

  it('measures a badge pinned over a card corner against the viewport only', () => {
    const badge = (rect: string) =>
      `<section style="${BOX}" data-rect="16 10 200 40">
        <span id="badge" style="position: absolute" data-rect="${rect}"></span>
      </section>`
    expect(check(badge('208 4 16 16'))).toEqual([])
    expect(check(badge('380 4 16 16'))).toHaveLength(1)
  })

  it('fails when its root is missing rather than passing an empty page', () => {
    expect(() => check('', { root: '#absent' })).toThrow('#absent')
  })

  it('depends on nothing outside its own source, because it runs inside the page', () => {
    document.body.innerHTML = '<div id="wide" data-rect="0 0 420 20"></div>'
    const isolated: typeof findOverflow = new Function(
      `return (${findOverflow.toString()})`,
    )()
    expect(isolated({})).toHaveLength(1)
  })
})

describe('expectNoOverflow', () => {
  function pageFailingAt(failingWidth: number | null) {
    const widths: number[] = []
    const page: OverflowPage = {
      viewportSize: () => ({ width: 1280, height: 720 }),
      setViewportSize: async ({ width }) => {
        widths.push(width)
        document.body.innerHTML =
          width === failingWidth
            ? '<div id="wide" data-rect="0 0 420 20"></div>'
            : ''
      },
      evaluate: async (run, argument) => run(argument),
    }
    return { page, widths }
  }

  it('checks 1440px and 390px, then restores the original viewport', async () => {
    const { page, widths } = pageFailingAt(null)
    await expectNoOverflow(page)
    expect(widths).toEqual([1440, 390, 1280])
  })

  it('names the width and element at fault and still restores the viewport', async () => {
    const { page, widths } = pageFailingAt(390)
    await expect(expectNoOverflow(page)).rejects.toThrow(
      overflowReport(390, [
        { element: 'div#wide', container: 'viewport', sides: ['right'] },
      ]),
    )
    expect(widths.at(-1)).toBe(1280)
  })
})
