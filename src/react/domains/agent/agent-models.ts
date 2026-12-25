import type { AgentAvailableModel, AgentThinkingLevel } from './types'

const LEVEL_NAMES = {
  off: 'Off',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
} satisfies Record<AgentThinkingLevel, string>

export function shortModelLabel(label: string): string {
  return label.replace(/^Claude\s+/i, '')
}

export function thinkingName(level: AgentThinkingLevel): string {
  return LEVEL_NAMES[level]
}

export function thinkingPillLabel(level: AgentThinkingLevel): string {
  return level === 'off' ? 'No thinking' : LEVEL_NAMES[level]
}

export function thinkingFooterLabel(level: AgentThinkingLevel): string {
  return level === 'off' ? 'No thinking' : `${LEVEL_NAMES[level]} thinking`
}

export function offersThinking(
  model: Pick<AgentAvailableModel, 'thinkingLevels'>,
): boolean {
  return model.thinkingLevels.length > 1
}

export function thinkingForModel(
  model: Pick<AgentAvailableModel, 'thinkingLevels' | 'defaultThinking'>,
  thinking: AgentThinkingLevel,
): AgentThinkingLevel {
  return model.thinkingLevels.includes(thinking)
    ? thinking
    : model.defaultThinking
}

export function conversationTitle(text: string): string {
  const title = text.trim()
  if (title.length <= 80) return title
  const prefix = title.slice(0, 80)
  const boundary = prefix.lastIndexOf(' ')
  return boundary > 0 ? prefix.slice(0, boundary) : prefix
}
