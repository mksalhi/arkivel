import Link, { type LinkProps } from "next/link";
import clsx from "clsx";
import type { WikiSkin } from "@/lib/config";
import { SKINS, SKIN_LABELS } from "@/lib/skin";
import {
  type AnchorHTMLAttributes,
  type HTMLAttributes,
  type ComponentPropsWithRef,
  type ReactNode,
} from "react";

type ButtonVariant = "default" | "primary" | "danger";

function buttonClassName(variant: ButtonVariant = "default", className?: string) {
  return clsx(
    "ui-button",
    variant === "primary" && "ui-button-primary",
    variant === "danger" && "ui-button-danger",
    className,
  );
}

type ButtonProps = ComponentPropsWithRef<"button"> & {
  variant?: ButtonVariant;
};

function buttonLabel(children: ReactNode) {
  return typeof children === "string" ? <span>{children}</span> : children;
}

export function Button({ className, type = "button", variant = "default", children, ...props }: ButtonProps) {
  return <button className={buttonClassName(variant, className)} type={type} {...props}>{buttonLabel(children)}</button>;
}

type LinkButtonProps = LinkProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps> & {
    variant?: ButtonVariant;
  };

export function LinkButton({ className, variant = "default", children, ...props }: LinkButtonProps) {
  return <Link className={buttonClassName(variant, className)} {...props}>{buttonLabel(children)}</Link>;
}

type IconButtonProps = ComponentPropsWithRef<"button"> & {
  label: string;
};

export function IconButton({
  children,
  className,
  label,
  title,
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <button
      aria-label={label}
      className={clsx("ui-icon-button", className)}
      title={title ?? label}
      type={type}
      {...props}
    >
      {children}
    </button>
  );
}

type FieldProps = HTMLAttributes<HTMLDivElement> & {
  error?: ReactNode;
  hint?: ReactNode;
  htmlFor: string;
  label: ReactNode;
};

export function Field({
  children,
  className,
  error,
  hint,
  htmlFor,
  label,
  ...props
}: FieldProps) {
  return (
    <div className={clsx("ui-field", className)} {...props}>
      <label className="ui-label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {hint && <p className="ui-muted" id={`${htmlFor}-hint`}>{hint}</p>}
      {error && <p className="ui-field-error" id={`${htmlFor}-error`} role="alert">{error}</p>}
    </div>
  );
}

export function Input({ className, ...props }: ComponentPropsWithRef<"input">) {
  return <input className={clsx("ui-input", className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentPropsWithRef<"textarea">) {
  return <textarea className={clsx("ui-textarea", className)} {...props} />;
}

export function Select({ className, ...props }: ComponentPropsWithRef<"select">) {
  return <select className={clsx("ui-select", className)} {...props} />;
}

type ToggleSwitchProps = ComponentPropsWithRef<"button"> & {
  checked: boolean;
};

export function ToggleSwitch({
  checked,
  className,
  type = "button",
  ...props
}: ToggleSwitchProps) {
  return (
    <button
      aria-pressed={checked}
      className={clsx("ui-toggle-switch", checked && "ui-toggle-switch-checked", className)}
      type={type}
      {...props}
    >
      <span className="ui-toggle-switch-thumb" />
    </button>
  );
}

type FilterGroupProps = {
  label: string;
  options: { label: string; value: string }[];
  value: string;
  onChange: (value: string) => void;
};

export function FilterGroup({ label, options, value, onChange }: FilterGroupProps) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label={label}>
      {options.map((option) => (
        <Button
          key={option.value}
          aria-pressed={value === option.value}
          variant={value === option.value ? "primary" : "default"}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}

type DropdownProps = HTMLAttributes<HTMLDivElement>;

export function Dropdown({ className, ...props }: DropdownProps) {
  return <div className={clsx("ui-dropdown", className)} {...props} />;
}

type DropdownItemProps = ComponentPropsWithRef<"button">;

export function DropdownItem({ className, type = "button", ...props }: DropdownItemProps) {
  return <button className={clsx("ui-dropdown-item", className)} type={type} {...props} />;
}

type DropdownLinkProps = LinkProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps>;

export function DropdownLink({ className, ...props }: DropdownLinkProps) {
  return <Link className={clsx("ui-dropdown-item", className)} {...props} />;
}

export function SkinChoices({ value, siteDefault, onChange }: {
  siteDefault?: WikiSkin;
  value: WikiSkin | "";
  onChange: (skin: WikiSkin | "") => void;
}) {
  return (
    <fieldset className="skin-options">
      <legend className="ui-sr-only">reader skin</legend>
      {siteDefault && (
        <label className="skin-option skin-default">
          <input type="radio" name="skin" value="" checked={!value} onChange={() => onChange("")} />
          site default ({siteDefault})
        </label>
      )}
      {SKINS.map(skin => (
        <label key={skin} className="skin-option">
          <span className="skin-preview" data-preview={skin} aria-hidden>
            <span>Field notes</span>
          </span>
          <input type="radio" name="skin" value={skin} checked={value === skin} onChange={() => onChange(skin)} />
          <span>
            <strong>{SKIN_LABELS[skin].name}</strong>
            <span className="block text-muted">{SKIN_LABELS[skin].description}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
