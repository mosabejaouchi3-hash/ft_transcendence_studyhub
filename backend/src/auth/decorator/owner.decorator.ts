import { SetMetadata } from "@nestjs/common";

export const IS_OWNER = "isOwner";
export const Owner = () => SetMetadata(IS_OWNER, true);
