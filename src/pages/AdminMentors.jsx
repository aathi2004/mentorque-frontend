import { useState, useEffect, useCallback } from "react";
import * as mentorProfilesApi from "../api/mentorProfiles";

const DOMAIN_OPTIONS = ["Frontend", "Backend", "Mobile", "Data Science", "Product", "Design", "Other"];

function TagPicker({ allowedTags, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {allowedTags.map((tag) => {
        const active = value.includes(tag);
        return (
          <button
            type="button"
            key={tag}
            onClick={() =>
              onChange(active ? value.filter((t) => t !== tag) : [...value, tag])
            }
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
              active
                ? "border-primary-500 bg-primary-500/15 text-primary-300"
                : "border-navy-600 bg-navy-800 text-slate-400 hover:border-navy-500"
            }`}
          >
            {tag.replace(/_/g, " ")}
          </button>
        );
      })}
    </div>
  );
}

function MentorRow({ mentor, allowedTags, onSaved }) {
  const [tags, setTags] = useState(mentor.mentorProfile?.tags || []);
  const [domain, setDomain] = useState(mentor.mentorProfile?.domain || "");
  const [description, setDescription] = useState(mentor.mentorProfile?.description || "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    try {
      await mentorProfilesApi.updateMentorProfile(mentor.id, { tags, domain: domain || null, description });
      setSaved(true);
      onSaved?.();
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="bg-navy-900 border border-navy-700 rounded-xl p-5 space-y-4">
      <div>
        <div className="text-white font-medium">{mentor.name}</div>
        <div className="text-slate-500 text-xs">{mentor.email}</div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-400 mb-1">Domain</label>
        <select
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          className="w-full sm:w-64 px-3 py-2 rounded-lg bg-navy-800 border border-navy-600 text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="">No domain set</option>
          {DOMAIN_OPTIONS.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-400 mb-1">Tags</label>
        <TagPicker allowedTags={allowedTags} value={tags} onChange={setTags} />
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-400 mb-1">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full px-3 py-2 rounded-lg bg-navy-800 border border-navy-600 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
          placeholder="Background, strengths, what kind of calls they're best for..."
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-navy-950 text-sm font-medium disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save"}
        </button>
        {saved && <span className="text-emerald-400 text-xs">Saved</span>}
      </div>
    </div>
  );
}

export default function AdminMentors() {
  const [mentors, setMentors] = useState([]);
  const [allowedTags, setAllowedTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [mentorList, tagsResp] = await Promise.all([
        mentorProfilesApi.listMentorProfiles(),
        mentorProfilesApi.getAllowedTags(),
      ]);
      setMentors(mentorList);
      setAllowedTags(tagsResp.tags || []);
    } catch (e) {
      setError(e.message || "Failed to load mentors");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-white">Mentor Metadata</h1>
        <p className="text-slate-400 text-sm mt-1">
          Manage tags, domain, and description for each mentor. This drives the recommendation matching used
          when booking calls.
        </p>
      </div>

      {error && <div className="text-red-400 text-sm bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">{error}</div>}

      {loading ? (
        <p className="text-slate-400 text-sm">Loading...</p>
      ) : (
        <div className="space-y-4">
          {mentors.map((m) => (
            <MentorRow key={m.id} mentor={m} allowedTags={allowedTags} onSaved={load} />
          ))}
        </div>
      )}
    </div>
  );
}
