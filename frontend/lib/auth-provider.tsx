"use client"

import { createContext } from "react";
import { User } from "./types";

export const CurrentUserContext = createContext<User | undefined>(undefined);

export function CurrentUserProvider({ children, user }: { children: React.ReactNode; user: User | undefined }) {
  return <CurrentUserContext.Provider value={user}>{children}</CurrentUserContext.Provider>;
}