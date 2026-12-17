import { io } from 'socket.io-client' 

export const socket = io({
    transports: ['polling', 'websocket'],
    autoConnect: false,
    withCredentials: true,

    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    timeout: 10000,
});

