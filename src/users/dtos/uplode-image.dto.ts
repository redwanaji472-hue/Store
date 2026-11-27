import { ApiProperty } from "@nestjs/swagger";


  

export class UplodImageDto {
    @ApiProperty({
       type:"string",
       format :"binary",
       required:true,
     //  name:"file"

    }) 
     file : any;
}