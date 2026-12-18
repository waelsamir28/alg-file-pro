export interface WebViewCommand {
  requestId: string;
  action: string;
  payload?: unknown;
}

export interface WebViewResponse<T = unknown> {
  requestId: string;
  ok: boolean;
  data?: T;
  error?: string;
}

declare global {
  interface Window {
    chrome?: {
      webview?: {
        postMessage: (message: unknown) => void;
        addEventListener: (
          type: "message",
          listener: (event: { data: unknown }) => void
        ) => void;
        removeEventListener: (
          type: "message",
          listener: (event: { data: unknown }) => void
        ) => void;
      };
    };
  }
}

export function isWebView2Host(): boolean {
  return typeof window !== "undefined" && Boolean(window.chrome?.webview);
}

const pendingRequests = new Map<
  string,
  { resolve: (val: WebViewResponse) => void; reject: (err: Error) => void }
>();

let listenerInitialized = false;

type HostEventCallback = (event: { event: string; payload: unknown }) => void;
const eventSubscribers = new Set<HostEventCallback>();

function ensureListener() {
  if (listenerInitialized || !isWebView2Host()) return;
  listenerInitialized = true;

  window.chrome!.webview!.addEventListener("message", (ev) => {
    const raw = ev.data;
    const msg = typeof raw === "string" ? JSON.parse(raw) : raw;

    if (msg && typeof msg.requestId === "string") {
      const pending = pendingRequests.get(msg.requestId);
      if (pending) {
        pendingRequests.delete(msg.requestId);
        pending.resolve(msg as WebViewResponse);
      }
      return;
    }

    if (msg && typeof msg.event === "string") {
      eventSubscribers.forEach((cb) => cb({ event: msg.event, payload: msg.payload }));
    }
  });
}

export function subscribeHostEvents(cb: HostEventCallback): () => void {
  ensureListener();
  eventSubscribers.add(cb);
  return () => {
    eventSubscribers.delete(cb);
  };
}

export async function invokeHost<T = unknown>(
  action: string,
  payload?: unknown
): Promise<WebViewResponse<T> | null> {
  if (!isWebView2Host()) {
    return null;
  }

  ensureListener();
  const requestId = `req-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  return new Promise<WebViewResponse<T>>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      pendingRequests.delete(requestId);
      reject(new Error("انتهت مهلة الاستجابة من محرك النظام المحلي (C# Engine)."));
    }, 30_000);

    pendingRequests.set(requestId, {
      resolve: (val) => {
        window.clearTimeout(timer);
        resolve(val as WebViewResponse<T>);
      },
      reject: (err) => {
        window.clearTimeout(timer);
        reject(err);
      },
    });

    const command: WebViewCommand = { requestId, action, payload };
    window.chrome!.webview!.postMessage(JSON.stringify(command));
  });
}
