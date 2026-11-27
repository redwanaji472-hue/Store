import { IsNotEmpty, IsNumber, IsString, Length, Min } from "class-validator"
import { ApiProperty } from "@nestjs/swagger";
export class CreateProdect{

    @IsString()
    @IsNotEmpty()
    @Length(2,150)
    @ApiProperty({description:"this is title of prodect"})
    title:string 

    @IsString()
    @IsNotEmpty()
    @Length(2,250)
    @ApiProperty({description:"this is description of prodect"})
    description : string;

    @IsNumber()
    @IsNotEmpty()
    @Min(0)
    @ApiProperty({description:"this is price of prodect"})
    price:number
}