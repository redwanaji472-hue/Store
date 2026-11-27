import { BadRequestException, Inject, Injectable,NotFoundException,Header } from "@nestjs/common";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { User } from "./user.entity";
import { RegisterDto } from "./dtos/register.dto";

import { LoginDto } from "./dtos/login.dto";
import {JWTPayloadType ,accessToken } from '../utils/types';
import { UpdateUserDto } from "./dtos/UpdateUser.dto";
import { UserTye } from "../utils/enum";
import { AuthService } from "./auth.service";
import {join} from 'path'
import { unlinkSync } from "fs";
import { ResetPassWordDto } from "./dtos/reset-password.dto";
@Injectable()
export class UserService {

       constructor(  
        @InjectRepository(User)
        private readonly UserRepostry:Repository <User>,
        private readonly authService : AuthService
    ) {}
      /**
       * Create new User
       * @param RegisterDto -  data from crating new user
       * @returns Jwt (access token)
       */
    public async registerUser(registerDto:RegisterDto){ 
            return this.authService.registerUser(registerDto)
    }


    /**
     * Log In User
     * @param loginDto - data from  log in to user account
     * @returns Jwt (access token)
     */
    public async loginUser(loginDto:LoginDto){
        return this.authService.loginUser(loginDto)

    }

/**
 * Get current user (logged in user)
 * @param id id of the logged in user
 * @returns the user from the database
 */
    public async GetCurrentUser(id : number):Promise<User>{ 
        
        const user = await this.UserRepostry.findOne({where:{id}});
        if(!user) throw new NotFoundException('User is not Found');
        return user;
    }

    /**
     * retrieve all users from the database
     * @returns collaction of all users in the database
     */ 
    public async getAll() : Promise<{users: User[]}>{
        const users = await this.UserRepostry.find();
        return {users};
    }
    /**
     * 
     * @param id id of the logged in user
     * @param UpdateUser the data of input user
     * @returns new data of user
     */
    public async update(id:number,UpdateUser:UpdateUserDto){
        const {username,password} = UpdateUser;

        const user = await this.UserRepostry.findOne({where:{id}})
        if(!user)return false;
        user.username  = username ?? user?.username
        if(password){
             user.password =await this.authService.hashPassword(password);
        }

        return this.UserRepostry.save(user)

    }
    

    public async delete(userId:number,jwtpalod:JWTPayloadType){
        const user = await this.GetCurrentUser(userId)
        if(user.id === jwtpalod.id || jwtpalod.userType === UserTye.ADMIN){
            await this.UserRepostry.remove(user)
            return {message :
                "user has been delete"
            }

        }
        throw new BadRequestException("you not allowed ")
    }

    /**
     * Set image profile for a user
     * @param userId id for user
     * @param newImageProfile image set profile
     * @returns set image profile
     */

    public async setImageProfile(userId:number,newImageProfile:string){
        const user = await this.GetCurrentUser(userId)
        if(user.imageProfile === null){
             user.imageProfile = newImageProfile;

        }else{
            await this.removeImageProfile(userId)
           user.imageProfile = newImageProfile;
        }
       
        return this.UserRepostry.save(user)
    }
 
    public async removeImageProfile(userId:number){
        const user = await this.GetCurrentUser(userId)
        if(!user.imageProfile){
            throw new BadRequestException("user has no image profile")
        }
        const imagePath = join(process.cwd(),`images/user-profile/${user.imageProfile}`)
        unlinkSync(imagePath)
        user.imageProfile = null;
        return this.UserRepostry.save(user)
    }
        /**
         * Verify user's email address
         * @param userId User ID
         * @param verificationToken Verification token from URL
         * @returns Success message
         */
    public async verifyEmail(userId : number ,  verificationToken :string){
        const user = await this.GetCurrentUser(userId)
        if (user.verificationToken == null)
            throw new BadRequestException("this is no verify token")
        if(user.verificationToken !== verificationToken )
            throw new BadRequestException("invaled Token")

        user.isAccountVerified = true
        user.verificationToken = null
        await this.UserRepostry.save(user)
    return {messge : "Your email has been verified successfully, please log in to your account."}
    }


    public async sendResetPassWordLink(email:string){
        return this.authService.sendResetPassWordLink(email)
    }

    public async getResetPassWordLink(userId : number , resetPasswordToken : string){
        return this.authService.getResetPassWordLink(userId,resetPasswordToken)
    }
    public async resetPassWord(dto : ResetPassWordDto){
        return this.authService.resetPassWord(dto)
    }
}


