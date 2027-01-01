import { SITE } from "@/lib/campaign";

/** One per person, so the icon opens their own check-in page. */
export async function GET(_: Request, { params }: { params: Promise<{ key: string }> }) {
  const url = `/q/${encodeURIComponent((await params).key)}`;
  return Response.json(
    {
      id: url,
      name: SITE.name,
      short_name: "Shovavim",
      start_url: url,
      scope: "/",
      display: "standalone",
      background_color: "#10153a",
      theme_color: "#10153a",
      icons: [192, 512].map((n) => ({ src: `/icon-${n}.png`, sizes: `${n}x${n}`, type: "image/png", purpose: "any maskable" })),
    },
    { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "private, no-store" } }
  );
}
