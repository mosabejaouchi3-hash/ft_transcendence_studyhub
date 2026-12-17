export const CHAT_EVENTS = {
    ROOM_JOIN: 'room:join',
    ROOM_LEAVE: 'room:leave',
    CHAT_SEND: 'chat:send',
    CHAT_MESSAGE: 'chat:message',
    CHAT_HISTORY: 'chat:history',
    USER_LEFT: 'user:left',
    PRESENCE_UPDATE: 'presence:update',
    PRESENCE_LIST: 'presence:list',
    UNREAD_UPDATE: 'unread:update',
} as const;



export interface UnreadUpdatePayload {
    chatId: string;
    chatType: 'DIRECT' | 'ROOM';
    unreadCount: number;
}


export type SocketErrorCode =
    | "UNAUTHORIZED"
    | "USER_BLOCKED"
    | "SERVER_ERROR";
