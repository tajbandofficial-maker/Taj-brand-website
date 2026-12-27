/**
 * Google reviews through the Places API (New): pure helpers, kept apart from the service so
 * they can be unit-tested without network or database.
 *
 * Google answers with the place's rating, its review count and at most 5 reviews that Google
 * picks as "most relevant" (there is no "newest first" option), so a check can miss a review.
 */

const PLACES_API = "https://places.googleapis.com/v1/places/";
/** Fields we pay for: rating and count (Enterprise), reviews (Enterprise + Atmosphere). */
export const PLACE_FIELDS = "rating,userRatingCount,reviews";
/** Limits of the admin review form, so imported reviews stay editable. */
const MAX_TEXT = 2000;
const MAX_AUTHOR = 80;

export type GoogleReview = {
  /** Google's id for the review: "places/<place>/reviews/<review>". */
  googleId: string;
  author: string;
  /** The reviewer's Google Maps profile; Google requires the name to link to it. */
  authorUrl: string | null;
  rating: number;
  text: string;
  postedAt: Date;
};

export type GooglePlace = {
  rating: number | null;
  reviewCount: number | null;
  reviews: GoogleReview[];
};

const PLACE_ID = /^[A-Za-z0-9_-]{16,250}$/;

export const placeDetailsUrl = (placeId: string) => `${PLACES_API}${encodeURIComponent(placeId)}`;

/**
 * A Place ID from what an admin pastes: the id itself, or a Google Maps link that names it
 * (…/maps/place/?q=place_id:ChIJ…, …?query_place_id=ChIJ…). null when there is none.
 */
export function placeIdFrom(input: string): string | null {
  const s = input.trim();
  if (PLACE_ID.test(s)) return s;
  const id = /(?:place_id[:=]|query_place_id=)([A-Za-z0-9_-]+)/.exec(s)?.[1];
  return id && PLACE_ID.test(id) ? id : null;
}

const clip = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s);

type Raw = Record<string, unknown>;
const obj = (v: unknown): Raw => (v && typeof v === "object" ? (v as Raw) : {});
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/**
 * Google's place details → rating, count and reviews. Reviews with stars but no text are
 * skipped (a review card needs words); the reviewer's own wording is used, not Google's
 * translation.
 */
export function parsePlace(json: unknown): GooglePlace {
  const place = obj(json);
  const rating = typeof place.rating === "number" ? Math.round(place.rating * 10) / 10 : null;
  const count = typeof place.userRatingCount === "number" ? place.userRatingCount : null;
  const reviews = (Array.isArray(place.reviews) ? place.reviews : []).flatMap(
    (r): GoogleReview[] => {
      const review = obj(r);
      const author = obj(review.authorAttribution);
      const text = str(obj(review.originalText).text) || str(obj(review.text).text);
      const stars = Number(review.rating);
      const postedAt = new Date(str(review.publishTime));
      const googleId = str(review.name);
      if (!googleId || !text || !(stars >= 1 && stars <= 5) || Number.isNaN(postedAt.getTime())) {
        return [];
      }
      const uri = str(author.uri);
      return [
        {
          googleId,
          author: clip(str(author.displayName) || "Google user", MAX_AUTHOR),
          authorUrl: /^https:\/\//.test(uri) ? uri : null,
          rating: Math.round(stars),
          text: clip(text, MAX_TEXT),
          postedAt,
        },
      ];
    },
  );
  return { rating, reviewCount: count, reviews };
}

/** Google's error body ({ error: { message } }) as one readable line. */
export function placesError(status: number, body: unknown): string {
  const message = str(obj(obj(body).error).message);
  if (status === 403 || status === 401) {
    return `Google refused the API key (${message || status}). Check that "Places API (New)" is enabled for it and billing is on.`;
  }
  if (status === 404 || (status === 400 && /place id/i.test(message))) {
    return "Google found no business with this Place ID.";
  }
  return `Google answered ${status}${message ? `: ${message}` : ""}; the next check retries.`;
}

/** Same person, ignoring case, spaces and punctuation: links hand-typed copies of a review. */
export const sameAuthor = (a: string, b: string) => {
  const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
  return norm(a) !== "" && norm(a) === norm(b);
};

/**
 * Which reviews to add: not imported yet and written after the newest one already seen
 * (`since`; null on the first check, which adds all), so reviews an admin deletes are not
 * added back. Oldest first, so that inserting each at the top leaves the newest on top.
 * `until` is the cursor to store next.
 */
export function planReviewImport(
  reviews: GoogleReview[],
  existingIds: ReadonlySet<string>,
  since: Date | null,
): { add: GoogleReview[]; until: Date | null } {
  const seen = new Set<string>();
  const add = reviews
    .filter((r) => !since || r.postedAt > since)
    .filter((r) => !existingIds.has(r.googleId) && !seen.has(r.googleId) && seen.add(r.googleId))
    .sort((a, b) => a.postedAt.getTime() - b.postedAt.getTime());
  const until = reviews.reduce<Date | null>(
    (max, r) => (!max || r.postedAt > max ? r.postedAt : max),
    since,
  );
  return { add, until };
}
