import type { Page } from "./page";

export const courses = [
  ["GEO 214", "Urban mapping", "Studio 3 · Mon and Wed, 10:00", "Map projection lab"],
  ["STA 201", "Data and uncertainty", "Hall B · Tue and Thu, 13:00", "Counting passing bikes"],
  ["DES 305", "Information design", "Print room · Fri, 09:00", "A map for the night bus"],
  ["HIS 243", "Streets and public life", "Library 2 · Wed, 15:00", "Market street oral history"],
] as const;

export const coursework = [
  ["GEO 214", "Submit the scale comparison", "assignment", "done", -4, "medium", "Submitted the two A4 prints. Check the note about scale bars."],
  ["HIS 243", "Read the market charter", "reading", "done", -2, "low", "Marked the paragraphs about the tram stop."],
  ["DES 305", "Print the first route diagram", "action", "done", -1, "medium", "Two copies in the studio drawer."],
  ["STA 201", "Transcribe the bike counts", "assignment", "in_progress", 1, "high", "Add the last two fifteen-minute intervals and flag the rain."],
  ["HIS 243", "Get permission to quote the interview", "action", "in_progress", 2, "high", "Send the three proposed extracts to the shopkeeper."],
  ["GEO 214", "Submit the footbridge map", "assignment", "in_progress", 3, "high", "Include the coordinate system under the legend."],
  ["DES 305", "Critique the night bus map", "assignment", "todo", 5, "high", "Bring both the monochrome and colour versions."],
  ["STA 201", "Read the sampling chapter", "reading", "todo", 6, "low", "Focus on interval and cluster sampling."],
  ["HIS 243", "Compare two street directories", "assignment", "todo", 8, "medium", "Check which side of the road the numbers start on."],
  ["GEO 214", "Reserve the large format printer", "action", "todo", 9, "medium", "One A2 sheet per pair."],
  ["STA 201", "Sampling and bias quiz", "exam", "todo", 11, "high", "Bring a calculator. Review the missing observations example."],
  ["DES 305", "Hand in the wayfinding portfolio", "assignment", "todo", 15, "high", "Include the second critique and one rejected layout."],
] as const;

export const study: Page[] = [
  {
    title: "Spring studio planner", space: "Term planner", tags: ["Spring 2027", "Schedule"],
    excerpt: "Four classes share one field site. Keep the counts, maps and interviews together.",
    body: `[See all courses](/collections/courses) · [Open the assignment board](/collections/coursework/board) · [Check due dates](/collections/coursework/calendar)

## Weekly timetable

| Course | Meeting |
| --- | --- |
${courses.map(([code, title, meeting]) => `| ${code} · ${title} | ${meeting} |`).join("\n")}

## This week

Finish [[Counting passing bikes]] before drawing the next layer of [[A map for the night bus]]. Bring the street directory to Wednesday's seminar for [[Market street oral history]].`,
  },
  {
    title: "Map projection lab", space: "Geography", tags: ["GEO 214", "Lab"],
    excerpt: "The two printouts use the same points. Why is the walk longer on one of them?",
    body: `The first map uses degrees. The second uses a local grid in metres. When I measured both with the same ruler I treated the labels as if they described the same units.

## Before the next export

1. Save a copy of the source layer.
2. Project the copy into the local grid.
3. Measure the footbridge path against the field notes in [[Site walk]].
4. Put the grid name and scale on the print.

Keep a copy without the legend for the studio critique in [[A map for the night bus]].`,
  },
  {
    title: "Counting passing bikes", space: "Statistics", tags: ["STA 201", "Fieldwork"],
    excerpt: "Three observation windows at the east end of the bridge. Rain started at 08:26.",
    body: `| Start | Eastbound | Westbound |
| --- | --- | --- |
| 08:00 | 17 | 9 |
| 08:15 | 23 | 12 |
| 08:30 | 10 | 8 |

## What the sample misses

The bus blocks the westbound lane from view for about a minute at a time. A zero in that interval would look like a quiet road. Mark the observation as missing instead.

Repeat the count at the second position in [[Site walk]] and compare the same time window. See [[Choosing a sample]] for the proposed rotation.`,
  },
  {
    title: "A map for the night bus", space: "Design studio", tags: ["DES 305", "Critique"],
    excerpt: "Critique notes on the route diagram from Central Library to the old market.",
    body: `Three people could find the library. Only one could tell which side of the street to wait on.

## Changes for Friday

- Show direction with a small arrow after each transfer.
- Use a dashed line for the walk from the market.
- Label the stop with the name people use in [[Market street oral history]].

The base drawing came from [[Map projection lab]]. Keep the bridge at its real angle until the next test.`,
  },
  {
    title: "Market street oral history", space: "History", tags: ["HIS 243", "Fieldwork"],
    excerpt: "Two names for the same stop, and a date to check in the street directory.",
    body: `The bakery owner calls the stop Clock Corner. The map calls it Exchange Road. The clock came down when the canopy was replaced, so newer riders have no reason to know the older name.

## Follow up

Look for the clock in the 1984 directory photograph. Ask before quoting any of the recorded interview in the final booklet.

The labels may explain the confusion in [[A map for the night bus]].`,
  },
  {
    title: "Site walk", space: "Geography", tags: ["GEO 214", "Fieldwork"],
    excerpt: "Two places to stand for the bridge count and a note on the missing crossing.",
    body: `The library steps have the clearest view of the near lane. The low wall beyond the bridge gets both lanes but misses people turning into the park.

## Field sketch

The distance from the first lamp to the bridge rail was 42 paces. Leave that measurement in paces until we repeat it with the wheel.

Take both observation sheets to [[Counting passing bikes]]. The map correction belongs in [[Map projection lab]].`,
  },
  {
    title: "Choosing a sample", space: "Statistics", tags: ["STA 201", "Revision"],
    excerpt: "An exam reminder about intervals, coverage and the difference between zero and missing.",
    body: `I can count every fifth rider and still miss the evening rush if I only work in the morning.

## Proposed schedule

Pair a morning interval with a late afternoon interval on the same day. Switch observers halfway through. Mark the periods hidden by buses in a separate column.

For an example with missing observations, see [[Counting passing bikes]]. Check the [coursework list](/collections/coursework) for the quiz date.`,
  },
];
