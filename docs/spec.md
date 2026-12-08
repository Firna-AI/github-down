# Outage Otto product spec

Status: ahead of the code. The [post-merge follow-up](../plans/outage-otto-site.md#post-merge-follow-up-non-blocking) builds the hosting.

Outage Otto is a joke website. It counts GitHub incidents in the last 365
days, shows their history, and gives a score for "Will GitHub break today?".
Otto, an original octopus, spins on load and lands on a face for the score.
When an incident is open, he lands on Wobbly or DOWN instead.

## The mockup and the page

The approved mockup,
[`docs/mockups/outage-otto/index.html`](mockups/outage-otto/index.html), is
part of this spec. It holds the layout, Otto, the faces, the motion, and the
copy. This doc holds the rules, and the copy of the states that the mockup
does not show.

- Today's forecast has the eyebrow, the question "Chance GitHub breaks
  today:", the score line, Otto, the number, the pill, the headline, the
  one-liner, "Spin again", and "Share the forecast".
- The live site uses take "a" of the mockup for the five bands and for
  Wobbly. It uses take "b", the splat, for DOWN. Left out: the other takes.
  Reason: the user chose the original look, and asked for the splat.
- The live site has none of the mockup-only parts: the preview bar, the URL
  modes `?state`, `?take`, `?static`, `?t`, `?faces`, and `?sheet`, the
  faces gallery, the takes sheet, each text that starts with "Preview", and
  the snapshot date in the footer.

## Brand

- The site name is "Outage Otto". It has no "Git" syllable. Reason: the Git
  trademark policy forbids "Git" as a syllable or in a portmanteau of a
  product name.
- Otto is an original octopus. The page never shows GitHub's Octocat, a
  look-alike of it, or a GitHub logo. Left out: an original unicorn, a
  cat-octopus look-alike, and the real Octocat. Reason: GitHub's brand and
  Octodex rules forbid adapted and self-drawn octocats.
- The footer says "Not affiliated with GitHub. For entertainment only. Data:
  githubstatus.com". The last word links to <https://www.githubstatus.com/>.
  The second footer line says "Otto is an original octopus. Times in UTC."

## Time and the window

- The page uses UTC for every day, date, and time. The footer and the latest
  incidents say "Times in UTC." Today is the current UTC day by the
  visitor's clock when the page loads.
- The window is the 365 UTC days that end with today. Today is in the
  window. Example: on 2 December 2026, the window runs from 3 December 2025
  to 2 December 2026.
- An incident belongs to the UTC day on which it started. It is in the
  window when that day is in the window.
- Each incident counts once, also when two feed pages list it.

## Data sources

The browser reads the public githubstatus.com feeds directly. The site has
no server. Reason: nothing to run and no cost. Each feed sends
`Access-Control-Allow-Origin: *`.

| Feed | URL | Use |
| --- | --- | --- |
| History | `https://www.githubstatus.com/history.json?page=1` to `?page=5` | The history and the score |
| Unresolved incidents | `https://www.githubstatus.com/api/v2/incidents/unresolved.json` | The open incidents for the live state and the history |
| Latest incidents | `https://www.githubstatus.com/api/v2/incidents.json` | The fallback for the history |

- The history feed is undocumented. Each page holds one calendar quarter.
  The page uses the fallback if pages 1 to 5 fail to give five consecutive
  quarters that cover the window.
- The latest-incidents feed is documented. It holds only the 50 latest
  incidents.
- The page reads the feeds once, when it loads. "Spin again" does not read
  them again.
- A feed fails when it does not load, when it does not answer within 10
  seconds, or when its content does not have the expected shape. The
  history feed fails when one of its five pages fails.

## Score

- Today's score is the share of the days in the window with today's UTC
  weekday that had at least one incident. It is a whole percent, rounded
  to the nearest. A half rounds up.
- Today's weekday occurs 53 times in the window. Each other weekday occurs
  52 times. Example: on a Thursday, 40 of 53 Thursdays had an incident, so
  the score is 75%.
- The score line under the question says "75% of Thursdays in the past year
  had at least one GitHub incident. That’s the whole model."
- The eyebrow above the question names today's UTC date, as in "Otto’s
  forecast · Thu 3 Dec".
- Left out for now: an hourly rate, a random score, and labelled joke
  modifiers. Reason: one plain rule, as "That’s the whole model." says. An
  hourly rate can come later.

## Bands

The band of the score sets Otto's face, the pill, the headline, and the
one-liner. The pill gives the name and the score range, as in "Zen · 0–20%".

| Score | Name | Headline | One-liner |
| --- | --- | --- | --- |
| 0–20% | Zen | Calm seas. | Otto is meditating. Your deploys can relax too. |
| 20–40% | Side-eye | Probably fine. | Otto is sipping coffee with one eyebrow raised. |
| 40–60% | Nervous | Coin flip. | Otto has crossed all eight tentacles. |
| 60–80% | Panic | Brace yourself. | Otto has found the fire extinguisher. |
| 80–100% | Doom | It’s going to break. | Otto is already typing the postmortem. |

- A band includes its lower bound and excludes its upper bound. The Doom
  band also includes 100. So 20% is Side-eye, 80% is Doom, and 100% is Doom.
- The band comes from the whole percent that the page shows. Example: a
  share of 19.6% shows as 20% and is Side-eye.
- The postmortem on the Doom face is for "Incident #N". N is the count of
  the window plus one.

## Live state

Otto lands on the first state that applies:

1. DOWN, when an open incident has the impact major or critical.
2. Wobbly, when an open incident has the impact minor or none.
3. The band of today's score.

- An open incident is one that githubstatus.com lists as unresolved.
- The overall status indicator never decides the state. Reason:
  githubstatus.com can say "All Systems Operational" while a critical
  incident is open.
- When the unresolved-incidents feed fails, Otto lands on the band of
  today's score. The score line adds "Otto can’t see open incidents right
  now. Check githubstatus.com." The last word links to githubstatus.com.

DOWN:

- The pill reads "Splat · Right now". The headline is "Splat.", and the
  one-liner is "GitHub is down right now. So is Otto." The number is 100%.
- The question reads "Chance GitHub breaks today:" with "breaks" struck
  through and followed by "broke".
- The score line names the open incident, its impact, and its UTC start,
  as in "Open right now: Incident with Webhooks and Actions (critical),
  since 16:26 UTC on Wed 2 Dec." The name links to the incident page.
- When more than one major or critical incident is open, the score line
  names the one that started last.

Wobbly:

- The pill reads "Wobbly · Minor incident". The headline is "A bit
  wobbly.", and the one-liner is "A minor incident is open. Otto feels
  seasick."
- The number, the question, and the score line stay as for the band.

## Otto and the spin

- On load, Otto spins at once. During the spin, the pill says "Spinning…"
  and the number shows random values.
- When the data is in before the mockup's spin ends, Otto lands as in the
  mockup. Otherwise, he keeps spinning and lands when the data is in.
- "Spin again", or a click on Otto, spins him again. He lands on the same
  face. While he spins, "Spin again" does nothing.
- After each re-spin, a joke line shows under the one-liner. The lines of
  the face and the general lines take turns, in the mockup's order. DOWN
  uses the lines of the splat. "{n}" in a line shows the score.
- With reduced motion, Otto does not spin, bob, or sway. Until the data is
  in, he shows the neutral face, the number shows "--", and the pill says
  "Checking githubstatus.com…". Then he shows the result face at once, and
  the splat shows flat. "Spin again" shows the next joke line.
- A screen reader hears where Otto landed and the score, in the words of
  the mockup.
- "Share the forecast" shares a text and the page URL. The text is "Otto
  says there’s a 31% chance GitHub breaks today." On DOWN, it is "Otto says
  GitHub is down right now." Without a share sheet, the button copies them,
  and its label says whether the copy worked. The button works only after
  Otto lands.

## History

Until the data is in, the history shows no numbers.

### Count

- The count is the number of incidents in the window, as in "309 incidents
  in 365 days." It includes unresolved incidents that started in the covered
  window. When both feeds list an incident, the unresolved feed supplies its
  name, impact, and open state.
- The count includes every incident, whatever its impact. Left out: major
  and critical incidents only, and a count of time. Reason: honest and
  still funny.
- The page splits the count by impact, as GitHub rated each incident:
  critical, major, minor, and none. It shows them in that order. It labels
  none as "No impact", and leaves out an impact with no incidents. Screen
  readers get the split as a table.
- The line under the count says "That’s one every N hours on average.
  Incidents were open for H hours in total, P% of the year."
- The window has 24 hours for each of its days. N is the hours of the
  window divided by the count, rounded.
- H is the time during which at least one incident of the window was open,
  in whole hours. Overlaps count once. An incident is open from its start
  to its resolution, or to now.
- P is H as a percent of the hours of the window, with one decimal.

### Tiles

The tiles count over the window.

- Days with an incident: the days on which an incident started.
- Median incident: the median duration of the resolved incidents, in
  minutes.
- Longest calm streak: the longest run of days with no incident start.
- Worst weekday: the weekday with the highest share, as the score defines
  it. The tile also names the weekday with the lowest share.

### Calendar

- The calendar shows one square for each day of the window. The shade
  shows how many incidents started that day: none, 1, 2, 3, or 4 and more.
- Each square gives its date, its count, and the worst impact of the day.
- Notes name the worst day and today. The worst day has the most
  incidents. When days tie, it is the earliest of them.
- The calendar works with the keyboard. A table lists each day with an
  incident, newest first.

### Incidents per year

- A bar chart shows the incidents of each calendar year from 2017. The
  current year is labelled "so far".
- A fixed table in the code holds the counts of the full past years. They
  come from the history feed: 2017: 49, 2018: 53, 2019: 41, 2020: 75,
  2021: 91, 2022: 136, 2023: 165, 2024: 124, 2025: 207. Reason: the five
  history pages cover only the last 15 months, and 40 page reads on each
  visit would be slow.
- The page counts the current year from the history pages and the unresolved
  feed. It counts a past year that the table lacks when the history pages
  cover all four quarters of that year.
- A note under the chart says "GitHub may have changed how finely it
  splits incidents over the years."
- With partial history, the chart shows the table years only.

### Latest incidents

- The list shows the 40 latest incidents of the window, newest first. Ten
  show at first. A button shows the rest, as in "Show 30 more", and then
  "Show fewer".
- Each row shows the name, the impact, the start day, the start and end
  times, and the duration. An open incident shows "now" as its end and
  "Ongoing" as its duration.
- Each row is one link to `https://www.githubstatus.com/incidents/<code>`.
  `<code>` is the code of the incident. The link name includes all the row
  details, including the duration.

## History failure

### Partial history: the history feed fails, the fallback loads

- The window starts on the UTC day of the oldest incident in the
  latest-incidents feed, when that day is after the normal start. Every
  count, the score, and the band use this shorter window. The calendar
  shows the days before it as unknown, not as calm.
- Each text that names 365 days, the past year, or the year names the
  shorter window instead. Examples: "47 incidents since 3 Oct." and "88% of
  Thursdays since 3 Oct had at least one GitHub incident."
- A note under the count says "Otto could only read back to 3 Oct. Reload
  later for the full year."

### No history: the history feed and the fallback both fail

- Otto shows the neutral face, also when an incident is open. He does not
  spin, also on a click.
- The page shows no number, no pill, no "Spin again", and no "Share the
  forecast". The history and the latest incidents do not show.
- The score line says "Otto can’t reach githubstatus.com right now. Check
  githubstatus.com for the current status." The second githubstatus.com
  links to the site.

## Hosting

- The site is static files. A host outside GitHub serves them, such as
  Cloudflare Pages. Reason: the site must stay up when GitHub breaks, and
  GitHub Pages and GitHub Actions break with GitHub.
- At run time, the page loads nothing from GitHub. It reads only
  githubstatus.com.
