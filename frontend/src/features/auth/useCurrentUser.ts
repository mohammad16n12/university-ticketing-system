import { useQuery } from "@tanstack/react-query";
import { api } from "../../services/api";

export interface CurrentUser {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  is_admin: boolean;
}

export const useCurrentUser = (enabled: boolean) => {
  return useQuery<CurrentUser>({
    queryKey: ["current-user"],
    queryFn: async () => {
      const { data } = await api.get("/auth/me/");
      return data;
    },
    enabled,
    staleTime: 1000 * 60 * 5,
  });
};
