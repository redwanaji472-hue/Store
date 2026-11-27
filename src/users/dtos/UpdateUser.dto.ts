import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty, IsOptional, IsString, Length, MaxLength, MinLength } from "class-validator";



export class UpdateUserDto{


    @IsString()
    @MinLength(6)
    @IsNotEmpty()
    @IsOptional()
    @ApiPropertyOptional()
    password:string;

    @IsOptional()
    @Length(2,150)
    @IsString()
    @ApiPropertyOptional()
    username:string;
}