import { Transform } from "class-transformer";
import { IsString, Length, ValidateIf } from "class-validator";


export class UpdateCategoryDto {

    @IsString()
    @Length(2, 64)
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @ValidateIf((_, value) => value !== undefined)
    name? : string
}