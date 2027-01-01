import { Page } from "@/components/ui";

export default function Loading() {
  return (
    <Page aria-busy="true" role="status" aria-label="Loading page" className="page-placeholder">
      <div className="skeleton skeleton-title" />
      <div className="ui-card-grid" aria-hidden>
        {[1, 2, 3].map(index => (
          <div key={index} className="ui-card">
            <div className="ui-card-body">
              <div className="skeleton skeleton-title" />
              <div className="skeleton skeleton-text" />
              <div className="skeleton skeleton-text w-3/4" />
            </div>
          </div>
        ))}
      </div>
    </Page>
  );
}
