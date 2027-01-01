import Link, { type LinkProps } from "next/link";
import clsx from "clsx";
import type { AnchorHTMLAttributes, HTMLAttributes, ReactNode, TableHTMLAttributes } from "react";
import { formatDate } from "@/lib/utils";
import { jacketFor } from "./BookCover";

export { default as BookCover, jacketFor } from "./BookCover";
export { default as PageShelf } from "./PageShelf";
export { default as Sheet } from "./Sheet";
export { default as SkinPicker } from "./SkinPicker";
export { IndexList, Page, PageHeader, Section, SectionPanel } from "./page";
export {
  Button, Dropdown, DropdownItem, DropdownLink, Field, FilterGroup, IconButton, Input, LinkButton,
  Select, SkinChoices, Textarea, ToggleSwitch,
} from "./controls";

type IndexRowProps = {
  href?: string;
  title: string;
  detail?: ReactNode;
  icon?: ReactNode;
  meta?: ReactNode;
};

export function IndexRow({ href, title, detail, icon, meta }: IndexRowProps) {
  return (
    <li className="ui-index-row">
      {icon && <span className="ui-index-icon" aria-hidden="true">{icon}</span>}
      <div className="ui-index-copy">
        {href ? <Link className="ui-index-title" href={href}>{title}</Link>
          : <span className="ui-index-title">{title}</span>}
        {detail && <div className="ui-index-detail">{detail}</div>}
      </div>
      {meta && <div className="ui-index-meta">{meta}</div>}
    </li>
  );
}

type PagePreviewProps = {
  page: {
    slug: string;
    title: string;
    excerpt: string | null;
    updatedAt: Date;
    category?: { name: string; slug: string } | null;
    isPinned?: boolean;
  };
  number?: number;
  spaceHref?: string;
  children?: ReactNode;
};

export function PagePreview({ page, number, spaceHref, children }: PagePreviewProps) {
  const { slug, title, excerpt, updatedAt, category, isPinned } = page;
  return (
    <IndexRow
      href={`/articles/${encodeURIComponent(slug)}`}
      title={title}
      icon={number !== undefined && <span className="page-number">{String(number).padStart(2, "0")}</span>}
      detail={excerpt}
      meta={<>
        {isPinned && <Chip>Pinned</Chip>}
        {category && (
          <Link href={spaceHref ?? `/categories/${encodeURIComponent(category.slug)}`}>
            <span className="library-dot" style={{ background: jacketFor(category.slug).paper }} />
            {category.name}
          </Link>
        )}
        {children}
        <time dateTime={updatedAt.toISOString()}>{formatDate(updatedAt, "short")}</time>
      </>}
    />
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
    <div className="ui-table-frame overflow-x-auto" tabIndex={0}>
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
