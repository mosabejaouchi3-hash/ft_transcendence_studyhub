import { ApiProperty } from "@nestjs/swagger";
import { UserInfo } from "../../users/dtos/get-users.dto.js";

export class FriendReqDto {
	@ApiProperty()
	id: string

	@ApiProperty()
	sender: UserInfo

	@ApiProperty()
	receiver: UserInfo
}