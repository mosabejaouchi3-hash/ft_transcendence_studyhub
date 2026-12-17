import { ApiProperty } from "@nestjs/swagger";
import { Prisma } from "../../generated/prisma/client.js";

export class NoteResDto {
  @ApiProperty({ example: "UUID" })
  id: string;

  @ApiProperty({ example: "[]" })
  content: Prisma.JsonValue;

  //   @ApiProperty({ example: "UUID" })
  //   ownerId: string;

  //   @ApiProperty({ example: "UUID" })
  //   roomId: string;

  @ApiProperty({ example: "2026-11-01T20:00:00.000Z" })
  updatedAt: Date;
}

export class CommunityNoteAuthorDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  fullname: string;
}

export class CommunityNoteRoomOwnerDto {
  @ApiProperty()
  id: string;
}

export class CommunityNoteResDto {
  @ApiProperty({ example: "UUID" })
  id: string;

  @ApiProperty({ example: "title" })
  title: string;

  @ApiProperty({ example: "title" })
  description: string;

  @ApiProperty({ example: "[]" })
  content: Prisma.JsonValue;

  @ApiProperty({ example: "UUID" })
  ownerId: string

  @ApiProperty({ type: () => CommunityNoteAuthorDto })
  owner: CommunityNoteAuthorDto

  @ApiProperty({ type: () => CommunityNoteRoomOwnerDto })
  room: CommunityNoteRoomOwnerDto

  @ApiProperty({example: true})
  canDelete: boolean;

  @ApiProperty({example: true})
  canEdit: boolean;

  @ApiProperty({ example: "2026-11-01T20:00:00.000Z" })
  createdAt: Date;
}

export class SearchCommunityNoteResDto {
  @ApiProperty({ type: [CommunityNoteResDto] })
  data: CommunityNoteResDto[]

  @ApiProperty({ example: 10 })
  total: Number
}