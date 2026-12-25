export const OVERFLOW_VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]
export function findOverflow({
  root = 'body',
  ignore = [],
  allowScrollX = ['[data-scroll-x]'],
  tolerance = 1,
}) {
  const TEXT_LINE_BOX_SLACK = 4
  const issues = []
  const start = document.querySelector(root)
  if (!start) throw new Error(`Overflow check root not found: ${root}`)
  const matches = (element, selectors) =>
    selectors.some((selector) => element.matches(selector))
  const describe = (element) => {
    const id = element.id ? `#${element.id}` : ''
    const label =
      element.getAttribute('data-testid') ?? element.getAttribute('aria-label')
    return `${element.tagName.toLowerCase()}${id}${label ? `[${label}]` : ''}`
  }
  const compare = (name, rect, box, slackY) => {
    const width = document.documentElement.clientWidth
    const left = box ? box.rect.left : 0
    const right = box ? box.rect.right : width
    const sides = []
    if (!box || box.checksX) {
      if (rect.left < left - tolerance) sides.push('left')
      if (rect.right > right + tolerance) sides.push('right')
    }
    if (box?.checksY) {
      if (rect.top < box.rect.top - slackY) sides.push('top')
      if (rect.bottom > box.rect.bottom + slackY) sides.push('bottom')
    }
    if (sides.length > 0)
      issues.push({ element: name, container: box?.name ?? 'viewport', sides })
  }
  const drawsBox = (style) =>
    !['', 'transparent', 'rgba(0, 0, 0, 0)'].includes(style.backgroundColor) ||
    (style.backgroundImage !== '' && style.backgroundImage !== 'none') ||
    ['top', 'right', 'bottom', 'left'].some(
      (side) =>
        parseFloat(style.getPropertyValue(`border-${side}-width`)) > 0 &&
        !['', 'none', 'hidden'].includes(
          style.getPropertyValue(`border-${side}-style`),
        ),
    )
  const visit = (element, parentBox, scrollsX) => {
    if (matches(element, ignore)) return
    const style = getComputedStyle(element)
    if (style.display === 'none' || style.opacity === '0') return
    if (
      typeof element.checkVisibility === 'function' &&
      style.display !== 'contents' &&
      !element.checkVisibility()
    )
      return
    const rect = element.getBoundingClientRect()
    const clipsX = !['', 'visible'].includes(style.overflowX)
    const clipsY = !['', 'visible'].includes(style.overflowY)
    if (rect.width <= 1 && rect.height <= 1 && (clipsX || clipsY)) return
    const isPage =
      element === document.body || element === document.documentElement
    const visible = style.visibility !== 'hidden'
    const hasSize = rect.width > 0 && rect.height > 0
    const leavesFlow =
      style.position === 'absolute' || style.position === 'fixed'
    const isInline = style.display === 'inline'
    const container = leavesFlow ? null : parentBox
    const outsideScroller = style.position === 'fixed' || !scrollsX
    if (visible && hasSize && !isPage && (container || outsideScroller))
      compare(
        describe(element),
        rect,
        container,
        isInline ? TEXT_LINE_BOX_SLACK : tolerance,
      )
    const truncates =
      clipsX &&
      (style.textOverflow === 'ellipsis' ||
        !['', 'none'].includes(style.getPropertyValue('-webkit-line-clamp')))
    if (truncates || element.tagName.toLowerCase() === 'svg') return
    const scrolls = matches(element, allowScrollX)
    const childScrollsX = scrolls || (scrollsX && style.position !== 'fixed')
    const box =
      !isPage && hasSize && (drawsBox(style) || clipsX || clipsY)
        ? {
            name: describe(element),
            rect,
            checksX: !scrolls,
            checksY: !['auto', 'scroll'].includes(style.overflowY),
          }
        : container
    for (const child of element.childNodes) {
      if (child instanceof Element) visit(child, box, childScrollsX)
      else if (visible && child instanceof Text && child.data.trim()) {
        const range = document.createRange()
        range.selectNodeContents(child)
        const textRect = range.getBoundingClientRect()
        if (textRect.width > 0 && (box || !childScrollsX))
          compare(
            `text "${child.data.trim().slice(0, 40)}" in ${describe(element)}`,
            textRect,
            box,
            TEXT_LINE_BOX_SLACK,
          )
      }
    }
  }
  visit(start, null, false)
  return issues
}
export function overflowReport(width, issues) {
  return [
    `${issues.length} overflow ${issues.length === 1 ? 'issue' : 'issues'} at ${width}px:`,
    ...issues.map(
      ({ element, container, sides }) =>
        `- ${element} spills past the ${sides.join(' and ')} of ${container}`,
    ),
  ].join('\n')
}
export async function expectNoOverflow(page, options = {}) {
  const original = page.viewportSize()
  const reports = []
  try {
    for (const viewport of OVERFLOW_VIEWPORTS) {
      await page.setViewportSize(viewport)
      await page.evaluate(async () => {
        await document.fonts.ready
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        )
      }, undefined)
      const issues = await page.evaluate(findOverflow, options)
      if (issues.length > 0)
        reports.push(overflowReport(viewport.width, issues))
    }
  } finally {
    if (original) await page.setViewportSize(original)
  }
  if (reports.length > 0) throw new Error(reports.join('\n\n'))
}
