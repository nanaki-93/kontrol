# Hiragame on a phone

The strongest part of Hiragame is its short daily plan. A beginner can follow
a path from kana to workplace conversations, return to a saved practice set
and review phrases without creating an account. Keep the ink, paper, vermilion
and green palette, visible save warnings, optional hints and five existing
navigation destinations. The changes below focus on getting to the first
useful minute of study.

This is a source review of the sibling Hiragame checkout and its existing
local build on 18 December 2026. Paths below are relative to Hiragame.
The layout ideas are proposals. No deployment or Hiragame files were changed.

## First release priorities

### 1. Make the first lesson usable on a slow connection

The catalog lists 104 practice sets and 19 lessons. In
`site/src/jsMain/kotlin/com/github/nanaki_93/content/BundledContentLoader.kt`
the 30-second timeout covers the catalog plus a sequential loop over all
123 documents. With a hypothetical 250 ms per uncached response, 124 reads
alone take 31 seconds. Actual latency will vary.
My path, Lessons, Review and individual lessons each construct loaders.
The offline worker also fetches its release assets serially.

Share one validated bundle per content version across routes. Start with a
generated compact release file fetched once, retaining the existing reference,
version and integrity checks. If retaining individual resources, cap parallel
reads at four to six and preserve deterministic validation order. Keep the
previous complete release usable until the new one is verified. A failed
refresh should leave saved work accessible. Expose a small retry action.

### 2. Put the next study action first

`pages/Index.kt` places the welcome area before the daily plan. The page
then contains a weekly rhythm, progress roadmap, longer study plan, reference
desk and grouped practice sets. The phone rules in `learning.css` keep the
39 px heading and an illustration up to 290 px wide before the plan.

Show one primary action with the exact next unit and minutes. If a session
is unfinished, lead with Resume. Otherwise lead with the next planned review
or lesson. Keep the weekly row compact. Move the longer plan and study desk
into separate disclosures. Keep the illustration small for returning readers.
A useful design target is a visible start button before scrolling on a
360 × 740 screen, including a visible storage warning when one exists.

### 3. Make editing kana predictable

In `components/widgets/JapaneseResponseInput.kt` the built-in pad appends
`draft + sign`, and backspace acts on the end of the draft. Tapping inside
the answer and then entering kana can therefore change the wrong part.
Use the input selection range to insert or replace text, restore the caret
after a change and preserve the existing IME composition guard. As an example,
position the cursor between か and こ, tap き and obtain かきこ.

The mobile keypad has 36 × 38 px minimum keys. Its fixed 54 px row label,
nested padding and flex wrapping compete with five kana on narrow screens.
Place the label above each row. Give the five keys equal width and aim for
44–48 px height. Keep the answer, backspace and next action within the visible
viewport. When typing, exchange the five-tab navigation for a compact answer
bar and a clear return action. Keep the native keyboard and custom pad mutually
exclusive. Retain both romaji assistance and direct Japanese input.

## Next improvements

- **Resume after interruptions.** `PracticePlayer.kt` positions the question
  using the window height. Account for the visible viewport when the keyboard
  is open. A phone returning from the background should keep the same prompt,
  answer draft and scroll position. Refresh the daily date and due counts on
  visibility change without restarting a session.
- **Make the study library remember its place.** The filters and query in
  `pages/Topics.kt` live in page-local state. Restore the previous search,
  topic and scroll position when returning from a lesson. Let one tap return
  to the exact list that launched it.
- **Show offline readiness early.** The footer disclosure in
  `components/layouts/PageLayout.kt` is a long way down My path. Include
  a quiet device status by today's plan when offline or when a download
  needs repair. Keep backup and reset separate. Explain that saving on the
  phone does not update the Mac.
- **Use the learning connection selectively.** Start with kana and basic
  sentence patterns. Later, a Kontrol reading about a design choice can lead
  to the matching Japanese dialogue. Keep both study histories independent.
  A future optional return link can use the verified Kontrol hostname after
  a private site exists. Keep account details out of URLs.

## Before the next Hiragame deployment

The local working copy of `.firebaserc` selects `hiragame-f25ba`, while the
tracked version and `.github/workflows/firebase-deploy.yml` name `hiragame`.
The Firebase CLI confirmed the existing `hiragame-f25ba.web.app` site.
Check the intended project, site and CI account before reconciling those
values. The current build also contains a roughly 2.8 MiB JavaScript source
map. It is outside the offline manifest. Consider keeping it out of public
Hosting as well.

The content validator, local runtime validator and release integrity validator
passed against the existing build. All 14 Kontrol scenario links resolved to
reviewed lesson IDs in this checkout. No phone rendering, live OAuth flow or
network timing was measured.
