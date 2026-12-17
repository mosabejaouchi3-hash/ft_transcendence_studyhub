import { ApiProperty } from "@nestjs/swagger";

export class MessageResDto {
  @ApiProperty({ example: 'success' })
  message: string;
}