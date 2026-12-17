"use client";

import React, { Dispatch, SetStateAction, useState } from "react";
import { SendMessagePayload } from "./types.chat";
import './RoomChat.css';


interface InputChat {
    text: string;
    setText: Dispatch<SetStateAction<string>>;
    setMessages: React.Dispatch<React.SetStateAction<SendMessagePayload[]>>;
}



export function InputChat({onSend}: {onSend: (text: string) => void})
{

    const [text, setText] = useState("");

    function handleSend()
    {
        const content = text.trim();


        if (!content) return;

        onSend(content);
        setText('');
    }



    return (<div className='chat-input-area h-16 shrink-0'>
        <input className='chat-input ' value={text} placeholder='writing...'
        maxLength={2000}
        onChange={e => setText(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter' ) handleSend(); }}/>
        <button className='chat-send-btn rounded-1xl ' onClick={handleSend}>send</button>
    </div>);
}