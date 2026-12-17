import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { Role } from "../../generated/prisma/enums.js";

export const User = createParamDecorator(
  (data: "id" | "role" | undefined, context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest<{ user: { id: string; role: Role } }>();
    const payload = request.user;
    return data ? payload[data] : payload;
  }
)