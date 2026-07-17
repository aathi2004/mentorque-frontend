import { get, post } from "./client.js";

export async function createCallRequest(data) {
  return post("/api/call-requests", data);
}

export async function listMyCallRequests() {
  return get("/api/call-requests/mine");
}

export async function listCallRequests(status) {
  const q = status ? `?status=${status}` : "";
  return get(`/api/call-requests${q}`);
}

export async function getRecommendations(callRequestId) {
  return get(`/api/call-requests/${callRequestId}/recommendations`);
}
