import { PartialBlock } from "@blocknote/core";
import { components } from "./api";

export const ErrorCode = {
  BAD_REQUEST: "bad_request",
  UNAUTHORIZED: "unauthorized",
  FORBIDDEN: "forbidden",
  NOT_FOUND: "not_found",
  CONFLICT: "conflict",
  INTERNAL_ERROR: "internal_error",
  EMAIL_EXISTS: "email_exists",
  USERNAME_EXISTS: "username_exists",
  INVALID_CREDENTIALS: "invalid_credentials",
  ACCOUNT_BLOCKED: "account_blocked",
  INVALID_TOKEN: "invalid_token",
  REQUEST_EXIST: "request_exist",
  LOGIN_BLOCKED: "login_blocked",
  OAUTH_LOGIN: "oauth_login",
  GOOGLE_LOGIN_FAILED: "google_login_failed",
  GOOGLE_EMAIL_EXISTS: "google_email_exists"
} as const;

export const errorMessages: Record<string, string> = {
  login_blocked: "Your account has been blocked.",
  google_email_exists: "An account with this email already exists. Sign in with your email and password.",
  google_login_failed: "Google sign-in failed. Please try again.",
};

export type ApiResult<T> = { ok: true; status: number; data: T } | { ok: false; status: number; error: { code: string; message: string; details?: string[] } };


export type SearchDto = components["schemas"]["GetUsersResDto"]
export type UserInfoSearch = components["schemas"]["UserInfo"]
export type FriendReqDto = components["schemas"]["FriendReqDto"]
export type FriendsDto = components["schemas"]["FriendsDto"]
export type DashboardDto = components["schemas"]["DashboardDto"]
export type TotalDto = components["schemas"]["TotalUsersResDto"]
export type ActivityLogs = components["schemas"]["ActivityLogsDto"]

export type Token = components["schemas"]["AuthResDto"];
export type User = components["schemas"]["UserResDto"];
export type UserItem = components["schemas"]["UserItemResDto"];
export type UserProfile = components["schemas"]["UserProfileResDto"];
export type UsersList = components["schemas"]["UsersListResDto"]
export type Message = components["schemas"]["MessageResDto"];
export type CreatRoomDto = components["schemas"]["CreatRoomDto"]
export type SearchRoomDto = components["schemas"]["SearchRoomDto"]

export type RawNoteType = components["schemas"]["NoteResDto"];
export type Note = Omit<RawNoteType, "content"> & {
  content: PartialBlock[]
}

export type CommunityNote = {
    id: string;
    title: string;
    description: string;
    content: PartialBlock[];
    ownerId: string;
    owner: { id: string; fullname: string } | null;
    createdAt: string;
    canDelete: boolean;
    canEdit: boolean;
};

export type CommunityNotesResponse = {
    communityNote: CommunityNote[];
    total: number;
};
