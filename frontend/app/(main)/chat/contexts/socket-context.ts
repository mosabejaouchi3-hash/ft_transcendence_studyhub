'use client'

import { createContext } from "react";
import { Socket } from "socket.io-client";


export type SocketStatus =
    | "connecting"
    | "connected"
    | "disconnected"
    | "reconnecting"
    | "error";

interface SocketContextType {
    status: SocketStatus;
    socket: Socket;
}

export const SocketContext = createContext<SocketContextType | null>(null);

