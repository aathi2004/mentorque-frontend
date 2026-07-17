import { get, put } from "./client.js";

export async function getAllowedTags() {
  return get("/api/mentor-profiles/tags");
}

export async function listMentorProfiles() {
  return get("/api/mentor-profiles");
}

export async function updateMentorProfile(mentorId, data) {
  return put(`/api/mentor-profiles/${mentorId}`, data);
}
