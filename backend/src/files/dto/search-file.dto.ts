import { Type } from "class-transformer";
import {
    IsIn,
    IsInt,
    IsOptional,
    IsString,
    Max,
    MaxLength,
    Min
} from "class-validator";


export class SearchFileDto {

    @IsOptional()
    @IsString()
    @MaxLength(255)
    q?: string

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(1_000_000)
    page: number = 1


    @IsOptional()
    @IsIn(['size', 'uploadedAt'])
    sortBy: 'size' | 'uploadedAt' = 'uploadedAt'

    @IsOptional()
    @IsIn(['asc', 'desc'])
    order: 'asc' | 'desc' = 'desc'

    @IsOptional()
    @IsIn([
        '.pdf', '.png', '.jpg', '.jpeg', '.webp',
        '.mp4', '.webm',
        '.txt', '.md', '.cpp', '.hpp', '.ts', '.js', '.py'
    ])
    extension?: string

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(2147483647)
    categoryId?: number
}
