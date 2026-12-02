/**
 * Which look a hero's spells are drawn with (2026-12-01). The heroes moved to the stylized layers keep their older drawing
 * beside the new one, chosen per effect by `settings.look`: 'stylized' by default, 'classic' when the address says `?fx=old`
 * (as `?figs=old` shows the older models). Only the drawing changes: hits, timing, telegraphs and records are the same code.
 */
export type Look = 'classic' | 'stylized' | 'tuned';

const FX_PARAM = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('fx') : null;
const FX_OLD = FX_PARAM === 'old';
const FX_TUNED = FX_PARAM === 'tuned';

/**
 * The look a new effect starts with. A measuring tool can force one with a global `FX_LOOK` set before the fight
 * (pipeline/tools/perf.py `--set '{"globals":{"FX_LOOK":"classic"}}'`).
 */
export const defaultLook = (): Look => {
  const forced = (globalThis as { FX_LOOK?: Look }).FX_LOOK;
  return forced ?? (FX_OLD ? 'classic' : FX_TUNED ? 'tuned' : 'stylized');
};

/**
 * 'tuned' (2026-12-02, an experiment, not the default): the stylized look with the hit played in steps and a short glow on the
 * floor (docs/knowledge/vfx-critique.md, docs/spells/stylized/tuned/). Its extra layer is built only when the page asks for it
 * (`?fx=tuned`, or `FX_LOOK = 'tuned'`), so the default game builds nothing more and its fights stay the same. The try's other
 * two changes (the sigil gone soon after the hit, a frost-blue hit flash) were kept and are in the stylized look itself.
 */
export const tunedBuilt = (): boolean => defaultLook() === 'tuned';
