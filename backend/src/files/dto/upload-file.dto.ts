import { Type } from "class-transformer";
import {
    IsString,
    Min,
    MinLength,
    IsOptional,
    IsInt,
    MaxLength,
    Max

} from "class-validator";

export class UploadFileDto {

    @IsString()
    @MinLength(2)
    @IsOptional()
    @MaxLength(500)
    description?: string;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(2147483647)
    categoryId?: number
}
