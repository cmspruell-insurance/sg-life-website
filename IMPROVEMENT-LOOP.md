# The Improvement Loop — all ventures

Christopher's standing direction (2026-11-28): every app keeps getting a little better, all the time — how it works, how it looks, everything. Small improvements, compounding. Nothing waits for a big redesign.

## How the loop runs
- **Weekly polish pass (Mondays):** check every live page (loads clean, links work, looks right on a phone), work the backlog below, and bring Christopher ONE short message: what got better this week + the next small proposals. Changes to live pages ship only after his okay, then get verified live — same standard as everything else.
- **Three kinds of better, every cycle:** (1) works better — one friction removed or one step shortened; (2) looks better — one visual polish; (3) earns better — one nudge toward signup/sale that stays honest.
- **Feedback feeds the list:** anything a user (or Christopher) trips on goes in the backlog the day it's noticed, not in a someday pile.
- **The bar:** could a stranger land on it and get it in five seconds? Would Christopher be proud to show it?

## READABILITY & NEXT-STEP RULE (Christopher's standing standard, 2026-11-29 — check EVERY venture page against this in every loop pass)

"Each app has to be easy to read and easy to navigate, easily understandable, and quick to determine the next button to push to move forward to the next step." Four tests, every page, every time:
1. **Easy to read** — body text ≥16px equivalent, strong contrast, short lines, plain words.
2. **Easy to navigate** — a simple top anchor nav (How it works · Pricing · FAQ · Join) on every page; the join/signup section reachable from every primary CTA.
3. **Easily understandable** — headings say what the section does, in order (How it works → What you get → Pricing → Join); a first-time visitor can tell what they're looking at within 3 seconds.
4. **Next button obvious** — exactly ONE dominant primary action at every point (largest, highest-contrast, action-verb label saying what happens next); competing buttons demoted to secondary/ghost/text links; any multi-step flow shows "Step N of M" and its next button is labeled with the next action, never a bare "Submit."

First applied 2026-11-29 to all 13 venture pages (sticky anchor nav + Step 1/2/3 strip + readability CSS + vague-CTA relabels). Any new page or section ships only if it passes all four tests.

## Backlog

### PawDay (LIVE — sglifeinsurance.com/pawday/)
- [ ] Birthday Box price — Christopher's pick (open decision)
- [ ] Print-on-demand box supplier lined up → Stripe link → page
- [ ] pawday.com domain + hello@ email (his go on the purchase)
- [ ] Social channels (with the other ventures, after domains)

### LoopCard (page built, not deployed)
- [ ] Intake form (blocked: Google Workspace reconnect) → swap URL in → deploy /loopcard/
- [ ] More demo voices — cards shouldn't all sound like one character
- [ ] loopcard.com domain + hello@ email (his go)

### DreamPost (page built, not deployed)
- [ ] Intake form (blocked: Google Workspace reconnect) → swap URL in → deploy /dreampost/
- [ ] Price wording double-check before payments wire up (page says $6.99/month)
- [ ] dreampost.com domain + hello@ email (his go)

### DueDate (page built, not deployed)
- [ ] Deploy /duedate/ (PawDay pattern, at his word)
- [ ] Voice parser: relative dates ("in 3 weeks", "next Friday") — v1 handles month/year and full dates
- [ ] Watchlist that remembers you between visits (local demo list currently resets)
- [ ] duedate.com availability check + domain (his go)

### Sharper Standard (rooms version built local, not deployed)
- [x] Rebuilt 2026-11-28 as the room-refresh business ("A new room. In a box.") — page + "Start Your Room" form live locally; headshot version archived as index-headshots-v1.html
- [ ] Supplier curation + per-room/style box templates — parked money step before any order can be fulfilled
- [ ] Deploy waits on the sharperstandard.com DNS step (GoDaddy, Christopher's phone)

### All ventures
- [ ] Handle sweep + social channels once domains land
- [ ] One shared "made by" footer style so the family of apps feels like a family
- [ ] **iPhone Duo / wide-screen layout pass — ALL apps and games (Christopher's direction 2026-11-29).** Every venture page and game gets a two-pane unfolded layout via wide-screen breakpoints (content + panel side by side instead of one long column), so Duo owners get the "made for it" feel and iPad/desktop views improve at the same time. Per app: OffMenu = gems list + map/plan side by side; KinCircle = family list + live map; games = board + shop/panels side by side; the rest = main content + signup/info rail. Phone (narrow) layouts stay exactly as they are. Queued — runs through this loop's normal staging for his approval.

## Log
- 2026-11-28 — Loop created. DueDate page built with working voice demo; LoopCard + DreamPost pages built; PawDay live.

## Christopher's quality standard (2026-11-29, voice call — applies to EVERY app and game before any app-store submission)
- Everything must work seamlessly and very, very well. Exciting to play/use.
- Lots of points and gifts to earn, and points must buy real upgrades.
- Easily explained — a new person understands it fast.
- Every button works perfectly (standing BUTTON RULE).

## Stones games — Pro tier design (Christopher's direction 2026-11-29: "give people good reason to buy it")
- FREE (web + free app): the full core game forever — 8×8 board, Rotate, exploding clears, points bank that never resets, Circle Levels, points shop. No ads, no timers. It must be genuinely fun or nobody upgrades.
- PRO (one-time unlock in the app stores) — "the game with the governor off":
  1. Daily Challenge — a fresh seeded board every day; beat the target score for a big points bonus.
  2. Grand Board — 10×10 mode, longer rounds, bigger combos.
  3. Double points on everything (upgrades earned twice as fast).
  4. Extra Tray Slot + Bomb Stones unlocked from day one (the two best shop upgrades included).
  5. Second Chance free every round (normally 120/round or a charm).
  6. Exclusive board/stone themes.
- Build order: Pro panel inside the game showing this list (desire while playing free) + perks wired behind an unlock flag; Daily Challenge + Grand Board are the next game build. Selling happens only in the app stores (no web checkout for the games).
