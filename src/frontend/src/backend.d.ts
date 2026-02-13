import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface UserApprovalInfo {
    status: ApprovalStatus;
    principal: Principal;
}
export type Time = bigint;
export interface Comment {
    content: string;
    author: Principal;
    timestamp: Time;
}
export interface Idea {
    id: bigint;
    status: Status;
    title: string;
    tags?: Array<string>;
    description: string;
    author: Principal;
    progress: bigint;
    timestamp: Time;
}
export interface MemberProfile {
    bio: string;
    name: string;
    email?: string;
}
export enum ApprovalStatus {
    pending = "pending",
    approved = "approved",
    rejected = "rejected"
}
export enum Status {
    notStarted = "notStarted",
    done = "done",
    blocked = "blocked",
    inProgress = "inProgress"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addComment(ideaId: bigint, content: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    assignRole(user: Principal, role: UserRole): Promise<void>;
    canRecoverHost(): Promise<boolean>;
    createIdea(title: string, description: string, tags: Array<string> | null): Promise<bigint>;
    findMemberByEmail(email: string): Promise<Principal | null>;
    getAllIdeas(): Promise<Array<Idea>>;
    getCallerMemberProfile(): Promise<MemberProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getComments(ideaId: bigint): Promise<Array<Comment>>;
    getIdea(ideaId: bigint): Promise<Idea | null>;
    getMemberIdeas(member: Principal): Promise<Array<Idea>>;
    getMemberProfile(user: Principal): Promise<MemberProfile | null>;
    grantAdminByEmail(email: string): Promise<void>;
    initialize(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    isCallerApproved(): Promise<boolean>;
    listApprovals(): Promise<Array<UserApprovalInfo>>;
    recoverHost(): Promise<void>;
    requestApproval(): Promise<void>;
    saveCallerMemberProfile(profile: MemberProfile): Promise<void>;
    setApproval(user: Principal, status: ApprovalStatus): Promise<void>;
    updateProgress(ideaId: bigint, status: Status, progress: bigint): Promise<void>;
}
