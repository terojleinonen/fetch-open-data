import Link from "next/link";
import type { ComponentProps } from "react";

// Large catalogues can expose hundreds of links in one scrolling session.
export default function SiteLink({ prefetch = false, ...props }: ComponentProps<typeof Link>) {
  return <Link {...props} prefetch={prefetch} />;
}
