import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsNotEmpty, IsOptional, Length, IsIn, Matches, MaxLength } from "class-validator";


export const CATEGORIES = [
	"Computer Science",
	"Mathematics",
	"Chemistry",
	"Physics",
	"Philosophy",
	"Economics",
	"Biology",
	"History",
	"Literature",
	"Other",
] as const;

export class UpdateRoomDto{
		@IsString()
		@IsOptional()
		@Length(3, 15)
		@Matches(/\S/)
		name ?: string;

		@IsString()
		@IsOptional()
		@IsIn(CATEGORIES, {
		message: `Category must be one of: ${CATEGORIES.join(", ")}`,})
		category ?: string;

		@IsString()
		@IsOptional()
		@MaxLength(80)
		description ?: string;
}

export class CreatRoomDto{
		@IsString()
		@IsNotEmpty()
		@Length(3, 15)
		@Matches(/\S/)
		name: string;

	@IsString()
	@IsNotEmpty()
	@IsIn(CATEGORIES, {
		message: `Category must be one of: ${CATEGORIES.join(", ")}`,
	})
	category: string;

	@IsString()
	@IsOptional()
	@MaxLength(80)
	description?: string;
}

export class Member {
	@ApiProperty()
	id: string;

	@ApiProperty()
	userId: string;

	@ApiProperty()
	roomId: string;
}

export class RoomInfo {
	@ApiProperty()
	id: string;

	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	@Length(3, 20)
	name: string;

	@ApiProperty()
	@IsString()
	@IsOptional()
	description: string;

	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	@IsIn(CATEGORIES, {
		message: `Category must be one of: ${CATEGORIES.join(", ")}`,
	})
	category: string;

	@ApiProperty()
	createdAt: string;

	@ApiProperty()
	ownerId: string;

	@ApiProperty()
	chatId: string;

	@ApiProperty({type: [Member]})
	members: Member[]

}

export class SearchRoomDto {
	@ApiProperty({ type: [RoomInfo] })
	data: RoomInfo[];

	@ApiProperty()
	total: number;
}