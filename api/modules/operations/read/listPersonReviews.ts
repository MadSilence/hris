import { hrisApiReviewsService } from "@/api/modules/reviews/services";
import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";
import { displayName } from "@/models/user/personName";
import { UnauthorizedError } from "@/components/clients/exceptions";
import { cut, type Operation } from "../operation";

/** A person's review packets, newest cycle first, as their profile's Reviews tab lists them. */
export const listPersonReviews = {
  name: "list_person_reviews",
  description:
    "Lists a person's performance reviews, with their name, the most recent cycle first: each with the cycle's name, its status, when it " +
    "was shared with the person and acknowledged, and the final rating with its label. A rating you may not see yet is null.",
  kind: "read",
  doors: ["panel", "mcp"],
  health: "unread",
  inputSchema: {
    type: "object",
    properties: { personId: { type: "string", format: "uuid" } },
    required: ["personId"],
    additionalProperties: false,
  },
  handler: async ({ personId }) => {
    const [packets, user] = await Promise.all([
      hrisApiReviewsService.forPerson(personId),
      // The name lets the answer say whose reviews these are when the question came with ids only.
      hrisApiUsersService.getUser(personId).catch((error) => {
        if (error instanceof UnauthorizedError) throw error;
        return null;
      }),
    ]);
    const list = cut(
      packets.map((p) => ({
        cycleId: p.cycleId,
        cycleName: p.cycleName,
        status: p.status,
        sharedAt: p.sharedAt,
        acknowledgedAt: p.acknowledgedAt,
        finalRating: p.finalRating,
        finalRatingLabel: p.finalRatingLabel,
      })),
    );
    return { personName: user ? displayName(user) : null, ...list };
  },
} satisfies Operation<{ personId: string }>;
