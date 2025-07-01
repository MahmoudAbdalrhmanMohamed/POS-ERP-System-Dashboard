import { ElMessage } from "element-plus";
import Swal from "sweetalert2";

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

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || "Request failed");
      }

      // Show success message if available
      if (data?.status && data?.message) {
        Swal.fire({
          icon: "success",
          title: "Synced!",
          text: data.message,
          timer: 3000,
          showConfirmButton: true,
        });
      }
    } catch (error) {
      remaining.push(req);

      // Show error message if available
      const errorMsg =
        error?.data?.message || error.message || "Failed to sync request";
      Swal.fire({
        icon: "error",
        title: "Sync Failed",
        text: errorMsg,
        timer: 3000,
        showConfirmButton: true,
      });
    }
  }

  localStorage.setItem(QUEUE_KEY, JSON.stringify(remaining));
}

export function initGlobalQueueSync() {
  window.addEventListener("online", () => {
    Swal.fire({
      title: "Connection Restored",
      text: "Syncing your offline actions...",
      icon: "info",
      timer: 2000,
      showConfirmButton: true,
    });
    flushQueue();
  });
}

// Global wrapper
export async function offlineFetch({
  url,
  method = "GET",
  headers = {},
  body = null,
  showMessages = true,
  queueOnApiErrors = true, // New option to queue requests on API errors (4xx/5xx)
}) {
  try {
    let res, data;
    if (navigator.onLine) {
      res = await fetch(url, { method, headers, body });
      data = await res.json();
      // If online and queueOnApiErrors is false, throw the error to show API response
      const error = new Error(data?.message || `API error: ${res.status}`);
      error.data = data;
      throw error;
    }

    // Queue if offline OR if online but queueOnApiErrors is true
    if (!navigator.onLine && queueOnApiErrors) {
      queueRequest({ url, method, headers, body });

      if (showMessages) {
        Swal.fire({
          icon: "warning",
          title: !navigator.onLine ? "Offline" : "API Error",
          text: !navigator.onLine
            ? "Your request has been queued and will be sent when you reconnect."
            : "Your request will be retried later due to API error.",
          timer: 3000,
          showConfirmButton: false,
        });
      }

      return {
        status: false,
        offline: !navigator.onLine,
        queued: true,
        message: "Request queued for retry",
      };
    }

    // Success handling
    if (showMessages && data?.status && data?.message) {
      Swal.fire({
        icon: "success",
        title: "Success",
        text: data.message,
        timer: 3000,
        showConfirmButton: false,
      });
    }

    return data;
  } catch (error) {
    console.log(2);
    // Handle network errors (fetch failures)
    if (!navigator.onLine) {
      queueRequest({ url, method, headers, body });

      if (showMessages) {
        Swal.fire({
          icon: "warning",
          title: "Offline",
          text: "Your request has been queued and will be sent when you reconnect.",
          timer: 3000,
          showConfirmButton: false,
        });
      }

      return {
        status: false,
        offline: true,
        queued: true,
        message: "Request queued for offline processing",
      };
    }

    // For online errors (API errors when queueOnApiErrors is false), show the actual API response
    if (showMessages) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error?.data?.message || error.message || "Request failed",
        timer: 3000,
        showConfirmButton: false,
      });
    }

    throw error;
  }
}
