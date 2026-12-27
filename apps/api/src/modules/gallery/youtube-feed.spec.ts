import {
  channelIdFromPage,
  channelIdFromUrl,
  type FeedEntry,
  feedUrl,
  parseFeed,
  planImport,
  resolveYoutubeChannel,
  toCaption,
} from "./youtube-feed.js";

const entry = (id: string, title: string, published: string) => `
  <entry>
    <id>yt:video:${id}</id>
    <yt:videoId>${id}</yt:videoId>
    <title>${title}</title>
    <published>${published}</published>
  </entry>`;

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns:yt="http://www.youtube.com/xml/schemas/2015">
  <title>Uploads from Taj Band</title>
  ${entry("7jFUapriBrw", "Rajasthan ka mashoor &amp; &quot;Taj&quot; band", "2026-10-18T00:31:37+00:00")}
  ${entry("bad", "Not an 11-character id", "2026-10-17T00:00:00+00:00")}
  ${entry("a61mite7bHU", "  Badi   dur se aaye h  ", "2026-03-01T10:00:00+00:00")}
</feed>`;

const at = (iso: string) => new Date(iso);
const e = (youtubeId: string, published: string, format: "FULL" | "SHORT" = "FULL"): FeedEntry => ({
  youtubeId,
  title: youtubeId,
  published: at(published),
  format,
});

describe("feedUrl", () => {
  it("uses the channel's long-form and Shorts upload playlists", () => {
    expect(feedUrl("UCvtcGvtCK2xPoyhx5Nmev6g", "FULL")).toBe(
      "https://www.youtube.com/feeds/videos.xml?playlist_id=UULFvtcGvtCK2xPoyhx5Nmev6g",
    );
    expect(feedUrl("UCvtcGvtCK2xPoyhx5Nmev6g", "SHORT")).toContain("playlist_id=UUSHvtcGvtCK2x");
  });
});

describe("parseFeed", () => {
  it("reads id, decoded one-line title and date; skips malformed entries", () => {
    expect(parseFeed(xml, "SHORT")).toEqual([
      {
        youtubeId: "7jFUapriBrw",
        title: 'Rajasthan ka mashoor & "Taj" band',
        published: at("2026-10-18T00:31:37Z"),
        format: "SHORT",
      },
      {
        youtubeId: "a61mite7bHU",
        title: "Badi dur se aaye h",
        published: at("2026-03-01T10:00:00Z"),
        format: "SHORT",
      },
    ]);
  });

  it("caps captions at 160 characters and names untitled videos", () => {
    expect([...toCaption("राम ".repeat(100))]).toHaveLength(160);
    expect(toCaption("   ")).toBe("Taj Band video");
  });
});

describe("planImport", () => {
  const entries = [
    e("new2aaaaaaa", "2026-12-20T00:00:00Z"),
    e("new1aaaaaaa", "2026-12-10T00:00:00Z", "SHORT"),
    e("old1aaaaaaa", "2026-11-01T00:00:00Z"),
  ];

  it("first run: adds everything not in the gallery yet, oldest first", () => {
    const plan = planImport(entries, new Set(["old1aaaaaaa"]), null);
    expect(plan.add.map((x) => x.youtubeId)).toEqual(["new1aaaaaaa", "new2aaaaaaa"]);
    expect(plan.until).toEqual(at("2026-12-20T00:00:00Z"));
  });

  it("later runs: only uploads newer than the cursor, so deleted videos stay deleted", () => {
    const plan = planImport(entries, new Set(), at("2026-12-01T00:00:00Z"));
    expect(plan.add.map((x) => x.youtubeId)).toEqual(["new1aaaaaaa", "new2aaaaaaa"]);
  });

  it("nothing new keeps the cursor where it was", () => {
    const since = at("2026-12-25T00:00:00Z");
    expect(planImport(entries, new Set(), since)).toEqual({ add: [], until: since });
  });
});

describe("channel links", () => {
  const id = "UCvtcGvtCK2xPoyhx5Nmev6g";

  it("reads the id from a bare id or a /channel/ link", () => {
    expect(channelIdFromUrl(id)).toBe(id);
    expect(channelIdFromUrl(`https://www.youtube.com/channel/${id}/videos`)).toBe(id);
    expect(channelIdFromUrl("https://www.youtube.com/@Tajinfotainment")).toBeNull();
  });

  it("reads the id from a channel page's canonical link", () => {
    const html = `<head><link rel="canonical" href="https://www.youtube.com/channel/${id}"></head>`;
    expect(channelIdFromPage(html)).toBe(id);
    expect(channelIdFromPage("<html>not a channel</html>")).toBeNull();
  });

  it("never fetches anything but youtube.com", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    await expect(resolveYoutubeChannel("https://example.com/@Tajinfotainment")).resolves.toBeNull();
    await expect(resolveYoutubeChannel("not a link")).resolves.toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});
