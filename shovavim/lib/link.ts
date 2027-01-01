/** Takes the first https link out of an item's description so it can be shown as a button. */
export function splitLink(detail: string): { text: string; url?: string; host?: string } {
  const found = detail.match(/https:\/\/[^\s<>"]+/)?.[0].replace(/[.,;:!?)]+$/, "");
  if (!found || !URL.canParse(found)) return { text: detail };
  return {
    text: detail.replace(found, "").replace(/\s+/g, " ").trim(),
    url: found,
    host: new URL(found).hostname.replace(/^www\./, ""),
  };
}
