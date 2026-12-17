"use client"

import React, { useEffect, useState } from "react";
import { SocketContext, SocketStatus } from "../contexts/socket-context";
import { socket } from "@/lib/socket/socket";

export default function SocketProvider({children}: {children: React.ReactNode})
{
	const [status, setStatus] = useState<SocketStatus>("connecting");

	useEffect(() => {

		socket.connect();
		
		const handleConnection =  () => {

			setStatus('connected');

		};

		const handleDisconnection = async () => {
			
			setStatus('disconnected');

		}

		const handleConnectError = () => {
			setStatus('error');
		};

		const handleReconnectAttempt = () => {
			setStatus("reconnecting");
		};


		socket.on('connect', handleConnection);
		socket.on('disconnect', handleDisconnection);
		socket.on('connect_error', handleConnectError);
		socket.io.on(
			"reconnect_attempt",
			handleReconnectAttempt
		);

		return (() => {
			socket.disconnect();
			socket.off('connect', handleConnection);
			socket.off('disconnect', handleDisconnection);
			socket.off('connect_error', handleConnectError);
			socket.io.off(
				"reconnect_attempt",
				handleReconnectAttempt
			);
		});
	}, []);

	return (<SocketContext.Provider value={{status, socket}}>
		{children}
	</SocketContext.Provider>);
}