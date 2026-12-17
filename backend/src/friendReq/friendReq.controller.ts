import { Controller, DefaultValuePipe, Delete, Get, Param, ParseIntPipe, ParseUUIDPipe, Post, Query } from "@nestjs/common";
import { FriendReqService } from "./friendReq.service.js";
import { User } from "../auth/decorator/user.decorator.js";
import { ApiResponse } from "@nestjs/swagger";
import { FriendReqDto } from "./dtos/friend-reqs.dto.js";
import { TotalUsersResDto } from "../users/dtos/get-users.dto.js";

@Controller()
export class FriendReqController {
	constructor(private friendReq: FriendReqService) { }

	@Post("send-req/:id")
	sendRequest(@Param('id', ParseUUIDPipe) receiverId: string, @User("id") currentId: string) {
		return this.friendReq.sendRequest(receiverId, currentId);
	}

	@Get('friend-req')
	@ApiResponse({type: FriendReqDto})
	getFriendRequest(
		@User("id") id: string,
		@Query("page", new DefaultValuePipe(1), ParseIntPipe) page: number
	) {
		return this.friendReq.getFriendRequest(id, page);
	}

	@Get('number-friend-req')
	@ApiResponse({type: TotalUsersResDto})
	numberfriendReqs(@User("id") id: string) {
		return this.friendReq.numberfriendReqs(id);
	}

	@Post('accept/:id')
	acceptFriend(@Param('id', ParseUUIDPipe) id: string, @User("id") currId: string) {
		return this.friendReq.acceptFriend(id, currId);
	}

	@Delete('reject/:id')
	rejectFriend(@Param('id', ParseUUIDPipe) id: string, @User("id") currId: string) {
		return this.friendReq.rejectFriend(id, currId);
	}

	
}