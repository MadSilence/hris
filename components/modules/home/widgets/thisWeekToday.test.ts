import type { Celebration } from "@/models/home";
import { joinedEarlier, restOfWeek, showsFacesToday } from "./ThisWeekWidget";

jest.mock("@/components/hooks/useCelebrations", () => ({ useCelebrations: jest.fn() }));
jest.mock("@/components/providers/CompanyDataProvider/CompanyDataProvider", () => ({ useCompanyData: jest.fn() }));

describe("This week: today's people by name or as faces", () => {
  it("names up to two in Small and Medium, then faces and the count", () => {
    expect(showsFacesToday("S", 2)).toBe(false);
    expect(showsFacesToday("S", 3)).toBe(true);
    expect(showsFacesToday("M", 2)).toBe(false);
    expect(showsFacesToday("M", 3)).toBe(true);
  });

  it("names up to three in Large", () => {
    expect(showsFacesToday("L", 3)).toBe(false);
    expect(showsFacesToday("L", 4)).toBe(true);
  });
});

describe("This week: only the rest of it", () => {
  const joins = (date: string) => ({ kind: "NEW_JOINER", userId: date, date }) as Celebration;

  it("leaves out who joined earlier in the week and who joins after it", () => {
    const items = ["2026-12-24", "2026-12-27", "2026-12-28"].map(joins);
    expect(restOfWeek(items, "2026-12-27", "2026-12-27").map((item) => item.date)).toEqual(["2026-12-27"]);
  });

  it("keeps who joined earlier in this week apart, and nobody else whose day has passed", () => {
    const items = ["2026-12-20", "2026-12-24", "2026-12-27"].map(joins);
    const birthday = { kind: "BIRTHDAY", userId: "b", date: "2026-12-24" } as Celebration;
    expect(joinedEarlier([...items, birthday], "2026-12-27", "2026-12-27").map((item) => item.date)).toEqual(["2026-12-24"]);
  });
});
