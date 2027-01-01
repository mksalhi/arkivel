"use client";

import { useState, useEffect } from "react";
import { SignInPage } from "@/components/SignInPage";
import { useAdmin, useLoggedIn } from "@/components/AdminContext";
import {
  Chip, EmptyState, IndexList, IndexRow, LinkButton, LoadingState, Page, PageHeader,
  Section, Select, StatCard, StatGrid,
} from "@/components/ui";
import { TRAIL_ROOTS, type TrailItem } from "@/lib/trail";

const trail: TrailItem[] = [TRAIL_ROOTS.reference, { label: "Health" }];

type ArticleIssue = {
  slug: string;
  title: string;
  category: string | null;
  status: string;
  issues: string[];
};

type HealthData = {
  total: number;
  healthScore: number;
  stubs: number;
  outdated: number;
  noExcerpt: number;
  noCategory: number;
  noTags: number;
  longArticles: number;
  brokenLinks: number;
  articleIssues: ArticleIssue[];
};

function scoreLabel(score: number) {
  if (score >= 80) return "Healthy";
  if (score >= 60) return "Fair";
  if (score >= 40) return "Needs work";
  return "Critical";
}

export default function WikiHealthPage() {
  const loggedIn = useLoggedIn();
  const admin = useAdmin();
  const [data, setData] = useState<HealthData | null>(null);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    if (!loggedIn) return;
    fetch("/api/health/wiki")
      .then(response => {
        if (!response.ok) throw new Error("Could not load health report");
        return response.json();
      })
      .then(setData)
      .catch(() => setFailed(true));
  }, [loggedIn]);

  if (!loggedIn) return <SignInPage trail={trail} />;
  if (!data) {
    return (
      <Page trail={trail}>
        <PageHeader title="Wiki health" />
        {failed ? (
          <EmptyState role="alert" title="Couldn’t load the health report" description="Check your connection and reload the page." />
        ) : <LoadingState label="Checking pages…" />}
      </Page>
    );
  }

  const stats = [
    { label: "Stubs", value: data.stubs, detail: "Under 100 words", match: "Stub" },
    { label: "Outdated", value: data.outdated, detail: "Over a year old", match: "year" },
    { label: "No excerpt", value: data.noExcerpt, detail: "Missing summary", match: "Missing excerpt" },
    { label: "No space", value: data.noCategory, detail: "Uncategorized", match: "No category" },
    { label: "No tags", value: data.noTags, detail: "Untagged pages", match: "No tags" },
    { label: "Broken links", value: data.brokenLinks, detail: "Missing pages", match: "broken wiki" },
    { label: "Very long", value: data.longArticles, detail: "Over 5,000 words", match: "Very long" },
  ];
  const filtered = data.articleIssues.filter(page => page.issues.some(issue => issue.includes(filter)));

  return (
    <Page trail={trail} className="wiki-health">
      <PageHeader
        title="Wiki health"
        description={`Pages to review · ${data.articleIssues.length} of ${data.total}`}
      />
      <StatGrid>
        <StatCard label="Health score" value={`${data.healthScore}%`} detail={scoreLabel(data.healthScore)} />
        {stats.map(stat => <StatCard key={stat.label} label={stat.label} value={stat.value} detail={stat.detail} />)}
      </StatGrid>
      <Section title="Pages to review" actions={
        <Select aria-label="Filter issues" value={filter} onChange={event => setFilter(event.target.value)}>
          <option value="">All issues</option>
          {stats.map(stat => <option key={stat.label} value={stat.match}>{stat.label}</option>)}
        </Select>
      }>
        {filtered.length === 0 ? (
          <EmptyState title="No issues found" description={filter && "Try a different filter to see other pages."} />
        ) : (
          <IndexList>
            {filtered.map(page => (
              <IndexRow
                key={page.slug}
                title={page.title}
                href={`/articles/${encodeURIComponent(page.slug)}`}
                detail={page.issues.join(" · ")}
                meta={<>
                  {page.category}
                  {page.status !== "published" && <Chip tone="warning">{page.status}</Chip>}
                  {admin && (
                    <LinkButton href={`/articles/${encodeURIComponent(page.slug)}/edit`} aria-label={`Edit ${page.title}`}>Edit</LinkButton>
                  )}
                </>}
              />
            ))}
          </IndexList>
        )}
      </Section>
    </Page>
  );
}
