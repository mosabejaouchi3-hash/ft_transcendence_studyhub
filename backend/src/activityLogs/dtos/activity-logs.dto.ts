import { ApiProperty } from "@nestjs/swagger";
import { Actions } from "../../generated/prisma/enums.js";

export class ActivityLogsDto {
	@ApiProperty()
	id: string

	@ApiProperty()
	action: Actions;

	@ApiProperty()
	message: string;

	@ApiProperty()
	createdAt: Date;
}