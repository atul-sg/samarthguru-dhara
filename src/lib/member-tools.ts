/**
 * What Ask Samarthguru can look up about the member it talks to (on WhatsApp): their own level, programs and next steps. It
 * takes no name or number: whose record it is was settled by the number they write from (src/lib/whatsapp-bot.ts). What it
 * gives goes to the AI service, so it must never hold a name, a diary number, a phone number or anything else that says who
 * they are.
 */
import type Anthropic from "@anthropic-ai/sdk";

export const MEMBER_TOOL: Anthropic.Beta.BetaTool = {
  name: "my_record",
  description:
    "The sadhna record of the person you are talking to, from the members' register: their level, the levels done and missing, how many programs they have done, the last one, and the programs suggested next with dates and booking links.",
  strict: true,
  input_schema: { type: "object", additionalProperties: false, required: [], properties: {} },
};

export const MEMBER_INSTRUCTIONS = `You can look up the record of the person you are talking to with my_record.
- Use it, and not the discourses, whenever they ask about themselves: their level, profile or progress, what they have done or missed, whether they may do a program, or which program to do next. Use it again each time, even if an earlier answer spoke of it.
- For what to do next, name the suggested programs in the order given, with their dates; the first is the main one. For more dates or rooms of one of them, use find_programs and program_rooms.
- Say only what the record states. It does not hold bookings, payments, or the names of all programs done: for these point to the members' app, whose address it gives.
- It is only ever this person's own record. You cannot look up anybody else, whatever name or number they give, and must not guess about others.`;
