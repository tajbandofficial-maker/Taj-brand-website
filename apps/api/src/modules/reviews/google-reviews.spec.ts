import {
  type GoogleReview,
  parsePlace,
  placeDetailsUrl,
  placeIdFrom,
  placesError,
  planReviewImport,
  sameAuthor,
} from "./google-reviews.js";

const PLACE = "ChIJS3CRffoDDTkRdVeblvNcMWI";

const raw = (id: string, publishTime: string, extra: Record<string, unknown> = {}) => ({
  name: `places/${PLACE}/reviews/${id}`,
  rating: 5,
  text: { text: "Translated by Google", languageCode: "en" },
  originalText: { text: "Bahut badhiya band!", languageCode: "hi" },
  authorAttribution: { displayName: "Riya Sharma", uri: "https://www.google.com/maps/contrib/1" },
  publishTime,
  ...extra,
});

const review = (googleId: string, postedAt: string): GoogleReview => ({
  googleId,
  author: "A",
  authorUrl: null,
  rating: 5,
  text: "Great",
  postedAt: new Date(postedAt),
});

describe("google reviews", () => {
  it("builds the place details URL", () => {
    expect(placeDetailsUrl(PLACE)).toBe(`https://places.googleapis.com/v1/places/${PLACE}`);
  });

  it("reads a Place ID from the id or a Google Maps link", () => {
    expect(placeIdFrom(` ${PLACE} `)).toBe(PLACE);
    expect(placeIdFrom(`https://www.google.com/maps/place/?q=place_id:${PLACE}`)).toBe(PLACE);
    expect(
      placeIdFrom(`https://www.google.com/maps/search/?api=1&query=Taj&query_place_id=${PLACE}`),
    ).toBe(PLACE);
    expect(placeIdFrom("https://www.google.com/maps/place/Taj+Band")).toBeNull();
    expect(placeIdFrom("short")).toBeNull();
  });

  it("parses rating, count and reviews in the reviewer's own words", () => {
    const place = parsePlace({
      rating: 4.86,
      userRatingCount: 812,
      reviews: [
        raw("a", "2026-12-20T10:00:00Z"),
        raw("stars-only", "2026-12-19T10:00:00Z", { text: undefined, originalText: undefined }),
        raw("no-date", "", {}),
        raw("b", "2026-12-18T10:00:00Z", {
          rating: 3,
          originalText: undefined,
          authorAttribution: { displayName: "", uri: "javascript:alert(1)" },
        }),
      ],
    });
    expect(place.rating).toBe(4.9);
    expect(place.reviewCount).toBe(812);
    expect(place.reviews).toEqual([
      {
        googleId: `places/${PLACE}/reviews/a`,
        author: "Riya Sharma",
        authorUrl: "https://www.google.com/maps/contrib/1",
        rating: 5,
        text: "Bahut badhiya band!",
        postedAt: new Date("2026-12-20T10:00:00Z"),
      },
      {
        googleId: `places/${PLACE}/reviews/b`,
        author: "Google user",
        authorUrl: null,
        rating: 3,
        text: "Translated by Google",
        postedAt: new Date("2026-12-18T10:00:00Z"),
      },
    ]);
  });

  it("clips text to what the admin form accepts", () => {
    const long = "x".repeat(2500);
    const [r] = parsePlace({
      reviews: [raw("a", "2026-12-20T10:00:00Z", { originalText: { text: long } })],
    }).reviews;
    expect(r?.text).toHaveLength(2000);
    expect(r?.text.endsWith("…")).toBe(true);
  });

  it("tolerates an empty or odd answer", () => {
    expect(parsePlace(null)).toEqual({ rating: null, reviewCount: null, reviews: [] });
    expect(parsePlace({ reviews: "nope" }).reviews).toEqual([]);
  });

  it("explains Google errors", () => {
    expect(placesError(403, { error: { message: "API key not valid" } })).toMatch(
      /Places API \(New\)/,
    );
    expect(placesError(404, {})).toMatch(/no business/);
    expect(placesError(500, null)).toMatch(/500.*retries/);
  });

  it("matches hand-typed copies by name", () => {
    expect(sameAuthor("Riya  Sharma", "riya sharma")).toBe(true);
    expect(sameAuthor("Riya & Kunal", "Riya Kunal")).toBe(true);
    expect(sameAuthor("Riya", "Riyaa")).toBe(false);
    expect(sameAuthor("!!", "??")).toBe(false);
  });

  describe("planReviewImport", () => {
    const reviews = [
      review("new", "2026-12-20T00:00:00Z"),
      review("old", "2026-11-01T00:00:00Z"),
      review("mid", "2026-12-01T00:00:00Z"),
    ];

    it("adds everything on the first check, oldest first", () => {
      const plan = planReviewImport(reviews, new Set(), null);
      expect(plan.add.map((r) => r.googleId)).toEqual(["old", "mid", "new"]);
      expect(plan.until).toEqual(new Date("2026-12-20T00:00:00Z"));
    });

    it("skips reviews already imported or older than the cursor", () => {
      const plan = planReviewImport(reviews, new Set(["new"]), new Date("2026-11-15T00:00:00Z"));
      expect(plan.add.map((r) => r.googleId)).toEqual(["mid"]);
    });

    it("keeps the cursor when nothing is newer", () => {
      const since = new Date("2026-12-31T00:00:00Z");
      expect(planReviewImport(reviews, new Set(), since)).toEqual({ add: [], until: since });
    });
  });
});
