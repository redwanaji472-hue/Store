import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsNumber, IsString, Length, Min } from "class-validator"

export class UpdateProdect{
        @IsString()
       @IsOptional()
       @Length(2,150)
       @ApiPropertyOptional({description:"this is title of prodect"})
       title?:string
       
        @IsString()
        @IsOptional()
        @Length(2,250)
        @ApiPropertyOptional({description:"this is description of prodect"})
        description ?: string;
       

       @IsNumber()
       @IsOptional()
       @Min(0)
       @ApiPropertyOptional({description:"this is price of prodect"})
       price?:number
}