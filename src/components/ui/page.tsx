import Link from "next/link";
import clsx from "clsx";
import { ArrowUp } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import RelativeTime from "@/components/RelativeTime";
import { trailParent, type TrailItem } from "@/lib/trail";

function Trail({ items }: { items: TrailItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="ui-trail">
      <ol>
        {items.map(({ href, label }, index) => {
          const current = index === items.length - 1;
          const title = typeof label === "string" ? label : undefined;
          return (
            <li key={index} className={current ? "ui-trail-current" : undefined}>
              {index > 0 && <span aria-hidden="true" className="ui-trail-separator">/</span>}
              {href && !current ? (
                <Link href={href} title={title}>{label}</Link>
              ) : (
                <span aria-current={current ? "page" : undefined} title={title}>{label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

type PageProps = HTMLAttributes<HTMLDivElement> & {
  aside?: ReactNode;
  chromeActions?: ReactNode;
  footer?: ReactNode;
  trail?: TrailItem[];
  updatedAt?: Date | string | null;
  width?: "default" | "narrow" | "wide" | "full";
};

export function Page({
  aside,
  children,
  chromeActions,
  className,
  footer,
  trail,
  updatedAt,
  width = "default",
  ...props
}: PageProps) {
  const parent = trailParent(trail);
  const document = (
    <>
      <div className="ui-page-body">{children}</div>
      {trail && footer !== false && (
        <footer className="ui-page-footer">
          <div className="ui-page-footer-links">
            {parent?.href && <Link className="ui-footer-parent" href={parent.href}>← {parent.label}</Link>}
            {footer}
          </div>
          <div className="ui-page-footer-meta">
            {updatedAt && <RelativeTime date={updatedAt} prefix="last edited " />}
            <a href="#main-content" aria-label="Back to top" title="Back to top"><ArrowUp size={18} aria-hidden /><span>top ↑</span></a>
          </div>
        </footer>
      )}
    </>
  );

  return (
    <div className={clsx("ui-page", `ui-page-${width}`, className)} {...props}>
      {trail && (
        <div className="ui-topbar">
          <Trail items={trail} />
          {(updatedAt || chromeActions) && (
            <div className="ui-topbar-side">
              {updatedAt && <RelativeTime className="ui-topbar-meta" date={updatedAt} prefix="edited " />}
              {chromeActions}
            </div>
          )}
        </div>
      )}
      {aside ? (
        <div className="ui-page-grid">
          <div className="ui-page-column">{document}</div>
          {aside}
        </div>
      ) : document}
    </div>
  );
}

type PageHeaderProps = Omit<HTMLAttributes<HTMLElement>, "title"> & {
  actions?: ReactNode;
  description?: ReactNode;
  kicker?: ReactNode;
  title: ReactNode;
};

export function PageHeader({
  actions,
  className,
  description,
  kicker,
  title,
  ...props
}: PageHeaderProps) {
  return (
    <header className={clsx("ui-page-header", className)} {...props}>
      <div className="ui-page-header-copy">
        {kicker && <p className="ui-page-kicker">{kicker}</p>}
        <h1 className="ui-page-title">{title}</h1>
        {description && <div className="ui-page-dek">{description}</div>}
      </div>
      {actions && <div className="ui-page-actions">{actions}</div>}
    </header>
  );
}

export function IndexList({
  ordered, className, ...props
}: HTMLAttributes<HTMLElement> & { ordered?: boolean }) {
  const List = ordered ? "ol" : "ul";
  return <List className={clsx("ui-index", className)} {...props} />;
}

type SectionProps = Omit<HTMLAttributes<HTMLElement>, "title"> & {
  actions?: ReactNode;
  title?: ReactNode;
};

export function Section({ actions, children, className, title, ...props }: SectionProps) {
  return (
    <section className={clsx("ui-section", className)} {...props}>
      {(title || actions) && (
        <div className="ui-section-header">
          {title && <h2 className="ui-section-title">{title}</h2>}
          {actions && <div className="ui-section-actions">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function SectionPanel({
  actions,
  bodyClassName,
  children,
  className,
  title,
  ...props
}: SectionProps & { bodyClassName?: string }) {
  return (
    <section className={clsx("wiki-portal", className)} {...props}>
      {title && (
        <div className="wiki-portal-header">
          <h2>{title}</h2>
          {actions}
        </div>
      )}
      <div className={clsx("wiki-portal-body", bodyClassName)}>{children}</div>
    </section>
  );
}
