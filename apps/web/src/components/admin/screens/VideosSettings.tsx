"use client";

import type { AdminGalleryItem, AdminSettings, AdminYoutubeSync } from "@taj/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type FormikErrors, FormikProvider, useFormik } from "formik";
import { ExternalLink, RefreshCw, Save } from "lucide-react";
import Link from "next/link";

import { AdminApiError, bff } from "@/lib/admin/api";
import { useList, useSaveSettings, useSettings } from "@/lib/admin/queries";
import { useAdminUi } from "@/stores/admin-ui-store";

import { AdminButton, AdminLinkButton } from "../AdminButton";
import { SwitchField } from "../fields/SwitchField";
import { TextField } from "../fields/TextField";
import { PageHeader } from "../PageHeader";
import { Panel } from "../Panel";
import { ErrorState, LoadingState } from "../States";

/** Formik stores number inputs as numbers once edited (and "" when cleared). */
type Count = number | string;

type Values = {
  videosFullLimit: Count;
  videosShortsLimit: Count;
  galleryVideosLimit: Count;
  videosChannelUrl: string;
  youtubeAutoImport: boolean;
};

const toValues = (s?: AdminSettings): Values => ({
  videosFullLimit: String(s?.videosFullLimit ?? 10),
  videosShortsLimit: String(s?.videosShortsLimit ?? 20),
  galleryVideosLimit: String(s?.galleryVideosLimit ?? 6),
  videosChannelUrl: s?.videosChannelUrl ?? "",
  youtubeAutoImport: s?.youtubeAutoImport ?? true,
});

const whole = (v: Count, min: number, max: number) =>
  /^\d+$/.test(String(v).trim()) && Number(v) >= min && Number(v) <= max
    ? undefined
    : `A whole number from ${min} to ${max}`;

function validate(v: Values): FormikErrors<Values> {
  const e: Record<string, string | undefined> = {
    videosFullLimit: whole(v.videosFullLimit, 1, 60),
    videosShortsLimit: whole(v.videosShortsLimit, 1, 60),
    galleryVideosLimit: whole(v.galleryVideosLimit, 0, 24),
    videosChannelUrl:
      v.videosChannelUrl.trim() &&
      !/^https?:\/\/(www\.|m\.)?youtube\.com\//i.test(v.videosChannelUrl)
        ? "Paste the channel's link, e.g. https://www.youtube.com/@yourchannel"
        : undefined,
  };
  return Object.fromEntries(Object.entries(e).filter(([, m]) => m)) as FormikErrors<Values>;
}

const toPayload = (v: Values) => ({
  videosFullLimit: Number(v.videosFullLimit),
  videosShortsLimit: Number(v.videosShortsLimit),
  galleryVideosLimit: Number(v.galleryVideosLimit),
  videosChannelUrl: v.videosChannelUrl.trim() || null,
  youtubeAutoImport: v.youtubeAutoImport,
});

/** API messages start with the field name ("videosChannelUrl must …"): map them to fields. */
function fieldErrors(messages: string[], fields: string[]) {
  const errors: Record<string, string> = {};
  const rest: string[] = [];
  for (const m of messages) {
    const [field = "", ...words] = m.split(" ");
    if (fields.includes(field) && !errors[field]) {
      const text = words.join(" ");
      errors[field] = text.charAt(0).toUpperCase() + text.slice(1);
    } else rest.push(m);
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

/** Admin → Videos: what the Videos page shows, and new uploads from the YouTube channel. */
export function VideosSettings() {
  const settings = useSettings<AdminSettings>();
  const save = useSaveSettings<AdminSettings>();
  const gallery = useList<AdminGalleryItem>("gallery");
  const toast = useAdminUi((s) => s.toast);
  const qc = useQueryClient();

  const sync = useQuery({
    queryKey: ["youtube-sync"],
    queryFn: () => bff<AdminYoutubeSync>("youtube-sync"),
  });
  const checkNow = useMutation({
    mutationFn: () => bff<AdminYoutubeSync & { added: number }>("youtube-sync", { method: "POST" }),
    onSuccess: (s) => {
      qc.setQueryData(["youtube-sync"], s);
      if (s.lastError) toast("error", `YouTube check failed: ${s.lastError}`);
      else if (s.added > 0) {
        void qc.invalidateQueries({ queryKey: ["gallery"] });
        toast("success", `Added ${s.added} new video${s.added === 1 ? "" : "s"} from YouTube`);
      } else toast("success", "Checked YouTube — no new videos");
    },
    onError: (err) =>
      toast("error", err instanceof AdminApiError ? err.message : "Could not check YouTube."),
  });

  const formik = useFormik<Values>({
    initialValues: toValues(settings.data),
    enableReinitialize: true,
    validate,
    onSubmit: async (values, helpers) => {
      try {
        await save.mutateAsync(toPayload(values));
        void qc.invalidateQueries({ queryKey: ["youtube-sync"] });
        toast("success", "Saved — the website updates within seconds");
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

  const videos = (gallery.data ?? []).filter((g) => g.type === "VIDEO");
  const count = (format: "FULL" | "SHORT") => {
    const all = videos.filter((g) => g.videoFormat === format);
    const shown = all.filter((g) => g.published).length;
    return shown === all.length ? `${shown}` : `${shown} (+${all.length - shown} hidden)`;
  };
  const s = sync.data;
  const channelSaved = Boolean(settings.data?.youtubeChannelId);
  const channelChanged =
    formik.values.videosChannelUrl.trim() !== (settings.data?.videosChannelUrl ?? "");

  return (
    <>
      <PageHeader
        title="Videos"
        description="What the Videos page shows, the video preview on the Gallery page, and new uploads from your YouTube channel."
        actions={
          <>
            <AdminLinkButton href="/admin/gallery" size="sm">
              Manage videos
            </AdminLinkButton>
            <AdminLinkButton href="/videos" size="sm" external>
              <ExternalLink aria-hidden="true" className="size-4" />
              View page
            </AdminLinkButton>
          </>
        }
      />
      <FormikProvider value={formik}>
        <form noValidate onSubmit={formik.handleSubmit} className="flex flex-col gap-5 pb-24">
          <Panel
            title="How many to show"
            description={
              gallery.data ? (
                <>
                  In the gallery now: <strong>{count("FULL")}</strong> full videos and{" "}
                  <strong>{count("SHORT")}</strong> Shorts. The newest (top of the Gallery list)
                  show first.
                </>
              ) : undefined
            }
          >
            <div className="grid gap-5 md:grid-cols-3">
              <TextField
                name="videosFullLimit"
                label="Full videos on the Videos page"
                type="number"
                inputMode="numeric"
                min={1}
                max={60}
                required
                help="1 to 60"
              />
              <TextField
                name="videosShortsLimit"
                label="Shorts on the Videos page"
                type="number"
                inputMode="numeric"
                min={1}
                max={60}
                required
                help="1 to 60"
              />
              <TextField
                name="galleryVideosLimit"
                label="Full videos on the Gallery page"
                type="number"
                inputMode="numeric"
                min={0}
                max={24}
                required
                help="0 hides videos on the Gallery page"
              />
            </div>
            <p className="m-0 text-sm text-ink-muted">
              Headings and text of the Videos page are in{" "}
              <Link href="/admin/pages/videos" className="font-semibold text-ink underline">
                Pages → Videos
              </Link>
              .
            </p>
          </Panel>

          <Panel
            title="YouTube channel"
            description="The “More on our YouTube channel” button links here, and new uploads are added from it."
          >
            <TextField
              name="videosChannelUrl"
              label="Channel link"
              type="url"
              placeholder="https://www.youtube.com/@yourchannel"
              maxLength={500}
              help="Copy it from the channel's page on YouTube. Empty = no button and no automatic videos."
            />
            <SwitchField
              name="youtubeAutoImport"
              label="Add new uploads automatically"
              help="Checked every hour. New videos go to the top of Full videos or Shorts with their YouTube title — edit, reorder or hide them in Gallery. Videos you delete are not added back."
            />

            <div className="flex flex-col gap-3 rounded-xl border border-line bg-cream-50 p-4 text-sm">
              <dl className="m-0 grid gap-x-6 gap-y-2 sm:grid-cols-[auto_1fr]">
                <dt className="text-ink-muted">Last checked</dt>
                <dd className="m-0">
                  {s?.running ? "Checking now…" : when(s?.checkedAt ?? null)}
                  {s && !s.autoImport && channelSaved && " · automatic checks are off"}
                </dd>
                <dt className="text-ink-muted">Result</dt>
                <dd className="m-0">
                  {!s?.checkedAt ? (
                    "—"
                  ) : s.lastError ? (
                    <span className="text-[#b3261e]">Failed: {s.lastError}</span>
                  ) : s.lastAdded > 0 ? (
                    `Added ${s.lastAdded} new video${s.lastAdded === 1 ? "" : "s"}`
                  ) : (
                    "No new videos"
                  )}
                </dd>
                <dt className="text-ink-muted">Newest upload seen</dt>
                <dd className="m-0">{when(s?.newestUploadAt ?? null, false)}</dd>
              </dl>
              <div className="flex flex-wrap items-center gap-3">
                <AdminButton
                  size="sm"
                  onClick={() => checkNow.mutate()}
                  disabled={!channelSaved || channelChanged || checkNow.isPending || s?.running}
                >
                  <RefreshCw
                    aria-hidden="true"
                    className={checkNow.isPending ? "size-4 animate-spin" : "size-4"}
                  />
                  {checkNow.isPending ? "Checking YouTube…" : "Check now"}
                </AdminButton>
                {(channelChanged || !channelSaved) && (
                  <span className="text-ink-muted">
                    {channelChanged ? "Save the new link first." : "Add a channel link first."}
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
