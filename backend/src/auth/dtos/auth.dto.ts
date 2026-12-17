import { ApiProperty, IntersectionType, PickType } from "@nestjs/swagger";
import { IsString, Matches, MaxLength, MinLength } from "class-validator";
import { NormalPasswordDto, UserDto } from "../../users/dtos/user.dto.js";

export class RegisterDto extends UserDto {
  @ApiProperty({example: "123456a"})
  @IsString()
  @MinLength(6)
  @MaxLength(64)
  @Matches(/[a-zA-Z]/, {
    message: "Password must contain a letter.",
  })
  @Matches(/[0-9]/, {
    message: "Password must contain a number.",
  })
  password: string;
}

export class LoginDto extends IntersectionType( PickType(UserDto, ["email"] as const), NormalPasswordDto) {}