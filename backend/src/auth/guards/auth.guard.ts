import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { Reflector } from "@nestjs/core";
import { IS_PUBLIC } from "../decorator/public.decorator.js";
import { IS_ADMIN } from "../decorator/admin.decorator.js";
import { UsersService } from "../../users/users.service.js";
import { Role } from "../../generated/prisma/enums.js";
import { ErrorCode, JwtPayload } from "../../common/types.js";
import { IS_OWNER } from "../decorator/owner.decorator.js";
import { Socket } from "socket.io";
import { WsException } from "@nestjs/websockets";
import { parseCookie } from "cookie";

@Injectable()
export class AuthGuard implements CanActivate {
	constructor(
		private readonly configService: ConfigService,
		private readonly jwtService: JwtService,
		private readonly userService: UsersService,
		private readonly reflactor: Reflector
	) { }


	async canActivate(context: ExecutionContext): Promise<boolean> {

		const isPublic = this.reflactor.getAllAndOverride(
			IS_PUBLIC,
			[context.getHandler(), context.getClass()]
		);

		if (isPublic)
			return true;

		const isWs = context.getType() === "ws";

		const client = isWs
			? context.switchToWs().getClient<Socket>()
			: undefined;

		const request = !isWs
			? context.switchToHttp().getRequest()
			: undefined;

		let token: string | undefined;

		if (client) {
			const cookies = parseCookie(
				client.handshake.headers.cookie ?? ""
			);

			token = cookies["token"];
		}
		else {
			const [type, value] =
				request.headers.authorization?.split(" ") ?? [];

			if (type === "Bearer")
				token = value;
		}

		if (!token) {
			throw isWs
				? new WsException("Missing token")
				: new UnauthorizedException({
					code: ErrorCode.INVALID_TOKEN,
					message: "Missing token"
				});
		}

		let payload: JwtPayload;

		const secret =
			this.configService.getOrThrow<string>("JWT_SECRET");

		try {
			payload = await this.jwtService.verifyAsync<JwtPayload>(
				token,
				{ secret }
			);
		}
		catch (error) {
			throw isWs
				? new WsException("Invalid token")
				: new UnauthorizedException({
					code: ErrorCode.INVALID_TOKEN,
					message: "Invalid token"
				});
		}

		const user = await this.userService.findByIdToAuth(
			payload.id
		);

		if (!user) {
			throw isWs
				? new WsException("Account no longer exists")
				: new UnauthorizedException({
					code: ErrorCode.INVALID_TOKEN,
					message: "Account no longer exists"
				});
		}

		if (user.isBlocked) {
			throw isWs
				? new WsException("Your account is blocked")
				: new ForbiddenException({
					code: ErrorCode.ACCOUNT_BLOCKED,
					message: "Your account is blocked"
				});
		}

		const isOwner = this.reflactor.getAllAndOverride(
			IS_OWNER,
			[context.getHandler(), context.getClass()]
		);

		const isAdmin = this.reflactor.getAllAndOverride(
			IS_ADMIN,
			[context.getHandler(), context.getClass()]
		);

		if (
			(isOwner && user.role !== Role.OWNER) ||
			(isAdmin && user.role !== Role.ADMIN &&
						user.role !== Role.OWNER)
		) {
			throw isWs
				? new WsException("Access denied")
				: new ForbiddenException("Access denied");
		}

		if (client) {
			client.data.userId = payload.id;
			client.data.role = user.role;
		}
		else {
			request.user = { ...payload, role: user.role };
		}

		return true;
	}
}