import { apiClient } from "./client";
import type { User } from "@/lib/types";

export const userApi = {
  list: () => apiClient.get<User[]>("/users"),
};
