import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'bun:test'

type RGB = [number, number, number]
const srcDir = resolve(__dirname, '..')
const tokensCss = readFileSync(join(srcDir, 'foundation', 'tokens.css'), 'utf8')

function extractBlock(source: string, selector: string): string {
  const match = new RegExp(
    selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/"/g, '[\'"]'),
  ).exec(source)
  if (!match) throw new Error(`theme block ${selector} must exist`)
  const open = source.indexOf('{', match.index)
  const close = source.indexOf('}', open)
  return source.slice(open + 1, close)
}

const darkBlock = extractBlock(tokensCss, '[data-theme="dark"]')
const lightBlock = extractBlock(tokensCss, ':root')

function declarations(block: string): Map<string, string> {
  const map = new Map<string, string>()
  for (const rawLine of block.split(';')) {
    const line = rawLine.trim()
    const colon = line.indexOf(':')
    if (colon <= 0) continue
    const key = line.slice(0, colon).trim()
    const value = line.slice(colon + 1).trim()
    if (key && value) map.set(key, value)
  }
  return map
}

function hslToRgb(h: number, s: number, l: number): RGB {
  const c = (1 - Math.abs(2 * l - 1)) * s
  const hp = (((h % 360) + 360) % 360) / 60
  const x = c * (1 - Math.abs((hp % 2) - 1))
  let r = 0
  let g = 0
  let b = 0
  if (hp >= 0 && hp < 1) [r, g, b] = [c, x, 0]
  else if (hp < 2) [r, g, b] = [x, c, 0]
  else if (hp < 3) [r, g, b] = [0, c, x]
  else if (hp < 4) [r, g, b] = [0, x, c]
  else if (hp < 5) [r, g, b] = [x, 0, c]
  else [r, g, b] = [c, 0, x]
  const m = l - c / 2
  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255),
  ]
}

function parseColor(value: string): RGB | null {
  const hex = value.match(/^#([0-9a-f]{6})$/i)
  if (hex) {
    return [
      parseInt(hex[1].slice(0, 2), 16),
      parseInt(hex[1].slice(2, 4), 16),
      parseInt(hex[1].slice(4, 6), 16),
    ]
  }
  const hsl = value.match(/hsl\(\s*([\d.]+)\s+([\d.]+)%\s+([\d.]+)%/i)
  if (hsl) {
    return hslToRgb(Number(hsl[1]), Number(hsl[2]) / 100, Number(hsl[3]) / 100)
  }
  const rgb = value.match(/rgba?\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)/)
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])]
  return null
}

function luminance([r, g, b]: RGB): number {
  const channel = (value: number) => {
    const s = value / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

function contrast(a: RGB, b: RGB): number {
  const la = luminance(a)
  const lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

function contrastFailures(block: string) {
  const decls = declarations(block)
  const failures: string[] = []
  for (const [key, value] of decls) {
    if (!key.endsWith('-fg')) continue
    const baseKey = key.slice(0, -'-fg'.length)
    const baseValue = decls.get(`${baseKey}-bg`) ?? decls.get(baseKey)
    if (!baseValue) continue
    const fg = parseColor(value)
    const bg = parseColor(baseValue)
    if (!fg || !bg) continue
    const ratio = contrast(fg, bg)
    if (ratio < 4.5) failures.push(`${baseKey}: ${ratio.toFixed(2)}`)
  }
  return failures
}

function cssFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return cssFiles(path)
    return name.endsWith('.css') ? [path] : []
  })
}

describe('design tokens', () => {
  it.each([
    ['light', lightBlock],
    ['dark', darkBlock],
  ])(
    'meets WCAG AA for every -fg/base pair in the %s theme',
    (_theme, block) => {
      expect(contrastFailures(block)).toEqual([])
    },
  )

  it('keeps readable brand accent tokens separate from button fills and paper', () => {
    expect(lightBlock).toContain('--obiter-brand-accent: #33475f;')
    expect(lightBlock).toContain('--obiter-brand-accent-pressed: #283a50;')
    expect(darkBlock).toContain('--obiter-brand: #54698a;')
    expect(darkBlock).toContain('--obiter-brand-accent: #8fa6c4;')
    expect(darkBlock).toContain('--obiter-brand-accent-pressed: #b3c3d8;')
    expect(tokensCss).toContain("[data-theme='dark'] .bg-paper")
  })

  it('covers all 15 redaction categories in both themes', () => {
    const categories = [
      'person-name',
      'email',
      'phone',
      'address',
      'date',
      'government-id',
      'account-number',
      'secret',
      'passport',
      'drivers-license',
      'url',
      'ip-address',
      'national-insurance',
      'case-reference',
      'organisation-name',
    ]
    for (const category of categories) {
      for (const block of [lightBlock, darkBlock]) {
        expect(block).toContain(`--obiter-span-${category}-bg:`)
        expect(block).toContain(`--obiter-span-${category}-fg:`)
      }
    }
  })

  it('defines both light and dark themes and every referenced token', () => {
    const defined = new Set(
      [...tokensCss.matchAll(/(--obiter-[a-z0-9-]+)\s*:/g)].map(
        (match) => match[1],
      ),
    )
    const referenced = new Set<string>()
    for (const file of cssFiles(srcDir)) {
      const source = readFileSync(file, 'utf8')
      for (const match of source.matchAll(/var\((--obiter-[a-z0-9-]+)/g)) {
        referenced.add(match[1])
      }
    }
    const missing = [...referenced].filter((token) => !defined.has(token))
    expect(missing).toEqual([])
  })
})
