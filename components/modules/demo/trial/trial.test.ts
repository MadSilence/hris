import { isBookingMessage } from "./NeetoCalEmbed";
import { callIcs, callMinutes, firstName, initialsOf, isoDayIn, videoKind, zoneCity } from "./trialFormat";

describe("the trial's formatting", () => {
  it("names the person by first name and initials", () => {
    expect(firstName("Ulia Smirnova")).toBe("Ulia");
    expect(initialsOf("Ulia Smirnova")).toBe("US");
    expect(initialsOf("Ulia")).toBe("U");
  });

  it("reads the call's day in the call's own zone", () => {
    expect(isoDayIn("2026-12-14T23:30:00Z", "Europe/Vilnius")).toBe("2026-12-15");
    expect(isoDayIn("2026-12-14T23:30:00Z", "America/New_York")).toBe("2026-12-14");
    expect(zoneCity("America/New_York")).toBe("New York");
  });

  it("measures the call, falling back to twenty minutes", () => {
    expect(callMinutes({ startsAt: "2026-12-14T12:30:00Z", endsAt: "2026-12-14T12:50:00Z" })).toBe(20);
    expect(callMinutes({ startsAt: "2026-12-14T12:30:00Z", endsAt: null })).toBe(20);
    expect(videoKind("https://meet.google.com/abc")).toBe("meet");
    expect(videoKind("https://zoom.us/j/1")).toBe("other");
  });

  it("writes a calendar file with escaped text", () => {
    const ics = callIcs(
      { startsAt: "2026-12-14T12:30:00Z", endsAt: null, timeZone: null, meetingUrl: null, rescheduleUrl: null },
      "noddo; a call, with Ulia",
      "a1",
    );
    expect(ics).toContain("DTSTART:20261214T123000Z");
    expect(ics).toContain("DTEND:20261214T125000Z");
    expect(ics).toContain(String.raw`SUMMARY:noddo\; a call\, with Ulia`);
  });
});

describe("isBookingMessage", () => {
  it("trusts only NeetoCal's own origin", () => {
    expect(isBookingMessage("https://evil.example", { event: "booking_created" })).toBe(false);
  });

  it("recognises a booking from NeetoCal", () => {
    expect(isBookingMessage("https://noddo.neetocal.com", { event: "booking_created" })).toBe(true);
    expect(isBookingMessage("https://noddo.neetocal.com", { event: "page_height" })).toBe(false);
  });
});
