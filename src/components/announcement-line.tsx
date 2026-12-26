import type { ReactNode } from "react";

export function AnnouncementLine({ text, link, bts = false }: { text: string; link?: ReactNode; bts?: boolean }) {
  return (
    <aside className="announce gutter" data-bts={bts} aria-label="Announcement">
      <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z" /></svg>
      <p>{text}{link && <> {link}</>}</p>
    </aside>
  );
}
