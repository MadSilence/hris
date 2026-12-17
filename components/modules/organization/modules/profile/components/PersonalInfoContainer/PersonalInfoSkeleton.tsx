import { Skeleton } from "@/components/desact/skeleton";

/** Label and value widths of the placeholder rows, uneven as real ones are. */
const ROWS: [string, string][] = [
  ["w-[140px]", "w-[120px]"],
  ["w-[130px]", "w-[180px]"],
  ["w-[110px]", "w-[90px]"],
  ["w-[130px]", "w-[110px]"],
  ["w-[100px]", "w-[80px]"],
  ["w-[120px]", "w-[170px]"],
  ["w-[120px]", "w-[100px]"],
  ["w-[150px]", "w-[130px]"],
];

/** The section cards and the contents in the places the loaded tab puts them, so nothing jumps when it lands. No Edit. */
export const PersonalInfoSkeleton = () => (
  <div className="h-full min-h-0 overflow-hidden" aria-hidden>
    <div className="mx-auto flex w-full max-w-[1004px] items-start justify-center gap-16 @max-[1300px]/page:max-w-[900px] @max-[1300px]/page:gap-10 @max-[1100px]/page:max-w-[860px]">
      <div className="flex min-w-0 max-w-[740px] flex-1 flex-col gap-6 @max-[1300px]/page:max-w-[680px] @max-[1100px]/page:max-w-[640px]">
        {[0, 1].map((card) => (
          <div key={card} className="overflow-hidden rounded-record border border-divider bg-card shadow-raised">
            <div className="record-band flex min-h-[68px] items-center gap-3 px-7 py-4">
              <Skeleton className="size-9 rounded-record-tile" />
              <Skeleton className="h-[18px] w-[150px]" />
            </div>
            <div className="px-7 pb-3.5 pt-3">
              {ROWS.map(([label, value], row) => (
                <div key={row} className="grid min-h-11 grid-cols-[210px_minmax(0,1fr)] items-center gap-4">
                  <Skeleton className={`h-3.5 ${label}`} />
                  <Skeleton className={`h-3.5 ${value}`} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="w-[200px] shrink-0 @max-[1300px]/page:w-[180px] space-y-3 border-l-2 border-divider py-2 pl-4 @max-[900px]/page:hidden">
        {[0, 1, 2, 3, 4, 5, 6].map((link) => (
          <Skeleton key={link} className="h-3.5 w-[110px]" />
        ))}
      </div>
    </div>
  </div>
);
