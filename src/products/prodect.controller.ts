
import { Body, Controller, Get, Param, Post,NotFoundException, Put, Delete, ParseIntPipe } from "@nestjs/common";
import { CreateProdect } from "./dtos/create-product.dto";
import { UpdateProdect } from "./dtos/Update-prodect.dto";
import { ProductService } from "./product.service";
import { Roles } from "../users/decorators/auth-role.decorator"; 
import { UseGuards,Query } from "@nestjs/common";
import { JWTPayloadType } from "../utils/types";
import { AuthRoleGuard } from "../users/guard/authRole.guard";
import { UserTye } from "../utils/enum";
import { CurrentUser } from "../users/decorators/current-user.decorator";

import {ApiOperation, ApiQuery, ApiResponse, ApiSecurity } from "@nestjs/swagger"
@Controller('/api/products')
export class ProductController {
   

   constructor(private readonly productService :ProductService){}

    @Post()
    @ApiOperation({summary :"this is Create new Prodect "})
    @ApiResponse({status : 201 , description :"Create  Prodect"})
    @UseGuards(AuthRoleGuard)
    @Roles(UserTye.ADMIN)
    @ApiSecurity('bearer')
    CreateNewProdect(@Body() body:CreateProdect , @CurrentUser() paylody : JWTPayloadType){
       return this.productService.CreateProdect(body,paylody.id)
    }
     // ~//api/products  
    @Get()
    @ApiOperation({summary :"this is return of coloction of Prodects "})
    @ApiResponse({status : 200 , description :"return All Prodects"})
    @ApiQuery({
      name:'title',
      required : false,
      type:'string',
      example:'laptop',
      description : 'this is serch fore title Prodect'
    })
    @ApiQuery({
      name:'minPrice',
      required : false,
      type:'string',
      example:100,
      description : 'this is serch fore miumim Price'
    })
    @ApiQuery({
      name:'maxPrice',
      required : false,
      type:'string',
      example:200,
      description : 'this is serch fore maxmume Price'
    })
    public getAllProducts(
      @Query('title') title :string ,
      @Query('minPrice') minPrice : string,
      @Query('maxPrice') maxPrice : string
   ) {
       return this.productService.getAll(title,minPrice,maxPrice)
    } 

    @Get(':id')
    @ApiOperation({summary :"this is return of Sigle Prodect "})
    @ApiResponse({status : 200 , description :"return Sigle Prodect"})
    public getSingleProdect(@Param('id',ParseIntPipe) id:number){
        return this.productService.getOneBy(id)
    }

    @Put(':id')
    @ApiOperation({summary :"this is Update of Sigle Prodect "})
    @ApiResponse({status : 200 , description :"updated Sigle Prodect"})
    @ApiSecurity('bearer')
     @UseGuards(AuthRoleGuard)
    @Roles(UserTye.ADMIN)
    public UpdateProdect (@Param('id',ParseIntPipe) id :number , @Body() body:UpdateProdect){
      return this.productService.UpdateProdect(id,body)
    }

     @Delete(':id')
     @ApiOperation({summary :"this is Delete of Sigle Prodect "})
     @ApiResponse({status : 200 , description :"deleted Sigle Prodect"})
     @ApiSecurity('bearer')
     @UseGuards(AuthRoleGuard)
     @Roles(UserTye.ADMIN)
    public DeleteProdect (@Param('id',ParseIntPipe) id :number ){
       return this.productService.DeleteProdect(id)
    }
}