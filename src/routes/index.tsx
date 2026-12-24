import { createFileRoute } from "@tanstack/react-router";
import { Checker } from "@/components/checker";
import { HOME_DESCRIPTION, HOME_TITLE, pageMeta } from "@/lib/grants/seo";

export const Route = createFileRoute("/")({
  component: Checker,
  head: () => pageMeta(HOME_TITLE, HOME_DESCRIPTION, "/"),
});
