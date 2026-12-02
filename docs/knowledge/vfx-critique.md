# Our frost spells mark the wrong moment

> **Tried on 2026-12-02** (Isolde's `tuned` look, `?fx=tuned`; clips, sheets and verdicts in `docs/spells/stylized/tuned/index.html`).
> Two fixes showed and worked: the floor sigil gone about 0.3 s after the hit, cooling to deep blue (blind spot 1), and a
> frost-blue hit flash (`#4fb4e8`) instead of the near-white `#c9efff` (blind spot 5). Two work but are hidden on the hits: the hit played
> in steps (blind spot 3) and a short floor glow (both seen on Rime Armour, where nothing covers them). On the hits they sit under the struck body's flash and the red warning disc, which stays
> about 0.2 s after the hit (blind spot 6). At the moment of impact the game's own flash and warning are the loudest things on
> screen; the next experiments are there (the disc in `src/effects/telegraph.ts`, the flash in `src/arena.ts`, a shared engine file). The research notes behind this report are in
> `docs/knowledge/vfx-critique-research/`.
> **Kept (the user: "Yes, keep both"):** the early sigil exit and the frost-blue hit flash are in Isolde's default look since
> 2026-12-02; `tuned` now adds only the hit in steps and the floor glow.

The VFX Apprentice article reviews three student effects through a senior artist's eyes and finds four kinds of blind spot. An effect fails to show where and when damage lands. It ignores the light and physics a viewer expects. Busy side details steal focus from the main shape. And even, repeated motion lets the viewer see how the effect is built. Each one comes with a concrete fix. Professional reviewers at Riot, Nordeus and elsewhere judge spells in a fixed order: does the effect tell the truth about the hit, does it read, how does it feel, and only then theme, detail and cost. Measured against that order, the worst problem in Isolde's new frost look is that **her floor sigil (the magic-circle disc under a hit) stays the sharpest "danger here" shape on screen for up to about 0.85 s after the damage has landed**. That is almost exactly the article's first blind spot. Close behind it come three gaps a mentor would raise quickly. We judge our spells bigger and slower than a player sees them. No layer of a hit leads the others, so the impact has no sharp first beat. And every stylized spell, frost or fire, is built from the same sigil, star, ring and sparks. Our own rulebooks already contain most of the fixes, but the shared code and the review pictures do not apply them yet. Each blind spot below comes with one small test we can run with the tools we have. One caveat holds throughout: the audit of our own spells read the code and opened seven pictures, but watched no clips and ran no tests, so every claim about our spells is a strong suspicion, not a measurement.

## One senior artist, three student pieces, four blind spots

The article is "How Senior VFX Mentorship Fixes Portfolio Blind Spots", posted by VFX Apprentice on October 8, 2026, with no named author. The reviewer quoted throughout is **Sjors de Laat, a Senior VFX Artist at Tuatara Games**, whose credits include Fortnite and Gears of War 5 ([Article](https://www.vfxapprentice.com/blog/vfx-portfolio-mentorship-blind-spots); [Course page](https://www.vfxapprentice.com/courses/portfolio-bootcamp)).

The argument is simple: solo artists guess their way through a portfolio, and a senior eye catches what the maker has stopped seeing. The piece also advertises an 8-week Portfolio Bootcamp. It does not number its blind spots. It walks through three student pieces, and the grouping into four below is ours, because the beam section covers two themes.

| Piece | Blind spot | The fix |
|---|---|---|
| Magic beam | Does not show where or when damage lands | Hotter where it leaves, bright edges on the damage zone |
| Magic beam | Lights nothing around it | Stronger flash at the key moment; a cheap glow card on the ground |
| Fantasy fire | Flicker and embers steal focus | Fewer, later embers; slower flicker; never fade to zero |
| Fire tornado | Even scrolling shows the trick | A second noise at another speed; varied speeds; cause and effect |

The **beam** problem is the one the article calls a critical gameplay blind spot. Self-taught artists chase looks and forget that a game effect has to carry gameplay information. The fix uses value (how light or dark something is) to draw the outline of the danger ([Article](https://www.vfxapprentice.com/blog/vfx-portfolio-mentorship-blind-spots)).

The beam's second problem is light. Viewers expect physics without thinking about it. A torch that lights nothing feels wrong, and so does a giant laser. De Laat asks for a stronger flash at the key moment, faked cheaply with a flat glowing card on the ground instead of a real light ([Article](https://www.vfxapprentice.com/blog/vfx-portfolio-mentorship-blind-spots)).

The **fire** problem is over-animation: the artist assumed more motion is better. De Laat wants the embers to appear only after the main flame, as support. He wants the flicker slowed by "about a half or 2/3rds"; it is unclear whether that means the new speed or the amount removed. The light should never drop to zero, and a shape can start at about half size instead of growing from nothing. He also drew an intensity graph, a curve of how strong the effect is over time, to fix the rhythm before days went into polishing the wrong frames ([Article](https://www.vfxapprentice.com/blog/vfx-portfolio-mentorship-blind-spots)).

The **tornado** problem is fatigue. After weeks on a piece, the artist no longer sees its repetition. One evenly scrolling noise texture (a cloudy pattern slid across a shape) on one visible card gives the trick away. The fixes add variety and reaction: a second noise at another speed, different speeds for different parts, lingering flame licks and soot. And cause and effect: if the tornado throws rocks, nearby flames should bend in reaction ([Article](https://www.vfxapprentice.com/blog/vfx-portfolio-mentorship-blind-spots)).

Most of these fixes take things away: fewer embers, slower flicker, never to zero. The order also matters. It runs from "does it tell the player the truth?" to "does it survive a long, close look?", the same order as the bootcamp's weeks.

## Professionals check the truth of the hit before its beauty

Wider studio material puts the same priorities in a clearer order. **Riot's team that updates old spell effects ranks gameplay truth first, readability second and theme third.** Gameplay truth means the visual matches the hitbox, the real area where damage applies. Riot names a mismatch between the two as a major source of player anger ([Riot, Behind the scenes of VFX updates](https://www.leagueoflegends.com/en-us/news/dev/dev-behind-the-scenes-of-vfx-updates/); [Riot, Clarity in League](https://www.leagueoflegends.com/en-us/news/dev/clarity-in-league/)).

Riot adds that a spell's visual weight should match how much it matters. It also warns that a long glow that looks like an active spell misleads players ([Riot, Clarity in League](https://www.leagueoflegends.com/en-us/news/dev/clarity-in-league/)). Valorant went further and replaced soft, see-through ability edges with hard, opaque ones that read the same from every side ([Riot Tech, VALORANT Shaders and Gameplay Clarity](https://www.riotgames.com/en/news/valorant-shaders-and-gameplay-clarity)).

Readability comes next. A Nordeus artist reviews a spell by splitting it into its parts. For each part he asks whether it is the focus, how much attention it deserves and how it enters and leaves, and he cuts whatever adds noise ([80.lv, "VFX Staples"](https://80.lv/articles/vfx-staples-shape-color-and-motion/)).

The League style guide, as VFX Apprentice summarises it, gives primary elements the gameplay information: bright, solid, clearly outlined. Secondary elements are dimmer, softer and quieter. It also says to avoid pure white and pure black, and to save the brightest values for the brief moment of impact ([VFX Apprentice summarising Riot's guide](https://www.vfxapprentice.com/blog/10-league-of-legends-vfx-design-tips)). A forum critic suggests a quick test: blur the clip, and the big shapes must still read ([RealtimeVFX explosion critique](https://realtimevfx.com/t/looking-for-feedback-on-explosion-vfx/29528)).

Feel is mostly timing, in three stages: anticipation (the wind-up that warns the enemy), climax (the hit) and dissipation (the fade). Forum critics often ask for a sharp, spiky flash of **one to two frames** at the very start of a hit ([RealtimeVFX](https://realtimevfx.com/t/looking-for-feedback-on-explosion-vfx/29528)). Nordeus puts the most elements, contrast and colour into the climax, and keeps the fade dim and short ([80.lv](https://80.lv/articles/vfx-staples-shape-color-and-motion/)).

Two popular rules come only secondhand, from VFX Apprentice's summary of Riot's guide; the original is no longer online. One is that the hit should peak within the first quarter of the effect's life. The other is that an effect which feels long already is too long ([VFX Apprentice summary](https://www.vfxapprentice.com/blog/10-league-of-legends-vfx-design-tips)).

Two more habits matter for us. Effects are designed and judged from the game's own fixed camera ([80.lv](https://80.lv/articles/vfx-staples-shape-color-and-motion/)), and Riot checks them on every map, in real context ([Riot, Clarity in League](https://www.leagueoflegends.com/en-us/news/dev/clarity-in-league/)). A lead artist says he can spot a flawed effect in a split second, and that short and strong beats long ([Skillsearch](https://www.skillsearch.com/news/item/pyxel-perfect-portfolios-whatdoesaleadvfxartistexpect)).

Cost comes last but is not optional. Reviewers ask about overdraw, the cost of drawing many see-through layers over the same pixels, which is what slows phones ([80.lv](https://80.lv/articles/vfx-staples-shape-color-and-motion/); [Skillsearch](https://www.skillsearch.com/news/item/pyxel-perfect-portfolios-whatdoesaleadvfxartistexpect)).

## Our eight blind spots, worst first

The ranking follows the reviewers' order: truth, then readability, then feel, then shape and colour, then cost. This differs from our own audit, which put the impact timing first. A spell that lies about where the danger is costs players fights; a flat impact costs only drama.

### 1. The floor sigil says "danger here" after the danger has passed

Isolde's shared hit piece, `FrostBurst`, draws a sigil at about the hit radius ([stylized.ts:154](../../src/heroes/frost/stylized.ts)). That follows our own radius rule. But it stays fully visible for most of its life, and the spells let it linger well past the damage: up to about 0.85 s after the Shatter's hit ([icicle.ts:120](../../src/heroes/frost/spells/icicle.ts)), half a second after Hoarfrost's bite ([hoarfrost.ts:64](../../src/heroes/frost/spells/hoarfrost.ts)), and almost a second after Winter's Shatter strikes ([wintersShatter.ts:75](../../src/heroes/frost/spells/wintersShatter.ts)). Its colour also runs from body blue to the pale `hot` blue over its life ([stylized.ts:156](../../src/heroes/frost/stylized.ts)), so it brightens as it fades.

On the Shatter sheet, 0.65 s after the hit, the red warning has gone and the crisp, pale sigil is the only circle left. The old look shows only drifting flakes at that moment.

The same sigil also sits inside the red warning ring during the W and R wind-ups. So one shape means both "about to hit" and "has hit", which weakens both readings. This is the article's beam problem and Riot's lasting-glow problem in one. Our own notes already say to fade by changing state, darkening into ghosts ([VFX_PRINCIPLES.md:99](../VFX_PRINCIPLES.md)).

### 2. We judge the spells bigger and slower than a player sees them

This is the mentor's core point: the maker cannot see what the player sees. Our tools make it worse. The documented "game camera" sheet recipe uses `game: 0.5`, half the real camera distance ([vfx-lab.md:160](../knowledge/vfx-lab.md); [pair-sheet.js:25](../../pipeline/tools/pair-sheet.js)). Which value was used for Isolde's sheets is not recorded. If it was 0.5, every effect on our review pictures is about twice as big as in play.

Our clips run at 24 frames a second by default ([pair-clip.js:9](../../pipeline/tools/pair-clip.js); [vfx-lab.md:144](../knowledge/vfx-lab.md)). The R's 0.04 s impact frame lands on one clip frame or none. The sheets also use the tool page's stand-in dummies, not the real heroes.

There is a second symptom on the W and E sheets: at several moments the old and new columns look almost the same. Much of the new work may be invisible at play size. That fails the art bible's restraint test, which says to remove the weakest layer and check whether anything got worse ([ART_BIBLE.md:147](../ART_BIBLE.md)). It is the article's over-animation problem turned around: side details that cost something and show nothing. Every later test depends on this one, so it is the first experiment to run.

### 3. No layer of a hit leads, and nothing marks the first frame

In `FrostBurst.fire()` every layer gets the same start time ([stylized.ts:225-238](../../src/heroes/frost/stylized.ts)). The dark scorch, ring, blades, dome and star all appear at full visibility on the same frame. Each starts small (10 to 50% of its size) and swells, so the hit is one soft swell of everything at once. Nothing arrives first.

The new look also switches off the old hard star pop at Icicle hits ([icicle.ts:369-371](../../src/heroes/frost/spells/icicle.ts)) and the hand flare at the R strike ([wintersShatter.ts:302-309](../../src/heroes/frost/spells/wintersShatter.ts)). So Q and W hits have no sharp one-or-two-frame accent left. Only camera shake marks the beat.

Our own rules say the opposite. Stagger layers by 2 to 3 frames, pop at about 70% of full size, add the dark core 2 frames later, and put one darker "anti-flash" frame before a whiteout ([VFX_PRINCIPLES.md:45-46, 205, 220](../VFX_PRINCIPLES.md)). The reviewers' one-to-two-frame spiky flash says the same.

This is the article's intensity-graph lesson: draw our hit's strength over time and it is one smooth hump with no spike. The anticipations themselves are fine, at 0.15 to 0.8 s depending on the spell.

### 4. Frost, fire, lightning and void all share one sigil and one recipe

Isolde and all six stylized samples are built from the same parts: a sigil disc, a spiky star, rings, a dome, a light column, a dark scorch disc and sparks. The sigil is one hard-coded magic-circle design; only its number of points changes ([glsl.ts:37-49](../../src/effects/stylized/glsl.ts)). Isolde uses it in four of her five spell variants, and our notes tell the next hero to "copy the shape of the frost pieces" ([vfx-lab.md:150](../knowledge/vfx-lab.md)).

This is the tornado's visible trick at the scale of the whole roster: repeat one card everywhere and the viewer learns the recipe. It also breaks our rule of one signature shape per hero ([ART_BIBLE.md:200](../ART_BIBLE.md)), and the lore rule that a hero's look comes from its place in the Dial. Isolde's truly frosty shapes, the rime ferns (`FrostFerns`), crystals and rime sleeves, come from her older parts ([parts.ts:446](../../src/heroes/frost/parts.ts)). The new pieces sit around them.

### 5. The white moved instead of going away

The toning passes helped. Star gradients no longer start at white, and Isolde mostly keeps white out of her layers. But on the tone-pass sheet several samples are still white at the centre of their hits. The Starbreaker sample still uses gradients that start at pure white ([starbreakerLanceStylized.ts:122](../../src/spells/targeted/starbreakerLanceStylized.ts)).

In real duels, hiding all the new layers removes only about 5 to 15% of the near-white pixels. Most of the rest comes from the opponent's spells and Isolde's older ice and rime. The exception is the moment her Icicle trail passes a body that is flashing from the hit ([vfx-lab.md:131-133](../knowledge/vfx-lab.md)).

That body flash is tinted with the colour the spell passes. Isolde passes `FROST_CSS.hot`, `#c9efff`, a blue so pale it is nearly white ([icicle.ts:287](../../src/heroes/frost/spells/icicle.ts); [arena.ts:437](../../src/arena.ts)). On the Icicle and Hoarfrost sheets the struck target turns into a white cut-out.

Professionals save the brightest value for the spell's own climax; here the brightest thing at the hit is the victim. This is a hypothesis, not a measurement. The flash is capped below the bloom threshold (bloom is the glow added around very bright pixels), so the pale colour has to be tested in a real frame.

### 6. The red warning out-shouts the frost

On the Icicle and Shatter sheets, the red telegraph is the largest, most saturated shape in every frame. A telegraph is the warning zone drawn on the floor before a hit. At the Shatter's impact frame the red fill is at its brightest, with the frost cracks on top of it.

That is the fire's problem in another form: a supporting element pulling focus from the main one at the moment that matters. One caveat: the sheets come from the tool page, and the colour of the player's own casts in the real game was not checked ([telegraph.ts:87](../../src/effects/telegraph.ts)).

### 7. The samples are drawn wider than the areas they hit

The samples were built before we learned that a ring on the floor reads as a hit area ([vfx-lab.md:53-54](../knowledge/vfx-lab.md)). Several run far outside their warning circles:

| Sample | Drawn | Telegraph |
|---|---|---|
| Starbreaker | rings of 9 m and 6.5 m | 2.6 m |
| Ember Comet | ring of 9 m | 4 m |
| Glacial Ricochet | sigil of 3 m | 1.8 m |

Sources: [starbreakerLanceStylized.ts:146,151](../../src/spells/targeted/starbreakerLanceStylized.ts), [emberCometStylized.ts:31,38](../../src/spells/targeted/emberCometStylized.ts), [glacialRicochetStylized.ts:38](../../src/spells/targeted/glacialRicochetStylized.ts).

By the reviewers' rules this is the gravest kind of lie. It ranks low here only because none of these spells is in the game yet. But our notes name the samples as starting points for the next heroes.

### 8. The cost is unsettled, and the look ships before your yes

On the phone profile, typical frames are similar in both looks, but the slowest frames were worse with the new look in both runs. **p99**, the frame time slower than 99% of all frames, was 98 and 119 ms in the old look against 111 and 151 ms in the new.

Draw calls, the separate drawing jobs sent to the graphics card each frame, rose from 204 to 210. Memory use grew by about 1.3 MB more every second ([vfx-lab.md:121-130](../knowledge/vfx-lab.md)). Two runs prove little, and overdraw was not measured.

Meanwhile [look.ts:14-16](../../src/effects/stylized/look.ts) makes the stylized look the default, and the change-log item is already in. [STATUS.md](../STATUS.md) says the look is still waiting on you, so the next deploy would ship it without your yes.

### What the audit did not check

Two of the article's points were not covered. One is ground light: does the R strike light the floor around it, as the beam's glow card would? The other is even scrolling: the column's noise was not inspected for the kind of uniform slide that exposed the tornado. Both are open questions, not findings.

## Conclusion

Our written rules already hold the mentor's fixes: stagger the layers, fade by darkening, show restraint, give each hero one signature shape, never draw wider than the hit. What fails is the step between rule and result, in two places. The shared code (`FrostBurst`) does not build those rules in, so every new hero inherits the gaps. And our review pictures measure brightness and old-versus-new, not what a player perceives in the moment.

By the article's own account, a mentor's main value is seeing the effect as a player would. For us, the cheapest stand-in is honest pictures: full distance, phone size, full speed, real fight. The worst gameplay lie (the lingering sigil) and the soft impact both live in one file and are small edits. But they should be judged on the corrected pictures; fixing them on half-distance sheets would repeat the original blind spot.

## Ranked experiments

Ranked by run order and payoff. Each is a variant to look at side by side, not a change to ship.

1. **Shoot honest pictures first.**
   - **Change:** nothing in the game.
   - **Sheets:** in the tool page, run `_pair([label, label], times, {settings: [{look: 'classic'}, {look: 'stylized'}], caster: [0, 0, 8], game: 1})` ([pair-sheet.js](../../pipeline/tools/pair-sheet.js)). For the Shatter, add `camAt: [x, z]` at the icicle.
   - **Full frame:** sheet cells are 1.6 wide to 1 tall and crop the centre of the canvas, so size the browser canvas to the same shape (for example 1280x800).
   - **Phone copy:** scale a copy of each sheet down to phone width, about 390 px.
   - **Clips:** `_pairClip` ([pair-clip.js](../../pipeline/tools/pair-clip.js)) takes the same `game: 1` and `camAt` options; add `fps: 60`, then encode with `ffmpeg -framerate 60`.
   - **Better looks like:** on the phone-size picture you can point to every new layer. Any layer you cannot see is a candidate to cut. The 0.04 s impact frame shows up in the clip.

2. **A sigil that dies with the hit (Shatter first).**
   - **The catch:** in [stylized.ts:230-231](../../src/heroes/frost/stylized.ts) one `linger` value times both the sigil and the dark scorch. Shortening it would also remove the "spent" scorch we want to keep.
   - **Change:** give the sigil its own duration instead, about 0.3 s after the hit, and a gradient that runs from pale to dark (`FS.hot` to `FS.dark`).
   - **Why Shatter first:** its burst starts at the hit ([icicle.ts:120](../../src/heroes/frost/spells/icicle.ts)). The W and R marks start at the wind-up, where a life-long darkening ramp would already be half dark before the hit.
   - **See it:** stills from experiment 1 at hit + 0.5 s, old against variant.
   - **Better looks like:** asked "where is it dangerous now?", you point to nothing. The floor shows spent, darkening frost, not a bright live circle.

3. **Give the hit a leading frame.**
   - **Change:** in `FrostBurst.fire()` ([stylized.ts:225-238](../../src/heroes/frost/stylized.ts)), offset the start times in seconds: star 0, dome +0.017, ring +0.033, blades and scorch +0.05. A layer with a later start simply stays hidden until then ([surface.ts:262-264](../../src/effects/stylized/surface.ts)).
   - **First frame:** start the star's size curve at about 0.7 instead of 0.1, as our "pop at 70%" rule asks.
   - **Old pop:** keep the old hard star pop for about 0.03 s instead of shrinking it away ([icicle.ts:369-371](../../src/heroes/frost/spells/icicle.ts)).
   - **See it:** the 60 fps clip from experiment 1, at full speed, then stepped frame by frame.
   - **Better looks like:** at full speed the hit reads as "crack, then bloom". Stepping shows one or two sharp frames before the soft layers arrive.

4. **Name-the-spell test, then Isolde's own floor mark.**
   - **Test:** put the ten impact frames on one sheet (six samples, four Isolde hits), in greyscale, at thumbnail size, without labels, and try to name each one.
   - **Variant:** set `sigil: false` on the Shatter burst ([icicle.ts:120](../../src/heroes/frost/spells/icicle.ts)). Let her existing rime ferns (`FrostFerns`, [parts.ts:446](../../src/heroes/frost/parts.ts)) be the floor mark, then repeat the test.
   - **Better looks like:** you can tell every spell from its thumbnail, and Isolde's hits are recognisably hers.

5. **A blue hit flash instead of a near-white one.**
   - **Change:** pass `FROST_CSS.body` (`#4fb4e8`) instead of `FROST_CSS.hot` with each hit, in [icicle.ts:287,361](../../src/heroes/frost/spells/icicle.ts), [hoarfrost.ts:225](../../src/heroes/frost/spells/hoarfrost.ts) and [wintersShatter.ts:260](../../src/heroes/frost/spells/wintersShatter.ts).
   - **Side effect:** the same colour also tints the damage number and status marks ([arena.ts:452-453](../../src/arena.ts)), so judge those too.
   - **See it:** a `_duelLook` film, plus the hide-and-count check for near-white pixels ([vfx-lab.md:92-96](../knowledge/vfx-lab.md)).
   - **Better looks like:** a struck target glows blue rather than turning into a white cut-out, there are fewer near-white pixels, and the spell's own star is the brightest thing at the hit.

6. **Let the red leave first.**
   - **First:** confirm the in-game telegraph colour for your own casts.
   - **Setup:** `_pair` has no telegraph switch, so this needs a temporary toggle on the spell's telegraph list (the Shatter's is at [icicle.ts:388](../../src/heroes/frost/spells/icicle.ts); drawing is in [telegraph.ts](../../src/effects/telegraph.ts)).
   - **Compare:** telegraph on, off, and fading out on the hit frame instead of brightening.
   - **Better looks like:** on the impact frame the frost is the loudest shape, not the red fill.

7. **A radius check before any sample is ported.**
   - **Change:** a small script, for example `pipeline/tools/radius-check.py`, that lists every ring, disc and sigil size in `src/spells/targeted/*Stylized.ts` beside that spell's telegraph radius and flags anything larger.
   - **Better looks like:** no flags, or each flagged ring trimmed back inside its circle before a hero inherits it.

8. **Settle the cost.**
   - **Measure:** with no other agent running, do five runs of each look through `python pipeline/tools/heavy.py run -- python pipeline/tools/perf.py scenes --profiles phone-4x --scenes duel-harbour`. Choose the look with `--set '{"globals":{"FX_LOOK":"classic"}}'` ([look.ts](../../src/effects/stylized/look.ts)). Add one forced worst case: two Shatters and an R at once.
   - **Better looks like:** the slow-frame tails of the two looks overlap across five runs.
   - **Your decision, separately:** if the look is not agreed before the next deploy, [STATUS.md](../STATUS.md) gives the switch. Set `defaultLook` in [look.ts:16](../../src/effects/stylized/look.ts) to `'classic'` and take out the change-log item, so nothing reaches players that you have not approved.
