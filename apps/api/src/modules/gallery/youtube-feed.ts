/**
 * YouTube's public Atom feeds (no API key): the newest 15 uploads of a playlist.
 * A channel's uploads come pre-split into auto-generated playlists named after the
 * channel id: UULF… = regular videos, UUSH… = Shorts (live streams, UULV…, are left out:
 * that feed also lists streams hidden from the channel page).
 * Parsing helpers, plus resolving a channel link; YoutubeSyncService runs the hourly check.
 */

export type FeedFormat = "FULL" | "SHORT";

export type FeedEntry = {
  youtubeId: string;
  title: string;
  published: Date;
  format: FeedFormat;
};

const playlistPrefix: Record<FeedFormat, string> = { FULL: "UULF", SHORT: "UUSH" };

/** Feed URL for one format of a channel ("UC" + 22 characters). */
export function feedUrl(channelId: string, format: FeedFormat): string {
  return `https://www.youtube.com/feeds/videos.xml?playlist_id=${playlistPrefix[format]}${channelId.slice(2)}`;
}

const entities: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&apos;": "'",
};

function decode(s: string): string {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h: string) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d: string) => String.fromCodePoint(Number(d)))
    .replace(/&(amp|lt|gt|quot|apos);/g, (m) => entities[m] ?? m);
}

/** Video title as a gallery caption: one line, at most 160 characters. */
export function toCaption(title: string): string {
  const clean = title.replace(/\s+/g, " ").trim();
  return [...(clean || "Taj Band video")].slice(0, 160).join("");
}

/** Entries of one feed; malformed entries are skipped. */
export function parseFeed(xml: string, format: FeedFormat): FeedEntry[] {
  return xml
    .split("<entry>")
    .slice(1)
    .flatMap((entry) => {
      const id = /<yt:videoId>([A-Za-z0-9_-]{11})<\/yt:videoId>/.exec(entry)?.[1];
      const title = /<title>([\s\S]*?)<\/title>/.exec(entry)?.[1];
      const published = new Date(/<published>([^<]+)<\/published>/.exec(entry)?.[1] ?? "");
      if (!id || Number.isNaN(published.getTime())) return [];
      return [{ youtubeId: id, title: toCaption(decode(title ?? "")), published, format }];
    });
}

/**
 * Uploads to add: published after `since` (all of them on the first run) and not already in
 * the gallery, oldest first so that inserting each at the top leaves the newest on top.
 * `until` is the cursor to store next: the newest upload seen.
 */
export function planImport(
  entries: FeedEntry[],
  existingIds: ReadonlySet<string>,
  since: Date | null,
): { add: FeedEntry[]; until: Date | null } {
  const seen = new Set<string>();
  const add = entries
    .filter((e) => !since || e.published > since)
    .filter((e) => !existingIds.has(e.youtubeId) && !seen.has(e.youtubeId) && seen.add(e.youtubeId))
    .sort((a, b) => a.published.getTime() - b.published.getTime());
  const newest = entries.reduce<Date | null>(
    (max, e) => (!max || e.published > max ? e.published : max),
    since,
  );
  return { add, until: newest };
}

const CHANNEL_ID = /^UC[A-Za-z0-9_-]{22}$/;
const YOUTUBE_HOST = /^(www\.|m\.)?youtube\.com$/i;

/** Channel id straight from a link or bare id, when it is in there (…/channel/UC…). */
export function channelIdFromUrl(input: string): string | null {
  const s = input.trim();
  if (CHANNEL_ID.test(s)) return s;
  return /youtube\.com\/channel\/(UC[A-Za-z0-9_-]{22})/i.exec(s)?.[1] ?? null;
}

/** Channel id from a channel page's HTML (its canonical /channel/UC… link). */
export function channelIdFromPage(html: string): string | null {
  return (
    /<link rel="canonical" href="https:\/\/www\.youtube\.com\/channel\/(UC[A-Za-z0-9_-]{22})"/.exec(
      html,
    )?.[1] ??
    /"externalId":"(UC[A-Za-z0-9_-]{22})"/.exec(html)?.[1] ??
    null
  );
}

/**
 * Resolves any channel link (youtube.com/@handle, /channel/UC…, /c/name, /user/name) to its
 * UC… id, or null when it is not a YouTube channel. Handles need one request to youtube.com.
 */
export async function resolveYoutubeChannel(link: string): Promise<string | null> {
  const direct = channelIdFromUrl(link);
  if (direct) return direct;
  let url: URL;
  try {
    url = new URL(link.trim());
  } catch {
    return null;
  }
  if (!YOUTUBE_HOST.test(url.hostname) || url.pathname.length < 2) return null;
  const res = await fetch(`https://www.youtube.com${url.pathname}`, {
    headers: { "accept-language": "en" },
    signal: AbortSignal.timeout(15_000),
  });
  return res.ok ? channelIdFromPage(await res.text()) : null;
}
