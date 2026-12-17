import { ApiProperty } from "@nestjs/swagger"

export class WeekDayDto {
  @ApiProperty()
  day: string;

  @ApiProperty()
  hours: number;
}

export class DashboardDto {
	@ApiProperty({ type: [WeekDayDto] })
	week: WeekDayDto[]

	@ApiProperty()
	studying: number

	@ApiProperty()
	reminding: number

	@ApiProperty()
	totalHours: number

	@ApiProperty()
	files: number

	@ApiProperty()
	friends: number
	
	@ApiProperty()
	rooms: number
}