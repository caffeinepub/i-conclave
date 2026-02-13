import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Idea, Comment, MemberProfile, Status, UserApprovalInfo, ApprovalStatus } from '../backend';
import { Principal } from '@dfinity/principal';

// Authorization queries
export function useIsCallerApproved() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isApproved'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerApproved();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isAdmin'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRequestApproval() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.requestApproval();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['isApproved'] });
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
    },
  });
}

export function useListApprovals() {
  const { actor, isFetching } = useActor();

  return useQuery<UserApprovalInfo[]>({
    queryKey: ['approvals'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listApprovals();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSetApproval() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ user, status }: { user: Principal; status: ApprovalStatus }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.setApproval(user, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
    },
  });
}

// Host Recovery queries
export function useCanRecoverHost() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['canRecoverHost'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.canRecoverHost();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRecoverHost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.recoverHost();
    },
    onSuccess: () => {
      // Invalidate all admin-related queries so UI updates immediately
      queryClient.invalidateQueries({ queryKey: ['isAdmin'] });
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
      queryClient.invalidateQueries({ queryKey: ['members'] });
      queryClient.invalidateQueries({ queryKey: ['canRecoverHost'] });
    },
  });
}

// Grant Admin by Email
export function useGrantAdminByEmail() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (email: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.grantAdminByEmail(email);
    },
    onSuccess: () => {
      // Invalidate all admin-related queries so UI updates immediately
      queryClient.invalidateQueries({ queryKey: ['isAdmin'] });
      queryClient.invalidateQueries({ queryKey: ['approvals'] });
      queryClient.invalidateQueries({ queryKey: ['members'] });
      queryClient.invalidateQueries({ queryKey: ['canRecoverHost'] });
    },
  });
}

// Ideas queries
export function useGetAllIdeas() {
  const { actor, isFetching } = useActor();

  return useQuery<Idea[]>({
    queryKey: ['ideas'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllIdeas();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetIdea(ideaId: string) {
  const { actor, isFetching } = useActor();

  return useQuery<Idea | null>({
    queryKey: ['idea', ideaId],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getIdea(BigInt(ideaId));
    },
    enabled: !!actor && !isFetching && !!ideaId,
  });
}

export function useCreateIdea() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ title, description, tags }: { title: string; description: string; tags: string[] | null }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createIdea(title, description, tags);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ideas'] });
    },
  });
}

export function useGetMemberIdeas(member: Principal | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Idea[]>({
    queryKey: ['memberIdeas', member?.toString()],
    queryFn: async () => {
      if (!actor || !member) return [];
      return actor.getMemberIdeas(member);
    },
    enabled: !!actor && !isFetching && !!member,
  });
}

// Comments queries
export function useGetComments(ideaId: string) {
  const { actor, isFetching } = useActor();

  return useQuery<Comment[]>({
    queryKey: ['comments', ideaId],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getComments(BigInt(ideaId));
    },
    enabled: !!actor && !isFetching && !!ideaId,
  });
}

export function useAddComment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ ideaId, content }: { ideaId: string; content: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addComment(BigInt(ideaId), content);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['comments', variables.ideaId] });
    },
  });
}

// Progress update
export function useUpdateProgress() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ ideaId, status, progress }: { ideaId: string; status: Status; progress: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateProgress(BigInt(ideaId), status, progress);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['idea', variables.ideaId] });
      queryClient.invalidateQueries({ queryKey: ['ideas'] });
    },
  });
}

// Member profile queries
export function useGetCallerMemberProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<MemberProfile | null>({
    queryKey: ['currentMemberProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerMemberProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerMemberProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: MemberProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerMemberProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentMemberProfile'] });
    },
  });
}

export function useGetMemberProfile(principal: Principal | null) {
  const { actor, isFetching } = useActor();

  return useQuery<MemberProfile | null>({
    queryKey: ['memberProfile', principal?.toString()],
    queryFn: async () => {
      if (!actor || !principal) return null;
      return actor.getMemberProfile(principal);
    },
    enabled: !!actor && !isFetching && !!principal,
  });
}

// Members directory
export function useGetAllMembers() {
  const { actor, isFetching } = useActor();

  return useQuery<UserApprovalInfo[]>({
    queryKey: ['members'],
    queryFn: async () => {
      if (!actor) return [];
      // Use listApprovals to get all members (admins can see all, others see approved)
      try {
        return actor.listApprovals();
      } catch {
        // If not admin, return empty array
        return [];
      }
    },
    enabled: !!actor && !isFetching,
  });
}
