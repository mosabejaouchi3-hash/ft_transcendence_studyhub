"use client"

import { createContext } from "react";

export type Room = {
  id : string,
  name: string,
  description: string,
  category: string,
  ownerId: string,
  noteId: string,
  chatId: string
}

export const CurrentRoomContext = createContext<Room | undefined>(undefined);

export function CurrentRoomProvider({ children, room }: { children: React.ReactNode; room: Room | undefined }) {
  return <CurrentRoomContext value={room}>{children}</CurrentRoomContext>
}