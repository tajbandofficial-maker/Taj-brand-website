"use client";

import type { AdminGoogleReviewsSync, AdminReview, AdminSettings } from "@taj/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type FormikErrors, FormikProvider, useFormik } from "formik";
import { ExternalLink, RefreshCw, Save } from "lucide-react";
import Link from "next/link";

import { AdminApiError, bff } from "@/lib/admin/api";
import { useList, useSaveSettings, useSettings } from "@/lib/admin/queries";
import { useAdminUi } from "@/stores/admin-ui-store";

import { AdminButton, AdminLinkButton } from "../AdminButton";
import { SelectField } from "../fields/SelectField";
import { SwitchField } from "../fields/SwitchField";
import { TextField } from "../fields/TextField";
import { PageHeader } from "../PageHeader";
import { Panel } from "../Panel";
import { ErrorState, LoadingState } from "../States";

const PLACE_ID_FINDER =
  "https://developers.google.com/maps/documentation/places/web-service/place-id#find-id";

type Values = {
  googlePlaceId: string;
  googleReviewsAutoImport: boolean;
  googleReviewsMinRating: string;
};

const toValues = (s?: AdminSettings): Values => ({
  googlePlaceId: s?.googlePlaceId ?? "",
  googleReviewsAutoImport: s?.googleReviewsAutoImport ?? true,
  googleReviewsMinRating: String(s?.googleReviewsMinRating ?? 4),
});

function validate(v: Values): FormikErrors<Values> {
  const id = v.googlePlaceId.trim();
  return id && !/^[A-Za-z0-9_-]{16,}$/.test(id) && !/place_id[:=]/.test(id)
    ? { googlePlaceId: "Paste the Place ID (it looks like ChIJ…) or a Google Maps link with it" }
    : {};
}

const toPayload = (v: Values) => ({
  googlePlaceId: v.googlePlaceId.trim() || null,
  googleReviewsAutoImport: v.googleReviewsAutoImport,
  googleReviewsMinRating: Number(v.googleReviewsMinRating),
});

/** API messages start with the field name ("googlePlaceId This is …"): map them to fields. */
function fieldErrors(messages: string[], fields: string[]) {
  const errors: Record<string, string> = {};
  const rest: string[] = [];
  for (const m of messages) {
    const [field = "", ...words] = m.split(" ");
    if (fields.includes(field) && !errors[field]) errors[field] = words.join(" ");
    else rest.push(m);
  }
  return { errors, rest };
}

const when = (iso: string | null, withTime = true) =>
  iso
    ? new Intl.DateTimeFormat("en-IN", {
        dateStyle: "medium",
        ...(withTime ? { timeStyle: "short" } : {}),
      }).format(new Date(iso))
    : "—";

/** Admin → Reviews → Google reviews: new reviews, rating and review count from Google. */
export function GoogleReviewsSettings() {
  const settings = useSettings<AdminSettings>();
  const save = useSaveSettings<AdminSettings>();
  const reviews = useList<AdminReview>("reviews");
  const toast = useAdminUi((s) => s.toast);
  const qc = useQueryClient();

  const sync = useQuery({
    queryKey: ["google-reviews-sync"],
    queryFn: () => bff<AdminGoogleReviewsSync>("google-reviews-sync"),
  });
  const checkNow = useMutation({
    mutationFn: () =>
      bff<AdminGoogleReviewsSync & { added: number }>("google-reviews-sync", { method: "POST" }),
    onSuccess: (s) => {
      qc.setQueryData(["google-reviews-sync"], s);
      void qc.invalidateQueries({ queryKey: ["reviews"] });
      void qc.invalidateQueries({ queryKey: ["settings"] });
      if (s.lastError) toast("error", `Google check failed: ${s.lastError}`);
      else if (s.added > 0) {
        toast("success", `Added ${s.added} new review${s.added === 1 ? "" : "s"} from Google`);
      } else toast("success", "Checked Google — no new reviews");
    },
    onError: (err) =>
      toast("error", err instanceof AdminApiError ? err.message : "Could not check Google."),
  });

  const formik = useFormik<Values>({
    initialValues: toValues(settings.data),
    enableReinitialize: true,
    validate,
    onSubmit: async (values, helpers) => {
      try {
        const saved = await save.mutateAsync(toPayload(values));
        // A pasted Maps link is stored as its bare id: show what was stored.
        helpers.resetForm({ values: toValues(saved) });
        void qc.invalidateQueries({ queryKey: ["google-reviews-sync"] });
        toast("success", "Saved");
      } catch (err) {
        if (err instanceof AdminApiError) {
          const { errors, rest } = fieldErrors(err.messages, Object.keys(values));
          helpers.setErrors(errors);
          toast("error", rest.join(" ") || "Please fix the highlighted fields.");
        } else toast("error", "Could not save.");
      }
    },
  });

  if (settings.isLoading) return <LoadingState />;
  if (settings.error)
    return <ErrorState error={settings.error} onRetry={() => void settings.refetch()} />;

  const s = sync.data;
  const keySet = s?.apiKeySet ?? true;
  const placeSaved = Boolean(settings.data?.googlePlaceId);
  const placeChanged = formik.values.googlePlaceId.trim() !== (settings.data?.googlePlaceId ?? "");
  const imported = (reviews.data ?? []).filter((r) => r.googleId);
  const hidden = imported.filter((r) => !r.published).length;
  const rating = settings.data?.googleRating;
  const count = settings.data?.googleReviewCount;

  return (
    <>
      <PageHeader
        title="Google reviews"
        description="New reviews from your Google Business listing are added to the Reviews page automatically, and the Google rating and review count on the site stay up to date."
        back={{ href: "/admin/reviews", label: "All reviews" }}
        actions={
          <AdminLinkButton href="/reviews" size="sm" external>
            <ExternalLink aria-hidden="true" className="size-4" />
            View page
          </AdminLinkButton>
        }
      />
      <FormikProvider value={formik}>
        <form noValidate onSubmit={formik.handleSubmit} className="flex flex-col gap-5 pb-24">
          {!keySet && (
            <Panel
              title="Connect Google first"
              description="The website needs a Google API key to read your reviews. Your developer adds it once on the server:"
            >
              <ol className="m-0 flex list-decimal flex-col gap-1.5 pl-5 text-sm">
                <li>
                  In Google Cloud Console create a project and turn on billing (checks every 6 hours
                  stay inside Google&rsquo;s free monthly allowance).
                </li>
                <li>
                  APIs &amp; Services → Library → enable <strong>Places API (New)</strong>.
                </li>
                <li>Credentials → Create API key, and restrict it to Places API (New).</li>
                <li>
                  Put it in the API server&rsquo;s settings as{" "}
                  <code className="rounded bg-cream-100 px-1">GOOGLE_PLACES_API_KEY</code> and
                  restart the API.
                </li>
              </ol>
            </Panel>
          )}

          <Panel
            title="Your Google listing"
            description={
              <>
                On the site now: rating <strong>{rating ?? "—"}</strong>, review count{" "}
                <strong>{count ?? "—"}</strong>. Imported so far: <strong>{imported.length}</strong>{" "}
                review{imported.length === 1 ? "" : "s"}
                {hidden > 0 && ` (${hidden} hidden)`}.
              </>
            }
          >
            <TextField
              name="googlePlaceId"
              label="Google Place ID"
              placeholder="ChIJ…"
              maxLength={500}
              help={
                <>
                  Identifies your business on Google Maps. Find it with{" "}
                  <a
                    href={PLACE_ID_FINDER}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-ink underline"
                  >
                    Google&rsquo;s Place ID Finder
                  </a>
                  . Empty = no automatic reviews.
                </>
              }
            />
            <div className="grid gap-5 md:grid-cols-2">
              <SwitchField
                name="googleReviewsAutoImport"
                label="Add new Google reviews automatically"
                help="Checked every 6 hours. New reviews go to the top of the list with their date. Reviews you delete are not added back."
              />
              <SelectField
                name="googleReviewsMinRating"
                label="Show on the website automatically"
                help="Reviews with fewer stars are imported hidden — publish them in Reviews if you want."
                options={["5", "4", "3", "2", "1"].map((n) => ({
                  value: n,
                  label: n === "1" ? "All reviews" : `${n} stars${n === "5" ? "" : " and up"}`,
                }))}
              />
            </div>
            <p className="m-0 text-sm text-ink-muted">
              Google shares only 5 reviews per check, picked by Google as most relevant, so a new
              review can take a while to arrive or be skipped. Add any review by hand in{" "}
              <Link href="/admin/reviews/new" className="font-semibold text-ink underline">
                Reviews → Add review
              </Link>
              . The rating and review count in{" "}
              <Link href="/admin/settings" className="font-semibold text-ink underline">
                Site settings
              </Link>{" "}
              are overwritten by each check.
            </p>

            <div className="flex flex-col gap-3 rounded-xl border border-line bg-cream-50 p-4 text-sm">
              <dl className="m-0 grid gap-x-6 gap-y-2 sm:grid-cols-[auto_1fr]">
                <dt className="text-ink-muted">Last checked</dt>
                <dd className="m-0">
                  {s?.running ? "Checking now…" : when(s?.checkedAt ?? null)}
                  {s && !s.autoImport && placeSaved && " · automatic checks are off"}
                </dd>
                <dt className="text-ink-muted">Result</dt>
                <dd className="m-0">
                  {!s?.checkedAt ? (
                    "—"
                  ) : s.lastError ? (
                    <span className="text-[#b3261e]">Failed: {s.lastError}</span>
                  ) : s.lastAdded > 0 ? (
                    `Added ${s.lastAdded} new review${s.lastAdded === 1 ? "" : "s"}`
                  ) : (
                    "No new reviews"
                  )}
                </dd>
                <dt className="text-ink-muted">Newest review seen</dt>
                <dd className="m-0">{when(s?.newestReviewAt ?? null, false)}</dd>
              </dl>
              <div className="flex flex-wrap items-center gap-3">
                <AdminButton
                  size="sm"
                  onClick={() => checkNow.mutate()}
                  disabled={
                    !keySet || !placeSaved || placeChanged || checkNow.isPending || s?.running
                  }
                >
                  <RefreshCw
                    aria-hidden="true"
                    className={checkNow.isPending ? "size-4 animate-spin" : "size-4"}
                  />
                  {checkNow.isPending ? "Checking Google…" : "Check now"}
                </AdminButton>
                {(!keySet || placeChanged || !placeSaved) && (
                  <span className="text-ink-muted">
                    {!keySet
                      ? "Connect Google first (see above)."
                      : placeChanged
                        ? "Save the new Place ID first."
                        : "Add a Place ID first."}
                  </span>
                )}
              </div>
            </div>
          </Panel>

          <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white/95 backdrop-blur lg:left-64">
            <div className="mx-auto flex max-w-6xl px-4 py-3 sm:px-6">
              <AdminButton type="submit" variant="primary" disabled={formik.isSubmitting}>
                <Save aria-hidden="true" className="size-4" />
                {formik.isSubmitting ? "Saving…" : "Save"}
              </AdminButton>
            </div>
          </div>
        </form>
      </FormikProvider>
    </>
  );
}
