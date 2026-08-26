import * as React from "react";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AppButtonProps = React.ComponentProps<typeof Button> & {
  /**
   * Icon displayed before the button content.
   */
  startIcon?: React.ReactNode;

  /**
   * Icon displayed after the button content.
   */
  endIcon?: React.ReactNode;

  /**
   * Use a single icon for icon-only buttons.
   */
  icon?: React.ReactNode;

  /**
   * Makes the button icon-only.
   * `icon` is preferred, but `startIcon` also works.
   */
  iconOnly?: boolean;

  /**
   * Shows a loading spinner and disables the button.
   */
  loading?: boolean;

  /**
   * Optional text displayed while loading.
   */
  loadingText?: React.ReactNode;
};

const AppButton = React.forwardRef<HTMLButtonElement, AppButtonProps>(
  (
    {
      children,
      startIcon,
      endIcon,
      icon,
      iconOnly = false,
      loading = false,
      loadingText,
      className,
      disabled,
      size = "default",
      variant = "secondary",
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || loading;

    const iconContent = icon ?? startIcon;

    return (
      <Button
        ref={ref}
        variant={variant}
        size={iconOnly ? "icon" : size}
        disabled={isDisabled}
        className={cn(
          "capitalize transition",
          !iconOnly && [
            "border-base",
            "bg-section!",
            "py-4!",
            "text-text-base/80!",
            "hover:border-hover",
            "hover:bg-subsection!",
            "hover:text-text-base!",
          ],
          iconOnly && "shrink-0",
          className,
        )}
        aria-label={
          iconOnly && typeof children === "string" ? children : props["aria-label"]
        }
        {...props}
      >
        {loading ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            {!iconOnly && loadingText}
          </>
        ) : iconOnly ? (
          iconContent
        ) : (
          <>
            {startIcon}
            {children}
            {endIcon}
          </>
        )}
      </Button>
    );
  },
);

AppButton.displayName = "AppButton";

export { AppButton };