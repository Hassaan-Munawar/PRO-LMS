import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { messageService } from "../services/message.service";
import { useAuthStore } from "../store/authStore";

export function useContacts(search = "", enabled = true) {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: ["message-contacts", search],
    queryFn: () => messageService.listContacts(search),
    enabled: Boolean(accessToken && enabled)
  });
}

export function useCreateConversation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: messageService.createConversation,
    onSuccess() {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}

export function useConversations() {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: ["conversations"],
    queryFn: () => messageService.listConversations(),
    enabled: Boolean(accessToken)
  });
}

export function useMessages(conversationId) {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: ["messages", conversationId],
    queryFn: () => messageService.listMessages(conversationId),
    enabled: Boolean(accessToken && conversationId)
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: messageService.sendMessage,
    onSuccess(_message, variables) {
      queryClient.invalidateQueries({ queryKey: ["messages", variables.conversationId] });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
    onError(error) {
      toast.error(error.message);
    }
  });
}
