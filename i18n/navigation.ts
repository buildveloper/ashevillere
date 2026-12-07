import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

/**
 * Locale-aware navigation primitives. Use these instead of `next/link` and
 * `next/navigation` for anything user-facing, so the active locale prefix is
 * preserved automatically.
 *
 * Both forms work:
 *   import Link from "@/i18n/navigation";          // default = Link
 *   import { Link, useRouter } from "@/i18n/navigation";
 */
const navigation = createNavigation(routing);

export const Link = navigation.Link;
export const redirect = navigation.redirect;
export const usePathname = navigation.usePathname;
export const useRouter = navigation.useRouter;

export default navigation.Link;
