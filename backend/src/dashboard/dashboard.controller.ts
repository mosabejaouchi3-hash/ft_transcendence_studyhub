import { Controller, Get } from "@nestjs/common";
import { DashboardService } from "./dashboard.service.js";
import { User } from "../auth/decorator/user.decorator.js";
import { ApiResponse } from "@nestjs/swagger";
import { DashboardDto } from "./dtos/dashboard.dto.js";

@Controller("dashboard")
export class DashboardController {
	constructor(private dashboard: DashboardService) { }

	@Get()
	@ApiResponse({ type: DashboardDto })
	getDashboard(@User("id") id: string) {
		return this.dashboard.getDashboard(id);
	}
}