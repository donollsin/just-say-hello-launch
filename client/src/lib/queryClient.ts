import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const raw = (await res.text()) || res.statusText;
    let message = raw;
    // Prefer structured API error payloads over raw JSON in UI toasts.
    try {
      const parsed = JSON.parse(raw);
      if (typeof parsed?.error === "string" && parsed.error.trim()) {
        message = parsed.error.trim();
      } else if (typeof parsed?.message === "string" && parsed.message.trim()) {
        message = parsed.message.trim();
      }
    } catch {
      // Keep raw fallback for plain-text responses.
    }
    throw new Error(`${res.status}: ${message}`);
  }
}

// Overloaded function to handle both patterns
export async function apiRequest(url: string): Promise<any>;
export async function apiRequest(url: string, method: string, data?: unknown): Promise<any>;
export async function apiRequest(
  urlOrMethod: string,
  methodOrUrl?: string,
  data?: unknown,
): Promise<any> {
  let url: string;
  let method: string;
  
  // Handle both calling patterns
  if (methodOrUrl === undefined) {
    // Called with just URL (GET request)
    url = urlOrMethod;
    method = "GET";
  } else {
    // Called with URL and method
    url = urlOrMethod;
    method = methodOrUrl;
  }

  const res = await fetch(url, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  await throwIfResNotOk(res);
  return await res.json();
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    // Construct URL from queryKey array
    let url: string;
    if (Array.isArray(queryKey) && queryKey.length > 1) {
      // Handle array queryKeys like ["/api/groups", groupId, "posts"]
      const baseUrl = queryKey[0] as string;
      const segments = queryKey.slice(1).map(segment => String(segment));
      url = `${baseUrl}/${segments.join('/')}`;
    } else {
      // Handle simple string queryKeys
      url = queryKey[0] as string;
    }

    const res = await fetch(url, {
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "returnNull" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
