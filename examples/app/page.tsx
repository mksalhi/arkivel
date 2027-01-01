import Article from "@/app/articles/[slug]/page";
import Home from "@/app/page";
import { CollectionViewPage } from "@/components/collections/CollectionViewPage";
import { preset } from "@/presets";

export default function Example() {
  switch (preset.id) {
    case "wiki":
      return <Article params={Promise.resolve({ slug: "a-morning-in-muttrah" })} />;
    case "notes-and-tasks":
      return <Article params={Promise.resolve({ slug: "this-week-at-the-print-table" })} />;
    case "course-workspace":
      return <CollectionViewPage slug="coursework" />;
    case "team-knowledge-base":
      return <CollectionViewPage slug="tasks" viewSlug="board" />;
    default:
      return <Home />;
  }
}
