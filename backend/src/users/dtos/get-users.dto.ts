import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class SimpleMessageDto {
    @ApiProperty()
    id: string

    @ApiProperty()
    text: string

    @ApiProperty()
    chatId: string;

    @ApiProperty()
    createdAt: string;

    @ApiProperty()
    senderId: string;
}


export class RowId {
	@ApiProperty()
	id: string;
}

export class UserInfo {
	@ApiProperty()
	id: string

	@ApiProperty()
	username: string

	@ApiProperty()
	fullname: string

	@ApiProperty()
	avatar: string

	@ApiProperty()
	isBlocked: boolean

	@ApiProperty({ type: [RowId] })
	sentRequests: RowId[]

	@ApiProperty({ type: [RowId] })
	receivedRequests: RowId[]

	@ApiProperty({ type: [RowId] })
	user1: RowId[]

	@ApiProperty({ type: [RowId] })
	user2: RowId[]

	@ApiProperty()
	status: boolean

	@ApiPropertyOptional({type: SimpleMessageDto})
	lastMessage?: SimpleMessageDto

	@ApiProperty()
	unreadCount: number
}

export class GetUsersResDto {
	@ApiProperty({ type: [UserInfo] })
	data: UserInfo[];
}

export class TotalUsersResDto {
	@ApiProperty()
	total: number
}