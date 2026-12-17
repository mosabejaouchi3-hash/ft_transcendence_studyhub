import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { ArrayNotEmpty, IsArray, IsBoolean, IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min, MinLength } from "class-validator";
import { Prisma } from "../../generated/prisma/client.js";
import { Transform, Type } from "class-transformer";

// export class CreateNoteDto {
//   @ApiProperty({ example: "[]" })
//   @IsJSON()
//   content: Prisma.InputJsonValue;

//   @ApiProperty({ example: "UUID" })
//   @IsUUID()
//   ownerId: string;

//   @ApiProperty({ example: "UUID" })
//   @IsUUID()
//   roomId: string;
// }

export class UpdateNoteDto {
  @ApiProperty({ example: "[]" })
  @IsArray()
  content: Prisma.InputJsonValue;
}

export class EditsPaginationDto {
  @ApiPropertyOptional({ example: "4cfe6748-248c-49d5-817e-7ce3df8f00f7" })
  @IsOptional()
  @IsUUID()
  cursor: string;

  @ApiPropertyOptional({ example: 10, minimum: 1, maximum: 50, default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit: number = 10;
}

// -------------------------------

export class CreateCommunityNoteDto {
  @ApiProperty({ example: 'Exam preparation tips' })
  @IsString()
  @MinLength(3)
  @MaxLength(50)
  title: string;

  @ApiProperty({ example: 'A quick summary of the study plan' })
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  description: string;

  @ApiProperty({ example: "[]" })
  @IsArray()
  @ArrayNotEmpty()
  content: Prisma.InputJsonValue;
}

export class SearchCommunityNoteDto {
  @IsOptional()
  @IsString()
  @MaxLength(50)
  q?: string

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10_000_000)
  page: number = 1

  @IsOptional()
  @Transform(({ value }) => {
    if (value === true || value === "true") return true;
    if (value === false || value === "false") return false;
    return value;
  })
  @IsBoolean()
  isMine: boolean = false;
}

export class UpdateCommunityNoteDto {
  @ApiPropertyOptional({ example: 'Exam preparation tips' })
  @IsString()
  @IsOptional()
  @MinLength(3)
  @MaxLength(50)
  title?: string;

  @ApiPropertyOptional({ example: 'A quick summary of the study plan' })
  @IsString()
  @IsOptional()
  @MinLength(3)
  @MaxLength(255)
  description?: string;

  @ApiPropertyOptional({ example: "[{...}]" })
  @IsArray()
  @ArrayNotEmpty()
  @IsOptional()
  content?: Prisma.InputJsonValue;
}