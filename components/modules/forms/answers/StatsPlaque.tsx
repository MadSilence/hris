import * as React from "react";
import { Skeleton } from "@/components/desact/skeleton";
import { formatPercent } from "@/lib/formatPercent";

const CELL = "flex min-w-0 flex-1 flex-col gap-0.5";
const KEY = "truncate text-hint text-tertiary";
/** The plaque over Reports' overview: no frame, the soft shadow, dividers that stop short of the edges. */
const PLAQUE = "flex flex-col gap-6 rounded-report bg-card py-4 pr-4 pl-6 shadow-report sm:flex-row sm:items-center";
const Divider: React.FC = () => <span aria-hidden className="hidden h-11 w-px shrink-0 bg-divider sm:block" />;

type Words = { label: string; value: string; hint: string };

/** The four numbers over something sent to people: how many are done and how many are not, until when, to whom. */
export const StatsPlaque: React.FC<{
  done: { label: string; count: number; of: string; share: number };
  waiting: { label: string; count: number; unit: string };
  due: Words;
  to: Words;
}> = ({ done, waiting, due, to }) => (
  <div className={PLAQUE}>
    <div className={CELL}>
      <span className={KEY}>{done.label}</span>
      <div className="flex items-baseline gap-2">
        <b className="text-report-plaque text-primary">{done.count}</b>
        <span className="text-hint text-tertiary">{done.of}</span>
        <em className="text-hint font-semibold text-accent not-italic tabular-nums">{formatPercent(done.share)}</em>
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={done.share}
        aria-label={done.label}
        className="mt-1.5 h-1 w-full max-w-60 overflow-hidden rounded-pill bg-mist"
      >
        <svg width="100%" height="4" aria-hidden className="block">
          <rect width={`${done.share}%`} height="4" rx="2" className="fill-accent" />
        </svg>
      </div>
    </div>
    <Divider />
    <div className={CELL}>
      <span className={KEY}>{waiting.label}</span>
      <div className="flex items-baseline gap-2">
        <b className="text-report-plaque text-primary">{waiting.count}</b>
        <span className="text-hint text-tertiary">{waiting.unit}</span>
      </div>
    </div>
    {[due, to].map((words) => (
      <React.Fragment key={words.label}>
        <Divider />
        <div className={CELL}>
          <span className={KEY}>{words.label}</span>
          <div className="flex min-w-0 items-baseline gap-2 py-1.5">
            <b className="truncate text-report-section font-medium text-primary" title={words.value}>
              {words.value}
            </b>
            <span className="shrink-0 text-hint text-tertiary">{words.hint}</span>
          </div>
        </div>
      </React.Fragment>
    ))}
  </div>
);

export const StatsPlaqueSkeleton: React.FC = () => (
  <div className={PLAQUE} aria-hidden>
    {[0, 1, 2, 3].map((i) => (
      <div key={i} className={CELL}>
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-9 w-28" />
      </div>
    ))}
  </div>
);
