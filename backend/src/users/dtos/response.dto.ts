import { ApiProperty, OmitType, PickType } from "@nestjs/swagger";
import { Role } from "../../generated/prisma/enums.js";

export class UserResDto {
  @ApiProperty({ example: "4cfe6748-248c-49d5-817e-7ce3df8f00f7" })
  id: string;

  @ApiProperty({ example: "ahmed rasta" })
  fullname: string;

  @ApiProperty({ example: "rasta2000" })
  username: string;

  @ApiProperty({ example: "rasta@gmail.com" })
  email: string;

  @ApiProperty({ example: "I'm new here" })
  bio: string;

  @ApiProperty({ example: "/uploads/avatar.png" })
  avatar: string;

  @ApiProperty({ example: Role.USER })
  role: Role;

  @ApiProperty({ example: false })
  isBlocked: boolean;

  @ApiProperty({ example: false })
  hasNotification: boolean;

  @ApiProperty({ example: false })
  hasPassword: boolean;

  @ApiProperty({ example: "2026-11-01T20:00:00.000Z" })
  createdAt: Date;
}

class UserItemResDto extends OmitType(UserResDto, ["hasPassword"] as const) {}

export class UsersListResDto {
  @ApiProperty({ type: [UserItemResDto]})
  data: UserItemResDto[]

  @ApiProperty({type: String, example: "4cfe6748-248c-49d5-817e-7ce3df8f00f7", nullable: true})
  nextCursor: string | null;

  @ApiProperty({example: true})
  hasMore: boolean
}

export class UserProfileResDto extends PickType(UserResDto, ["id", "avatar", "bio", "email", "fullname", "username", "createdAt"] as const) {
  @ApiProperty({ example: 'SEND', enum: ['SEND', 'PENDING', 'FRIEND'],})
  friendState: string
}