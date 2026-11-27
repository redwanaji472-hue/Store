import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards,Req, Put, Delete, Param, ParseIntPipe, UseInterceptors, BadRequestException, UploadedFile, Res } from "@nestjs/common";
import { UserService } from "./user.service";
import { RegisterDto } from "./dtos/register.dto";
import { LoginDto } from "./dtos/login.dto";
import { AuthGuard } from "./guard/auth.guard";
import { JWTPayloadType } from "../utils/types";
import { CurrentUser } from "./decorators/current-user.decorator";
import { Roles } from "./decorators/auth-role.decorator";
import { UserTye } from "../utils/enum";
import { AuthRoleGuard } from "./guard/authRole.guard";
import { UpdateUserDto } from "./dtos/UpdateUser.dto";
import { FileInterceptor } from "@nestjs/platform-express";
import  express  from "express";
import { ForingPasswordDto } from "./dtos/foringPassword.dto";
import { ResetPassWordDto } from "./dtos/reset-password.dto";
import { ApiOperation, ApiResponse, ApiSecurity, ApiConsumes , ApiBody } from "@nestjs/swagger";
import { UplodImageDto } from "./dtos/uplode-image.dto";


@Controller('/api/users')
export class UserController {
  constructor(
   private readonly UserService:UserService,
   //private readonly upload : UploadsController
  ) {}
    @ApiOperation({summary:"the crete new User"})
    @ApiResponse({status:201 , description :"the return a new User"})
    @Post("/auth/register")
    public register(@Body() body:RegisterDto){
        return this.UserService.registerUser(body)
    }
    @ApiOperation({summary:"the login User"})
    @ApiResponse({status:200 , description :"the return logged User"})
    @Post("/auth/login") // status 201 ❌
    @HttpCode(HttpStatus.OK)// status 200 ✔
    public Login(@Body() body:LoginDto){
        return this.UserService.loginUser(body)
    }
    @ApiOperation({summary:"the Current User for me"})
    @ApiResponse({status:200 , description :"the return me"})
    @ApiSecurity('bearer')
    @Get('current-user')
    @UseGuards(AuthGuard)
    public GetCurrentUser(@CurrentUser() payload:JWTPayloadType){
        return this.UserService.GetCurrentUser(payload.id);
    }
    // ~/api/users
    @Get()
    @ApiOperation({summary:"the Cloctoin of  User "})
    @ApiResponse({status:200 , description :"the return all User"})
    @ApiSecurity('bearer')
    @Roles(UserTye.ADMIN)
    @UseGuards(AuthRoleGuard)
    public GetAllUsers(){
        return this.UserService.getAll();
    }
    @Put()
    @ApiOperation({summary:"this update of  User "})
    @ApiResponse({status:200 , description :"the return updated User"})
    @ApiSecurity('bearer')
    @Roles(UserTye.ADMIN,UserTye.NORMAL_USER)
    @UseGuards(AuthRoleGuard)
    public UpdateUser(@CurrentUser() payload:JWTPayloadType , @Body() body:UpdateUserDto){
        return this.UserService.update(payload.id,body)
    }

    @Delete(':id')
    @ApiOperation({summary:"this Delete of  User "})
    @ApiResponse({status:200 , description :"the return deleted User"})
    @ApiSecurity('bearer')
    @Roles(UserTye.ADMIN,UserTye.NORMAL_USER)
    @UseGuards(AuthRoleGuard)
    public DeleteUser(@Param('id',ParseIntPipe)id:number ,@CurrentUser() payload:JWTPayloadType ){
        return this.UserService.delete(id,payload)
    }
    @Post('image/set-image-profile')
    @ApiOperation({summary:"this set iamge profile of  User "})
    @ApiResponse({status:200 , description :"the return set image profile of User"})
     @ApiConsumes("multipart/form-data")
    @ApiBody({
        type:UplodImageDto,description:"image profile"
    })
    @ApiSecurity('bearer')
    @UseGuards(AuthGuard)
    @UseInterceptors(FileInterceptor('file'))
    public async UploadProfileImage(@UploadedFile() file: Express.Multer.File, @CurrentUser() payload:JWTPayloadType){
        if(!file){
            throw new BadRequestException('File is required');
        }
        return this.UserService.setImageProfile(payload.id, file.filename);
    }

    @Delete('image/remove-image-profile')
    @ApiOperation({summary:"this remove  image profile of  User "})
    @ApiResponse({status:200 , description :"this return removed image of User"})
    @ApiSecurity('bearer')
    @UseGuards(AuthGuard)
    public async RemoveProfileImage(@CurrentUser() payload:JWTPayloadType){
        return this.UserService.removeImageProfile(payload.id);
    }

    @Get('image/:image')
    @ApiOperation({summary:"this Get  image profile of  User "})
    @ApiResponse({status:200 , description :"this return  image of User"})
    @ApiSecurity('bearer')
    @UseGuards(AuthGuard)
    public async GetImage(@Param('image') image:string , @Res() res:express.Response){
        return res.sendFile(image,{root:'images/user-profile'})
    }


    @Get('verify-email/:id/:verificationToken')
    @ApiOperation({summary:"this is verify Email   of  User "})
    @ApiResponse({status:200 , description :"this return send email to User"})
    public async verifyEmail(@Param('id') id :number , @Param('verificationToken') verificationToken:string){
        return this.UserService.verifyEmail(id,verificationToken)
    }
    @Post('forgot-password')
   
    @ApiOperation({summary:"this is foring password of  User "})
    @ApiResponse({status:201 , description :"this return url  to User"})
    @HttpCode(HttpStatus.OK)
    public async forgotpassword(@Body() body : ForingPasswordDto){
        return this.UserService.sendResetPassWordLink(body.email)
    }

    @Get('reset-password/:id/:resetPassWordToken')
    @ApiOperation({summary:"this is verfiy link password of  User "})
    @ApiResponse({status:200 , description :"this return true or fslse"})
    public async getResetPassword(@Param('id',ParseIntPipe) id:number , @Param('resetPassWordToken') resetPassWordToken : string){
        return this.UserService.getResetPassWordLink(id,resetPassWordToken)
    }

    @Post('reset-password')
    @ApiOperation({summary:"this is reset password of  User "})
    @ApiResponse({status:200 , description :"this return reset password of user"})
    public async resetPassword(@Body() body : ResetPassWordDto){
        return this.UserService.resetPassWord(body)
    }

}