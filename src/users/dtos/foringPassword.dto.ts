import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty,  IsString, MaxLength, MinLength } from "class-validator";



export class ForingPasswordDto{

    @IsEmail()
    @MaxLength(250)
    @IsNotEmpty()
    @ApiProperty()
    email:string;


   
}