/**
 * Which look a hero's spells are drawn with (2026-12-01). The heroes moved to the stylized layers keep their older drawing
 * beside the new one, chosen per effect by `settings.look`: 'stylized' by default, 'classic' when the address says `?fx=old`
 * (as `?figs=old` shows the older models). Only the drawing changes: hits, timing, telegraphs and records are the same code.
 */
export type Look = 'classic' | 'stylized';

const FX_OLD = typeof location !== 'undefined' && new URLSearchParams(location.search).get('fx') === 'old';

/**
 * The look a new effect starts with. A measuring tool can force one with a global `FX_LOOK` set before the fight
 * (pipeline/tools/perf.py `--set '{"globals":{"FX_LOOK":"classic"}}'`).
 */
export const defaultLook = (): Look => {
  const forced = (globalThis as { FX_LOOK?: Look }).FX_LOOK;
  return forced ?? (FX_OLD ? 'classic' : 'stylized');
};
