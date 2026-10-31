## The Game

BalliQ is a football trivia game for iOS and Android: rapid-fire questions across four solo modes, a daily challenge, party games with friends, and a leaderboard to climb. It's live on the [App Store](https://apps.apple.com/us/app/balliq/id6798430369) and [Google Play](https://play.google.com/store/apps/details?id=com.balliqgame.balliq).

I co-founded BalliQ as a side project and was its lead frontend developer: I built most of the Flutter app's screens and the [balliqgame.com](https://www.balliqgame.com) landing page. Nana, our database engineer, built the real-time live sessions and much of the daily challenge on Supabase, and Leslie, BalliQ's founder and CEO, contributed to gameplay.

![The landing page, with the app in three phones](/case-studies/balliq/balliq-landing.png)

The goal I designed toward: make football knowledge feel like a match, not a test. Every screen had to be quick to read with one thumb.

## Matchday, Not a Menu

The home screen is built like a matchday programme. It opens with a greeting ("Ready, Jay?") and three numbers that matter: your last score, your hints, and your rank. Below that, under **Matchday**, two big cards ask you to **Pick your match**: Single Player on a green pitch, Party Mode in orange. The daily challenge sits underneath, and when a streak is about to break, a card says so plainly: "2-day streak at risk!"

The mode picker shows your personal best on each mode, so every game starts with a number to beat. The daily challenge puts its rules up front before you start: 10 questions, 15 seconds each, one attempt, and a countdown to the reset.

![Home, the mode picker with personal bests, and the daily challenge](/case-studies/balliq/app-home.png)

## Four Ways to Play

All four solo modes share one quiz layout: a question card, four lettered answers, a hints button with its count, and the score at the bottom. Each mode then changes one thing about the pressure:

- **Survival**: three hearts, and you play until they're gone.
- **Timed**: beat the clock across a full round.
- **Speed**: a countdown ring on every question, a two-by-two answer grid sized for fast thumbs, auto-advance, and a streak multiplier that climbs to ×3.
- **Guess the Player**: a photo and labelled answers. I redesigned it in April so the image and the options read as one question.

Answers lock in with a clear state change: selected, then green when correct, with the score updating as you go. Hints remove two wrong answers, and players earn more through daily rewards, streaks, or an optional ad.

![Survival before and after a correct answer, and Speed mode's countdown](/case-studies/balliq/app-quiz.png)

## Progress You Can See

Single Player progression is a football pitch. Each level sits where a player would in a formation, and your route through them runs from the keeper at level 1 up the pitch. Locked levels are red, finished ones get a check. I replaced the original background with a proper pitch and recalibrated every node position to fit it, because a level map that looks like a team sheet says "football" before you read a word.

The trophy cabinet turns milestones into real silverware: 30 trophies with their own artwork, a progress bar ("5 / 30, 17%"), and locked trophies shown as silhouettes with a nudge to keep playing. The profile pulls it together with your club badge, level, rank percentile, achievements and recent games.

![The level map as a pitch, the trophy cabinet, and the profile](/case-studies/balliq/app-progress.png)

## Playing Together

The leaderboard is a podium, not a table: the top three stand on numbered blocks, and everyone below sees exactly how far they are from the next place ("+86 to #3"). It switches between weekly and all time, and between global, country and favourite-team rankings, so there's always a table you can win.

Party Mode works two ways. Offline, it's pass and play: up to four players on one phone, with themed rounds like Premier League, World Cup and club specials. Online, it's a live session with 2 to 4 players on their own devices in real time, which Nana built on Supabase Realtime. I redesigned the party, lobby and session screens around it.

Hints & Rewards makes the economy visible: a daily reward calendar, streak rewards from 3 days up to 100, and a clear count of what you have.

![The leaderboard podium, Party Mode setup, and Hints & Rewards](/case-studies/balliq/app-compete.png)

## A Warm Dark Mode

In April 2026 I moved every hard-coded colour onto the theme's colour scheme and gave the whole app a dark mode. Instead of pure black, the dark base is a warm brown, so the orange cards, gold trophies and green pitch sit in the same family as the background rather than floating on it. Players can follow the system setting or force light or dark.

![Home, leaderboard and trophy cabinet in dark mode](/case-studies/balliq/app-dark.png)

## Translating Into French

In September 2026 I localised the entire app into French: all 584 strings, using slang for type-safe generated translations, with a language setting for System, English or Français.

The decisions mattered more than the volume:

- **Tu, not vous.** It's a game, so it speaks to players informally: "Prêt, Jay ?", "Choisis ton match".
- **A glossary for football terms.** Leaderboard is always "Classement", the daily challenge always "Défi du jour", Party Mode "Mode Soirée". One term per idea, everywhere.
- **French typography.** A narrow no-break space before ? ! : and ;, sentence-case titles, and gender-neutral greetings.
- **The system dialogs too.** iOS permission prompts are localised, so the app never drops back into English at the moment it asks for trust.

French runs longer than English, and the tightest spots (the tab bar, mode cards, dialog buttons) started to overflow. Instead of cutting the translations, I fixed each overflow in the layout and wrote a regression test that renders the screens in French and fails on any overflow. Dialogs now keep their main button pinned outside the scrolling area, so a long translation can never push it off screen.

![Home, the mode picker and the daily challenge in French](/case-studies/balliq/app-french.png)

> Translation isn't the work. Making every screen survive the translation is.

## Shipping to the Stores

Getting through App Store review meant the unglamorous parts had to be right: a bundled privacy manifest declaring ad tracking, the right bundle identifiers per platform, and an App Tracking Transparency prompt that tells the truth. Ours reads: "Your hints, streaks and scores work exactly the same either way." Players aren't punished for saying no, so the prompt says so.

Players can also try BalliQ as a guest before signing up. Guests get the solo modes and party games, and the prompt to create an account arrives when there's something worth saving, like progress, trophies or a place on the leaderboard.

## The Landing Page

I started [balliqgame.com](https://www.balliqgame.com) in December 2025, before the app existed, as a waitlist page. In May 2026 I rebuilt it for launch: store buttons up top, the app shown in three phones, a stadium-lit banner, and an alternating layout that walks through the game modes.

![Play Your Way: the modes as cards](/case-studies/balliq/landing-play-modes.png)

The About page tells the longer story, in the same visual language as the app: how a round works in five steps, the rank ladder from Rookie to Legend, and the questions people actually ask. Nana added structured data, an FAQ schema and an llms.txt so search and AI answer engines describe the game correctly, and moved the waitlist onto Supabase and Resend.

![The About page hero](/case-studies/balliq/landing-about.png)

![How it works, in five steps](/case-studies/balliq/landing-how-it-works.png)

![The rank ladder, from Rookie to Legend](/case-studies/balliq/landing-progression.png)

---

### The stack

**Flutter** with **Hooks Riverpod** for state and **go_router** for navigation, on **Supabase** for auth, the database, storage and real-time sessions. Features are split into data, domain and presentation layers, so a mode or a screen can change without touching the rest. The landing page is **Next.js 16**, **React 19**, **Tailwind CSS 4** and **Framer Motion**.

## Looking Back

BalliQ taught me how much of a game's feel lives in small, deliberate choices: a level map shaped like a pitch, a dark mode that stays warm, a leaderboard that always shows you the next rung, a tracking prompt that doesn't threaten. None of those are features on a store listing, and all of them are why people keep playing.

What I'd do differently is how I sized the screens. I designed them around English, and when French arrived the tightest spots (the tab bar, the mode cards, the dialog buttons) overflowed. Fixing those layouts took more of the French release than the translation did. The overflow test that came out of it now renders the screens in French and fails on any overflow, but I wrote it after the fact. Next time it runs from the first screen, with deliberately long text, before there's a second language to break anything.
