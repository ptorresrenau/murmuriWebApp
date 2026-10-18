import { Type } from "class-transformer"
import { IsOptional, IsPositive, Min } from "class-validator"

export class PaginationDto{
    @IsOptional()
    @IsPositive()
    @Type( ()=> Number) //enableImplicitConversions: true
    limit?: number      //(en el common module)


    @IsOptional()
    @Min(0)
    @Type( ()=> Number)
    offset?: number
}