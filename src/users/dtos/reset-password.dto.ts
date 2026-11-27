import { ApiProperty } from "@nestjs/swagger";
import {  IsNotEmpty,  IsNumber,  IsString,  Min,  MinLength } from "class-validator";



export class ResetPassWordDto{


    @IsString()
    @MinLength(6)
    @IsNotEmpty()
    @ApiProperty()
    newpassword:string;

    @IsNumber()
    @IsNotEmpty()
    @Min(0)
    @ApiProperty()
    userId : number


   @IsString()
   @IsNotEmpty()
   @ApiProperty()
   resetPassWordToken : string
}