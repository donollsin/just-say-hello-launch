import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export interface User {
  id: number;
  name: string;
  email: string;
  bio?: string;
  subscriptionStatus: string;
}

export function useAuth() {
  const { data, isLoading } = useQuery({
    queryKey: ["/api/me"],
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const user = (data as any)?.user as User | undefined;

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    isActiveMember: user?.subscriptionStatus === 'active',
  };
}

export function useRegister() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (userData: { name: string; email: string; password: string; bio?: string }) => {
      return await apiRequest("/api/register", "POST", userData);
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["/api/me"], data);
    },
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (credentials: { email: string; password: string }) => {
      return await apiRequest("/api/login", "POST", credentials);
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["/api/me"], data);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async () => {
      return await apiRequest("/api/logout", "POST", {});
    },
    onSuccess: () => {
      queryClient.setQueryData(["/api/me"], null);
      queryClient.invalidateQueries({ queryKey: ["/api/me"] });
    },
  });
}