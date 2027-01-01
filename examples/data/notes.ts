import type { Page } from "./page";

export const notes: Page[] = [
  {
    title: "This week at the print table", space: "Weekly notes", tags: ["January", "Edition 03"],
    excerpt: "Finish the river print, collect the book order and keep Friday night free.",
    body: `Eight good prints would cover the preorders. I want two for trades and one to keep. Aim for twelve and allow one to go wrong.

## Before Thursday

1. Check the dry proofs against [[River bend]].
2. Borrow the long ruler for [[Mounts and margins]].
3. Confirm the pickup time with Jo before taking the bus.

## Friday

No studio. Pick up the book order on the way home and start the next chapter of [[The Living Mountain]].

[Open the task board](/collections/tasks/board) · [See the reading list](/collections/reading-list)`,
  },
  {
    title: "River bend", space: "Prints", tags: ["Linocut", "Edition 03"],
    excerpt: "A two-block print from the footbridge sketch. The second proof finally has enough sky.",
    body: `I drew the bridge from the east bank and reversed it on tracing paper. Looking at the block the right way round is still disorienting.

## Proofs

- **01** The river disappears into the bank. Cut a narrow line of white under the trees.
- **02** The shape reads. The sky needs less ink.
- **03** Try the mix in [[Ink notebook]] on the smoother paper.

The outside edge is 18 × 24 cm. Use [[Mounts and margins]] before ordering sleeves.`,
  },
  {
    title: "The Living Mountain", space: "Reading notes", tags: ["Landscape", "Books"],
    excerpt: "Nan Shepherd keeps returning to the same place. I want to try that with the bridge.",
    body: `I expected a route up a mountain. Each chapter gave me another way to pay attention to the same ground.

## An exercise for the next walk

Return to the bridge from [[River bend]] at three different times. Leave the camera at home. Draw only the edge where the water touches the bank and note which sounds come from behind.

## To read alongside

The chapter on water reminded me of the images in [[Ways of Seeing]]. I moved both to the top of the [reading list](/collections/reading-list).`,
  },
  {
    title: "Ink notebook", space: "Prints", tags: ["Linocut", "Colour"],
    excerpt: "The brown-black mix dries warmer than it looks on the slab.",
    body: `## Mix B

Four small knife tips of ultramarine, one of burnt umber and a touch of extender. Roll for a minute before judging the colour.

## After a day

The proof on cream paper has the blue I wanted for [[River bend]]. The same mix turns dull on grey stock. Keep a dry swatch beside the tin and mark the paper brand on the back.

I need to check how it looks under the lamps at [[Saturday book fair]].`,
  },
  {
    title: "Saturday book fair", space: "Weekly notes", tags: ["January", "Market"],
    excerpt: "Table 14, near the side door. Share the stand with Jo and take the morning shift.",
    body: `Doors open at ten. We can get in from nine with a trolley. Jo has the linen cloth and two folding stands.

## Packing list

- Twelve copies of [[River bend]]
- Backing boards from [[Mounts and margins]]
- Price cards, clips and a pencil
- The small proof book from [[Ink notebook]]

Ask the organiser for a second chair. At the last fair we spent most of the day taking turns on a box.`,
  },
  {
    title: "Mounts and margins", space: "Prints", tags: ["Paper", "Edition 03"],
    excerpt: "A 30 × 40 cm board leaves enough room for the edition number.",
    body: `Centre the 18 × 24 cm print on a 30 × 40 cm board. Move the image 1 cm above the true centre to leave a deeper lower margin.

| Edge | Margin |
| --- | --- |
| Left and right | 6 cm |
| Top | 7 cm |
| Bottom | 9 cm |

Sign in pencil below the right corner. Keep the first good sheet for the sample stand at [[Saturday book fair]].`,
  },
  {
    title: "Ways of Seeing", space: "Reading notes", tags: ["Books", "Art"],
    excerpt: "What changes when the same picture moves from the proof wall to a price card?",
    body: `I photographed the same print twice, once alone and once next to a ruler, a knife and a neat stack of paper. Everyone asked about the process in the second photo. Nobody mentioned the river.

## Try this

At [[Saturday book fair]], put an unfinished block next to the final print for one hour. Write down the first question people ask. Compare it with the hour after lunch.

[Open the book list](/collections/reading-list)`,
  },
];

export const books = [
  ["The Living Mountain", "Nan Shepherd", "reading"],
  ["Ways of Seeing", "John Berger", "read", 5],
  ["A Room of One’s Own", "Virginia Woolf", "to_read"],
  ["Interaction of Color", "Josef Albers", "reading"],
  ["The Summer Book", "Tove Jansson", "read", 4],
  ["Just Kids", "Patti Smith", "read", 5],
  ["A Field Guide to Getting Lost", "Rebecca Solnit", "to_read"],
  ["The Craftsman", "Richard Sennett", "to_read"],
] as const;

export const errands = [
  ["Compare the dry proofs", "done", "high", -3, "Proof two has the best sky. Keep it on the wall."],
  ["Cut the first six window mounts", "in_progress", "high", 1, "Check the bottom margin before cutting the rest."],
  ["Collect the book order", "todo", "medium", 2, "Ask if they found the Josef Albers paperback."],
  ["Print the last eight copies", "in_progress", "high", 3, "Leave a gap between sheets on the drying rack."],
  ["Make price cards", "todo", "medium", 5, "Bring a spare set with blank prices."],
  ["Reserve a trolley for table 14", "done", "medium", -1, "Booking confirmed. Collect by the side door."],
  ["Pack prints and backing boards", "todo", "high", 7, "Set aside the two trades for Jo."],
  ["Return the long ruler", "todo", "low", 9, "Leave it with the bindery desk."],
] as const;
