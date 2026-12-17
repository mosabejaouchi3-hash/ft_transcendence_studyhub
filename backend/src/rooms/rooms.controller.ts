import { Controller, Post, Get, Body, Delete, Param, DefaultValuePipe, ParseIntPipe, Query, Patch } from "@nestjs/common";
import { CreatRoomDto, SearchRoomDto, UpdateRoomDto } from "./dto/rooms.dto.js"
import { EditsPaginationDto } from "../notes/dtos/notes.dto.js";
import { CreatRoomService } from "./rooms.service.js";
import { User } from "../auth/decorator/user.decorator.js";
import { ApiResponse } from "@nestjs/swagger";


@Controller("rooms")
export class RoomsController {
    constructor(private readonly roomsService: CreatRoomService) { }
    @Post()
    creatRoom(@User("id") id: string, @Body() dto: CreatRoomDto) {
        return this.roomsService.creatroom(id, dto);
    }
    @Get("search")
    @ApiResponse({ type: SearchRoomDto })
    getAllRoomsByQuery(
        @User("id") userId: string,
        @Query("page", new DefaultValuePipe(1), ParseIntPipe) page: number,
        @Query("q") q?: string
    ) {
        return this.roomsService.getAllRoomsByQuery(userId, q, page);
    }

    @Get("joined")
    @ApiResponse({ type: SearchRoomDto })
    getJoinedRooms(
        @User("id") userId: string,
        @Query("page", new DefaultValuePipe(1), ParseIntPipe) page: number,
    ) {
        return this.roomsService.getJoinedRooms(userId, page);
    }

    @Get("my")
    @ApiResponse({ type: SearchRoomDto })
    getMyRooms(
        @User("id") userId: string,
        @Query("page", new DefaultValuePipe(1), ParseIntPipe) page: number,
    ) {
        return this.roomsService.getMyRooms(userId, page);
    }

    @Get("suggestions")
    @ApiResponse({ type: SearchRoomDto })
    suggestions(@User('id') userId: string) {
        return this.roomsService.suggestions(userId)
    }

    @Delete(":id")
    deleteroom(@Param("id") id: string, @User("id") userId: string) {
        return this.roomsService.deleteroom(id, userId);
    }
    @Get(":id")
    getRoomInfo(@Param("id") roomId: string, @User("id") userId: string) {
        return this.roomsService.getRoomInfo(roomId, userId);
    }
    @Post(":id/join")
    joinRoom(@Param("id") roomId: string, @User("id") userId: string) {
        return this.roomsService.joinRoom(roomId, userId);
    }
    @Post(":id/leave")
    leaveRoom(@Param("id") roomId: string, @User("id") userId: string) {
        return this.roomsService.leaveRoom(roomId, userId);
    }
    @Get(":id/chats")
    getUserJoinedChatIds(@User("id") userId: string) {
        return this.roomsService.getUserJoinedChatIds(userId);
    }
    @Patch(":id")
    updateRoomData(@Param("id") roomId: string, @User("id") userId: string, @Body() dto: UpdateRoomDto) {
        return this.roomsService.updateRoomData(roomId, userId, dto);
    }
    @Get(":id/members")
    getAllMembers(@Query() query: EditsPaginationDto, @Param("id") roomId: string, @User("id") userId: string) {
        return this.roomsService.getRoomMembers(query, roomId, userId);
    }
}
