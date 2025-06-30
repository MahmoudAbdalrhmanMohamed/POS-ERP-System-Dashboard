const QUEUE_KEY = "offline-api-queue";

export function queueRequest(payload) {
  const queue = JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]");
  queue.push(payload);
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}

export async function flushQueue() {
  const queue = JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]");
  const remaining = [];

  for (const req of queue) {
    try {
      const res = await fetch(req.url, {
        method: req.method || "GET",
        headers: req.headers || {},
        body: req.body || null,
      });

      if (!res.ok) throw new Error();
    } catch {
      remaining.push(req);
    }
  }

  localStorage.setItem(QUEUE_KEY, JSON.stringify(remaining));
}

export function initGlobalQueueSync() {
  window.addEventListener("online", flushQueue);
}

// Global wrapper
export async function offlineFetch({
  url,
  method = "GET",
  headers = {},
  body = null,
}) {
  try {
    const res = await fetch(url, { method, headers, body });

    if (!res.ok) {
      throw new Error(`API error: ${res.status}`);
    }

    return await res.json();
  } catch (error) {
    if (!navigator.onLine) {
      queueRequest({ url, method, headers, body });
      console.warn("[OFFLINE] Request saved for retry:", url);
      return { status: false, offline: true };
    } else {
      throw error;
    }
  }
}
