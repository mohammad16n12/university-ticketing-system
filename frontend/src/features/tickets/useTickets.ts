import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../services/api";
import type { Department, Topic } from "../departments/useDepartments";

export interface StudentProfile {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  date_joined: string;
  total_tickets: number;
}

export interface TicketMessage {
  id: number;
  sender_username: string;
  is_staff_reply: boolean;
  message: string;
  created_at: string;
}

export interface TicketAuditLog {
  id: number;
  performed_by_username: string;
  action: string;
  timestamp: string;
}

export interface Ticket {
  id: number;
  tracking_code: string;
  student_info?: StudentProfile;
  title: string;
  description: string;
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
  department: Department;
  topic: Topic | null;
  messages?: TicketMessage[];
  audit_logs?: TicketAuditLog[];
  created_at: string;
  updated_at?: string;
}

export interface CreateTicketPayload {
  department: number;
  topic: number | null;
  title: string;
  description: string;
}

export const useTickets = () => {
  return useQuery<Ticket[]>({
    queryKey: ["tickets"],
    queryFn: async () => {
      const { data } = await api.get("/tickets/");
      return data;
    },
  });
};

export const useCreateTicket = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateTicketPayload) => {
      const { data } = await api.post("/tickets/", payload);
      return data as Ticket;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    },
  });
};

export const useReplyTicket = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      ticketId: number;
      message: string;
      status?: Ticket["status"];
    }) => {
      const { data } = await api.post(`/tickets/${payload.ticketId}/reply/`, {
        message: payload.message,
        status: payload.status,
      });
      return data as TicketMessage;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    },
  });
};

export const useRouteTicket = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      ticketId: number;
      department?: number;
      topic?: number | null;
      status?: Ticket["status"];
    }) => {
      const { ticketId, ...body } = payload;
      const { data } = await api.patch(`/tickets/${ticketId}/route/`, body);
      return data as Ticket;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    },
  });
};
