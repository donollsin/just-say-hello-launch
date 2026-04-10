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
    queryKey: ["/api/users/me"],
    retry: false,
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });

  const user = data as User | undefined;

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
      return await apiRequest("/api/users/register", "POST", userData);
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["/api/users/me"], data);
    },
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (credentials: { email: string; password: string }) => {
      return await apiRequest("/api/users/login", "POST", credentials);
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["/api/users/me"], data);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async () => {
      return await apiRequest("/api/users/logout", "POST", {});
    },
    onSuccess: () => {
      queryClient.setQueryData(["/api/users/me"], null);
      queryClient.invalidateQueries({ queryKey: ["/api/users/me"] });
    },
  });
}