import { siteSearchItems } from "@/lib/site-search";

export const dynamic = "force-static";

export function GET() {
  return Response.json(siteSearchItems());
}
