/*!
 * Stylized effect layers, ported from VFX.LAB (https://github.com/spellbound-labs/vfx.lab), MIT License,
 * Copyright (c) 2026 Spellbound Labs. Full licence: src/effects/stylized/LICENSE-vfxlab.
 *
 * Three layers that draw the hand-painted game-effect look from one shader each, every frame a pure function of
 * time (so a spell scrubs exactly): SurfaceMesh (rings, discs, columns, domes, spikes with a noise that burns
 * away), Ribbon (trails, slashes, beams, lightning along a PathData) and GpuParticles (computed on the GPU, with
 * drawn size/alpha curves and 18 sprite shapes). First used by `src/spells/targeted/starbreakerLanceStylized.ts`.
 */
export * from './core';
export * from './path';
export * from './surface';
export * from './ribbon';
export * from './particles';
export * from './look';
