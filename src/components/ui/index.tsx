import Link, { type LinkProps } from "next/link";
import clsx from "clsx";
import type { AnchorHTMLAttributes, HTMLAttributes, ReactNode, TableHTMLAttributes } from "react";

import RelativeTime from "@/components/RelativeTime";
import { trailParent, type TrailItem } from "@/lib/trail";

export {
  Button, Dropdown, DropdownItem, DropdownLink, Field, FilterGroup, IconButton, Input, LinkButton,
  Select, Textarea, ToggleSwitch,
} from "./controls";

type PageWidth = "default" | "narrow" | "wide" | "full";

const pageWidthClasses: Record<PageWidth, string> = {
  default: "ui-page-body",
  narrow: "ui-page-body ui-page-narrow",
  wide: "ui-page-body ui-page-wide",
  full: "ui-page-body ui-page-full",
};

type TrailProps = HTMLAttributes<HTMLElement> & {
  items: TrailItem[];
};

/** `space / parent / page` — links for every crumb but the last, which is the current page. */
export function Trail({ className, items, ...props }: TrailProps) {
  return (
    <nav aria-label="Breadcrumb" className={clsx("ui-trail", className)} {...props}>
      <ol>
        {items.map((item, index) => {
          const current = index === items.length - 1;
          return (
            <li key={index} className={clsx(current && "ui-trail-current")}>
              {index > 0 && (
                <span aria-hidden="true" className="ui-trail-separator">
                  /
                </span>
              )}
              {item.href && !current ? (
                <Link href={item.href} title={typeof item.label === "string" ? item.label : undefined}>
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={current ? "page" : undefined}
                  title={typeof item.label === "string" ? item.label : undefined}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

type PageTopbarProps = HTMLAttributes<HTMLDivElement> & {
  actions?: ReactNode;
  trail: TrailItem[];
  updatedAt?: Date | string | null;
};

/** Sticky page chrome: the trail on the left, edited-time and page actions on the right. */
export function PageTopbar({ actions, className, trail, updatedAt, ...props }: PageTopbarProps) {
  return (
    <div className={clsx("ui-topbar", className)} {...props}>
      <Trail items={trail} />
      {(updatedAt || actions) && (
        <div className="ui-topbar-side">
          {updatedAt && <RelativeTime className="ui-topbar-meta" date={updatedAt} prefix="edited " />}
          {actions}
        </div>
      )}
    </div>
  );
}

type PageFooterProps = HTMLAttributes<HTMLElement> & {
  trail?: TrailItem[];
  updatedAt?: Date | string | null;
};

/** One footer for every page: back to the parent crumb, extra links, last edited. */
export function PageFooter({ children, className, trail, updatedAt, ...props }: PageFooterProps) {
  const parent = trailParent(trail);
  return (
    <footer className={clsx("ui-page-footer", className)} {...props}>
      <div className="ui-page-footer-links">
        {parent?.href && (
          <Link href={parent.href} className="ui-page-footer-back">
            ← {parent.label}
          </Link>
        )}
        {children}
      </div>
      <div className="ui-page-footer-meta">
        {updatedAt && <RelativeTime date={updatedAt} prefix="last edited " />}
        <a href="#main-content" className="ui-page-footer-top">
          top ↑
        </a>
      </div>
    </footer>
  );
}

type PageProps = HTMLAttributes<HTMLDivElement> & {
  /** Right-hand topbar actions (edit, history, share…). */
  chromeActions?: ReactNode;
  /** Extra footer links; pass `false` to omit the footer entirely. */
  footer?: ReactNode | false;
  /** The page's full trail; when given, the page renders the sticky topbar and footer. */
  trail?: TrailItem[];
  updatedAt?: Date | string | null;
  width?: PageWidth;
};

export function Page({
  children,
  chromeActions,
  className,
  footer,
  trail,
  updatedAt,
  width = "default",
  ...props
}: PageProps) {
  return (
    <div className={clsx("ui-page", className)} {...props}>
      {trail && <PageTopbar actions={chromeActions} trail={trail} updatedAt={updatedAt} />}
      <div className={pageWidthClasses[width]}>{children}</div>
      {trail && footer !== false && (
        <PageFooter trail={trail} updatedAt={updatedAt}>
          {footer}
        </PageFooter>
      )}
    </div>
  );
}

type BreadcrumbsProps = HTMLAttributes<HTMLElement> & {
  label?: string;
};

export function Breadcrumbs({ children, className, label = "Breadcrumb", ...props }: BreadcrumbsProps) {
  return (
    <nav aria-label={label} className={clsx("ui-breadcrumbs", className)} {...props}>
      {children}
    </nav>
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

type SectionPanelProps = Omit<HTMLAttributes<HTMLElement>, "title"> & {
  actions?: ReactNode;
  bodyClassName?: string;
  title?: ReactNode;
};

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
}: SectionPanelProps) {
  return (
    <section className={clsx("wiki-portal", className)} {...props}>
      {title && (
        <div className="wiki-portal-header">
          <span>{title}</span>
          {actions}
        </div>
      )}
      <div className={clsx("wiki-portal-body", bodyClassName)}>{children}</div>
    </section>
  );
}

type InlineCodeProps = HTMLAttributes<HTMLElement>;

export function InlineCode({ className, ...props }: InlineCodeProps) {
  return <code className={clsx("ui-inline-code", className)} {...props} />;
}

type CodeBlockProps = HTMLAttributes<HTMLPreElement>;

export function CodeBlock({ className, ...props }: CodeBlockProps) {
  return <pre className={clsx("ui-code-block", className)} {...props} />;
}

type NoticeProps = HTMLAttributes<HTMLDivElement>;

export function Notice({ className, ...props }: NoticeProps) {
  return <div className={clsx("wiki-notice", className)} {...props} />;
}

type ChipProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: "default" | "success" | "warning" | "danger" | "info";
};

export function Chip({ className, tone = "default", ...props }: ChipProps) {
  return <span className={clsx("ui-chip", tone !== "default" && `ui-chip-${tone}`, className)} {...props} />;
}

type DataTableProps = TableHTMLAttributes<HTMLTableElement>;

export function DataTable({ className, ...props }: DataTableProps) {
  return (
    <div className="overflow-x-auto" tabIndex={0}>
      <table className={clsx("ui-table", className)} {...props} />
    </div>
  );
}

type FeatureItemProps = Omit<HTMLAttributes<HTMLLIElement>, "title"> & {
  title?: ReactNode;
};

export function FeatureItem({ children, className, title, ...props }: FeatureItemProps) {
  return (
    <li className={className} {...props}>
      {title ? (
        <>
          <strong>{title}</strong>
          {children ? <> — {children}</> : null}
        </>
      ) : (
        children
      )}
    </li>
  );
}

type LoadingStateProps = HTMLAttributes<HTMLDivElement> & {
  label?: ReactNode;
};

export function LoadingState({ className, label = "loading…", ...props }: LoadingStateProps) {
  return (
    <div className={clsx("ui-loading-state", className)} role="status" {...props}>
      {label}
    </div>
  );
}

type EmptyStateProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  actions?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  title?: ReactNode;
};

export function EmptyState({
  actions,
  children,
  className,
  description,
  icon,
  title,
  ...props
}: EmptyStateProps) {
  return (
    <div className={clsx("ui-empty-state", className)} {...props}>
      {icon && (
        <div className="ui-empty-state-icon" aria-hidden="true">
          {icon}
        </div>
      )}
      {title && <div className="ui-empty-state-title">{title}</div>}
      {description && <div className="ui-empty-state-description">{description}</div>}
      {children}
      {actions && <div className="ui-empty-state-actions">{actions}</div>}
    </div>
  );
}

type StatGridProps = HTMLAttributes<HTMLDivElement>;

export function StatGrid({ className, ...props }: StatGridProps) {
  return <div className={clsx("ui-stat-grid", className)} {...props} />;
}

type StatCardProps = HTMLAttributes<HTMLDivElement> & {
  detail?: ReactNode;
  label: ReactNode;
  value: ReactNode;
};

export function StatCard({ className, detail, label, value, ...props }: StatCardProps) {
  return (
    <div className={clsx("ui-stat-card", className)} {...props}>
      <div className="ui-stat-card-value">{value}</div>
      <div className="ui-stat-card-label">{label}</div>
      {detail && <div className="ui-stat-card-detail">{detail}</div>}
    </div>
  );
}

type CardGridProps = HTMLAttributes<HTMLDivElement>;

export function CardGrid({ className, ...props }: CardGridProps) {
  return <div className={clsx("ui-card-grid", className)} {...props} />;
}

type CardProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  description?: ReactNode;
  media?: ReactNode;
  meta?: ReactNode;
  title?: ReactNode;
};

export function Card({ children, className, description, media, meta, title, ...props }: CardProps) {
  return (
    <div className={clsx("ui-card", className)} {...props}>
      {media && <div className="ui-card-media">{media}</div>}
      <div className="ui-card-body">
        {title && <div className="ui-card-title">{title}</div>}
        {description && <div className="ui-card-description">{description}</div>}
        {children}
        {meta && <div className="ui-card-meta">{meta}</div>}
      </div>
    </div>
  );
}

type CardLinkProps = LinkProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps | "media" | "title"> & {
    description?: ReactNode;
    media?: ReactNode;
    meta?: ReactNode;
    title: ReactNode;
  };

export function CardLink({ className, description, media, meta, title, ...props }: CardLinkProps) {
  return (
    <Link className={clsx("ui-card-link", className)} {...props}>
      {media && <span className="ui-card-media">{media}</span>}
      <span className="ui-card-body">
        <span className="ui-card-title">{title}</span>
        {description && <span className="ui-card-description">{description}</span>}
        {meta && <span className="ui-card-meta">{meta}</span>}
      </span>
    </Link>
  );
}
