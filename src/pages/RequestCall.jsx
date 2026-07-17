import { useState, useEffect, useCallback } from "react";
import * as callRequestsApi from "../api/callRequests";

const CALL_TYPES = [
  { value: "RESUME_REVAMP", label: "Resume Revamp", hint: "Get your resume reviewed, ideally by someone from big tech." },
  { value: "JOB_MARKET_GUIDANCE", label: "Job Market Guidance", hint: "Talk through market strategy with a strong communicator." },
  { value: "MOCK_INTERVIEW", label: "Mock Interview", hint: "Practice with someone from your own domain." },
];

const TAG_OPTIONS = ["tech", "non_tech", "good_communication", "asks_a_lot_of_questions"];
const DOMAIN_OPTIONS = ["Frontend", "Backend", "Mobile", "Data Science", "Product", "Design", "Other"];

const STATUS_LABEL = {
  PENDING: "Pending review",
  RECOMMENDED: "Admin is reviewing mentors",
  BOOKED: "Booked",
};

const STATUS_CLASS = {
  PENDING: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  RECOMMENDED: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  BOOKED: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
};

export default function RequestCall() {
  const [callType, setCallType] = useState("RESUME_REVAMP");
  const [tags, setTags] = useState([]);
  const [domain, setDomain] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [myRequests, setMyRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(true);

  const loadMyRequests = useCallback(async () => {
    setLoadingRequests(true);
    try {
      const data = await callRequestsApi.listMyCallRequests();
      setMyRequests(data);
    } catch {
      setMyRequests([]);
    } finally {
      setLoadingRequests(false);
    }
  }, []);

  useEffect(() => {
    loadMyRequests();
  }, [loadMyRequests]);

  function toggleTag(tag) {
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!description.trim()) {
      setError("Please describe what you're looking for.");
      return;
    }
    if (callType === "MOCK_INTERVIEW" && !domain) {
      setError("Mock interviews are matched by domain - please select yours.");
      return;
    }
    setSubmitting(true);
    try {
      await callRequestsApi.createCallRequest({ callType, tags, domain: domain || null, description: description.trim() });
      setSuccess("Request submitted. An admin will match you with a mentor.");
      setDescription("");
      setTags([]);
      loadMyRequests();
    } catch (err) {
      setError(err.message || "Failed to submit request");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-white">Request a Mentoring Call</h1>
        <p className="text-slate-400 text-sm mt-1">
          Tell us what you need help with. An admin will match you with a mentor and book the call - you don't need to pick a time yourself, just make sure your{" "}
          <span className="text-slate-300">availability</span> is up to date.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-navy-900 border border-navy-700 rounded-xl p-6 space-y-5">
        {error && (
          <div className="text-red-400 text-sm bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">{error}</div>
        )}
        {success && (
          <div className="text-emerald-400 text-sm bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-3 py-2">{success}</div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">What kind of call do you need?</label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {CALL_TYPES.map((ct) => (
              <button
                type="button"
                key={ct.value}
                onClick={() => setCallType(ct.value)}
                className={`text-left rounded-lg border px-4 py-3 transition ${
                  callType === ct.value
                    ? "border-primary-500 bg-primary-500/10"
                    : "border-navy-700 bg-navy-800 hover:border-navy-600"
                }`}
              >
                <div className="text-white font-medium text-sm">{ct.label}</div>
                <div className="text-slate-400 text-xs mt-1">{ct.hint}</div>
              </button>
            ))}
          </div>
        </div>

        {callType === "MOCK_INTERVIEW" && (
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Your domain</label>
            <select
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg bg-navy-800 border border-navy-600 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Select domain...</option>
              {DOMAIN_OPTIONS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <p className="text-slate-500 text-xs mt-1">Mock interviews are matched with a mentor from the same domain.</p>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">A bit about you (optional tags)</label>
          <div className="flex flex-wrap gap-2">
            {TAG_OPTIONS.map((tag) => (
              <button
                type="button"
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                  tags.includes(tag)
                    ? "border-primary-500 bg-primary-500/15 text-primary-300"
                    : "border-navy-600 bg-navy-800 text-slate-400 hover:border-navy-500"
                }`}
              >
                {tag.replace(/_/g, " ")}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">Describe what you're looking for</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            required
            className="w-full px-4 py-2.5 rounded-lg bg-navy-800 border border-navy-600 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
            placeholder="e.g. I'm a frontend developer with 2 years experience looking to move to a senior role, want feedback on my resume..."
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-2.5 rounded-lg bg-primary-600 hover:bg-primary-500 text-navy-950 font-medium transition disabled:opacity-50"
        >
          {submitting ? "Submitting..." : "Submit Request"}
        </button>
      </form>

      <div>
        <h2 className="text-lg font-medium text-white mb-3">Your Requests</h2>
        {loadingRequests ? (
          <p className="text-slate-400 text-sm">Loading...</p>
        ) : myRequests.length === 0 ? (
          <p className="text-slate-400 text-sm">No requests yet.</p>
        ) : (
          <div className="space-y-3">
            {myRequests.map((r) => (
              <div key={r.id} className="bg-navy-900 border border-navy-700 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-medium text-sm">
                    {CALL_TYPES.find((c) => c.value === r.callType)?.label || r.callType}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${STATUS_CLASS[r.status] || ""}`}>
                    {STATUS_LABEL[r.status] || r.status}
                  </span>
                </div>
                <p className="text-slate-400 text-sm">{r.description}</p>
                {r.meeting && (
                  <p className="text-emerald-400 text-xs mt-2">
                    Booked: {new Date(r.meeting.startTime).toLocaleString()}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
