import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";

import SiteHeader from "@/components/SiteHeader";
import { impactSchema, submitImpactReport } from "@/lib/impact.functions";

export const Route = createFileRoute("/impact-report")({
  head: () => ({
    meta: [
      { title: "Event Impact Report — Shri Akhand Dharma" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ImpactReportPage,
});

const DRAFT_KEY = "impact-report-draft";
const empty = {
  eventName: "", eventDate: "", location: "", eventPoc: "",
  impactDetails: "", participants: "", partnerships: "",
};
type Form = typeof empty;

const fields: { key: keyof Form; label: string; type?: string; area?: boolean; optional?: boolean }[] = [
  { key: "eventName", label: "Event Name" },
  { key: "eventDate", label: "Event Date", type: "date" },
  { key: "location", label: "Location" },
  { key: "eventPoc", label: "Event PoC" },
  { key: "impactDetails", label: "Impact Details", area: true },
  { key: "participants", label: "Number of Participants", type: "number" },
  { key: "partnerships", label: "Any partnerships?", area: true, optional: true },
];

function ImpactReportPage() {
  const [form, setForm] = useState<Form>(empty);
  const [savedMsg, setSavedMsg] = useState("");
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [done, setDone] = useState(false);
  const submit = useServerFn(submitImpactReport);
  const mutation = useMutation({
    mutationFn: (d: Form) => submit({ data: d }),
    onSuccess: () => {
      localStorage.removeItem(DRAFT_KEY);
      setDone(true);
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Submission failed."),
  });

  useEffect(() => {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw) {
      try { setForm({ ...empty, ...JSON.parse(raw) }); setSavedMsg("Your saved draft has been restored."); } catch { /* ignore */ }
    }
  }, []);

  const saveDraft = () => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    setSavedMsg("Draft saved on this device. You can come back and submit later.");
  };

  const requestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const r = impactSchema.safeParse(form);
    if (!r.success) {
      setError("Please complete all required fields (Impact Details needs at least 10 characters).");
      return;
    }
    setConfirming(true);
  };

  return (
    <div className="min-h-screen bg-ivory text-navy">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-5 py-12">
        <h1 className="font-display text-3xl text-gold mb-2">Event Impact Report</h1>
        {done ? (
          <div className="mt-8 rounded-lg border border-gold/40 bg-white p-8 text-center">
            <CheckCircle2 className="mx-auto mb-3 text-gold" size={40} />
            <p className="text-lg">Thank you! Your impact report has been submitted.</p>
            <button className="mt-6 underline" onClick={() => { setForm(empty); setDone(false); setConfirming(false); setSavedMsg(""); }}>
              Submit another report
            </button>
          </div>
        ) : (
          <form onSubmit={requestSubmit} className="mt-6 space-y-5 rounded-lg border border-gold/30 bg-white p-6">
            <p className="text-sm text-navy/70">To be filled by the event PoC after the event. Once submitted, a report cannot be edited.</p>
            {fields.map((f) => (
              <label key={f.key} className="block">
                <span className="text-sm font-medium">{f.label}{f.optional ? " (optional)" : " *"}</span>
                {f.area ? (
                  <textarea rows={4} value={form[f.key]} disabled={confirming}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    className="mt-1 w-full rounded-md border border-navy/20 px-3 py-2" />
                ) : (
                  <input type={f.type ?? "text"} min={f.type === "number" ? 0 : undefined} value={form[f.key]} disabled={confirming}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    className="mt-1 w-full rounded-md border border-navy/20 px-3 py-2" />
                )}
              </label>
            ))}
            {savedMsg && <p className="text-sm text-green-700">{savedMsg}</p>}
            {error && <p className="text-sm text-red-600">{error}</p>}
            {confirming ? (
              <div className="rounded-md bg-gold/10 p-4">
                <p className="text-sm mb-3">Please check your details. After submitting, this report cannot be edited.</p>
                <div className="flex gap-3">
                  <button type="button" disabled={mutation.isPending} onClick={() => mutation.mutate(form)}
                    className="px-5 py-2.5 rounded-md bg-gold text-navy font-medium">
                    {mutation.isPending ? "Submitting…" : "Confirm & Submit"}
                  </button>
                  <button type="button" disabled={mutation.isPending} onClick={() => setConfirming(false)}
                    className="px-5 py-2.5 rounded-md border border-navy/30">Go back & edit</button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={saveDraft} className="px-5 py-2.5 rounded-md border border-navy/30">Save</button>
                <button type="submit" className="px-5 py-2.5 rounded-md bg-navy text-ivory font-medium">Submit</button>
              </div>
            )}
          </form>
        )}
      </main>
    </div>
  );
}
