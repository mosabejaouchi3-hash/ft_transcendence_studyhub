import { IsNotEmpty, IsString, Length } from "class-validator";
import { Transform } from "class-transformer";

export class CreateCategoryDto {
    
    @IsNotEmpty()
    @IsString()
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value
    )
    @Length(2, 64)
    name: string
}
