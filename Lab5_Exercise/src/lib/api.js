async function request(path, { token, ...options } = {}) {
  const res = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `HTTP ${res.status}`);
  return body;
}

export const fetchReels = (signal) => request("/api/v2/reels", { signal });

export const endorseReel = (id) =>
  request(`/api/v2/reels/${encodeURIComponent(id)}/endorse`, {
    method: "PATCH",
  });

export const fetchMessages = (roomId, signal) =>
  request(`/api/v2/rooms/${encodeURIComponent(roomId)}/messages`, { signal });

export const postMessage = (roomId, text, token) =>
  request(`/api/v2/rooms/${encodeURIComponent(roomId)}/messages`, {
    method: "POST",
    token,
    body: JSON.stringify({ text }),
  });
