import { splitLink } from "@/lib/link";

/** Opens in a new tab, so nobody loses a half-filled form. */
export default function ItemLink({ detail }: { detail: string }) {
  const { url, host } = splitLink(detail);
  if (!url) return null;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="btn-quiet mt-3">
      Open {host}<span className="sr-only"> (new tab)</span>
      <svg aria-hidden viewBox="0 0 24 24" className="ml-2 size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5H5V19H19V15M13 5H19V11M19 5L11 13" /></svg>
    </a>
  );
}
