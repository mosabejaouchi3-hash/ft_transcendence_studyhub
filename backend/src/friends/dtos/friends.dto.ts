import { ApiProperty } from "@nestjs/swagger";
import { UserInfo } from "../../users/dtos/get-users.dto.js";

export class FriendsDto {
	@ApiProperty()
	id: string

	@ApiProperty()
	user1: UserInfo

	@ApiProperty()
	user2: UserInfo
}
