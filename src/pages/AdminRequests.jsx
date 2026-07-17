import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import * as callRequestsApi from "../api/callRequests";

const CALL_TYPE_LABEL = {
  RESUME_REVAMP: "Resume Revamp",
  JOB_MARKET_GUIDANCE: "Job Market Guidance",
  MOCK_INTERVIEW: "Mock Interview",
};

const STATUS_CLASS = {
  PENDING: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  RECOMMENDED: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  BOOKED: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
};

function ScoreBar({ label, value }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-slate-500 text-[11px] w-20">{label}</span>
      <div className="flex-1 h-1.5 rounded-full bg-navy-700 overflow-hidden">
        <div
          className="h-full bg-primary-500"
          style={{ width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%` }}
        />
      </div>
      <span className="text-slate-400 text-[11px] w-10 text-right">{Math.round(value * 100)}%</span>
    </div>
  );
}

function RequestCard({ request, onBookWithMentor }) {
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadRecommendations() {
    setLoading(true);
    setError("");
    try {
      const { recommendations: recs } = await callRequestsApi.getRecommendations(request.id);
      setRecommendations(recs);
    } catch (e) {
      setError(e.message || "Failed to load recommendations");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-navy-900 border border-navy-700 rounded-xl p-5 space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-white font-medium text-sm">{CALL_TYPE_LABEL[request.callType] || request.callType}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full border ${STATUS_CLASS[request.status] || ""}`}>
              {request.status}
            </span>
          </div>
          <div className="text-slate-500 text-xs mt-1">
            {request.user?.name} · {request.user?.email}
            {request.domain ? ` · ${request.domain}` : ""}
          </div>
          <p className="text-slate-300 text-sm mt-2">{request.description}</p>
          {request.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {request.tags.map((t) => (
                <span key={t} className="text-[11px] px-2 py-0.5 rounded-full bg-navy-800 border border-navy-700 text-slate-400">
                  {t.replace(/_/g, " ")}
                </span>
              ))}
            </div>
          )}
        </div>
        {request.status !== "BOOKED" && (
          <button
            type="button"
            onClick={loadRecommendations}
            disabled={loading}
            className="shrink-0 px-3 py-1.5 rounded-lg bg-primary-600 hover:bg-primary-500 text-navy-950 text-xs font-medium disabled:opacity-50"
          >
            {loading ? "Matching..." : recommendations ? "Refresh matches" : "Get recommendations"}
          </button>
        )}
      </div>

      {error && <div className="text-red-400 text-xs bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">{error}</div>}

      {recommendations && (
        <div className="space-y-2 pt-2 border-t border-navy-800">
          {recommendations.length === 0 ? (
            <p className="text-slate-500 text-sm">No mentors match this request's requirements right now.</p>
          ) : (
            recommendations.map((rec) => (
              <div key={rec.mentor.id} className="rounded-lg bg-navy-800/60 border border-navy-700 p-3 flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-white text-sm font-medium">{rec.mentor.name}</span>
                    {!rec.hasUpcomingAvailability && (
                      <span className="text-[11px] text-amber-400">no upcoming availability</span>
                    )}
                  </div>
                  <div className="text-slate-500 text-xs">{rec.profile.domain} · {rec.profile.tags.join(", ")}</div>
                  <div className="mt-2 space-y-1 max-w-xs">
                    <ScoreBar label="Tags" value={rec.scoreBreakdown.tagScore} />
                    <ScoreBar label="Description" value={rec.scoreBreakdown.embeddingScore} />
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-primary-400 font-semibold text-sm">{Math.round(rec.score * 100)}%</div>
                  <button
                    type="button"
                    onClick={() => onBookWithMentor(request, rec.mentor)}
                    className="mt-2 px-3 py-1.5 rounded-lg bg-navy-700 hover:bg-navy-600 text-white text-xs font-medium"
                  >
                    Book
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default function AdminRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await callRequestsApi.listCallRequests();
      setRequests(data);
    } catch (e) {
      setError(e.message || "Failed to load requests");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function handleBookWithMentor(request, mentor) {
    // Hand off to the existing availability/overlap/schedule flow, pre-selecting
    // the user and mentor, and tagging the callRequestId so booking marks it BOOKED.
    const params = new URLSearchParams({
      userId: request.userId,
      mentorId: mentor.id,
      callRequestId: request.id,
    });
    navigate(`/admin?${params.toString()}`);
  }

  const pending = requests.filter((r) => r.status !== "BOOKED");
  const booked = requests.filter((r) => r.status === "BOOKED");

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-white">Call Requests</h1>
        <p className="text-slate-400 text-sm mt-1">
          Review what users are asking for, get a ranked mentor shortlist, and hand off to booking.
        </p>
      </div>

      {error && <div className="text-red-400 text-sm bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">{error}</div>}

      {loading ? (
        <p className="text-slate-400 text-sm">Loading...</p>
      ) : (
        <>
          <div className="space-y-4">
            {pending.length === 0 ? (
              <p className="text-slate-500 text-sm">No pending requests.</p>
            ) : (
              pending.map((r) => <RequestCard key={r.id} request={r} onBookWithMentor={handleBookWithMentor} />)
            )}
          </div>

          {booked.length > 0 && (
            <div>
              <h2 className="text-sm font-medium text-slate-400 mb-3">Booked</h2>
              <div className="space-y-3">
                {booked.map((r) => <RequestCard key={r.id} request={r} onBookWithMentor={handleBookWithMentor} />)}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
