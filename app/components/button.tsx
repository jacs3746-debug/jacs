import Link from "next/link";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";

/**
 * JACS button
 * Same construction as the reference: 500 weight, ~10px radius, a faint
 * top-to-bottom gradient, inset hairline rings, a tight drop shadow and a
 * 0.2s eased transition. Colours are ours:
 *   lime  #C8F54A   ink  #0D121B   sky  #0A6CF0
 */

export type ButtonVariant = "primary" | "dark" | "glass" | "outline";
export type ButtonSize = "sm" | "md" | "lg";

type BaseProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  className?: string;
  children: ReactNode;
};

type ButtonAsButton = BaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseProps> & {
    href?: undefined;
  };

type ButtonAsLink = BaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof BaseProps | "href"> & {
    href: string;
  };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

const base =
  "relative inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap font-medium antialiased " +
  "transition-[background-color,border-color,color,transform,scale,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] " +
  "active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 " +
  "[&_svg]:shrink-0";

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 gap-1.5 rounded-xl px-3.5 text-sm [&_svg]:size-3.5",
  md: "h-[40px] gap-2 rounded-[14px] px-4 text-[15px] [&_svg]:size-4",
  lg: "h-10 gap-2.5 rounded-2xl px-6 text-base [&_svg]:size-[18px]",
};

const variants: Record<ButtonVariant, string> = {
  // lime, our main call to action
  primary:
    "bg-[#C8F54A] text-[#0D121B] bg-[image:linear-gradient(rgba(255,255,255,0.28),rgba(255,255,255,0)_60%,rgba(0,0,0,0.04))] " +
    "shadow-[0_1px_3px_rgba(13,18,27,0.25),inset_0_1px_0_rgba(255,255,255,0.55),inset_0_0_0_1px_rgba(13,18,27,0.12)] " +
    "hover:bg-[#D6FA6E] focus-visible:outline-[#0D121B]",
  // navy, for light backgrounds or as a secondary on lime
  dark:
    "bg-[#0D121B] text-[#F2F5F9] bg-[image:linear-gradient(rgba(255,255,255,0.016),rgba(0,0,0,0.01))] " +
    "shadow-[0_1px_3px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.04),inset_0_0_0_1px_rgba(255,255,255,0.1)] " +
    "hover:bg-[#1A2230] focus-visible:outline-white",
  // frosted, for sitting on the blue gradient
  glass:
    "bg-white/15 text-white backdrop-blur-md " +
    "shadow-[0_1px_3px_rgba(6,40,110,0.25),inset_0_1px_0_rgba(255,255,255,0.35),inset_0_0_0_1px_rgba(255,255,255,0.35)] " +
    "hover:bg-white/25 focus-visible:outline-white",
  // quiet, for light sections
  outline:
    "bg-transparent text-[#0D121B] " +
    "shadow-[inset_0_0_0_1px_rgba(13,18,27,0.18)] " +
    "hover:bg-[#0D121B]/5 focus-visible:outline-[#0A6CF0]",
};

export function Button(props: ButtonProps) {
  const {
    variant = "primary",
    size = "md",
    leftIcon,
    rightIcon,
    className = "",
    children,
    ...rest
  } = props;

  const classes = `${base} ${sizes[size]} ${variants[variant]} ${className}`;

  const content = (
    <>
      {leftIcon}
      <span className="btn-content">{children}</span>
      {rightIcon}
    </>
  );

  if (typeof rest.href === "string") {
    const { href, ...anchorProps } = rest as Omit<ButtonAsLink, keyof BaseProps>;
    return (
      <Link href={href} className={classes} {...anchorProps}>
        {content}
      </Link>
    );
  }

  const { type = "button", ...buttonProps } = rest as Omit<
    ButtonAsButton,
    keyof BaseProps
  >;
  return (
    <button type={type} className={classes} {...buttonProps}>
      {content}
    </button>
  );
}

export default Button;