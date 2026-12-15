import type { PublishCheck } from "@nh/db/import";
import { markReady, setLive } from "./actions";

/** Beside the editor: what blocks publishing, what is recommended, and the workflow buttons. */
export function WorkflowPanel({
  slug,
  check,
  published,
  reviewStatus,
  isOwner,
  isPreLaunch,
}: {
  slug: string;
  check: PublishCheck;
  published: boolean;
  reviewStatus: "draft" | "ready";
  isOwner: boolean;
  isPreLaunch: boolean;
}) {
  return (
    <div className="space-y-4 rounded-xl border border-line bg-white p-5" data-testid="workflow">
      <p className="flex items-center gap-2 font-semibold text-basalt">
        <span className={`h-2.5 w-2.5 rounded-full ${published ? "bg-emerald-600" : reviewStatus === "ready" ? "bg-gold" : "bg-mist-strong"}`} aria-hidden />
        {published ? "Live on the site" : reviewStatus === "ready" ? "Ready for review" : "Draft"}
      </p>

      {check.blocking.length > 0 ? (
        <div>
          <p className="text-sm font-semibold text-red-700">Needed before publishing</p>
          <ul className="mt-1.5 space-y-1 text-sm text-basalt">
            {check.blocking.map((b) => (
              <li key={b} className="flex gap-2">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-red-600" aria-hidden />
                {b}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-sm font-semibold text-emerald-800">Everything required is in place.</p>
      )}

      {check.recommended.length > 0 && (
        <div>
          <p className="text-sm font-semibold text-gold-deep">Recommended</p>
          <ul className="mt-1.5 space-y-1 text-sm text-basalt">
            {check.recommended.map((r) => (
              <li key={r} className="flex gap-2">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gold" aria-hidden />
                {r}
              </li>
            ))}
          </ul>
        </div>
      )}

      {isPreLaunch && (
        <p className="rounded-md bg-gold/15 p-2.5 text-xs text-gold-deep">
          Pre-launch: when live, the page says the MahaRERA registration is not yet received, tells buyers not to pay before it is,
          and stays out of Google until a MahaRERA number is added.
        </p>
      )}

      <div className="flex flex-col gap-2 border-t border-line pt-4">
        {!published && (
          <form action={markReady}>
            <input type="hidden" name="slug" value={slug} />
            <input type="hidden" name="ready" value={reviewStatus === "ready" ? "0" : "1"} />
            <button type="submit" className="w-full rounded-md border border-navy px-4 py-2 text-sm font-semibold text-navy">
              {reviewStatus === "ready" ? "Move back to draft" : "Mark ready for review"}
            </button>
          </form>
        )}
        {isOwner && (
          <form action={setLive}>
            <input type="hidden" name="slug" value={slug} />
            <input type="hidden" name="live" value={published ? "0" : "1"} />
            <button
              type="submit"
              disabled={!published && !check.canPublish}
              className={`w-full rounded-md px-4 py-2 text-sm font-semibold ${published ? "border border-red-700 text-red-700" : "bg-navy text-white disabled:cursor-not-allowed disabled:bg-mist-strong"}`}
            >
              {published ? "Take off the live site" : "Publish"}
            </button>
          </form>
        )}
        {!isOwner && <p className="text-xs text-slate">The owner publishes projects once they are ready.</p>}
      </div>
    </div>
  );
}
