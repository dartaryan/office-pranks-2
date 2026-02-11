# OFFICE PRANKS — Product Brief + PRD

**Version:** 1.0 | **Date:** February 10, 2026 | **Authors:** Ben Akiva, Saar, Liad + Benefit

---

## SECTION A: PRODUCT BRIEF

### Executive Summary

Office Pranks is a 2D isometric pixel-art mobile game where players join virtual offices, pull pranks on each other asynchronously, and compete for status — all without ever needing to be online at the same time. Think Habbo Hotel meets Among Us meets Neighbours From Hell, wrapped in a Brawlhalla-style F2P model with zero pay-to-win.

### Problem Statement

Social mobile games today fall into two camps: synchronous (requiring everyone online at once, like Among Us) or passive/idle (no real social tension). There's no mobile game that lets coworkers and friend groups engage in playful, competitive, ongoing interactions that work around real-life schedules. Office workers aged 20-45 want quick, fun social interactions with their actual peer groups — something to break up the workday — but current options require too much coordination or aren't socially sticky enough.

### Target Audience

**Primary Persona: Yoni, 28, Full-Stack Developer at a Tel Aviv startup**
Works 9-6, always has his phone nearby. Part of a tight-knit team of 12. Loves casual games (plays Clash Royale during lunch) but hates pay-to-win. Would love a game that's specifically about his office crew — something they can all do together without scheduling.

**Secondary Persona: Dana, 35, Marketing Manager at a corporate company**
Less of a gamer, but loves social apps. Would join because her team is playing. Attracted by customization (decorating her desk, buying cool celebrations). The "water cooler" social element is what keeps her.

### Value Proposition

The only mobile game where you prank your actual friends and coworkers in a shared virtual office — asynchronously, competitively, and with zero pay-to-win. It's the social game for people who work together.

### Market Opportunity

**Market Gap:** No existing mobile game combines office-themed pranks + async multiplayer + social group dynamics + F2P cosmetic monetization. This is a genuinely empty space.

**Comparable Successes:**
- Brawlhalla: 80M+ players, pure cosmetic F2P model
- Among Us: 500M+ downloads, proved office/social groups love playing together
- Clash Royale: Proved 3-min sessions + push notifications = massive retention
- Untitled Goose Game: Proved "being a prankster" is universally appealing

**Growth Vector:** Invite-only viral loop (you can only join if someone invites you to their office) creates organic, controlled growth similar to early Clubhouse/BeReal mechanics.

### Competitive Landscape

| Game | Prank Theme | Async | Social Groups | Mobile | F2P Cosmetic |
|---|---|---|---|---|---|
| Neighbours From Hell | Yes | No | No | Partial | No |
| Untitled Goose Game | Yes | No | No | No | No |
| Among Us | No (deduction) | No | Yes | Yes | Partial |
| Clash Royale | No | No | Clans | Yes | No (P2W complaints) |
| Brawlhalla | No | No | Clans | Yes | Yes |
| **Office Pranks** | **Yes** | **Yes** | **Yes** | **Yes** | **Yes** |

**Differentiation:** Office Pranks is the only game that sits at the intersection of ALL these attributes. No competitor occupies this exact space.

### Success Metrics

| Metric | Target | Timeframe |
|---|---|---|
| D1 Retention | >40% | Launch |
| D7 Retention | >20% | Launch |
| Avg. offices per user | >1.5 | Month 3 |
| Avg. session length | 3-5 min | Launch |
| Sessions per day | 3-5 | Month 1 |
| Viral coefficient (invites sent) | >2 per user | Month 1 |

### Go-to-Market Summary

Phase 1: Seed with real office groups (the dev team + friends' companies). Phase 2: Organic growth through invite-only mechanic. Phase 3: Partner with companies for branded offices (Wix, Intel, etc.). The invite-only gating creates natural exclusivity and FOMO.

---

## SECTION B: PRODUCT REQUIREMENTS DOCUMENT

### Overview & Background

Office Pranks was conceived by a group of friends who wanted to build a social mobile game together. The core insight: the most fun you can have in an office is messing with your coworkers — and there's no game that captures that energy. This PRD defines the v1 scope for an MVP that demonstrates the core gameplay loop.

### Goals & Non-Goals

**Goals:**
1. Deliver a functional async multiplayer prank game for iOS/Android
2. Create a viral growth loop through the invite-only office mechanic
3. Build a sustainable F2P model based entirely on cosmetics (no P2W)
4. Achieve 3-5 minute meaningful sessions that fit into work breaks

**Non-Goals (v1):**
1. Real-time synchronous multiplayer (async only for v1)
2. Brand partnerships / sponsored offices (future revenue stream)
3. Cross-platform play (mobile only for v1)
4. Chat system (notifications and pranks are the communication)

---

### Core Game Mechanics

#### 1. The Office (Social Hub)

Each "office" is a shared isometric pixel-art room with workstations (desks, chairs, monitors). Every player has their own station within the office. Offices are created by players and grow as more people are invited.

**Rules:**
- You can belong to multiple offices but can only be "present" in one at a time
- Office creator (or highest-status player) can customize the office environment
- Customization options unlock as office grows: carpets, plants, wall art, layouts
- Office size increases with more members (bigger room = more desks = more targets)

#### 2. Pranks (Core Gameplay)

Pranks are the primary action. A prank targets another player's workstation.

**Prank Execution Flow:**
1. Enter an office → See the isometric room with all workstations
2. Tap a target player's desk → See available pranks (based on your level/inventory)
3. Select a prank → Micro-interaction begins
4. Complete the micro-interaction before getting "caught" → Success/Fail
5. On success: earn points + celebration animation plays
6. Target gets push notification: "You've been pranked by [player]!"

**Prank Difficulty Tiers:**

| Tier | Example Prank | Interaction | Time | Risk | Reward |
|---|---|---|---|---|---|
| Quick | Flip their monitor | Single tap | 1-2s | Very low | 10 pts |
| Easy | Replace mouse with banana | Drag & drop | 3-5s | Low | 25 pts |
| Medium | Fill desk with sticky notes | Rapid tap to fill bar | 8-12s | Medium | 60 pts |
| Hard | Rewire their keyboard | Sequence puzzle | 15-20s | High | 120 pts |
| Legendary | Full desk disassembly | Multi-stage (spin + tap + drag) | 25-30s | Very high | 300 pts |

**Micro-Interactions (how pranks physically work):**
- **Rapid Tap:** Tap fast to fill a progress bar before time runs out
- **Spin Wheel:** Rotate a circular gesture to "unscrew" or "wind up" something
- **Drag & Drop:** Move items to specific positions (setup the prank)
- **Sequence:** Follow a pattern of taps/swipes in correct order
- **Multi-stage:** Combination of the above for legendary pranks

#### 3. Getting Caught (Risk Mechanic)

While executing a prank, there's a chance the target (or other office members) can "catch" you:
- If the target is **online** during your prank, there's a higher catch probability
- Longer pranks = more time exposed = higher catch chance
- Getting caught cancels the prank, costs you points, and gives the catcher a bonus
- A "stealth meter" shows your current risk level during execution

#### 4. Push Your Luck Balance

The game creates a natural tension:
- **Too many pranks** → You get called to a "hearing" (cooldown/penalty)
- **Too few pranks / never pranked** → Your "social status" drops (you're the boring one)
- **Sweet spot** → Active but not reckless = best progression
- This prevents binge-and-quit behavior and encourages daily engagement

#### 5. Retaliation & Notifications

When you get pranked:
- Push notification: "[Player] pulled [Prank Name] on your desk!"
- Opening the game shows a "prank replay" — short animation of what happened
- You see the aftermath on your desk
- You can choose to retaliate (but not immediately on the same person — cooldown)
- Retaliations give bonus points (revenge streak mechanics)

#### 6. Celebrations

After a successful prank, the prankster sees a celebration animation on their screen:
- Default celebration is free
- Premium celebrations are purchasable (confetti, air horn, dance, etc.)
- The TARGET also sees the celebration during the prank replay
- Celebrations are a key monetization vector (like Fortnite emotes)

---

### Progression System

#### Player Level
XP earned from successful pranks, office activity, and daily engagement.
Levels unlock: new prank types, office customization options, and titles.

#### Status (Office Rank)
Each office has its own leaderboard. Your rank determines:
- Who controls office customization
- Access to office-specific perks
- Bragging rights

#### Titles & Badges
Earned through achievements:
- "The Phantom" — 10 pranks without getting caught
- "Office Clown" — pranked 5 different people in one day
- "Untouchable" — went 7 days without being pranked
- "Retribution" — successfully retaliated within 1 hour

---

### Economy & Monetization

**Two Currencies:**

| Currency | Earned By | Can Buy |
|---|---|---|
| Tokens (common) | Pranks, daily login, achievements | Basic customization, common items |
| Diamonds (premium) | Real money purchase, extremely rare drops (combo streaks, office milestones) | Premium celebrations, rare skins, exclusive desk items |

**Monetization Streams (ALL cosmetic, zero P2W):**
1. **Desk Customization:** Premium monitors, chairs (executive chair!), desk accessories, plants
2. **Character Skins:** Outfits, hats, accessories for your pixel avatar
3. **Celebrations:** Premium post-prank animations
4. **Office Themes:** Themed office templates (startup loft, corporate tower, etc.)
5. **Battle Pass:** Seasonal content track with free and premium tiers

**Inspiration:** Brawlhalla's model — 80M players, pure cosmetic monetization, three-currency system, Battle Pass as engagement + monetization driver.

---

### Viral & Growth Mechanics

**Invite-Only System:**
1. You cannot create an office unless you've first been invited to one
2. Once you've been in an office, you can create new ones and invite others
3. This creates controlled organic growth and ensures every player has a social context

**Multi-Office Expansion:**
- Players can join multiple offices (work friends, college friends, family)
- Being in multiple offices DOES NOT increase punishment risk
- More offices = more engagement = more fun, not more penalty

---

### User Flow (Primary)

```
1. Download app → Onboarding (enter invite code)
2. Join first office → See your desk, see coworkers' desks
3. Tutorial prank (guided, easy) → Learn the mechanic
4. Browse available pranks → Select target + prank type
5. Execute micro-interaction → Success/Fail
6. See celebration / get caught → Points awarded/deducted
7. Receive push notification → Someone pranked you!
8. Open app → See prank replay → Choose to retaliate
9. Daily engagement: check offices, do quick pranks, customize desk
```

---

### Technical Considerations

**Recommended Stack:**
- **Engine:** Unity (best ecosystem for 2D mobile + multiplayer + asset store)
- **Alternative:** Godot (free, great for 2D pixel art, lighter but smaller plugin ecosystem)
- **Backend:** Firebase (Firestore for data, Cloud Functions for game logic, FCM for push notifications)
- **Art Style:** Isometric pixel art, 32x32 or 48x48 tiles
- **Asset Sources:** itch.io, CraftPix, OpenGameArt (office tilesets, furniture, character sprites)

**Key Technical Requirements:**
- Async state management (pranks resolve server-side)
- Push notification system (critical for engagement loop)
- Anti-cheat for micro-interactions (server validates prank completion)
- Offline capability for viewing office state

---

### Design Direction

**Visual Inspiration:** Habbo Hotel (isometric pixel rooms) + Pokemon classic (exploration feel) + modern indie pixel art quality

**Color Palette:**
- Primary: Warm office tones (light wood, soft blue-gray walls)
- Accent: Vibrant prank colors (electric yellow, hot pink, neon green)
- UI: Clean dark panels with pixel-art icons

**Typography:**
- Display: Press Start 2P or similar pixel font
- Body: Clean sans-serif for readability

**Key UI Characteristics:**
- Isometric office as the central view
- Bottom navigation bar (My Desk, Office, Pranks, Shop, Profile)
- Floating notifications with pixel-art icons
- Smooth zoom into desk view when selecting a target

---

### Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Players binge and quit | High | High | Push-your-luck balance + daily limits + battle pass pacing |
| Invite-only limits growth | Medium | Medium | Lower barrier after critical mass; allow "open offices" later |
| Async feels lonely | Medium | High | Rich notifications, prank replays, office activity feed |
| Pixel art looks amateur | Low | Medium | Invest in quality assets; consistent art direction |
| Bullying/toxicity concerns | Medium | Medium | No direct messaging; pranks are playful by design; block/report |

---

### Milestones

| Milestone | Description | Target |
|---|---|---|
| M0: Concept Validation | Brief + PRD + HTML Prototype | Feb 2026 (this week) |
| M1: Technical Prototype | Unity/Godot project with core prank loop | TBD |
| M2: Art Production | Isometric office assets, character sprites | TBD |
| M3: Backend Integration | Firebase + push notifications + async state | TBD |
| M4: Closed Alpha | 1 office, 5-10 players, 5 pranks | TBD |
| M5: Open Beta | Multiple offices, full prank catalog, monetization | TBD |
| M6: Launch | App Store + Google Play | TBD |

---

### Open Questions

1. What's the minimum office size for the game to be fun? (3? 5?)
2. Should there be NPC coworkers for small offices?
3. How do we handle time zones in multi-office scenarios?
4. What's the prank cooldown per target? (1 hour? 4 hours? 24 hours?)
5. Should offices have a "prank history" log that all members can see?

---

*Document produced by Benefit — Product Thinking Partner, created by Ben Akiva*
