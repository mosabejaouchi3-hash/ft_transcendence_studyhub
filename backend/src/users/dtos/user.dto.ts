import { ApiProperty, ApiPropertyOptional, IntersectionType, PartialType } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import { IsBoolean, IsEmail, IsOptional, IsString, MaxLength, MinLength, IsEnum, Matches, IsUUID, IsInt, Min, Max } from "class-validator";
import { Role } from "../../generated/prisma/enums.js";

export class NormalPasswordDto {
  @ApiProperty({ example: "123456a" })
  @IsString({ message: "Password must be string" })
  @MinLength(6, { message: "Password must be longer than or equal to 6 characters" })
  @MaxLength(64, { message: "Password must be less than or equal to 64 characters" })
  password: string;
}

export class StrictPasswordDto {
  @ApiProperty({ example: "123456a" })
  @IsString()
  @MinLength(6)
  @MaxLength(64)
  @Matches(/[a-zA-Z]/, {
    message: "Password must contain at least one letter.",
  })
  @Matches(/[0-9]/, {
    message: "Password must contain at least one number.",
  })
  password: string;
}

export class UserDto {
  @ApiProperty({ example: "ahmed rasta" })
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  fullname: string;

  @ApiProperty({ example: "rasta2000" })
  @Transform(({ value }) => (typeof value === "string" ? value.trim().toLowerCase() : value))
  @IsString()
  @MinLength(3)
  @MaxLength(50)
  @Matches(/^[a-z0-9_]+$/, {
    message: "Username can only contain lowercase letters, numbers and underscores.",
  })
  username: string;

  @ApiProperty({ example: "rasta@gmail.com" })
  @Transform(({ value }) => (typeof value === "string" ? value.trim().toLowerCase() : value))
  @IsEmail()
  @MaxLength(254)
  email: string;
}

export class CreateUserDto extends IntersectionType(UserDto, PartialType(NormalPasswordDto)) {
  @ApiProperty({ example: "4cfe6748-248c-49d5-817e-7ce3df8f00f7" })
  @IsString()
  @IsOptional()
  googleId?: string
}

export class UpdateUserDto extends PartialType(UserDto) {
  @ApiPropertyOptional({ example: "i am new here" })
  @IsString()
  @IsOptional()
  @MinLength(1)
  @MaxLength(254)
  bio?: string;
}

export class UpdateStateDto {
  @ApiProperty({ example: false })
  @IsBoolean()
  isBlocked: boolean;
}

export class UpdateRoleDto {
  @ApiProperty({ example: Role.USER })
  @IsEnum({ USER: Role.USER, ADMIN: Role.ADMIN })
  role: Role;
}

export class UpdatePasswordDto extends NormalPasswordDto {
  @ApiProperty({ example: "123456a" })
  @IsString({ message: "new password must be string" })
  @MinLength(6, { message: "new password must be longer than or equal to 6 characters" })
  @MaxLength(64, { message: "new password must be less than or equal to 64 characters" })
  @Matches(/[a-zA-Z]/, {
    message: "new password must contain at least one letter.",
  })
  @Matches(/[0-9]/, {
    message: "new password must contain at least one number.",
  })
  newPassword: string;
}

export class PaginationDto {
  @ApiPropertyOptional({ example: "ahmed200" })
  @Transform(({ value }) => (typeof value === "string" ? value.trim().toLowerCase() : value))
  @IsOptional()
  @IsString()
  username: string;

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