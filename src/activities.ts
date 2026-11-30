import type { Entry } from './types'

/** The things that can appear as an emoji on a day. Add a line here to add a new kind. */
export interface Activity {
  id: string
  emoji: string
  label: string
  /** Optional web page the legend label links to (opens in a new tab). */
  link?: string
  /** Optional popup the legend label opens instead of a link. */
  popup?: 'keto' | 'sourdough' | 'drinks' | 'weight'
}

export const ACTIVITIES: Activity[] = [
  { id: 'puzzle', emoji: '🧩', label: 'Puzzle' },
  { id: 'walk', emoji: '🥾', label: 'Walk' },
  { id: 'rings', emoji: '⭕', label: 'Rings closed' },
  { id: 'steps', emoji: '👟', label: 'Steps' },
  { id: 'music', emoji: '🎸', label: 'Music' },
  { id: 'sourdough', emoji: '🍞', label: 'Sourdough', popup: 'sourdough' },
  { id: 'photos', emoji: '📷', label: 'Photos' },
  { id: 'game', emoji: '🎮', label: 'Video game' },
  { id: 'keto', emoji: '🥑', label: 'Keto', popup: 'keto' },
  { id: 'alcohol', emoji: '🍷', label: 'Alcohol', popup: 'drinks' },
  { id: 'other', emoji: '✨', label: 'Something else' },
  { id: 'weight', emoji: '⚖️', label: 'Weight', popup: 'weight' },
]

const byId = new Map(ACTIVITIES.map((a) => [a.id, a]))

export function activity(id: string): Activity {
  return byId.get(id) ?? { id, emoji: '•', label: id }
}

/** The kinds of activity that show an emoji on a day, once each, in the order they happened. */
export function dayActivities(entries: Entry[]): string[] {
  const seen = new Set<string>()
  for (const e of entries) if (!e.noEmoji) seen.add(e.activity)
  return [...seen]
}
