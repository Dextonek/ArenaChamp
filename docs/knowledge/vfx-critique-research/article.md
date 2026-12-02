# VFX Apprentice: "How Senior VFX Mentorship Fixes Portfolio Blind Spots" and related material

Method note: every page here was read through a summarizing web fetch (WebFetch), not as raw HTML. The main article was fetched twice: once for its content and once to check its headings, its links and its single number. No YouTube video was watched. "ARTICLE" marks what the blog post itself says. "RELATED" marks other VFX Apprentice pages. Anything under Inferences is my own mapping.

Article: https://www.vfxapprentice.com/blog/vfx-portfolio-mentorship-blind-spots
- Title (H1): "How Senior VFX Mentorship Fixes Portfolio Blind Spots".
- Byline: "VFX Apprentice", dated October 8, 2026. No individual author is named, so it is not credited to Jason Keyser.
- The reviewer quoted throughout is Sjors de Laat, a Senior VFX Artist at Tuatara Games and a mentor on the Portfolio Class / Bootcamp.
- Structure: three H2 sections, one for each student piece:
  1. Magic Beam by Harmonie Duquesne
  2. Fantasy Fire by Kally Mihova
  3. Fire Tornado by Jan Šimčík
- The article does not number the blind spots. "Blind spots" appears in the title, and the body calls the beam's problem a "critical gameplay blind spot". The four blind spots below are grouped by me: the beam section covers two themes.
- Its only hyperlinks are the three ArtStation pieces. The bootcamp and the course weeks it mentions are plain text, and it embeds no videos.

## 1. What blind spots does the article name, in what order, and how does it explain each?

### Takeaway
The article walks through three student pieces in this order: a magic beam, a fantasy fire and a fire tornado. Across them, de Laat finds four problems:
- The effect does not tell the player where and when damage lands.
- It ignores the physics and light the viewer expects.
- Secondary elements are over-animated and steal focus from the main shape.
- Motion is uniform enough that the trick behind the effect shows.

Each problem comes with a concrete fix and is tied to one week of the 8-week Portfolio Bootcamp.

### Cited Findings
**Section 1: Magic Beam (Harmonie Duquesne), first theme: gameplay readability.** ARTICLE
- **Problem:** self-taught artists tend to chase visual appeal and forget that a game effect must carry gameplay information. This beam did not show where or when the damage landed. [Article](https://www.vfxapprentice.com/blog/vfx-portfolio-mentorship-blind-spots)
- **Fix:** make the beam brighter, or "hotter", where it exits, to signal energy building at the start and to mark where the damaging area begins and ends. Highlight the effect's edges so it reads better. [Article](https://www.vfxapprentice.com/blog/vfx-portfolio-mentorship-blind-spots)
- **Course week:** Week 2, "Professional VFX Analysis & Gameplay Constraints". [Article](https://www.vfxapprentice.com/blog/vfx-portfolio-mentorship-blind-spots)

**Section 1: Magic Beam, second theme: believable physics and lighting.** ARTICLE
- **Problem:** viewers expect real-world physics without thinking about it, so an effect that ignores physics feels wrong. The article cites Newton's third law (action and reaction) as an example. Its analogy: a torch that does not light its surroundings feels off, and so does a giant magic laser that lights nothing. [Article](https://www.vfxapprentice.com/blog/vfx-portfolio-mentorship-blind-spots)
- **Fix:** give the key moment a stronger flash for impact, and add light that ties the effect into its environment. [Article](https://www.vfxapprentice.com/blog/vfx-portfolio-mentorship-blind-spots)
- **Performance tip:** fake the ground glow with a simple flat card instead of a real point light. [Article](https://www.vfxapprentice.com/blog/vfx-portfolio-mentorship-blind-spots)

**Section 2: Fantasy Fire (Kally Mihova): over-animated secondary elements.** ARTICLE
- **Problem:** intermediate artists tend to assume more motion makes a better effect. Here the flicker and the bright embers pulled attention away from the main flame and made the piece feel chaotic. [Article](https://www.vfxapprentice.com/blog/vfx-portfolio-mentorship-blind-spots)
- **Fixes:** [Article](https://www.vfxapprentice.com/blog/vfx-portfolio-mentorship-blind-spots)
  - Shrink the embers' spawn range so they appear only after the main effect, as supporting detail.
  - Slow the flicker. De Laat's words are "about a half or 2/3rds". One fetch read this as slowing to one-half to two-thirds of the current speed, but the wording could also mean cutting the speed by that much.
  - Never let the flicker drop the intensity to zero. Keep enough variation that it reads as living light.
  - Keep full 0-to-1 changes for where they matter. Starting a scale from about half size can look more natural than growing from zero.
- **Course week:** Week 4, "Applied Timing Theory & Block-In". The mentor drew an intensity graph to fix the rhythm before the artist spent days polishing the wrong details. [Article](https://www.vfxapprentice.com/blog/vfx-portfolio-mentorship-blind-spots)

**Section 3: Fire Tornado (Jan Šimčík): uniform motion and a visible trick.** ARTICLE
- **Problem:** after weeks with a project, an artist stops seeing its repetition. Uniform texture scrolling and one visible driving element (a single card or mesh) show how the effect is built. [Article](https://www.vfxapprentice.com/blog/vfx-portfolio-mentorship-blind-spots)
- **Fixes:** [Article](https://www.vfxapprentice.com/blog/vfx-portfolio-mentorship-blind-spots)
  - Blend in a second noise layer that scrolls at a different speed.
  - Vary the speed of parts such as the tornado's skirt.
  - Add secondary elements (lingering flame licks, sparks, soot) to hide the trick and make the effect feel organic.
  - Apply cause and effect: if the tornado throws rocks, nearby flames should twist in reaction instead of pointing straight up.
  - Add char and soot to the ground.
- **Course weeks:** Weeks 6 & 7, named in the article as "Developing a Critical Eye & Pushing Effects Over the Top". The article mentions de Laat's background on Fortnite and Gears of War 5. [Article](https://www.vfxapprentice.com/blog/vfx-portfolio-mentorship-blind-spots)

### Inferences
- The order runs from the most basic problem to polish: first "does it communicate gameplay?", then "does it sit in the world?", then "is the rhythm and focus right?", then "does it hold up to a long, close look?". This mirrors the bootcamp's own order (Week 2 analysis, Week 4 timing, Weeks 6 and 7 critical eye and push).
- Three of the four fixes are about subtracting or calming: fewer embers, slower flicker, never dropping to zero. Only the tornado fix is mainly about adding layers.

### Gaps
- The article gives no frame counts, durations, reel lengths, value ranges or colour advice. Its only numbers are the flicker slowdown and "start near half size".
- I could not tell from the fetched text whether "a half or 2/3rds" means the new speed or the amount removed.
- I did not view the ArtStation pieces, so I cannot describe the before and after images.

## 2. What does a mentor see that a solo artist does not, and what practices does it recommend?

### Takeaway
The article's thesis: solo artists guess their way through a reel, and a senior artist's feedback catches what the maker cannot see. That means:
- what the effect tells the player;
- the physical expectations a viewer brings;
- over-animation;
- repetition the maker has grown blind to after weeks on the piece.

The recommended practices are timing on an intensity graph and a block-in before polish, layered variation, cause and effect, and cheap fakes for light.

### Cited Findings
**What the article says a mentor sees.** ARTICLE
- The article opens by saying solo artists often guess their way through demo reels, and that feedback from senior industry artists fixes the blind spots that make portfolio pieces fall short. [Article](https://www.vfxapprentice.com/blog/vfx-portfolio-mentorship-blind-spots)
- **Judging as a designer would:** the mentor reads the effect as gameplay communication (where and when damage lands), not only as a picture. [Article](https://www.vfxapprentice.com/blog/vfx-portfolio-mentorship-blind-spots)
- **Seeing past fatigue:** after weeks on a project the artist stops noticing repetition, and a fresh senior eye sees it at once. [Article](https://www.vfxapprentice.com/blog/vfx-portfolio-mentorship-blind-spots)
- **Catching problems early:** de Laat mapped an intensity graph to fix the fire's rhythm before the artist spent days on the wrong details. [Article](https://www.vfxapprentice.com/blog/vfx-portfolio-mentorship-blind-spots)
- **The offer:** the article promotes the Professional VFX Portfolio Bootcamp and its "personalized art direction", with the next 8-week session starting in January 2027. [Article](https://www.vfxapprentice.com/blog/vfx-portfolio-mentorship-blind-spots)

**How the bootcamp delivers feedback.** RELATED
- The course page lists: direct feedback from senior artists, art-directed paint-over breakdowns, weekly assignments and brainstorming sessions, weekly review sessions, and mentor access during the 8 weeks with more feedback in Discord afterwards. [Course page](https://www.vfxapprentice.com/courses/portfolio-bootcamp)
- The mentor is Sjors de Laat. Credits: Fortnite, Godfall: Fire & Darkness, Tales of Runeterra, Sackboy, Gears of War 5. He works at Tuatara Games and has worked with Axis Studios on cinematics. [Course page](https://www.vfxapprentice.com/courses/portfolio-bootcamp)
- The weekly plan on the course page: [Course page](https://www.vfxapprentice.com/courses/portfolio-bootcamp)
  1. Define your goals, update the portfolio, gather references.
  2. Professional VFX Analysis: pick a concept, analyze gameplay constraints, settle on a style.
  3. Art direction and concept art: a drawing or animated sequence.
  4. Applied Timing Theory and Block-In: intensity timing, block-in in the engine, refine timing.
  5. Complete the new effect.
  6. Make Your VFX Shine: the mentor reviews your earlier work with you to build a critical eye.
  7. Pushing Effects Over the Top: large-scale effects and presentation.
  8. Online presence and the reel, including what recruiters look for.
- Workload and logistics: about 12 hours a week, an hour-long live lecture each week in Discord, optional daily lab hours. [Course page](https://www.vfxapprentice.com/courses/portfolio-bootcamp)

**Practices from other VFX Apprentice posts.** RELATED
- **Block in before polish.** Build the effect with grey, simple shapes and particles, and adjust the timing until it feels satisfying before adding textures or shaders. Simple shapes are far easier to retime. ["Soul of Effects" timing post, Aug 20, 2025](https://www.vfxapprentice.com/blog/the-soul-of-effects-what-is-timing-in-vfx)
- **Make the noise first.** Vocalize the effect's sound, record several versions and study them, noting the wind-up length, when the climax comes and how long it lasts, the fall-off, and the spikes. [Timing post](https://www.vfxapprentice.com/blog/the-soul-of-effects-what-is-timing-in-vfx)
- **Build a reference library.** The timing workshop's Week 1: study professional reference effects, break them down, and keep a personal library of punchy effects. [Timing workshop post, Oct 27, 2025](https://www.vfxapprentice.com/blog/learn-timing-for-vfx-with-jason-keyser)
- **Feeling first.** The workshop's Week 3 starts from the emotional impact of the effect. Textures and shaders come after, as the tools that make it look polished. [Timing workshop post](https://www.vfxapprentice.com/blog/learn-timing-for-vfx-with-jason-keyser)
- **Ask the people around you.** Discuss timing with sound designers and game designers. Some constraints, such as damage timing in fighting games, limit what can change. [Timing post](https://www.vfxapprentice.com/blog/the-soul-of-effects-what-is-timing-in-vfx)
- **Present it cleanly for review.** From "5 Ways to Make Your Visual FX Portfolio Stand Out" (Aug 7, 2022), written around reviews by Jason Keyser: [5 Ways post](https://www.vfxapprentice.com/blog/5-ways-make-vfx-portfolio-stand-out)
  - Use a neutral background, a static camera and minimal distractions.
  - Show variations in order, for example blasts from small to large, and put explosions side by side to show scale.
  - Do not leave placeholders such as a plain sphere for a character; studios frown on them.
- **Give every element a motivation.** A spear appearing from nothing was criticized; a cloud burst or portal at its origin fixes it. Every effect should have a beginning, middle and end that tells a story. [5 Ways post](https://www.vfxapprentice.com/blog/5-ways-make-vfx-portfolio-stand-out)
- **Judge timing in silence.** Turn off music and distractions. If the effect bores you, it will bore the player. [5 Ways post](https://www.vfxapprentice.com/blog/5-ways-make-vfx-portfolio-stand-out)

### Inferences
- "Give every element a motivation" (2022) and the tornado's cause-and-effect fix (2026) are the same principle, four years apart. It is a recurring note in VFX Apprentice reviews.
- The block-in-first practice explains why the article credits the Week 4 intensity graph with saving days: the rhythm is fixed while the effect is still cheap to change.

### Gaps
- The 2022 post's timestamped review videos (e.g. 691 s, 430 s, 121 s, 152 s) were not watched, so their spoken feedback is not captured.
- There is no recording or transcript of de Laat's reviews of the three pieces.

## 3. Which VFX fundamentals does VFX Apprentice teach, and how do the blind spots map onto them?

### Takeaway
VFX Apprentice teaches a Riot / League of Legends-derived set of fundamentals:
- gameplay information first;
- shape;
- value and a visual budget;
- colour;
- timing and particle lifespans;
- composition.

Alongside them it teaches a timing vocabulary of wind-up / anticipation, climax / impact and fall-off / dissipation, plus spikes, impulse versus rhythm, and crescendo. The article's blind spots fall on gameplay readability, value and illumination, timing and rhythm, and primary-versus-secondary focus. It does not touch colour, shape language or reel editing.

### Cited Findings
**"The Must-Know Artistic Principles of Video Game VFX".** RELATED. Credited to VFX Apprentice, dated Dec 5, 2023, drawn from League of Legends work at Riot. It says five principles but lists six. [Principles post](https://www.vfxapprentice.com/blog/five-artistic-principles-gaming-vfx)
1. **Gameplay and player information:** effects should first teach players how to play.
2. **Shape and storytelling:** shapes are the main way to tell players what is good, what is bad and what to do. Artists get lost in textures and tools and forget the story.
3. **Value and visual budget:** value (light-dark contrast) is the strongest tool for attention. Allocate effort per effect and use value ranges to direct focus.
4. **Colour and palettes:** primary and secondary colours within one effect, colour depth within a theme, complementary colours for clear communication.
5. **Timing, physics and particle lifespans:** study physics and nature to make motion believable. Shorter on-screen life reduces clutter.
6. **Composition and guiding the eye:** layout tricks borrowed from posters, comics and thumbnails.

**"10 Design Tips from the League of Legends VFX Style Guide".** RELATED. Dated Oct 22, 2026, with no named author. It summarizes the style guide by Riot art director Jin Ho Yang, with Jason Keyser credited as instructor. [LoL tips post](https://www.vfxapprentice.com/blog/10-league-of-legends-vfx-design-tips)
1. **Areas of focus.** Split every spell into primary and secondary elements.
   - Primary elements carry gameplay information: high value, a clear silhouette, high opacity, a sharp focal point.
   - Secondary elements add flavour: lower value and opacity, simpler blurred shapes, subtle motion.
2. **Scale of importance.** Size and intensity match the ability's tier: a basic attack must not look like an ultimate.
3. **Value range.** Avoid pure black (0%) and pure white (100%). Paint the body in mid values and keep the brightest spikes for the impact flash or the core of an explosion.
4. **Illumination.** A local emissive glow extends the value range. Its gradient can show a projectile's path, its power tier and its remaining duration.
5. **Saturation.** Saturation draws focus. Environment art stays low and muted, UI is controlled, and VFX gets the highest ceiling.
6. **Complementary colours.** One hue dominates and the opposite stays desaturated and small. Conventions: heal leans green, frost blue, gunpowder orange-red.
7. **Hand-drawn shapes.** Avoid photographic or noisy procedural textures. Mix soft and hard edges, and avoid stacking alpha layers or contradictory shapes.
8. **Movement.** Use motion blur along the direction of travel, or put the brightest, sharpest edge at the leading tip against darker values.
9. **Timing.** Avoid linear curves. Use three stages: a brief anticipation, an impact that peaks within the first quarter of the lifetime, then a smooth dissipation.
10. **Length.** "If your FX feel long, they're way too long." Lingering particles clutter combat, hide silhouettes, and cost overdraw on low-spec machines.

**Timing vocabulary.** RELATED, from the "Soul of Effects" post (Aug 20, 2025). [Timing post](https://www.vfxapprentice.com/blog/the-soul-of-effects-what-is-timing-in-vfx)
- **Phases:** wind-up (anticipation), climax (impact), fall-off (dissipation or follow-through).
- **Spikes:** peaks of intensity. They need not be bright frames.
- **Impulse:** an instant effect with no anticipation that opens at high intensity.
- **Crescendo:** an effect that builds over time.
- **Rhythm:** either regular and flowing (waterfalls, fog, campfires, pickups) or disruptive.
- **Combined patterns:** a fireball moves through rhythm (build-up), impulse (cast), rhythm (travel) and impulse (impact).

**FX Timing Principles course.** RELATED. Instructor Dan Elder. [FX Timing Principles course page](https://www.vfxapprentice.com/courses/fx-timing-principles)
- Lessons: number of frames (timing charts), straight-ahead versus keyframing, ease in and out, anticipation, impulse and rhythm, follow-through, arcs, stretch and smear.
- **Arcs:** curved motion looks natural, and secondary elements should follow arcs too so nothing drops abruptly.

**Timing workshop.** RELATED. Run by Jason Keyser with Primož Femc and Diana Simonyan. Keyser has 13 years in 2D and 3D VFX; his credits include League of Legends, Teamfight Tactics, The Powerpuff Girls and Netflix's Arlo. [Timing workshop post](https://www.vfxapprentice.com/blog/learn-timing-for-vfx-with-jason-keyser)
- Week 1: reference breakdowns.
- Week 2: block-ins.
- Week 3: wind-up, crescendo, follow-through and dissipation.
- Week 4: kitbashing.

**BMS (Big, Medium, Small).** RELATED, from the Elemental Foundation course page as seen in a search snippet. The technique applies to negative shapes as well as positive ones; design with variation in shape, thickness, depth and line weight, and avoid symmetry. [Elemental Foundation course page](https://www.vfxapprentice.com/courses/elemental-foundation)

**Real-world grounding.** RELATED, from the 5 Ways post. Game effects must balance realism and fantasy so players understand them at once. A tornado-and-portal piece by Steinar Hølland read poorly because its direction and shape were slightly off. [5 Ways post](https://www.vfxapprentice.com/blog/5-ways-make-vfx-portfolio-stand-out)

### Inferences
My mapping, not stated by the article:
- **Beam readability** → principle 1 (gameplay information) and LoL tip 1 (primary elements carry the hitbox). "Hotter at the exit" and "highlight the edges" are value moves (tip 3) that mark the damage area.
- **Beam lighting** → LoL tip 4 (illumination) and principle 5 (physics). The flat ground card is the cheap version of tip 4's glow and fits tip 10's concern with performance.
- **Fire over-animation** → LoL tip 1 (secondaries need lower value and subtle motion) and the timing material (rhythm effects; "spikes" kept for where they matter). "Never to zero" and "start at half size" say the same as "do not use full-range spikes everywhere". The intensity graph is the timing post's chart method.
- **Tornado uniformity** → the timing post's "elements moving at different speeds" in crescendo effects, follow-through and secondary motion (FX Timing Principles), and the 2022 post's "every element needs a motivation" (cause and effect).
- **Not covered by the article:** shape language, colour, value ranges as numbers, readability at game distance, reel editing.

### Gaps
- I found no VFX Apprentice page that gives numeric readability rules for game camera distance.
- The full LoL style guide by Jin Ho Yang was not fetched; only VFX Apprentice's summary was.
- The BMS finding comes from a search snippet of the Elemental Foundation page, not a full fetch.

## 4. Concrete numbers and rules of thumb

### Takeaway
VFX Apprentice gives few hard numbers:
- **The article:** slow the flicker by "about a half or 2/3rds", never let intensity reach zero, start a scale near half size.
- **The LoL tips post:** peak within the first quarter of the lifetime; no 0% or 100% values.
- **The timing post:** a 60 BPM heartbeat rule; timing charts over frames 0 to 48.

No reel length and no per-effect frame counts were found in VFX Apprentice material.

### Cited Findings
- **Flicker:** slow it by "about a half or 2/3rds". Intensity never drops to zero. Full 0-to-1 changes only where they matter; start a scale at about half size rather than from zero. ARTICLE [Article](https://www.vfxapprentice.com/blog/vfx-portfolio-mentorship-blind-spots)
- **Impact timing:** peak value and saturation within the first quarter of the effect's lifetime, after a brief anticipation; then a smooth dissipation. RELATED [LoL tips post](https://www.vfxapprentice.com/blog/10-league-of-legends-vfx-design-tips)
- **Value:** avoid 0% (pure black) and 100% (pure white). Use mid values for the body and the top values only for the impact flash. RELATED [LoL tips post](https://www.vfxapprentice.com/blog/10-league-of-legends-vfx-design-tips)
- **Heartbeat rule:** a pace faster than a heartbeat (about 60 BPM) reads as aggressive, slower reads as inviting. So heals run slower than 60 BPM and attacks faster. RELATED [Timing post](https://www.vfxapprentice.com/blog/the-soul-of-effects-what-is-timing-in-vfx)
- **Timing charts:** shown from frame 0 to 48, with position plotted 0 to 1. Denser frame marks mean slower motion. RELATED [Timing post](https://www.vfxapprentice.com/blog/the-soul-of-effects-what-is-timing-in-vfx)
- **Reel order:** RELATED [Timing post](https://www.vfxapprentice.com/blog/the-soul-of-effects-what-is-timing-in-vfx)
  - Arrange reel pieces by intensity, mixing big and small effects, with looping effects to ground the viewer after a peak. The post compares this to the Big, Medium, Small principle.
  - Cut the reel to a song with good rhythm, then export it without the audio.
- **Duration:** "If your FX feel long, they're way too long". A few extra frames of dissipation can hurt frame rate on low-spec machines through overdraw. RELATED [LoL tips post](https://www.vfxapprentice.com/blog/10-league-of-legends-vfx-design-tips)
- **On screen long enough to understand, short enough to stay believable.** No figure is given; the advice is to study how long comparable effects last in shipped games. RELATED [5 Ways post](https://www.vfxapprentice.com/blog/5-ways-make-vfx-portfolio-stand-out)
- **Bootcamp facts:** RELATED [Course page](https://www.vfxapprentice.com/courses/portfolio-bootcamp)
  - 8 weeks, about 12 hours a week.
  - $200 a week, or $1,600 in one payment.
  - Start listed as January 10, 2027.

### Inferences
- In this material, numbers serve as limits (never zero, never pure white, peak early, keep it short) more than as targets. The common thread is restraint.

### Gaps and source conflicts
- **No reel length** was found in any VFX Apprentice page. A 30 to 60 second figure appeared only on non-VFX Apprentice sites and is not used here.
- **No frame counts** were found for anticipation, impact or dissipation. The FX Timing Principles page teaches frame counting with timing charts but gives no values.
- **Price:** the course page says $1,600 in one payment; a search snippet of a checkout page showed $1,400.
- **Start date:** the course page lists January 10, 2027, but its FAQ says Sunday, October 18. The article says January 2027.
- **Art test and interview preparation:** a search snippet credited these to the bootcamp, but the course page fetched today does not mention them.
- **Week names:** the article calls Week 2 "Professional VFX Analysis & Gameplay Constraints" and Weeks 6 and 7 "Developing a Critical Eye & Pushing Effects Over the Top". The course page calls Week 6 "Make Your VFX Shine" (its text describes building a critical eye) and Week 7 "Pushing Effects Over the Top".
- **Post title:** the "five principles" post's title and URL say five, but its body lists six.
