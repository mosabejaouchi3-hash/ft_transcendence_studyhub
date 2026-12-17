"use client";
import { Card, CardHeader, CardContent } from '../components/ui/card'
import { Badge } from '../components/ui/badge';
import JoinLeave from '@/components/joinLeave'
import { BookOpen } from 'lucide-react';
import { Users, Clock } from 'lucide-react'
import DeleteRoomDialog from './DeleteRoom';
import { useRouter } from 'next/navigation';
import UpdateRoomData from './UpdateRoomData';
import { formatUploadDate } from '@/app/(main)/files/utils';

export default function RoomCard({ room }: any) {
    const isJoined = room.members.length > 0;
    const isOwner = room.isOwner;

    const route = useRouter();
    return (
        <>
            <Card className={`flex flex-col justify-between gap-4 border border-gray-200! ring-0 shadow-sm w-full h-full max-w-sm rounded-2xl justify-self-center p-6 bg-white hover:text-(--hover-color) ${isJoined ? "cursor-pointer" : "cursor-not-allowed"}`} onClick={() => isJoined && route.push(`/rooms/${room.id}`)}>
                <CardHeader className="justify-between flex flex-row items-center gap-2 p-0 font-bold">
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#4F39F6]">
                            <BookOpen className="h-5 w-5" />
                        </div>
                        <span title={room.name} className="truncate font-bold">{room.name}</span>
                    </div>
                    <div className="shrink-0">
                        {isJoined && (<Badge className="rounded-full h-5  border-[#C6D2FF] bg-[#EEF2FF] text-[#4F39F6]">Joined</Badge>)}
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <span className="inline-block rounded-full border border-indigo-200/70 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-indigo-600 uppercase">
                        {room.category}
                    </span>
                </CardContent>
                <CardContent title={room.description} className="p-0 text-gray-600 line-clamp-2 h-10 leading-5">
                    {room.description}
                </CardContent>
                <div className="flex items-center gap-3 text-xs font-extrabold text-gray-600">
                    <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-gray-400" strokeWidth={1.5} />
                        <span>{room._count.members} / {room.maxMembers}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-gray-400" strokeWidth={1.5} />
                        <span>{formatUploadDate(room.createdAt)}</span>
                    </div>
                </div>
                <div onClick={(e) => e.stopPropagation()} className="h-24 flex flex-col justify-center">
                    {isOwner ? (
                        <div className="flex flex-col gap-2.5 w-full">
                            <JoinLeave room={room} />
                            <div className="grid grid-cols-2 gap-2.5 w-full">
                                <UpdateRoomData room={room} />
                                <DeleteRoomDialog room={room} />
                            </div>
                        </div>)
                        :
                        (
                            <div className="w-full">
                                <JoinLeave room={room} />
                            </div>
                        )}
                </div>
            </Card>
        </>
    );
}
