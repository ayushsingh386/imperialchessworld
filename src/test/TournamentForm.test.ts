import { describe, it, expect } from "vitest";
import { tournamentFormSchema } from "../components/admin/TournamentForm";

describe("tournamentFormSchema max_participants validation", () => {
  const baseData = {
    name: "Winter Cup 2025",
    organizer_name: "Imperial Chess World",
    start_date: "2025-12-01",
    end_date: "2025-12-05",
  };

  it("should allow empty string for max_participants and parse it to undefined", () => {
    const result = tournamentFormSchema.safeParse({
      ...baseData,
      max_participants: "",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.max_participants).toBeUndefined();
    }
  });

  it("should allow valid positive number for max_participants", () => {
    const result = tournamentFormSchema.safeParse({
      ...baseData,
      max_participants: "15",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.max_participants).toBe(15);
    }
  });

  it("should fail validation if max_participants is 0", () => {
    const result = tournamentFormSchema.safeParse({
      ...baseData,
      max_participants: "0",
    });
    expect(result.success).toBe(false);
  });

  it("should fail validation if max_participants is negative", () => {
    const result = tournamentFormSchema.safeParse({
      ...baseData,
      max_participants: "-5",
    });
    expect(result.success).toBe(false);
  });
});
