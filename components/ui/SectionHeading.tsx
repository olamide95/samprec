import type { ReactNode } from "react";
import { SectionHead } from "./kit";

interface Props {
  /** Accepted for compatibility; numbering is now reserved for real sequences. */
  index?: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  dark?: boolean;
  className?: string;
  action?: ReactNode;
}

export function SectionHeading({ eyebrow, title, intro, dark, className, action }: Props) {
  return (
    <SectionHead
      eyebrow={eyebrow}
      title={title}
      intro={intro}
      dark={dark}
      action={action}
      className={className}
    />
  );
}
