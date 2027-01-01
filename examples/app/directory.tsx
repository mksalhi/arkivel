import { Suspense } from "react";
import { Page, PageHeader } from "@/components/ui";
import { TRAIL_ROOTS } from "@/lib/trail";
import { pages } from "../pages-index";
import DirectoryList from "./directory-list";

export default async function Directory({ search = false }) {
  const title = search ? "search" : "all pages";
  const index = await pages();
  return <Page trail={[TRAIL_ROOTS.library, { label: title }]}>
    <PageHeader title={title} />
    <Suspense><DirectoryList pages={index} /></Suspense>
  </Page>;
}
