


export interface Member
{
    id: string;
    name: string;
    role: 'Owner' | 'Member';
    status: 'online' | 'away';
    avatar?: string;
}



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


export interface SendMessagePayload {
    msg: string;
    chatId: string;
    friendId?: string;
}

export interface MessageDto {
    id: string;
    text: string;

    createdAt: string;
    chat: {
        id: string,
        type: 'DIRECT' | 'ROOM',
    }
    sender: {
        id: string;
        fullname: string;
        username: string;
        avatar: string;
    };
}


export interface SimpleMessageDto {
    id: string;
    text: string;
    chatId: string;
    createdAt: string;
    senderId: string;
}


export type MessageResponse =
    | {
        status: "sent";
        savedMessage: MessageDto;
    }
    | {
        status: "error";
        message?: string;
        data?: string;
    };
