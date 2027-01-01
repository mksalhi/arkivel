import type { Page } from "./page";

export const team: Page[] = [
  {
    title: "North Pier pilot", space: "Product", tags: ["Pilot", "Week 3"],
    excerpt: "The morning ferry launch is on hold until the departure board recovers from a delayed feed.",
    body: `North Pier is testing a departure board for two commuter ferries. The trial runs at the east gate on weekday mornings. Ten regular passengers and two dock staff agreed to give feedback.

[Open the launch board](/collections/tasks/board) · [See all tasks](/collections/tasks)

## Before the next sailing

- **Lina** will repeat the connection test in [[Rehearsal checklist]].
- **Omar** will take the printout from [[Departure labels]] to the dock.
- **June** will brief the morning desk using [[Passenger questions]].

## Decision

We will run the physical board and the display side by side for another week. Read [[When the feed goes quiet]] for the reason and [[Pilot scorecard]] for the numbers.`,
  },
  {
    title: "When the feed goes quiet", space: "Engineering", tags: ["Decision", "Pilot"],
    excerpt: "After two missed updates, show the timetable and the time of the last good reading.",
    body: `**Decision 07 · accepted by Lina and June**

On Tuesday a boat left while its row still said boarding. The hardware was fine. The feed had stopped updating and the browser kept the last message on screen.

## Agreed behaviour

The feed arrives every 30 seconds. After two missed updates, replace the live status with the scheduled time and a small last-updated line. Wait for a fresh timestamp before returning to live mode.

## Alternatives

A blank panel sent passengers back to the ticket desk. Keeping the stale time looked more authoritative than the timetable. We tried both during [[Tuesday dock notes]].

Use [[Rehearsal checklist]] to reproduce the transition.`,
  },
  {
    title: "Rehearsal checklist", space: "Operations", tags: ["Runbook", "Pilot"],
    excerpt: "A ten-minute walk-through on the test screen before opening the gate.",
    body: `Use the rehearsal display in the office. Leave the dock display on its regular schedule.

## Before the run

1. Write down the departure and gate shown on the printed sheet.
2. Match them to the first row on the rehearsal display.
3. Pause the replay for 75 seconds. The scheduled time should replace the countdown.
4. Resume the replay and confirm the last-updated line changes.

## Handover

Put the two times and a photo in the morning log. If the screen stays stale, leave the printed sheet out and follow [[Morning desk handover]].

The expected transition is described in [[When the feed goes quiet]].`,
  },
  {
    title: "Tuesday dock notes", space: "Research", tags: ["Interview", "Week 3"],
    excerpt: "Passengers read the gate first. Staff read the time first. Both missed the grey line.",
    body: `We stood beside the east gate from 07:10 to 08:25. Seven of ten passengers looked for the gate number before the departure time.

## What we saw

The queue covered the lower third of the panel when the second boat arrived. One regular stepped out of line to read the transfer notice. Two riders took pictures of the printed sheet.

## What we changed

Omar moved the gate number next to the route name in [[Departure labels]]. June added a line about transfers to [[Passenger questions]]. Repeat the observation after Thursday's screen test.`,
  },
  {
    title: "Departure labels", space: "Product", tags: ["Design", "Decision"],
    excerpt: "Use the name painted on the gate and put the destination before the route number.",
    body: `## On the board

| Display | Example |
| --- | --- |
| Destination | Harbour Point |
| Gate | East 2 |
| Departure | 07:40 |
| Status | Boarding |

Use the same words on the printed sheet. During the pilot, the short code E2 looked like a route number.

## Pending

June will check the transfer notice against [[Passenger questions]]. Take one high-contrast print to the next session of [[Tuesday dock notes]].`,
  },
  {
    title: "Passenger questions", space: "Operations", tags: ["Support", "Pilot"],
    excerpt: "Answers the morning desk can give when the board and the ticket show different times.",
    body: `## Where is my gate?

Use the name on the gate sign. The ticket may show a short code. The printed map under the clock has both names.

## Is that a live departure?

When the board shows a last-updated time it has switched to the timetable. Confirm the next departure with the dock lead before sending anyone to the next pier.

## What about my transfer?

Write down both route names and check the transfer sheet at the desk. The person taking over should find unresolved cases in [[Morning desk handover]].`,
  },
  {
    title: "Morning desk handover", space: "Operations", tags: ["Runbook", "Support"],
    excerpt: "The opening shift records the board state and passes unresolved questions to the dock lead.",
    body: `## At opening

Collect the printed schedule and check that the date matches the day of the trial. Run [[Rehearsal checklist]] with a second person in the office.

## At 09:30

Record each unresolved question, the route, the time and who owns the next step. Leave passenger contact details out of the shared log.

Copy the totals into [[Pilot scorecard]] and take the printed sheet back to the office.`,
  },
  {
    title: "Pilot scorecard", space: "Research", tags: ["Metrics", "Week 3"],
    excerpt: "Nine mornings observed, 114 departures checked and three stale countdowns.",
    body: `## By week

| Week | Departures | Stale countdowns | Desk questions |
| --- | --- | --- | --- |
| 1 | 36 | 2 | 18 |
| 2 | 42 | 1 | 11 |
| 3 so far | 36 | 0 | 7 |

The first two weeks included a Friday. This one has only three mornings. Compare questions per departure before calling the change a success.

## Next review

Bring the full week to [[North Pier pilot]] on Monday. Check [[Tuesday dock notes]] for the change to the height of the display.`,
  },
  {
    title: "First shift at North Pier", space: "Team", tags: ["Onboarding"],
    excerpt: "Who is on the project, where the rehearsal screen lives and what to read before going to the dock.",
    body: `Start with [[North Pier pilot]]. It has the current decision and the [launch board](/collections/tasks/board).

## Who to ask

- **June**, operations, owns the paper timetable and the morning handover.
- **Lina**, engineering, maintains the replay and display software.
- **Omar**, design, brings the paper prototypes and runs interviews.

Shadow the first twenty minutes of [[Morning desk handover]] before taking a shift. The small display in the office is for practice.`,
  },
];

export const launch = [
  ["Reproduce the stale countdown", "done", "high", -5, "Lina", "Recovered after the replay supplied a newer timestamp."],
  ["Interview east gate passengers", "done", "medium", -3, "Omar", "Seven people looked for the gate first."],
  ["Print the transfer desk sheet", "in_progress", "high", 1, "June", "Use the new gate names."],
  ["Test the two missed updates rule", "in_progress", "high", 2, "Lina", "Run the 75-second pause with June present."],
  ["Check the board from the queue", "in_progress", "medium", 3, "Omar", "Stand behind the second row at the 07:40 departure."],
  ["Brief the relief shift", "todo", "medium", 4, "June", "Walk through the transfer question with the new volunteer."],
  ["Compare all three weeks", "todo", "medium", 6, "Omar", "Normalize the count by departures observed."],
  ["Decide on the west gate rollout", "todo", "high", 8, "Lina", "Wait for the review and the dock lead's sign-off."],
] as const;
