import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const SHEET_ID = "12J2b4VpPUhiWhOCBDhJZiMH-ZoTF9vmjQQD9Z8J6C4Y";
const GATEWAY = "https://connector-gateway.lovable.dev/google_sheets/v4";

export const impactSchema = z.object({
  eventName: z.string().trim().min(2).max(200),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  location: z.string().trim().min(2).max(200),
  eventPoc: z.string().trim().min(2).max(120),
  impactDetails: z.string().trim().min(10).max(5000),
  participants: z.coerce.number().int().min(0).max(10000000),
  partnerships: z.string().trim().max(1000).optional().or(z.literal("")),
});

// Appends one submitted impact report as a new row. Submissions are append-only.
export const submitImpactReport = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => impactSchema.parse(d))
  .handler(async ({ data }) => {
    const lovableKey = process.env["LOVABLE_API_KEY"];
    const sheetsKey = process.env["GOOGLE_SHEETS_API_KEY"];
    if (!lovableKey || !sheetsKey) throw new Error("Google Sheets is not connected");
    // Prefix with ' so Sheets stores text literally (no formula injection).
    const t = (s: string) => (/^[=+\-@]/.test(s) ? `'${s}` : s);
    const res = await fetch(
      `${GATEWAY}/spreadsheets/${SHEET_ID}/values/Sheet1!A:G:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${lovableKey}`,
          "X-Connection-Api-Key": sheetsKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          values: [[
            t(data.eventName), data.eventDate, t(data.location), t(data.eventPoc),
            t(data.impactDetails), data.participants, t(data.partnerships || ""),
          ]],
        }),
      },
    );
    if (!res.ok) {
      console.error(`Impact append failed [${res.status}]: ${await res.text()}`);
      throw new Error("Could not submit the report. Please try again.");
    }
    return { ok: true };
  });
