"use client";

import dynamic from "next/dynamic";
import { LoadingState } from "@/components/ui";

const Graph = dynamic(() => import("@/app/graph/GraphExplorer"), {
  ssr: false,
  loading: () => <LoadingState />,
});

export default Graph;
