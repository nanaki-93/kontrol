# Kontrol Web

Kontrol is a local, modular web dashboard built with React, TypeScript,
Node/Express and SQLite. The web app is the repository's only application.
The retired macOS implementation's validation records are preserved in the
[native archive](archive/native/README.md).

## Run on your Mac

For everyday use, double-click **Kontrol.command** in the repository root, or run
`make launch`. The launcher checks Node, installs missing locked dependencies,
builds changed frontend assets and opens the local browser after the service is
ready. It reuses a running Kontrol only when its database instance matches the
requested data directory. Keep the terminal open; Control-C stops the service.
`npm run launch -- --no-open` starts it without opening a browser.
These are user launch actions; validation does not invoke the launcher.

Install Node 22.13 or later, then run from the repository root:

    cd web
    npm ci
    npm run dev

Open http://127.0.0.1:4310. The API and frontend share that exact origin, so
there is one process and one port. The server prints the address but never
launches a browser. Keep the process running while using the dashboard.

For the production frontend:

    cd web
    npm run build
    npm start

The server reads its bundled learning catalog and default feeds from
[web/resources](../web/resources). Include that directory alongside `server/`,
`shared/` and the built `dist/` assets when copying the application. The frontend
requires no external fonts, images or CDN. Core modules work without internet
access while the local service is running. News refresh is an explicit network
operation; article links open the original website.

KONTROL_PORT changes the listening port. KONTROL_DATA_DIR sets an absolute
directory for an independent database:

    KONTROL_PORT=4311 KONTROL_DATA_DIR=/tmp/kontrol-web-scratch npm run dev

The default is web/.data/kontrol.sqlite, ignored by Git. Keep its WAL/SHM
sidecars together with the database. Do not remove .data to troubleshoot a
failed open. Unsupported future schema versions and corrupt included records
are not automatically reset. When keeping a database-file backup, stop the local
server first and copy the whole data directory.

## Dashboard and modules

Today starts with **How much time do you have?** Choose 10, 25 or 45 minutes,
preview a sequence of lesson reading and available briefing stories,
then start. The time windows stay within the selected budget. A short window can
begin a longer lesson; checking off a step never completes the lesson itself.
The current day’s session persists in SQLite. Complete or skip a step, undo a
check-off, or preview a replacement session. Lesson completions after
the session started also count toward that step. A **Daily session** button in
the top bar returns from other pages. Dates follow the browser’s local day.

Above the session, a four-number strip shows lessons read this week against the
weekly target, unread briefing stories, minutes focused today and active
applications (or follow-ups due). Beside the session, **Up next** lists the next
lesson, the lead briefing story and the most urgent job step. **Courses for your
goal** follows, then **Modules** with the widgets. Loading and unavailable states
do not claim that there is no work to do. It seeds no personal activity.
**Modules → Customize** lets you show/hide, move earlier/later, and select
half/full width for each widget; hidden widgets stay hidden until you choose
**Show hidden**. Layout changes save in SQLite. Hiding a widget leaves its full
page and data available.

The primary navigation is **Today, Learning, News**. Jobs, Library, Focus
and Projects remain available as utilities; a compact Focus timer can be opened
from any page. Lessons and saved applications have contextual Focus actions;
the timer and session history link back to the activity, with its title preserved.
Starting a linked session does not replace another active timer.
New workspaces start with Learning, News and Jobs widgets.
Existing layouts are retained. **Customize → Balanced / Learning / Job search**
previews a preset; **Save layout** applies it and Cancel discards the preview.

**Settings → Goals & interests** stores a goal, preferred learning topics,
target roles, interests, a learning path, a weekly lesson target and up to three
world clocks. Interests and target roles prioritize the briefing. Target roles
can be copied into the CV review form before confirmation; confirming that form
also updates the shared target roles. Changing workspace goals alone does not
silently alter a reviewed CV profile or run a new search.

Today includes quick notes and links, configured world clocks and a weekly review. The
review uses the current browser time zone and a Monday week boundary, showing
read lessons, saved stories and application stage changes.
Due application follow-ups are surfaced on Today; they do not schedule background
notifications or send messages. Weekly totals stay visible, with the activity
list under **Activity**. The interface has one calm design system with a light
and a dark mode: **Settings → Appearance** chooses System, Light or Dark, and the
top-bar button switches between light and dark. The choice is stored in this
browser; an earlier “vibe” choice carries over as its light or dark mode. Neutral
surfaces, one indigo accent and local system fonts keep pages quiet; module
colours (News blue, Learning indigo, Focus green, Jobs amber) only mark small
icons and progress. Green indicates success, amber warnings and red errors; text
and symbols also identify states. Explore uses the same palette.

Pages use titles, short descriptions and relevant actions. Today displays a
saved personal goal as user content. Empty states use a brief status and an
action where needed. Repeated icon controls have names; match reasons, salary
sources and project descriptions use expandable details. Field formats, content
provenance, errors and notices about data transfer, provider billing and
destructive actions remain where they affect a decision. Explore includes a
short invitation and visible privacy/cost disclosure before generation. Lesson
explanations, exercises, source excerpts and personal notes remain available.

| Module | Implemented web behavior |
| --- | --- |
| Focus | Custom duration and presets, one active session, pause/resume/end, bounded completion, history, restart reconciliation and backward-clock recovery. |
| Learning | 125 offline lessons across ten topics (Go, Kotlin, Java, System Design, Architecture, Performance, Security, DevOps & Cloud, Engineering Depth, Computer Science), a focused reading view with a sticky Study-Focus ribbon, interactive step-by-step concept maps, clickable cross-references, worked examples and an "In this lesson" outline, a full-text searchable catalog with an all-topics view, course outlines with reading progress, custom reading plans, bookmarks and reading history. |
| Projects | Explicit absolute-path connection to local .kontrol folders, manifests, roadmap/context/rules, deterministic next-three feature selection, validated frontmatter completion and revision-checked Undo, reference-only disconnection. |
| News | A finite briefing, related coverage, read status, persistent bookmarks and notes, specific interests, cross-publisher search, temporary Explore topics/previews, optional AI selection and RSS/Atom subscriptions. |
| Jobs | CV analysis and matching plus saved applications, manual job links, stages, notes, follow-up dates, comparisons and optional learning suggestions. |
| Settings | Focus/text/motion defaults, data export, web backup restore and legacy macOS export import. |

### Lessons, courses and reading history

Learning has three views: **Lessons**, **Courses**, and **History**. Lessons has
three visually distinct blocks: a highlighted **Continue reading / Up next** card
with the single next action, **Courses for your goal**, and the **Lesson catalog**.
Each section opens with an icon, a title and a one-line description. The catalog
uses topic chips with counts, a search field and an All / Unread / Read switch;
lessons are grouped by subject (or by topic across all topics) in one list, and
every row shows the same read / in progress / unread icon. It does not repeat
discovery cards, topic dashboards, format badges, and a full syllabus in the same
view. Counts come from the current catalog.

The lesson reader uses one column with an accented problem-and-focus introduction,
foundational explanation, mechanisms and interactive step-focus diagram, an example
with a visible walkthrough, assumptions, and clickable cross-references to related
lessons. Sections are numbered and each opens with a rule, so they never run together;
a sticky Study-Focus ribbon tracks reading progress, active section, remaining reading
time, and any running Focus timer while scrolling; an **In this lesson** list highlights
the active section and links to every heading; in-progress lessons keep a local section
resume link; and the footer names the next lesson beside **Mark as read & continue**.
These are authored chapters, independent of the retained legacy question and answer fields.
Sources, saved notes, bookmarking, contextual Focus timers, **Mark as unread** (`reset`),
and edition options live in disclosures. Unread lessons only record `started` status after
meaningful reading (scrolling or lingering), so brief peeks do not override course
recommendations. There are no exercise prompts, quizzes, answer forms, self-checks, recall
drills, or required projects. Back, Previous, and read/continue provide the primary navigation.

Courses are cards with a reading-progress ring; **My reading plans** and
authored **Courses** are separate sections. A course opens to an introduction
explaining its progression, assumed knowledge, and numbered chapters with
summaries and ordered lessons. The followed course and its next
chapter open first. Custom plans can be created, edited, reordered, followed, or
deleted. Opening a lesson from a course preserves that sequence even when another
course is followed. Started work and active custom plans retain their priority
in recommendations.

**Mark as read** records reading progress without a response, reveal, checklist,
or score. Completed snapshots, saved answers, and review records remain in
storage and backups. When a revised course edition is available, the reader
shows it with a notice that the earlier reading record is retained. **Read saved
edition** in Lesson options opens the original saved text when available;
missing historical text is never manufactured. Displaying the newer edition
does not create a new completion. Imported catalogs remain independent.

Catalog v13 contains 125 lessons across ten topics and thirteen courses. Every
lesson belongs to at least one syllabus. Backend Deep Dives has sixteen lessons;
the combined Java/Kotlin/Spring course has 40, Go Production Engineering has 34,
Computer Science has 24, and Engineering Models has eleven. Today and the
Lessons view show reading progress for the followed course and the two goal
courses (Computer Science for Backend Systems and Backend Deep Dives), each with
its next lesson. The Japan career course was removed in v12, and v13 rewrote every
lesson around one subject and one running example. See
[the course-format guide](course-reading.md) for the complete inventory,
authoring rules, and compatibility behavior.

### Briefing and saved reading

**Refresh briefing** checks enabled feeds and runs Standard search for enabled
interests, directly from the briefing. It never invokes AI search. Partial source
failures preserve cached stories and remain visible. **Unread only** filters the
current edition without changing its ranking or fetching replacements. Each
story’s **Refine my briefing** disclosure can dismiss that group of articles or
mute its lead publisher. Undo reverses the latest change; **Manage hidden stories
& publishers** restores dismissals or unmutes sources later. These controls do
not remove bookmarks or notes, and apply to both the briefing and Today preview.

News opens on a briefing of up to five story groups from eligible saved-search
results and enabled feeds. Selection balances relevance, recency and variety
across interests and publishers; it is not a newest-first edition. Saved News
interests and workspace interests/target roles can inform that selection, but
read status and notes do not rank it. Explicit story dismissals and publisher
mutes filter candidates before selection. Explore previews are not briefing inputs.
Discover retains newest-first ordering, while Saved orders bookmarks by save
time. Publication dates stay visible per source; missing dates are not replaced
with retrieval dates. Opening these views does not fetch external news.
Similar dated headlines are grouped conservatively as related coverage; grouping
is heuristic, not a verified event identity. AI text is labeled as an
interpretation of retrieved snippets, including after bookmarking. Kontrol does
not retrieve full articles for the briefing.

The Today widget previews the first three stories and links to the full briefing.
The briefing shows the latest enabled-source update attempt, including saved
interest searches, with a full date and time. Feed-only workspaces can refresh
feeds or select their topics without creating an interest. Search results and
feed stories are grouped by local publication date; unknown dates stay in a
separate section. Saved reading can be searched by publisher as well as title,
excerpt and notes, with a reset action when filters hide all results.
The lead story receives a larger headline and a labeled excerpt; numbered story
cards show read status. Four-story briefings form two rows of two cards; odd
counts give the lead a full row above the remaining pairs. Narrow containers and
large-text mode use a single column. Topic, read-status and excerpt labels use
bordered badges, and form labels use heavier text than their field values.
Briefing stories show their selection context; discovery
cards offer saved-interest match reasons under **Why this is relevant**.
Related coverage, reading notes and save/read actions remain available.
In Discover, **Manage** expands the saved interest cards; search controls
and results remain visible when those cards are collapsed. Source excerpts and
AI snippet summaries keep distinct labels.

The bookmark, read/unread and notes buttons work on discovery, feed and
Explore preview articles. Bookmarks copy the title, excerpt, source, original
link and dates into the workspace so cache refreshes or interest/feed deletion cannot
remove saved reading. Reading notes also bookmark a story. If it is later
unbookmarked, its authored notes are still searchable in Saved library. Links
to Learning suggest existing lessons and explicitly report missing coverage.

### Applications and preparation

Save retrieved offers or use **Jobs → Applications → Add job**,
which works without a CV or PI. Saved offers retain their source snapshot
even after another search, changed filters, or CV removal. Manually entered links
are saved without fetching or submitting anything. Check original listings for
current availability.

Applications move through Saved, Applied, Interviewing, Offer and Archived.
Their notes, stage history and calendar follow-up dates persist. The due filter
includes today and overdue dates, excluding Offer and Archived. Select two or
three opportunities to compare their source details side by side.

Preparation identifies supported topic names mentioned in a saved listing. Users
confirm experience or choose **I want to practice this** before seeing lesson
suggestions. Missing CV information is not treated as a skill deficiency. Topics
without suitable catalog content say so; completing a lesson never changes an
estimated fit score or claims professional proficiency.

The Jobs view is reflected in the URL. Application comparisons show a selection
count and stop at three offers, with a clear-selection action. Application edits
and manual job forms keep recoverable browser drafts across navigation and reload.

### Saved library and persistence

Goal collections group saved reading, lessons, applications, notes and practice
projects. Create one in Saved library or directly in an item’s **Collections**
control; use the collection chips to filter the library. An item can belong to
multiple goals. Removing a collection leaves its saved items intact. Deleting a
note removes its collection references. Limits are 100 collections with 200 items
each. Weekly review reports each collection’s lessons, stories
read, application changes, updated notes and Focus time for the current week,
using current membership rather than claiming historical attribution or mastery.

Saved library searches articles and reading notes, lesson titles/content, saved
offers and application notes, quick notes, pinned links and practice projects.
Forms keep their current drafts after rejected saves, and conflicting edits
offer the currently saved content for review before another save.

Workspace records use their own validated SQLite document and are separate from
News and Jobs search caches. Capacity is bounded to 1,000 article records, 500
applications, 1,000 notes, 1,000 lesson bookmarks and 1,000 review records, with an
8 MB workspace limit. Each review and application history allows 1,000 entries.
Only unbookmarked article records without notes may be evicted when space is
needed; explicit bookmarks and authored content are never silently discarded.
Other capacity violations reject the entire write.

Legacy lesson responses and recall history remain in server exports and historical
records. The current reader has no response editor, autosave, or assessment
workflow. Previously saved notes remain readable under Lesson options. Browser
storage is not purged by removing the editor.

Reading notes, quick notes, practice-project notes, application
forms retain validated drafts in browser storage, namespaced by database instance
and record. **Draft restored** and **Draft kept in this browser** distinguish local
recovery from an explicit server save. Storage failures remain visible; in that
case save before leaving. Conflicting notes and applications offer the saved
version for review before choosing which to keep. Bookmark
and read-state changes are disabled while notes have unsaved edits so those
actions cannot remove the edited card from a filtered list. Preference drafts
also survive background updates and offer conflict resolution.

The shared styling uses prominent headlines and quieter secondary
controls. Lesson lists show titles, reading status and duration;
job cards pair estimated fit with expandable **Match details**. Shared text sizes keep nested badges and metadata
readable; **Text size → Large** scales those sizes along with body copy. Reading text
has a bounded line length, and the layout adapts to narrow windows. Controls retain
visible focus styling, names, standard
keyboard semantics, large text and reduced-motion support; these features are
implemented without reinstating interactive validation gates.

## Move existing data

1. Use a previously saved version-1 JSON export from the former macOS app or a
   Kontrol web backup. Legacy SwiftData files cannot be imported directly.
2. Start the web app with a fresh data directory and open **Settings → Import
   JSON**. Choose the export, review its record counts, then import.
3. Connect project folders separately in Projects. Legacy sandbox bookmarks,
   credentials, paths and external project contents are absent from the macOS
   export and cannot be transferred through it.

The importer accepts native export schema version 1 or a version-1 through version-6
kontrol-web backup envelope. New web exports use version 6, adding goal collections,
the current daily session, briefing hide/mute preferences and application-linked
Focus sessions. Versions 1–5 remain accepted; absent additions get empty defaults.
Version 5 introduced goals, bookmarks, notes, applications and reviews.
Version 1 and native imports retain
current interests, and formats before version 3 retain the current empty Jobs state.
Existing layouts and older backups drop the retired Tasks and Planner widgets;
six-widget layouts also gain Jobs. The remaining widgets keep their order,
visibility and width. Saved Tasks and Planner records are retained for backup
compatibility, and historical Focus titles and links remain intact. These retired
sections have no pages, widgets or API routes. Every included record is validated before an
atomic SQLite transaction. Saved authored text, answers, content pins,
historical snapshots, generated lesson definitions and nonsecret configuration
are retained. Only an entirely empty curriculum gets the bundled definitions.
No current definition is substituted for missing historical lesson content.

Import requires a database without archived tasks or blocks, Focus sessions,
started/terminal learning progress, attempts, a saved CV, or saved workspace content, and allows one import per
database. It fails rather than merging ambiguously or overwriting existing
work. Use a separate KONTROL_DATA_DIR to restore a backup alongside current
work. The web backup includes the saved workspace, dashboard layout, news interests, extracted CV text,
reviewed job profile, job preferences and cached matches; native exports do not. Web
exports exclude project references/paths, external files, browser drafts,
news article caches, temporary Explore ideas/previews/submission receipts and
credentials. Followed interests and saved reading use the ordinary backup fields.
A successful import revokes all temporary exploration, even when a legacy import
retains current interests; previewing or rejecting an import does not. Late
Explore responses cannot restore that revoked session. Web backups contain
unencrypted personal content, including the full extracted CV. Original
PDF/DOCX/TXT file bytes are not retained.

JSON export and import share a 64 MB UTF-8 document limit, including download
formatting. Export checks the complete file before offering it for download.
For larger workspaces, stop Kontrol and copy the full data directory (including
any SQLite WAL/SHM sidecars) as a database backup; export explains this instead
of producing a file that cannot be restored. Other import limits are Gregorian/ISO planned dates, at most
four slots per topic, and a Focus preference of 1–1,440 minutes. Incompatible
exports fail as a whole; no records are silently dropped. Old records without
pinned lesson content remain readable as saved answers/history; they do not
become invented completed snapshots.

### Local recovery copies

**Settings → Local backups** shows the last successful backup and offers
**Back up now**, downloads and an optional daily schedule (off by default).
While Kontrol runs, it writes at most one scheduled backup per 24 hours and catches
up on restart. A failed scheduled attempt is retried after an hour; the previous
success remains visible alongside the failure. The latest seven service-created
JSON files remain in the database directory’s `backups` folder. Unrelated files
are never rotated. Files are written privately to a temporary sibling and renamed
after a complete write. Every snapshot passes the import schema and 64 MB limit.
Backup scheduling is machine-local and is not enabled by importing a backup.

These copies contain unencrypted personal content and share the workspace’s disk.
Download or export another copy to a separate drive for disk-failure recovery.
Browser-only drafts enter backups after an explicit save. Restore into a separate
empty data directory with the normal Import JSON flow; existing work is never
replaced by a recovery action.

## Specific news interests

Open **News → Discover**. The initial interests are **Programming jobs in Japan**
and **AI models & releases**. Add or edit up to 12 interests with a search
description of **at least five words**, such as **Java and Kotlin backend hiring
trends in Japan**. Validation enforces the word minimum; Boolean operators,
excluded phrases and search filters such as `site:` do not count toward it.
Japanese descriptions use word segmentation, including text without spaces. Short existing interests and backups stay readable; expand their
descriptions or pause those interests before running another search. Choose the
**News & announcements** or the legacy **Jobs & opportunities** editor option,
English or Japanese, a search region, and a 1-, 7- or 30-day publication window.
The latter is displayed as **Career news** in Discover and still searches news
articles, not job offers. Advanced filters require every keyword group, accept
alternatives within a group separated by a vertical bar, and exclude phrases.
Change those keywords when changing the query or language.

Every News interest searches for individual articles, reporting, blog posts and
announcements. Career topics cover hiring trends, the developer job market,
skills and working conditions. Job offers, generic homepages, product pages and
directories are excluded. Existing interests saved with the old opportunities
type follow the same article rules. Descriptions requesting no job offers are
removed from the literal search keywords; adjacent Boolean groups get a space.

**Standard search** needs no key. It queries Google News RSS across publishers,
then applies keyword groups, exclusions and the publication window locally.
Match percentages measure keyword coverage in the title and excerpt, independently
of publication age. Required keyword groups contribute 70% when configured,
and query keyword coverage contributes 30%; without groups, query coverage supplies
the full score. Common filler words and repeated query words do not inflate it.
It is a news index, so a very specific job search may legitimately return
no matches. Zero matches are distinct from a failed fetch; neither is padded
with unrelated headlines. Links from this provider use Google News redirects to
the publisher. Search depends on the availability and coverage of that index.

**AI search** uses your local **PI** installation and its saved provider/model.
With OpenAI Responses or Codex models, PI searches the web directly, using focused
queries for news or career reporting, summarizes retrieved facts and explains each
match. Current AI matches use PI's estimated percentage of interest fit; the prompts
keep recency separate from that score. Feed articles, saved snapshots and older
standard results receive current keyword estimates, so editing or pausing an
interest updates their displayed fit. Percentages are estimates of relevance,
not probabilities or guarantees about an article's claims.
This does not depend on Google News or Bing RSS returning useful results.
Only public URLs present in completed provider search evidence are accepted.
Kontrol then retrieves those pages to verify article evidence and read their
titles, descriptions, bounded article text and publication metadata. Required
concepts are checked against that source evidence, so a concise AI summary can
omit a keyword without causing a false rejection, and invented summary keywords
cannot make an unrelated source pass. Regular English forms such as
release/releases/released are recognized. Unrelated structured metadata is
ignored. Job postings and generic pages, invented links, weak scores, excluded
phrases and known dates outside the selected window are rejected. Titles and
publication dates come from retrieved pages,
never the model's answer. Page modification dates do not count as publication.
Unknown dates remain labeled. If all proposed results are rejected, the error
reports how many failed citation, article-type, date, relevance or keyword checks;
previous results are retained. Obvious homepages and listings in an older
discovery cache are hidden without rewriting the stored cache or saved bookmarks.

For PI providers without hosted web search, Kontrol retains Google News RSS and
Bing web-search RSS retrieval followed by PI snippet ranking. Coverage in that
fallback depends on those indexes; a precise query can return no matches.
General web-search timestamps are treated as unknown publication dates; their
target pages must supply article evidence and publication metadata. Failed
hosted searches are reported as errors and retain saved results rather than
silently falling back to an empty successful search.

Source pages are read with a browser-compatible page request profile (a
browser-style user agent and language header). The profile applies only to News AI
page reads, not to Feeds, Jobs or other requests. Up to five redirects are followed,
and a page larger than 2 MB is truncated rather than rejected. When PI's cited
pages all fail, the error names the categorized reasons, such as pages that blocked
automated access, rate-limited the request, timed out, returned an HTTP error, a
verification or unreadable page, or could not be reached.

**News-index fallback.** When hosted search cites sources but every page read fails,
Kontrol ranks Google News RSS snippets for the interest in one further PI inference.
Those snippets carry their own titles and dates and need no page reads. Other
failures do not trigger it. If the fallback finds no usable articles, or itself
fails or hits the deadline, the search still ends in an error that includes the
original retrieval reasons, and saved results are retained; an empty fallback is
never a successful search.

Install **PI 1.0 or later** and configure it in your terminal. In PI, use **/login**
to sign in to your provider and **/model** to choose a model; save it as the default
with **Ctrl+S**. News uses that default automatically. The PI connection panel
in **News → Discover** shows the configured model and can refresh after configuration changes. “PI
available” confirms the executable and settings are accessible; login and model
access are checked by an explicit search or topic-generation request. Kontrol
does not read PI's credential file, collect API keys or copy credentials into SQLite, the browser or exports.
PI continues to manage its own credentials, including OAuth refresh when needed.

Optional overrides can be placed in the ignored **web/.env** (copy
**web/.env.example**) or the server environment:

- **PI_NEWS_COMMAND** — PI executable path when `pi` is not on the server's PATH.
- **PI_CODING_AGENT_DIR** — PI configuration directory; defaults to ~/.pi/agent.
- **PI_NEWS_PROVIDER** and **PI_NEWS_MODEL** — explicit provider/model pair instead
  of PI's saved default. PI_NEWS_MODEL also accepts a provider/model identifier.

Changes to .env require a server restart. OPENAI_NEWS_MODEL and Kontrol's former
OpenAI-key connection are no longer used. Provider environment credentials can
still be used by PI itself. Do not prefix credentials with VITE_.

Searches run only on request, with at most two PI inferences per selected, enabled
interest (the second only for the news-index fallback), two concurrent interests and
a shared 90-second search/retrieval deadline. Hosted search runs even when RSS would
be empty. In the snippet-ranking
fallback, no inference is made for an empty source list. Automatic provider and
agent retries are disabled for this invocation. Your configured PI provider's
usage limits and billing apply. Only the interest, filters and date window enter
hosted search; the fallback also sends retrieved title/URL/snippet/date fields.
PI runs in a temporary working directory, with no local tools, user extensions,
skills, context files, prompt templates or saved session. Hosted search enables
one explicit extension that adds the provider's web tool and records source URLs.
Source-page retrieval is bounded to four concurrent requests, eight seconds per
page, five redirects and 2 MB per response, within the shared deadline. A larger
page is truncated to its first 2 MB rather than rejected. Temporary settings are
removed when the process exits, including failure or cancellation. This integration uses
PI's built-in providers and models.json; extension-defined providers are not loaded.
The **Standard search** option in Discover never invokes PI.

A successful search replaces that interest's previous matches, deduplicating
canonical URLs across interests; errors preserve saved results. Edited, paused,
deleted or imported interests invalidate in-flight replies through revision
checks. Search cache and run state use a separate newsDiscovery document, so
adding discovery leaves existing feeds/articles intact. The cache is capped at
500 results and 30 days, with the chosen interest window applied for display.
Unknown dates use first discovery time for retention, not an invented publication
date. **Feeds** retains the existing subscriptions and manual refresh.

The news implementation is split into server/news/transport.ts (bounded public
HTTP fetch), feeds.ts (RSS/Atom parsing), discovery.ts (standard search and merge),
ai.ts (live source retrieval and citation acceptance), pages.ts (source-page
titles and publication metadata), pi.ts (isolated PI runner
and connection status), and server/modules/news.ts
(HTTP routes and persistence). UI components for interests, connection, discovery,
articles, feeds and the dashboard widget live under src/modules/news/.

## News Explore: try a direction before following

Open **News → Explore** (`#/news?view=explore`). News still opens on the briefing;
Discover, Saved and Feeds remain available. The topic gallery offers up to three
AI-suggested directions with a connection to a saved interest, followed by the
selected topic's reading preview. Novelty and usefulness are not guaranteed:
obvious repeats are filtered, not semantic equivalents.

### Explicit generation and privacy

**Suggest new topics · PI** is the only generation trigger. Opening Explore,
restoring its cache, navigating or selecting a card performs no PI inference or
external news search. Existing local News settings/status reads can still occur.
Enable at least one saved News interest in Discover and configure PI to generate
ideas. If PI is unavailable, Standard Discover search, feeds and saved reading
remain usable.

Each admitted generation makes at most one tool-free PI invocation using the
configured provider/model. Provider usage limits and billing apply. The context
is limited to enabled saved News-interest IDs, names, queries, language, region,
freshness and coverage intent. Revisions and keyword filters stay local. No CV,
workspace profile, notes, reading history, credentials or unrelated local context
are supplied. Anything private typed into an enabled interest's name or query
is part of that context. PI continues to own credentials. Explore does not use
hosted web search, local tools or saved PI sessions for ideas.

The request targets three distinct ideas, but validates each against the captured
interest snapshot and the normal five-word query rule. Invalid, unknown-source,
short-query, linked-evidence and obvious duplicate candidates are discarded.
Fewer valid ideas get an honest notice; none yields a recoverable error. There
is no invented filler, repair inference or automatic retry. Failed generation
retains previous still-valid ideas; successful generation replaces the session.
**AI-suggested topic** labels describe ideas and their suggested connection, not
verified events, headlines, trends or popularity.

### Temporary Standard previews and recovery

**Select topic** only selects. Review its query, language, region and freshness,
then choose **Search this topic · Standard**. Proposed locale/freshness come from
the source interest; required/excluded keyword filters start empty rather than
being copied into an adjacent search. Editing controls does not search.

Standard search sends the reviewed query/locale/freshness to Google News RSS;
it never invokes PI. It applies existing public-network, article-URL, date,
freshness, canonical-link and result limits. Previews show retrieved **Source
excerpt** text, not AI-written reporting or full-article/publisher-page
verification. Unknown publication dates remain labeled. Related coverage is a
headline/date heuristic, not proof of identical-event reporting. Original links
open separately with the existing link protections.

Each topic owns its own draft, request and results. Switching topics cannot
relabel another topic's coverage. A failed refresh retains same-topic results
with their original producing parameters and last-success time; the failed
attempt and a changed editable draft remain distinguishable. Generation and
Standard search have separate progress notices; prior ideas/coverage remain
visible while pending, with retained coverage identified as belonging to the
previous successful search. A successful search with zero results clears
previous current coverage and says no stories were found. Neither state is padded with unrelated articles.

A timeout or lost response can mean the server completed work: it is an
**unknown outcome**, not confirmed failure. Choose **Check local status** to
recover generation/preview state without PI or external search. It never retries
paid work. Missing/expired sessions require an explicit fresh generation, then
an explicit search. A browser may briefly retain old cards after a server restart
until a command or local status check reports the loss; nothing reruns on its own.

### Lifetime and bounds

Explore is app-scoped process memory, separate from SQLite discovery, feeds and
briefing inputs. Ordinary navigation retains ideas, selection, search drafts and
previews through the client query cache, not persistent exploration history.
A browser reload is not a retention guarantee; server restart loses the session.
Editing, pausing or deleting a source interest makes its topics/results obsolete;
successful import revokes the whole session. Late replies cannot restore revoked,
expired or replaced context. Already saved reading is independent.

The implemented policy is defined in
[shared Explore contracts](../web/shared/news-explore.ts) and the
[temporary service](../web/server/news/explore.ts):

| Bound | Policy |
| --- | --- |
| Live sessions | One per app; successful generation atomically replaces it. |
| Absolute lifetime | 30 minutes from generation request start; reads/navigation do not renew it. Inactive client query state has a 30-minute retention limit. |
| Topics/results | Up to 3 topics, 40 articles per topic, 120 total. |
| Retained data | 8 MiB including operation/submission bookkeeping. Oversized preview publication drops whole trailing articles in retrieval order, not another topic's coverage; if no retrieved article fits, it fails rather than claiming zero results. |
| Follow receipts | Up to 64, FIFO eviction under count/byte limits; retries do not renew them, and none outlives its session. |
| Concurrent work | One generation, two preview searches, one search per topic; duplicate/busy work is rejected, not queued. |
| Generation deadlines | Availability 5 seconds, inference 60 seconds, combined server limit 65 seconds; client response limit 75 seconds. |
| Search/recovery deadlines | Standard preview server limit 20 seconds, client 30 seconds; explicit local status client limit 10 seconds. Follow client response limit 15 seconds. |
| Idea output | Title 100 characters, description/connection 280 each, query 600; model envelope 64 KiB and at most 12 candidates before filtering down to 3. |

Expired evidence is discarded without an unbounded history. Failed or oversized
replacement requests preserve previous still-valid state, not expired evidence.
The client cache is not an export field; temporary sessions and receipts are
excluded from backups and imports.

### Keep reading or deliberately follow

**Save for later**, **Mark read** and **Notes** reuse workspace actions. New
records resolve from server-known articles, never client-provided article text.
Existing workspace snapshots and authored notes take precedence over new
previews; normal revision/note conflicts and storage limits still apply.
Bookmarks and authored notes remain in Saved/library after cache loss or server
restart and use ordinary version-6 backups. Notes also bookmark a story; notes
remain searchable after unbookmarking. A read-only marker without a bookmark or
notes is still a bounded disposable workspace record, not permanent retention.
An expired unsaved result cannot create an incomplete record: explicitly retrieve
current coverage before trying again. Save/note errors remain visible and note
drafts survive rejected saves.

**Review & follow topic** opens a new-interest draft from the topic and current
reviewed search, even before searching. Edit its name, query, coverage, locale,
freshness and keyword filters with normal validation. Opening or cancelling the
review saves nothing. Saving only persists the approved normal interest: it
performs no search, does not replace the preview and does not promote temporary
articles into the briefing. After success, use **Search this interest in
Discover**, select that saved interest and explicitly Search. Only that normal
search can populate saved-interest matches for the briefing.

There is a 12-interest limit, including paused interests. Before creating,
following prefers an existing conservatively equivalent interest, even at
capacity, without renaming it. Equivalence ignores the display name but compares
query, locale, freshness, coverage intent, enabled state and filters. Query
normalization preserves case, operators, quotes and punctuation; filter comparison
ignores case/order, not group structure. This is not fuzzy topic matching.
Otherwise remove an interest in Discover before saving. Capacity, stale-session
and conflict failures keep the review draft.

Repeated pending saves are gated. An uncertain follow outcome has a separate
**Retry original approved follow** action: it reuses the same submission ID and
unchanged approved payload, not a new automatic submission. Local status cannot
recover follow receipts. Reusing an ID with a changed draft is rejected. Receipts
are temporary; if the session is gone, check saved interests in Discover before
starting a current review. Exact-equivalence lookup still prevents duplicate
creation when an unchanged equivalent interest remains after receipt eviction.

## Jobs: CV to matching offers

1. Open **Jobs** and upload a **PDF, DOCX or UTF-8 TXT** CV (up to 5 MB,
   PDF up to 25 pages, extracted text up to 60,000 characters). Extraction uses
   local PDF.js/Mammoth parsers; scanned PDFs need OCR before upload. Invalid,
   unreadable and oversized files leave the previous CV intact.
2. Select **Remote / Hybrid / Office**, then optional **Full-time / Part-time /
   Contract / Freelance / Internship** filters. Employment type is independent
   of where the work happens. Pick up to five cities and a 7/30/90-day window;
   choose **Save filters**. No cities means any location, and no employment
   types means any type. A work arrangement must be selected.
3. Choose **Analyze** to send extracted text to the provider configured in
   PI. Review the headline, summary, suggested roles, skills, experience and
   languages. Analysis can take up to two minutes. The profile selects up to
   five target roles and 30 primary skills; edit errors and **Confirm profile**
   before searching.
4. Choose **Find matches**. Each result shows a source title, company,
   location and employment metadata, estimated fit, specific match reasons,
   gaps/uncertainties, and a link to the original offer. No applications are sent.

The **CV** and **Filters** headings expand or collapse their panels.
Each panel remembers its own choice in this browser. Without a saved
choice, panels start open during setup and minimized on later visits once the
profile is confirmed. Minimized panels show the CV name/profile status or current
filters; filter drafts stay intact and unsaved changes remain flagged. Upload,
analysis and preference-save errors stay visible even when their panel is closed.

Once the profile is confirmed, **Matches** appears before **Profile & filters**.
The search area shows saved filter chips and links to the setup section;
**↑ Matches** returns to the search action. Setup drafts stay mounted when confirmation
changes the section order. Confirmed profile details, offer descriptions and
items needing confirmation are expandable. Salary and estimated fit stay visible
on the offer card; a fit score is not a hiring probability.

Background refreshes preserve unsaved filter and profile edits. If another tab
changes the same saved fields, the form shows the current saved version and
requires **Use saved** or **Keep my edits** before saving. Unrelated
updates advance the revision without replacing the draft. Source coverage and
retrieval details are documented here; results retain source names, dates,
match reasons and current search warnings.

City lookup runs entirely on the server against the bundled `cities.json`
GeoNames catalog, including towns above 1,000 population and administrative
seats. It supports accent-insensitive search and optional country/state
qualifiers, such as `Tokyo, Japan`, `Berlin, DE`, or `Paris, Texas`. Only matching
city records reach the browser; the catalog is not part of the frontend bundle.
Attribution is shown in the city picker. City and profile review work offline.

Search asks PI to find current listings using its model provider's hosted
web search. This supports PI's OpenAI Responses and Codex providers and uses the
existing PI login; no separate search API key is needed. It does not select or
guarantee Google as the underlying search index. Only public URLs present in
completed provider search evidence are accepted, and Kontrol then retrieves each
page before accepting a listing. PI receives roles, skills, selected cities and
filters, including the posting-date cutoff, for discovery.

For software profiles selecting cities in Japan or Milan, discovery also reads
TokyoDev and Reteinformaticalavoro indexes directly, concurrently with PI search.
These indexes are fetched afresh and their linked offers must pass the same
structured-data and filter checks. This does not depend on a search engine
returning the board in its results. Italian `/lavoro/` links are supported.
Direct board retrieval has a 30-second cap and follows at most ten offers per
site, twenty total, within one level of each index.

If PI search and direct boards yield no readable, relevant postings passing the
filters, Bing and then DuckDuckGo provide fallbacks using up to two reviewed role
titles per selected city (at most ten queries per provider). Each provider can
retrieve up to 20 result pages and one level of up to 20 relevant offer links
from those pages, capped at ten linked offers per site. Source discovery shares
a 110-second limit: PI inference has a 60-second limit, its search/retrieval phase
has an 80-second cap, and Bing has a 15-second cap. The latest 100 Remotive remote
postings and up to 500 Arbeitnow postings provide additional candidates.
Only single structured `JobPosting` records are accepted from web pages; job
directories, general search snippets and news articles cannot become offers.
Direct job-board records provide an additional source, with
Arbeitnow focused mainly on Germany. Source URLs and metadata come from retrieved
records, never from the model's prose. Provider and page failures are reported
separately from an empty successful search, and ranking is skipped for an empty
candidate list.

Office/hybrid city matching requires both city and country evidence. Ambiguous
Arbeitnow locations get a bounded attempt to read their structured posting;
missing countries are not guessed. Tokyo also includes ward addresses such as
Minato-ku when the source explicitly identifies Tokyo as the region and Japan
as the country. Italian listings using Milano match the catalog's Milan entry;
a repeated matching country in the city field, such as `Milano, Italy`, is also
accepted. The separate country must still match; conflicting country qualifiers
are rejected. Other same-named states or prefectures are not
treated as cities.
Remote listings must explicitly cover a
selected country or worldwide work when cities are selected. This checks source
geography, not visa or work authorization. With a specific employment or work
arrangement filter, unstated values are excluded; selecting all arrangements
also permits listings marked unknown. Known expired, future-dated and old listings
are excluded; unknown posting dates remain clearly labeled.
Hybrid work is inferred from work-arrangement language; technical requirements
such as hybrid cloud do not override an explicitly remote role.

RAL filters accept optional minimum and maximum **annual gross salary in euros**.
Ranges overlap inclusively: a declared €50,000–€70,000 range meets a €60,000
minimum, without promising that the employer will offer the upper amount.
One-sided salaries use the stated bound; unknown bounds are not invented.
Leave both filters empty to keep offers with unavailable RAL. Setting either
bound excludes offers whose annual gross euro salary cannot be verified.
Saving a changed RAL filter clears the previous matches, like other filters.

Before filtering and ranking, salary enrichment reads `JobPosting.baseSalary`
and explicitly annual salary text from the offer. Unknown currency or period,
monthly/hourly pay, net pay and total compensation are not guessed into RAL.
Foreign currencies are converted using the [ECB reference rates](https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html).
The original annual amount, currency and rate date remain visible. Rates are
cached for six hours and must be no more than seven days old; if a rate is
unavailable, the offer's original pay remains visible without a euro RAL.

For offers without usable declared annual salary, PI searches for the average,
median or typical gross base salary for the same company, position, seniority
and location. Identical company/role/location queries are grouped. At most 30
candidates are researched in batches of six, with two concurrent batches,
45 seconds per PI invocation and a 100-second shared research deadline.
Estimates must cite provider-retrieved public URLs. The server fetches the cited
page and verifies a verbatim salary passage, company, role and location evidence;
generic market averages, fabricated links/amounts, and unreadable evidence are
discarded. The research step receives only job IDs, company, role and location,
never the CV or reviewed profile. Research failure leaves other offers usable
and produces a warning; it does not manufacture an estimate.

Job previews, dashboard cards and saved applications display RAL with green
**Declared** or amber **Estimate** badges; comparisons spell out the provenance.
Researched figures and currency conversions use an approximation marker.
**Salary sources** expands the source links, check date and any currency
conversion; **Listed pay** retains an unverified original amount. Unverified amounts read **RAL
unavailable**. Run **Find matches** to populate salary evidence for existing
search results. Saved application snapshots and backups retain the salary and
its sources. Older records and backups default to unrestricted RAL filters and
unavailable salary evidence, without discarding their other data.

The server passes at most 30 filtered candidates, a bounded description excerpt,
the reviewed profile and preferences to PI. It accepts only exact retrieved
source IDs and scores of at least 60, rechecks filters, deduplicates links and
retains at most 20 matches. Scores estimate fit, not hiring probability.
Coverage is limited by the sources, their geographic coverage, page availability
and structured metadata. Check current availability and eligibility on the source.
Remotive's API is delayed by 24 hours; its response is cached for six hours,
Arbeitnow's for ten minutes, within the running server process.

Jobs reuses News's PI executable/model/login configuration and `PI_NEWS_*`
overrides. Analysis and ranking use dedicated system prompts and the isolated,
tool-free, session-free runner. Discovery enables one bundled extension that
adds only hosted web search and records provider source URLs in the temporary
directory; local tools, user extensions, repository context and saved sessions
remain disabled. Upload and city search make no AI request. Only **Analyze**
sends CV text; **Find matches** sends roles/skills/filters to PI for search,
then the reviewed profile and retrieved descriptions for ranking. Role/location/
filter queries also go to Bing and DuckDuckGo when fallback is needed. Inference
uses the configured provider's usage limits or billing. No CV is sent to a job
board, recruiter or employer. Do not put contact details into reviewed profile
fields if you do not want those fields included in matching requests.

One Jobs upload/analysis/search can run at a time. Analysis has a 120-second limit;
search has a 300-second shared limit, including bounded source retrieval, salary
research, at most one PI discovery invocation and at most one PI ranking invocation. Mutations
compare revisions. A changed CV,
profile or preference set clears stale matches. Failed requests retain previous
data, and deletion cancels an in-flight request and prevents late results from
restoring removed data. Saved matches can be read without a network. Remove CV
deletes the module's saved CV text, profile and matches, retaining preferences;
the original file and prior exported backups are unchanged.

The analysis prompt includes the profile's exact JSON schema and field limits.
If PI still returns extra roles, skills or languages, the adapter retains the
first distinct entries in the requested relevance order within the editor's
limits. Other malformed fields fail with an answer-format error; they no longer
incorrectly imply that the CV lacks experience or skills. Stored profiles and
manual edits retain the same strict validation.

The connection label means PI is locally available; model access is checked by
an analysis/search request. Browser status and city requests have 15-second
deadlines. Analysis/search requests allow five seconds beyond the server's
deadline for the response. Completed commands update the profile and release
their busy state immediately, without waiting for a background status refresh.

Source references: [Remotive API](https://github.com/remotive-com/remote-jobs-api),
[OpenAI hosted web search](https://developers.openai.com/api/docs/guides/tools-web-search),
[Arbeitnow API terms](https://www.arbeitnow.com/terms),
[JobPosting vocabulary](https://schema.org/JobPosting),
[cities.json / GeoNames](https://github.com/lutangar/cities.json),
[PDF.js Node extraction](https://github.com/mozilla/pdf.js/blob/master/examples/node/getinfo.mjs),
and [Mammoth raw text extraction](https://github.com/mwilliamson/mammoth.js#extractrawtext).

## Architecture and extension

    web/
      src/app/                  shell, dashboard, module manifest
      src/modules/<feature>/    page/widget components and module query hook
      src/components/           small shared display and control components
      src/styles/               design tokens, base, shell, shared components and page styles
      src/lib/                  same-origin API client and query invalidation
      shared/                   schemas, DTOs, date/interval helpers
      server/modules/           independently registered feature APIs
      server/store.ts           SQLite document adapter and transaction boundary
      server/app.ts             API composition and loopback/origin boundary
      server/index.ts           local server, Vite development or production assets
      resources/                bundled learning catalog and default feed catalog
      tests/                    isolated non-GUI domain/persistence/API tests

src/app/modules.ts is the frontend registration point. A module supplies its
ID, navigation label/icon, page and widget. Page and widget share the same query
cache and API; the dashboard has no second copy of feature state. Module
components are loaded in separate frontend chunks and have error boundaries.
The shared workspace API owns durable bookmarks, applications, notes, goals and
reviews. The library and Today use the same query cache as feature pages.
Schemas and deterministic recommendation/grouping helpers live in
shared/workspace.ts; routes live in server/modules/workspace.ts.

Styles are split by layer and imported in order from src/styles.css:
tokens.css (light/dark colour tokens), base.css (reset, type, form controls),
shell.css (sidebar and top bar), components.css (page header, panels, buttons,
badges, tabs, segmented controls, feedback states), then page files
(learning.css, today.css, news.css, modules.css) and pages.css for page-level
tuning. Use the tokens rather than literal colours so both modes stay correct;
module colours are for small identifiers only.

To add a module:

1. Define its validated DTOs and widget ID/default layout in shared/schema.ts.
2. Implement a router under server/modules and register it in server/app.ts.
   Use a module-owned SQLite document and synchronous transactions for mutations.
3. Add its query hook, page and widget under src/modules, then register them
   in src/app/modules.ts.
4. Add a layout migration when changing the set of required widget IDs. Existing
   layouts must retain the user's order, visibility and width.
5. Add focused non-GUI tests for new persistence/IO/domain behavior, then build.

The server binds to 127.0.0.1, checks the exact Host and Origin, and requires a
custom same-origin API header. It has no remote authentication and must not be
exposed through a public tunnel. Feed fetching validates public DNS addresses
and pins the checked address, rejects XML DTDs/entities, caps response sizes and
concurrency, and preserves cached content after per-feed failures.

Project access is limited to explicitly connected canonical roots. Nested
symlinks and traversal are rejected. Feature writes preserve unrelated YAML,
comments, Markdown and line endings. They compare digests immediately before
an atomic sibling-file replacement and verify afterwards; Undo requires the
exact post-write revision. These checks do not lock arbitrary external editors
through the final filesystem rename. Disconnect only deletes the saved local
reference.

See the [project format](project-format.md) and [example project](examples/.kontrol/project.yaml)
for the supported `.kontrol` files.

## Scope and limits

- Creating new AI lessons is not supported. Imported generated lessons and
  nonsecret AI settings are retained. News and Jobs AI use PI as described above.
- The web app runs locally, with no cloud sync, accounts or remote access.
- Project connection uses an absolute-path field; symbolic links inside
  `.kontrol` are conservatively rejected.
- News refresh is manual. HTTP validator caching, retry-after scheduling and
  automatic background refresh are not implemented.
- There are no background notifications, PWA/service worker or macOS package.

## Validation

The root `make build` command checks TypeScript and builds the frontend.
`web/package.json` explicitly lists the non-GUI domain, persistence, transport
and HTTP test files used by `make test`. Inspect that selection before running
it; tests use isolated fixtures, not the production database. The installed PI
CLI test is opt-in through `KONTROL_TEST_PI_COMMAND` and uses a local fixture
provider with temporary configuration.

See [AGENTS.md](../AGENTS.md) for the governing non-interactive policy and
[validation history](validation.md) for exact commands, results and known
limitations. No browser or native application needs to be opened for validation.
