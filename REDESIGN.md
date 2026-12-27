# Stephen King Universe — Every Story Opens a Door

## Current direction

One English-language site, two wings: an atmospheric library for books, screen adaptations, characters and places; an amber-lit Multiverse atlas for inspecting connections. The librarian provides original fictional notes, never source evidence.

## Full main-page rebuild

The main pages have been rebuilt or recomposed as one editorial system:

- `/`: newly generated after-hours library scene; two clear entrances; reading selections; a guided trail; Derry spotlight; screen invitation.
- `/works`: searchable, filterable written collection; reliable editorial plates while cover images load or fail.
- `/characters`: a readable portrait/nameplate grid with linked work context, replacing the old compressed archive layout and confidence charts.
- `/antagonists`: the same collection system, scoped to the existing sourced antagonist selection.
- `/places`: landscape cards, literary/real/other-world categories and links to the atlas.
- `/adaptations`: film/television browsing with posters, title plates and source-work context.
- `/timeline`: publication and screen-release record list; fixed the former `/screen/…` links to the actual `/adaptations/…` routes.
- `/sources`: editorial policy, provenance, licensing and image attribution in readable sections.
- `/library`: a reimagined desk with three objects, spoiler-aware name reveal, existing browser-memory trail and a link into the atlas.
- `/multiverse`: recomposed, more compact introduction, clearer map, no embedded typographic background, consistent brand symbol, bigger readable controls and source links. Existing canon/reference/theory distinctions remain.

## Implementation

Shared presentation lives in `app/redesign.css` and `components/redesign/`. Server-side collection adapters produce compact client records from the existing datasets. Collections use 24-item increments, responsive grids, list view, search, type filters, sort and explicit empty states.

The shared header offers direct primary links plus accessible native dialog navigation and global search. Search distinguishes a place record from an atlas region with the same name. Existing detail routes remain available; they inherit the new header/footer and are not a claim that all 500+ detail bodies were individually redesigned.

Artwork: `public/art/redesign/library-door-v1.jpg`; generation method and complete final prompt are documented in the adjacent README. Existing atmospheric art was retained selectively after visual review. Published covers and TMDB posters remain attributed separately.

## Verification

The browser connection now works. All main pages were reviewed visually during development, with both desktop and 390px mobile checks. Functional checks cover browse and search dialogs, global Derry results, collection search, list view, empty state, map selection, source links and the librarian’s reveal. The previous claim that visual review was blocked is historical, not the current state.

Run `npx tsc --noEmit`, existing tests and `npm run build -- --webpack`. Final browser checks use a production preview so development-only React CSP diagnostics do not obscure the product.

## Next depth work

- Extend the verified atlas claim model to more of the existing library dataset.
- Extend the record-room treatment to the remaining narrative reading-trail pages.
- Audit provisional bibliographic dates against primary sources; visual redesign does not verify every seed record.

## Final production review

All ten main routes passed browser geometry checks at 1248px and 390px: no clipped headings or collection cards and no horizontal document overflow. Dark and light library themes were visually checked. Production screenshots are saved under `artifacts/redesign-desktop.jpg` and `artifacts/redesign-mobile.jpg`. The preview at port 3019 now serves the production build (`npm run start -- --hostname 127.0.0.1 --port 3019`); restart development mode when editing again.

## Record rooms and personal shelf

- All written-work, character and place detail routes now share the new library record layout: breadcrumbs, readable title and artwork, facts/profile, library connections, scoped atlas claims and attributed sources.
- Long biographies, linked-character lists and spoiler-bearing claims are behind native disclosures. Edition records, awards and research provenance remain accessible.
- `lib/record-evidence.ts` explicitly associates record slugs with stable atlas claim IDs. It does not infer canon through a shared town or automatically propagate claims to every book.
- Save-to-desk controls on these three record types populate a separate browser-only bookmark shelf on the librarian’s desk. Users can reopen or remove individual saved records without an account. Storage is validated, deduplicated and limited to 50 items; unavailable storage is reported in the UI.
- The main-page design is unchanged. Screen-adaptation detail bodies were completed in the following increment.

Record-room validation: production build and 21 tests passed. Browser checks confirmed saving Insomnia to the desk, reopening and removing its bookmark, and opening a spoiler-bearing atlas claim at its exact source anchor. Book, character and place layouts were visually reviewed at desktop and 390px mobile widths, including long titles and names with no horizontal overflow. Screenshot: `artifacts/record-insomnia-desktop.jpg`.

## Screen record rooms

All adaptation detail routes now use the shared record layout and browser-only saved shelf. Each screen record separates synopsis, literary source, other interpretations, literary characters, direction, cast and production credits. Literary characters are explicitly source-text links, not inferred screen appearances. Adaptations never inherit a book’s atlas claims.

Matched TMDB snapshots carry the source title, retrieval date and attribution. Unmatched entries have an editorial title plate, withheld release confirmation and a provisional notice. Cast roles and synopses remain behind spoiler disclosures. Compound or unmatched source titles remain visible without inventing library matches. Existing bookmarks retain their storage format and accept the additional adaptation kind.

Validation: TypeScript check and 22 tests passed, including mixed book/screen bookmark persistence and mismatched-route rejection.

Screen-room production review: build passed (533 generated pages). Desktop and 390px mobile checks passed for matched and provisional records, including no horizontal overflow. Browser checks confirmed film-to-miniseries and source-book navigation, cast disclosure, save-to-desk persistence and bookmark removal. Test bookmarks were removed. Screenshot: `artifacts/record-screen-desktop.jpg`.

## Guided reading rooms

Rebuilt all four `/library/[slug]` reading rooms in the shared evergreen/ivory design. The route has a responsive four-stop navigation, current-step and opened-state labels, previous/next links, direct catalogue cards, source disclosures and original fictional margin notes. The covered character remains optional; skipping it leads to Insomnia without revealing the name. Insomnia now opens onto the existing, evidence-labelled Tower trail. Browser-memory limitations are stated on every stop. No additional continuity claims or generated artwork were introduced.

TypeScript and all 22 existing tests passed before production review.
Production review passed: 533 pages built. All four reading-room routes fit a 390px viewport without document overflow. Browser navigation confirmed It → Derry → covered card → Insomnia; the skip action preserved concealment. Desktop visual review passed; screenshot: `artifacts/reading-room-desktop.jpg`. Preview remains on port 3019.

## Insomnia → Derry → Tower guided connection

Added `/library/trails/insomnia-to-the-tower`, a four-stop interactive route accessible from the existing TowerTrail cards on the desk, book, place, reading-room and atlas pages. Stops distinguish setting, place reference, character appearance and editorial synthesis. Each claim identifies what it supports and what cannot be inferred. Character identity and its cross-book appearance are concealed in a native disclosure; no non-existent character biography is linked. The seventh volume is labelled as a series conclusion, not an entry-point reading recommendation.

Source review, 7 November 2026: StephenKing.com’s Insomnia work page (setting/publication) and the official Dark Tower Connections guide, Insomnia section (Derry mention and Patrick Danville appearance). Editorial paraphrases reuse the atlas’s existing claim objects. No new global continuity claims were added. Existing TypeScript checks and 22 tests passed.
Production validation: build passed with 534 pages. Browser checks confirmed discovery from the Insomnia reading room, all four stops, previous/next boundary states, concealed and revealed character identity, and re-concealment when revisiting the character stop. Mobile width 390px has no document overflow; desktop evidence-panel layout visually reviewed. Screenshot: `artifacts/tower-route-desktop.jpg`.

## A second guided connection and route index

Added `/library/trails` and `/library/trails/a-priest-to-mid-world`. The second route follows ’Salem’s Lot (1975), Wolves of the Calla (2003), a covered character-appearance claim, and Mid-World. Both routes now use a common typed route model and interactive presentation. The public route title, search result and cards do not reveal the character name. The source page warning remains explicit because official synopses can reveal the connection.

Source review, 7 November 2026: official work pages for ’Salem’s Lot and Wolves of the Calla, plus the official Dark Tower Connections guide. Only bibliography, setting and the existing `callahan-return` claim are used. No expanded plot synopsis or new continuity inference was introduced.

The route directory appears on the librarian’s desk and in global search. Existing claim cards link to the relevant route; Mid-World links back to its route and the directory. Tests now check route claim/source consistency, spoiler flags, unique route IDs and real book destinations. TypeScript and 24 tests passed.
Production review passed (536 pages). Browser checks confirmed route-directory navigation with explicit accessible card names, the second route’s four stops and character reveal, and the first route’s retained spoiler concealment after refactoring. Global search for “guided” returns both routes and the directory. Directory and route layouts fit 390px without horizontal overflow. Desktop cards visually reviewed; screenshot: `artifacts/guided-connections-desktop.jpg`. Production preview remains at port 3019.

## Artwork resilience and cover metadata audit

Extracted shared record imagery into `components/redesign/RecordImage.tsx`. It checks completed cached images after mounting, resets state when the image/record changes, rejects one-pixel placeholder responses, eagerly loads detail-page artwork, and supplies accurate cover/poster/editorial-image alternatives. Detail captions distinguish pending artwork, loaded artwork and editorial fallback cards. Failed detail images can be retried without refreshing the page. Collection images remain lazy-loaded. No images were downloaded or regenerated.

Restored the previously missing `scripts/audit-openlibrary-covers.mjs` used by the existing `audit:covers` package command. The audit checks stored provider URLs, cover paths, `default=false` and edition-reference links; it explicitly does not assert live image availability. Snapshot: 275 raw work records, 122 with cover metadata, 153 without; zero metadata-format issues. Saved output: `artifacts/cover-metadata-audit.json`.
Production validation passed: 536-page build and all 24 tests. Browser checks confirmed the Shining poster loads at natural width 500px, has a poster-specific alternative, and remains visible after a cached reload. Insomnia’s unavailable external cover gives an explicit editorial fallback and retry control; retry returns cleanly to the unavailable state when the provider still fails. Both its caption and the guided directory fit 390px with no horizontal overflow. Screenshots: `artifacts/artwork-loaded-desktop.jpg`, `artifacts/artwork-fallback-mobile.jpg`. The audit identifies missing metadata; it has not supplied the remaining 153 covers or verified every remote image live.

## Atlas route exploration

Both guided routes can now be selected on the world map and connection graph. Route worlds and graph branches are highlighted; map paths are keyboard-operable claim selectors. The Mid-World route draws its literary origin separately rather than treating a character appearance as a Tower-to-world geographical line. A shared inspector supplies claim-level certainty, source links, optional spoiler reveal and links to the relevant book/place records.

Validated URL context (`trail`, `claim`, `spoilers`) follows atlas navigation, source-register links and inspector record links. Record pages display a return strip to reopen the same map/graph context. Guided route exits select their matching atlas route. Choosing an unrelated claim clears the route focus instead of mislabelling its membership.

Graph branch labels, claim headings and hidden-claim search terms no longer expose spoiler identities. World search omits character-name terms while spoilers are concealed. Spoiler consent follows explicit URL state and can be reversed with the atlas checkbox. Existing record content retains its own disclosures.

27 tests passed, including route/claim membership validation, URL/hash roundtrips, internal URL restrictions, hidden search/labels, and real route record targets.

Final privacy refinement: spoiler-bearing claim query values use neutral public tokens (`story-02`, `story-05`, `story-06`). Generated source links target neutral aliases; graph links target the shared inspector. This prevents the address bar itself from revealing a concealed character name. Legacy claim/source anchors still resolve, and route-context parsing accepts both old IDs and public tokens. Tests verify the neutral query/hash roundtrip.

Production review: final build generated 536 pages; all 27 tests passed. Browser checks covered both route choices and graph highlights, pointer and Enter activation of map paths, reveal/re-conceal, hidden-name search producing no identity-bearing branches, Canon filtering retaining the required route endpoints, and 390px map/graph layouts without horizontal overflow. Source-register → graph → book → map navigation preserved the chosen route and claim. Final neutral-token links and both neutral/legacy evidence anchors were confirmed with no duplicate DOM IDs. Screenshots: `artifacts/atlas-highlighted-route.jpg`, `artifacts/atlas-connection-inspector.jpg`. The production preview remains on port 3019.

## Route-aware publication timeline

Rebuilt the atlas timeline around eight selected book publications. Both guided routes have highlighted publications and an optional route-only view. Each row links to an official publication-year source, the library record, the associated world, and spoiler-aware claim/source links. Query/route/claim/spoiler context remains available when moving to the map, graph or back from a book record. Certainty filters inspect attached connection claims, not world labels or the certainty of a publication date. Empty filters can be reset.

Year audit, 7 November 2026: checked all eight timeline years against official StephenKing.com work pages. Found and corrected two legacy work-record mismatches: The Gunslinger 1992 → 1982 (official page: June 1982) and The Talisman 1925 → 1984 (official page: November 1984). Original values, review date and source URLs are retained in `publicationYearReview`; book record notes explain the scope of verification. No edition ISBN, pagination or publisher was silently reverified. The other six timeline years matched their official records.

29 tests verify the publication/record year agreement, chronological order, exact two-book route membership, claim-based certainty filtering and concealed-name search behavior.
Production review passed: final 536-page build and 29 tests. Browser checks confirmed both exact two-book route views; reference filtering; a theory-filter empty state and reset to eight publications; concealed identities after opening claim details; neutral-token timeline → graph → book → timeline navigation; and 390px layout without horizontal overflow. Screenshot: `artifacts/atlas-publication-timeline.jpg`. Date verification was limited to these eight publications; the rest of the library still requires its own bibliographic audit.

## First book publication and original story introductions

Reviewed all 63 existing `book` records (the catalogue is not a complete King bibliography). Added `data/book-editorial.json` with year precision, field-specific sources, review date, publication scope and independently written English premise introductions. Each introduction is original editorial copy, distinct from previously licensed longer summaries. No endings are introduced; later-volume premises may assume earlier events. Official work pages supplied the premises, with publisher introductions for Billy Summers and Gwendy's Button Box and the official series introduction for The Gunslinger.

Scope is first English-language book publication identified in cited records, counting an earlier limited book when documented. Magazine appearances, translations, reprints, ISBNs and pagination are excluded. Explicit cases: Eyes of the Dragon 1984 Philtrum vs 1987 trade; Cycle of the Werewolf 1983 vs 1985 reprint; Gunslinger 1982 book vs magazine stories and 2003 revision; Green Mile 1996 installments vs 2000 complete hardcover. Elevation and Gwendy's Button Box are labeled novellas on their records despite the inherited `book` shelf category.

61 publication years are source-checked. Two remain visibly provisional with their competing links: Dolores Claiborne (1992 contemporary release information vs official 1993) and Stand Uncut (1990 individual official records vs December 1989 comprehensive list). These are not presented as resolved first-publication claims. The adapter corrects Rage 1985 → 1977, Roadwork 1985 → 1981 and Eyes of the Dragon 1959 → 1984; the last replaces an older ad hoc 1987 trade-date override. It now preserves inherited data notes. Raw historical data and edition metadata are retained; the new reviewed layer governs displayed book years.

Book pages show the original introduction, source disclosure and a first-publication card. Review-needed publication sources are expanded by default. ISBN/publisher/pagination fields are kept out of the reviewed publication facts; catalogue editions and previously licensed longer descriptions remain separately labeled. The works directory explains coverage and links to both unresolved records; its search now includes introductions. The It and Insomnia reading rooms also include their editorial introduction and source disclosure.

TypeScript and 33 tests passed, including full existing-book coverage, source/attribution structure, special publication cases, unresolved status and actual adapter year/provenance behavior. Review summary: `artifacts/book-editorial-review.json`.

Production validation: 536-page build passed and all 33 tests passed against the rebuilt assets. Restarted the local preview on port 3019. Browser review confirmed the introduction and publication disclosures on Insomnia, the 1984 Eyes of the Dragon record, Green Mile serialization, both provisional-year notices with expanded competing sources, introduction-based search returning Billy Summers, and the It reading room. At 390px the reviewed records and reading room have no horizontal document overflow. Desktop visual review saved to `artifacts/book-editorial-desktop.jpg`. No remote publication was performed.

## Catalogue coverage: novels and collections

Compared 113 entries from the official Novels & Novellas and Collections indexes on 7 November 2026. 110 entries now have catalogue representation; three illustrated/revised edition entries are explicitly excluded from this first-publication pass. Green Mile installment/complete-volume entries resolve to the existing serial-novel record. This is a bounded index comparison, not completeness across nonfiction, anthology appearances or limited-only books.

Added 19 records: Fairy Tale, Gwendy's Final Task, Holly, Never Flinch, Other Worlds Than These, the 13 official collection-index volumes and The Bachman Books omnibus. All additions have English original editorial introductions, year-precision publication reviews and individual official sources. The newly checked work page for Other Worlds Than These lists release on 6 October 2026; no atlas claims were inferred from the addition. There are now 82 reviewed book/collection introductions and 80 source-checked years; the same two historical publication conflicts remain provisional.

Collections have their own shelf filter, source-backed selected contents and links to existing individual works. Those works link back to containing collections. Hearts in Atlantis, If It Bleeds and Everything's Eventual collections use distinct suffixed catalogue titles/routes, preserving the existing same-named individual stories. Missing individual records are listed as unlinked entries rather than given invented destinations. Grey/Gray Matter and Little/The Little Green God of Agony title variants are explicitly resolved; the repeated N./N contents entry is consolidated. Later paperback additions such as Under the Weather in Full Dark, No Stars are not silently put in the original contents.

Added `/sources/catalogue`, linked from the library and About & Sources, with scope, counts, all additions, open publication disputes, represented stories awaiting field-level review and the complete index comparison. Snapshots: `data/catalogue-coverage.json`, `data/collection-membership.json`. Tests cover accounted-for index entries, distinct usable routes, same-named story preservation, reviewed addition years and membership integrity.

Production validation passed: 556 generated pages and 37 tests; release checks also passed against the rebuilt browser assets. Local preview restarted on port 3019. Browser checks confirmed collection filtering/search, If It Bleeds collection → individual novella → collection backlink, explicit unlinked entries for You Like It Darker, and coverage counts 113/110/3 with 19 additions. Collection and report pages fit 390px without horizontal document overflow. Desktop collection layout reviewed and saved as `artifacts/catalogue-collection-desktop.jpg`. Individual-story first-publication review remains outstanding (22 represented index records are explicitly listed as pending on the report).

## If It Bleeds: four individual novella reviews

Reviewed Mr. Harrigan's Phone, The Life of Chuck, Rat and If It Bleeds against their individual official novella pages and the original collection page (7 November 2026). Each identifies the 2020 collection publication. Added four original English premise-only introductions, individual source links and explicit `in-collection` publication scope with the containing volume's ID. Publication precision remains year only.

Corrected the displayed first-publication years through the reviewed data layer: Mr. Harrigan's Phone 2022 → 2020, The Life of Chuck 2025 → 2020 and Rat 2025 → 2020. If It Bleeds was already 2020. Legacy values are retained in each review's `legacyYear` and the original raw records; later edition and adaptation data are not repurposed as story publication dates.

Publication cards now distinguish first book publication from first publication in a collection. Reviewed records suppress inherited unreviewed first-appearance/collected-in text in the facts grid; their reviewed scope, sources and containing-collection links supply those relationships. Collection contents indicate which individual records have completed the publication/introduction review. Coverage totals automatically update to 86 introductions and 84 source-checked years, with 18 represented index records still awaiting individual review and two historical publication-year conflicts remaining provisional.

All 38 tests passed, including the actual data adapter's displayed years and provenance, collection/story identity separation, publication medium, containing-volume IDs and the four reviewed source pairs.

Production validation: 556-page build and TypeScript passed; release checks passed against rebuilt assets. Preview restarted on port 3019. Browser checks confirmed all four novella records show 2020, the new in-collection publication label and disclosure scope, reviewed statuses on all four collection links, and collection → The Life of Chuck → collection navigation. At 390px the reviewed novella pages have no horizontal document overflow. Coverage report visibly shows 86 introductions, 84 checked years and 18 pending index records. Desktop screenshot: `artifacts/if-it-bleeds-novella-review.jpg`.

## Different Seasons: individual novella reviews (8 November 2026)

Reviewed Rita Hayworth and Shawshank Redemption, Apt Pupil, The Body and The Breathing Method against the individual official novella pages and Different Seasons collection page. Added original English premise-only introductions and paired publication sources. The Shawshank introduction also links to Hodder's official novella introduction. All four use first English-language publication in the 1982 collection, with year precision and separate containing-volume IDs.

The Breathing Method's inherited 1984 year is corrected to 1982 by the reviewed layer; its original value remains recorded as `legacyYear`. The other three original years already matched. Collection links automatically show completed publication/introduction reviews, and each novella retains its collection backlink. Coverage now has 90 introductions, 88 source-checked years and 14 represented index records pending individual review. The two historical unresolved publication-year conflicts are unchanged.

39 tests passed, including the four story/collection source pairs, first-publication year, preserved legacy values and contents membership. The first production build encountered an ENOTEMPTY cache-directory cleanup error; the generated `.next` tree was moved to a temporary backup before a fresh build.

Fresh production build passed with 556 pages and TypeScript after allowing the existing Google Fonts download on the clean cache. Release checks passed against the rebuilt assets. Local preview is running on port 3019. Browser checks confirmed four reviewed collection links, Different Seasons → The Breathing Method → Different Seasons navigation, publication-source disclosure with the 8 November review date, all four 1982 years and introductions at 390px without horizontal overflow. Public report displays 90 introductions, 88 checked years and 14 pending records. Screenshot: `artifacts/different-seasons-novella-review.jpg`.

## Four Past Midnight: individual novella reviews (8 November 2026)

Reviewed The Langoliers, Secret Window, Secret Garden, The Library Policeman and The Sun Dog against their individual official novella pages and the Four Past Midnight collection page. All four first appeared in the 1990 collection. Each now has an original English premise-only introduction, paired publication sources, explicit in-collection scope, containing-volume ID, review date and preserved legacy year. No endings, new atlas claims or edition specifications were added.

The reviewed adapter corrects three inherited 1991 years to 1990: Secret Window, Secret Garden, The Library Policeman and The Sun Dog. The Langoliers already had the correct year. The raw records and their legacy values are retained. Collection contents automatically mark these reviews complete and individual records retain their containing-collection backlinks.

Coverage now contains 94 original introductions and 92 source-checked publication years. Ten represented index records still await individual review, and two historical publication-year conflicts remain provisional. Added regression checks for all four collection/source relationships, source-check status and preserved legacy years.

Production validation passed: 556-page build, TypeScript and 40 tests, with release checks repeated against rebuilt assets. Local preview restarted on port 3019. Browser review confirmed all four reviewed collection links, The Sun Dog's publication-source disclosure and collection backlink roundtrip, each novella's 1990 year and introduction at 390px without horizontal overflow. The public coverage report shows 94 introductions, 92 checked years and 10 pending index records. Desktop screenshot: `artifacts/four-past-midnight-novella-review.jpg`.

## Full Dark, No Stars: four story reviews (8 November 2026)

Reviewed 1922, Big Driver, Fair Extension and A Good Marriage using the individual official `/works/short/` pages and the original collection page. All four first appeared in the 2010 collection. Added original English premise-only introductions, original-collection publication sources, containing-volume IDs, review dates and retained legacy years. The review uses the broad label “short fiction” rather than certifying the inherited novella classification; book-record headings and reviewed contents labels use that reviewed form.

Corrected displayed years through the reviewed adapter: Big Driver 2014 → 2010 and Fair Extension 1989 → 2010. 1922 and A Good Marriage already matched 2010. The collection source explicitly identifies Under the Weather as a 2011 paperback addition; it remains outside the original four-story contents. Publication notes explain that distinction. The Fair Extension introduction avoids choosing between inconsistent protagonist first names on the official individual and collection pages.

Coverage now includes 98 original introductions and 96 source-checked publication years. The ten pending entries in the bounded Novels & Novellas index comparison are unchanged: these four short works are listed outside that index. The two historical publication-year conflicts remain provisional. Regression tests check the first-publication years, preserved legacy values, correct short-work URLs and exclusion of the later paperback story.

Production validation passed: 556 generated pages, TypeScript and 41 tests; release checks passed against rebuilt assets. Preview restarted on port 3019. Browser checks confirmed the original four reviewed contents links, Fair Extension → publication-source disclosure → collection backlink, all four 2010 years and short-fiction formats at 390px without horizontal overflow, and report totals 98 introductions / 96 checked years. The 2011 paperback distinction is visible in publication notes. Screenshot: `artifacts/full-dark-no-stars-story-review.jpg`.

## Hearts in Atlantis: five linked story reviews (8 November 2026)

Reviewed Low Men in Yellow Coats, the Hearts in Atlantis title story, Blind Willie, Why We're in Vietnam and Heavenly Shades of Night Are Falling against their individual official work pages and containing collection. Added original English premise-only introductions and source-checked publication records. The title story remains distinct from the same-named collection. No Tower claim or spoiler-bearing identity connection was inferred from the additions.

Four stories first appeared in the 1999 collection. Blind Willie is explicitly different: the official story page identifies its original October 1994 Antaeus No. 75/76 publication, a subsequent Six Stories appearance and an expanded version for Hearts in Atlantis in 1999. The official Antaeus issue record corroborates the original date. Added a periodical publication medium and a separate collection-version field; the public card shows 1994 as the original and 1999 as the expanded collection version. The journal appearance is not given the 1999 volume's containing ID.

Displayed corrections through the reviewed adapter: Blind Willie 2025 → 1994, Hearts in Atlantis (individual story) 1998 → 1999, Low Men in Yellow Coats 2018 → 1999, Why We're in Vietnam 2017 → 1999. Heavenly Shades of Night Are Falling was already 1999. Original raw data and legacy values are preserved. Broad “short fiction” labels retain room for the short-story/novella classification differences for Blind Willie and Heavenly Shades.

Coverage now has 103 introductions, 101 source-checked years and five pending entries in the bounded novels/novellas index comparison. The two historical date conflicts remain provisional. Added regression coverage for the journal vs expanded version, original-issue source, collection membership and story/collection identity separation.

Production validation passed: 556-page build, TypeScript and 42 tests, with release checks repeated against rebuilt assets. Preview restarted on port 3019. Browser checks confirmed five reviewed collection links, collection → Blind Willie → collection navigation, journal/source disclosure and separate 1994/1999 version fields, and all five introductions and expected years at 390px without horizontal overflow. Report shows 103 introductions, 101 checked years and five pending index records. Screenshot: `artifacts/hearts-in-atlantis-story-review.jpg`.

## Bounded index review completed: final five stories (8 November 2026)

Added original English premise-only introductions and publication reviews for A Very Tight Place, Blockade Billy, N., The Mist and Ur. Publication media are explicit: McSweeney's Issue 27 journal appearance (2008), standalone book (2010), prose collection publication (2008), Dark Forces anthology (1980), and Kindle e-book (2009), respectively. N.'s prose date remains distinct from graphic/motion-comic adaptations; the official novella and collection pages supply its premise because the duplicate short-work page lacks one.

Later collection appearances are recorded separately: A Very Tight Place in Just After Sunset (2008), Blockade Billy in The Bazaar of Bad Dreams (2015), The Mist in Skeleton Crew (1985), and the heavily revised Ur in The Bazaar of Bad Dreams (2015). The version panel now supports neutral labels for later inclusion as well as expanded/revised versions, and publication cards distinguish journal, anthology, e-book, collection and standalone book media.

Reviewed years replace inherited A Very Tight Place 2016 → 2008, N. 2016 → 2008 and Ur 2010 → 2009. The Mist's raw 1925 value is now explicitly reviewed as 1980 (the adapter already had an older correction); Blockade Billy stays 2010. All legacy values are preserved.

All 110 represented entries in the 113-row index comparison now resolve to reviewed records; three edition entries remain explicitly excluded. Coverage is bounded: this is not certification of every short work or edition in the broader catalogue. There are 108 introductions and 106 source-checked years; Dolores Claiborne and Stand Uncut remain visibly provisional. The source report now displays a completed-pass message instead of an empty pending list.

Added regression tests for the five publication media, original/later years and complete represented-index coverage. Added scripts/audit-reviewed-catalogue.mjs for built-page year/introduction and static membership-route integrity, and scripts/audit-publication-sources.py for live source URL availability (reachability is not factual verification).

The built-page sweep found two inherited duplicate-ID mismatches: Elevation and Gwendy's Button Box reviews had been attached to superseded book IDs while the merged live catalogue retained approved novella IDs. Moved the reviews to the actual retained IDs, preserving the old IDs in `legacyWorkIds`; updated coverage destinations and recorded duplicate aliases in `data/work-id-aliases.json`. A regression now requires every reviewed record to survive the live adapter's duplicate merge. The raw works, public slugs and approved live IDs remain stable.

Live source-link availability review: 121 unique reviewed publication/introduction URLs; 120 reachable after one timeout retry. The Simon & Schuster Billy Summers publisher page returned HTTP 403 to the automated check and is explicitly reported as restricted, not broken or verified live. Report: `artifacts/publication-source-links.json`. This does not re-certify factual content or copying rights.

Final production verification: 556-page build and 43 tests passed; release checks passed against rebuilt assets. The full built-page audit passed for all 108 reviewed pages (publication year plus original introduction), 146 valid collection destinations and zero unreviewed represented index entries. Report: `artifacts/reviewed-catalogue-audit.json`.

Preview restarted on port 3019. Browser review confirmed all five final stories and both repaired duplicate records show their introductions, expected years and publication media at 390px without document overflow. A Very Tight Place, Blockade Billy, The Mist and Ur show later collection versions without relabelling them as first appearances. Library search and timeline both show The Mist 1980, while the timeline keeps the 2007 film and 2017 TV series separate; Ur appears as a 2009 publication. The public report displays 108 introductions, 106 checked years and the completed-pass message while retaining both provisional conflicts. Screenshot: `artifacts/catalogue-review-complete.jpg`.

### 8 November 2026 — A third guided connection: Territories to the Tower
- Added `/library/trails/talisman-to-the-tower`: four interactive stops, original librarian note, official source links, optional cosmology disclosure, and clear limits on continuity/reading-order implications.
- Checked official Talisman and Black House records and the official Dark Tower Connections guide (Black House / The Talisman sections). Separated the Territories place-reference claim from the existing spoiler-marked Black House cosmological claim; no identity equivalence with Mid-World or Jack Sawyer appearance in the Tower novels is inferred.
- Integrated the route with shared search, guided cards, book evidence backlinks, atlas route chooser, two selectable map paths, graph/evidence inspector, neutral story-02 URLs and publication filtering (1984 / 2001).
- Validation: all 44 tests passed; production webpack build generated 557 pages; post-build release/atlas tests and TypeScript passed. A preliminary TypeScript check encountered duplicate generated .next type files; the build regenerated these and the final check passed without source workarounds.
- Browser verified: spoiler card concealed/revealed correctly; graph restored concealment and retained route context; map rendered two selectable paths; route-only timeline displayed exactly The Talisman (1984) and Black House (2001). At 390px, hero and final stop had no horizontal overflow. Desktop screenshot: artifacts/talisman-guided-route.jpg.
- Local preview refreshed at http://127.0.0.1:3019. No remote publication.

### 8 November 2026 — World dossiers and continuous guided navigation
- Added shared source-aware guided-route cards to the relevant world dossiers, including Territories and Dark Tower. Cards retain a valid selected claim, mark the current route and link directly to the map or guided exploration.
- Guided-stop links, disclosure book pairs and return-to-book links now carry route context into library records. The existing atlas return strip now includes a direct return to the guided route.
- Browser verified the full Talisman route → book record → guided route round trip, the Territories current-route card with concealed story-02 context, and both Tower route destinations. Territories at 390px has no horizontal overflow. Screenshot: artifacts/world-guided-connections.jpg.
- Production webpack build passed (557 pages). All 44 tests passed after the build; an earlier concurrent release-asset check ran before build assets existed and was rerun against the completed output. No remote deployment.

### 8 November 2026 — Resume a guided stop across library and atlas
- Added validated optional `step=1..4` context to guided links, library return strips and atlas navigation. No browser storage is needed; the current stop survives reload and can be shared as part of the URL. Invalid progress and progress without a recognized route are discarded.
- Guided stop buttons now update URL state. Library return links say “Resume at stop 03” (or the selected stop); returning to a stop or reloading its anchor scrolls to the route controls. The hero offers “Continue at stop …”.
- Spoiler disclosures remount closed when changing stops and returning from another page. Atlas story tokens remain neutral. Changing the highlighted route clears the previous route’s stop.
- Added a regression covering progress round trips, invalid values, route validation and concealment. All 45 tests passed; final webpack build (557 pages), TypeScript and post-build release checks passed.
- Browser verified stop 03 → Black House → resume stop 03, reload, and graph → guided route. The story card remained closed. Verified automatic anchor scrolling (route section ~20px from viewport top) and no overflow at 390px. Screenshot: artifacts/guided-route-resume.jpg. Local preview refreshed; no remote deployment.

### 8 November 2026 — A personal librarian’s desk
- Rebuilt `/library` as a personal reading room: last opened guided route and stop, a contextual original librarian note, saved records with type filters/counts, three comparable guided routes, and reading-room/catalogue entrances.
- Added validated `sku-reading-journey-v1` browser memory containing only a recognized route ID and stop 1–4. It never stores spoiler flags, claims, book text or arbitrary destinations. Routes continue to work when storage is unavailable; the desk reports the limitation.
- Journey memory is independent of saved bookmarks and the older reading-room visit state. “Forget this journey” removes only the new journey record. Resume links use neutral validated context and return to the selected stop with disclosures closed.
- Reused the existing desk illustration and library colour tokens; checked both Maine Noir and Ivory Light, with no document overflow at 390px. Three route cards are responsive; no sign-in or server storage was added.
- Browser verified the empty desk, route 03 stop 03 → desk → resume, changed note, saving Black House, category filtering/empty-category feedback, and forgetting the journey without losing the saved book. Removed the test bookmark, restored route 03 stop 03 and original dark theme.
- All 46 tests passed, including new corrupted/unknown/out-of-range browser journey validation. Final production webpack build and TypeScript passed (557 pages); preview refreshed on port 3019. Screenshot: artifacts/personal-reading-desk.jpg. No remote deployment.

### 8 November 2026 — Hearts in Atlantis → the Tower
- Added fourth four-stop route `/library/trails/hearts-to-the-tower`, separating the 1999 collection, Low Men in Yellow Coats and a spoiler-covered character appearance in The Dark Tower (2004). The similarly named title novella receives no inferred claim.
- Checked official collection contents, the individual Low Men record, the seventh Tower volume record and the Hearts in Atlantis section of the official Connections guide. Added the narrowly scoped Ted Brautigan appearance claim with source IDs and neutral story-09 token; no plot resolution, film continuity or appearance inferred from a mere mention.
- Integrated guided cards/search, book-level evidence, world routes, selectable map path with a literary collection origin (not a fictional geographical node), graph, evidence register, two-publication route filter and browser resume memory. The desk now counts routes dynamically and compares four routes in two desktop columns.
- Added regression for title-story exclusion, precise story evidence, 1999 collection/2004 novel timeline and name concealment. All 47 tests passed. Final webpack build and TypeScript passed (558 pages); final post-build release checks passed.
- Browser verified covered/revealed character, graph concealment with story-09 and stop 03 retained, map path/origin, exact two-publication filter, four desk cards and desk → stop 03 resume with the disclosure closed. No overflow at 390px. Replaced an inherited text-bearing illustration after visual review with an existing clean atmospheric road image; final screenshot artifacts/hearts-guided-route.jpg.
- Preview refreshed at http://127.0.0.1:3019. No remote publication.

### 8 November 2026 — Nine paired full-width principal heroes
- Created 18 original image_gen assets (nine light/dark pairs) with a common library architecture, matched camera positions and restrained supernatural differences. Full generation prompts: data/hero-prompts.json. Masters stay outside the project.
- Added route-aware full-viewport hero backgrounds behind navigation; replaced the small principal-page image panels and the prior entrance scene. The light theme is “the lie”; the dark theme is “the truth”. Saved theme initializes before background selection; decorative CSS image-set selects the active theme/viewport and AVIF with a WebP alternative.
- Main scenes: home, works, characters, places, adaptations, desk, trails, multiverse and sources. Timeline and antagonists reuse appropriate pairs; atlas overview views reuse the observatory. Individual records retain their layouts. Theme switching is now available in the atlas header as well.
- Delivery: 72 metadata-free assets, 1536×864 desktop / 768×432 mobile, totaling 4,512,526 bytes. Source PNG masters total 40,753,698 bytes and were not copied into the repository. Desktop AVIFs are 50,813–101,241 bytes; mobile AVIFs 16,477–32,223 bytes. All codecs fit the enforced desktop 180k / mobile 65k budgets and 6 MB collection budget.
- Compared JPEG, lossy/lossless WebP and AVIF; selected lossy AVIF with WebP alternative for the photographs. A lossless home WebP is 1,438,510 bytes; JPEG quality80 210,443; WebP quality78 126,384; AVIF quality57 comparison 88,082. See HERO_IMAGES.md for source research, JPEG XL notes and encoding workflow.
- Added reproducible Pillow encoder (temporary environment only), per-file audit, Git exclusions for hero masters and two meaningful asset-budget/route-coverage tests. All 49 tests passed; final webpack build and TypeScript passed (558 pages).
- Desktop browser sweep verified all nine principal pages in both themes, full-width composition, correct heading contrast and no horizontal overflow. Visual fixes included the inherited ivory entrance title colour and moving the atlas paragraph under its heading. Mobile entrance verified 390px, smaller active rendition, no overflow and readable layout. Additional mobile review continues below.
- Final desktop sweep: all nine principal scenes in both realities have the expected background, readable title colour and no horizontal overflow. Final mobile browser checks confirmed the 768px rendition, no overflow and readable composition on the entrance and atlas at 390px; broader automated mobile navigation was interrupted by browser-control deadlines, so a complete 18-view mobile sweep is not claimed. Viewport restored to desktop. All 72 delivered AVIF/WebP files were independently decoded; actual dimensions match the audit and EXIF is absent.
- Final 558-page production build and all 49 tests passed, including the new image budgets. The automatic approval-review usage failure on an earlier server restart was transient; the subsequent reviewed restart succeeded. No approval limitation remains. Browser interaction latency, rather than an observed page failure, limited the extended mobile sweep.
- Local preview remains http://127.0.0.1:3019. Final comparison: artifacts/hero-realities-preview.jpg. Detailed workflow and format rationale: HERO_IMAGES.md. No remote deployment.

### 9 November 2026 — Three paired character portrait studies
- Created original Annie Wilkes, Danny Torrance and Roland Deschain light/dark portrait pairs using built-in image_gen. The dark assets edit the light originals to retain identity and crop. Prompts: data/character-portrait-prompts.json. No film-actor likeness or factual police record is intended.
- Added `/characters#portrait-studies` with all three visual interpretations and fictional archive tags rendered in HTML/CSS. Annie’s existing record and catalogue portrait also use the paired imagery. Danny/Roland lack inherited individual records; the studies do not invent destinations, biographies or evidence claims.
- Added theme-responsive CSS image-set portrait component, two viewport sizes (768×1024 / 384×512), AVIF primary and WebP alternative. All 24 final assets total 805,427 bytes versus 14,398,503 bytes for source PNG masters, which remain outside the project. Large AVIFs 40,767–54,886 bytes; small AVIFs 11,414–15,241 bytes. Each rendition decodes with correct dimensions and no EXIF.
- Added encoder reusing the hero packing routine, audit, master-file Git exclusions and regression tests for real record destinations, complete formats/renditions and 120k large / 45k small / 2MB collection budgets. Final production build and TypeScript passed (558 pages); all 51 tests passed.
- Browser verified three dark studies, all three switching to light, the saved theme across reload, 390px with small images and no overflow, and Annie’s profile using the large dark image after returning to desktop. Restored original dark theme and desktop viewport.
- Preview: http://127.0.0.1:3019/characters#portrait-studies. Artwork comparison: artifacts/character-portrait-pairs.jpg. In-page dark screenshot: artifacts/character-studies-dark.jpg. Details: CHARACTER_PORTRAITS.md. No remote deployment.

## 2026-11-09 — The librarian’s personnel archive

Replaced the three static portrait studies with six interactive archive files: Annie, Danny, Roland, Flagg, Christine and Cujo. The page retains the existing portrait-studies anchor. Cards open a keyboard-focusable in-page dossier with official descriptions, separately labelled community/published references, artistic choices, a Witnesses disagree disclosure, a librarian clue and existing desk bookmarks. Danny and Roland link/save their books because they have no standalone catalogue profile. No character records or continuity claims were invented.

Light/public and dark/behind-the-record text follows the existing global theme; the three existing paired portraits are retained. Three other existing illustrations are reused as compact AVIF/WebP assets (six files, 149,957 bytes), with theme grading. This is the initial interactive archive treatment, not six newly generated documentary photographs. Archive document labels and notes are explicitly fictional.

Validation: webpack production build including TypeScript and 558 generated pages passed; all 51 existing tests passed. Checked all archive navigation destinations against generated routes. Browser inspected dark desktop, light mobile (390px), dossier selection, evidence disclosure and theme switching. Six cards present, three reused images loaded, mobile scroll width equals viewport width. No remote publication.

## 2026-11-09 — Danny and Roland character records

Added Danny Torrance and Roland Deschain to the shared character catalogue (117 entries), with original English introductions, official source references, portrait scope notes and literary appearances. Danny links to The Shining and Doctor Sleep; Roland to the eight Dark Tower novels and The Little Sisters of Eluria. Official-reference support is marked secondary-verified under the existing schema, with primaryVerificationNeeded retained; no chapter/page verification is asserted. Neither entry is classified as an antagonist.

The archive wall and paired portrait metadata now link directly to their character profiles. Archive bookmarks save the character, rather than the previously used book fallback. Their existing paired illustrations appear on the profiles and collection cards. A portrait evidence section separates official descriptions, community/published references and artistic choices. The earlier 115-entry community audit remains a dated snapshot; supplemental visual-research notes now point to the new profiles.

Validation: production build and TypeScript passed with 560 generated pages. All 52 tests passed, including new checks for unique sourced profiles, valid work relationships and non-antagonist classification. Both new pages were visually inspected in the browser with their paired portraits; Roland’s nine linked work routes were verified in the rendered page.

## 2026-11-09 — First interpretation-art batch

Generated three new light/dark pairs with the built-in image tool: Leland Gaunt as an imagined dealer’s portrait, Wendigo as a fictional librarian’s forest manuscript, and Mother of the Null as abstract ink-and-wax symbolism. Dark counterparts edit the light originals to preserve identities/compositions. Artistic choices are clearly labelled; no canonical likeness, Indigenous provenance or authentic historical artifact is asserted.

Added 24 budgeted AVIF/WebP renditions (two sizes per theme, two codecs), totalling 1,209,032 bytes, from 17,233,704 bytes of PNG masters kept outside the project. Existing art is retained. Prompts, per-file byte measurements and reproduction workflow are documented in CHARACTER_ART_BATCH_01.md and data/character-art-batch-01-*.json.

The archive defaults to these three new interpretations, with a switch to all nine files. Their profiles and collection cards use the new thematic art. Full 3:4 compositions are preserved on these profile pages. Manuscript/abstract images receive accurate accessible labels; source notes distinguish official role/context, community leads and artistic inventions.

Validation: webpack production build/TypeScript passed (560 pages), all 52 tests passed, and the 48-file combined asset audit matched actual bytes. Browser checked the three new dark artworks, the all-nine filter, theme switching and the full manuscript composition at 390px (no horizontal overflow). Preview restored to the dark archive selection.

## 2026-11-09 — Second interpretation-art batch

Added six new light/dark pairs: Margaret White, Henry Bowers, Charlie McGee, George Stark, Kurt Barlow and Blaine the Mono. Human portraits and an invented technical plate retain the same identity/composition across themes. All are explicitly artistic interpretations. Added 48 AVIF/WebP renditions, totalling 2,169,518 bytes, from 31,643,610 bytes of PNG masters kept outside the project. Prompts, provenance, budgets and reproduction notes are in CHARACTER_ART_BATCH_02.md and the batch-02 JSON files. The encoder now accepts numbered batches and merges their asset audits.

Profiles and collection cards use all six pairs; the archive defaults to six latest interpretations and offers all fifteen files. Technical art has a dedicated accessible label. Portraits use full 3:4 framing on record pages.

Validation: production build/TypeScript passed (560 pages), all 52 tests passed. Browser confirmed six latest cards and fifteen total files, and the light technical illustration on its profile at 390px with no horizontal overflow. All twelve delivered artworks were inspected together as light/dark pairs. Preview restored to the dark latest-batch archive.

## 2026-11-09 — The Institute character room

Added `/characters/the-institute`: a novel-scoped, source-led cast room with 13 curated entries. Five main files (Luke, Tim, Kalisha, Avery and Mrs. Sigsby) are an explicit editorial selection; eight supporting entries carry short factual notes. Main profiles were added to the shared catalogue, work relationships and search (122 global characters). Existing Gladys is linked rather than duplicated; other supporting entries remain contextual cards.

The lightweight relationship map uses accessible HTML buttons over decorative SVG edges on desktop. Main files are larger and labelled; three settings organise the cast. Selecting a character shows source-backed relationship labels and a fact panel. Setting filters, supporting-character visibility and optional later-story connections are independent. Spoiler edges are absent until enabled. Mobile uses grouped main/support cards and the same textual relationship panel, with a direct read-selected-file link. Importance, source confidence and TV cast billing remain separate.

Added entrances from Characters, the book record and site search, plus return links on the five main profiles. Reuses the existing thematic character hero; no new large images or graph dependency. Data, source scopes and editorial methodology are in data/institute-cast.json. No television-only details or plot outcomes are included in the default map.

Validation: production build/TypeScript passed with 566 generated pages; all 54 tests passed. Browser checked selection, setting filters, five-main-only mode, explicit spoiler opt-in (Tim–Luke edge absent until enabled), and 390px light layout with no horizontal overflow. Hub and all five new profile outputs include the appropriate navigation. No remote publication.

## IT character room — 2026-11-09

Added `/characters/it`, following the Institute room's interaction model and existing two-theme visual system. Eight main files (all seven Losers plus It) and eight supporting files form a curated novel-only cast. Added seven real Losers profile records and reciprocal IT appearances, without replacing existing antagonist research. Family, friendship, gang and threat relationships link to their public sources; later-story connections require explicit opt-in. Childhood (1958) and adulthood (1985) are distinguished in the same identity records. Official descriptions and secondary references remain separate from named-edition primary verification. Entry points are present on Characters, IT's work record, search and participating character records. No new raster images were added.

## The Stand character room — 2026-11-09

Added `/characters/the-stand` with 54 curated identities: 13 main files, 19 supporting files and 22 wider-cast records. The 1990 Complete & Uncut novel is the reference version. The 1978 record remains separately linked, with incomplete original-edition collation stated clearly. Nine new main-character pages use original, concise reference-supported descriptions and retain the requirement for named-edition verification. Existing character identities, artwork and research remain intact.

The atlas groups files into Boulder/travelers, the road, Las Vegas and the outbreak. Main + supporting files appear by default; all 54 remain available through a depth selector, alias-aware search, relationship links and a wider-cast index. A scrollable desktop graph and stacked mobile layout avoid reducing the cast to fit a single screen. Later-story edges and facts require explicit opt-in and are excluded from default search. Each relationship has its own source. Teddy's community role is shown without inventing a personal relationship.

Aliases Joe/Leo, Kojak/Big Steve, Donald Merwin Elbert/Trashcan Man and Carsleigh/Creighton share identities; the two Peters remain separate. Edition notes cover The Kid's restored named storyline, Creighton's name change and altered injury/rescue backgrounds. Added a source-supported expanded-version Kid appearance; retained the 1978 candidate as explicitly provisional because public references disagree about brief earlier appearances/recollections. No absence claim is made. Added room entry points on Characters, both work pages, search and participating character pages. No raster images were added.
