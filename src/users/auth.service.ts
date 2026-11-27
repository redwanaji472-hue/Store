import { BadRequestException, Injectable, RequestTimeoutException } from "@nestjs/common";
import { Repository } from "typeorm";
import { User } from "./user.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { JwtService } from "@nestjs/jwt";
import { LoginDto } from "./dtos/login.dto";
import { accessToken, JWTPayloadType } from "../utils/types";
import { RegisterDto } from "./dtos/register.dto";
 import * as bcrypt from 'bcryptjs';
import { MailService } from "../mail/mail.service";
import { randomBytes } from "crypto";
import { ConfigService } from "@nestjs/config";
import { ResetPassWordDto } from "./dtos/reset-password.dto";
@Injectable()
export class AuthService{
    constructor (
        @InjectRepository(User)
        private readonly UserRepostry : Repository<User>,
        private readonly jwtSerivce:JwtService,
        private readonly mailService: MailService,
        private readonly Config : ConfigService
    ){}
     /**
           * Create new User
           * @param RegisterDto -  data from crating new user
           * @returns Jwt (access token)
           */
        public async registerUser(registerDto:RegisterDto){ 
            const {email,password,username}= registerDto;
            const User = await this.UserRepostry.findOne({where:{email}})
            if(User){
                throw new BadRequestException("user alrady exist")
            }
          
           const  hashPasswod =await this.hashPassword(password)
    
           let newUser = await this.UserRepostry.create({
            email,
            username,
            password:hashPasswod,
            verificationToken : randomBytes(32).toString('hex')
           })


           newUser = await this.UserRepostry.save(newUser)

           const link = this.generateLink(newUser.id, newUser.verificationToken!)
            await this.mailService.sendVervifyEmail(email,link)
          
           return {messge : "Account created successfully! We've sent a verification link to your email."};
        }
    
    
        /**
         * Log In User
         * @param loginDto - data from  log in to user account
         * @returns Jwt (access token)
         */
        public async loginUser(loginDto:LoginDto){
            const {email , password}=loginDto;
            const user = await this.UserRepostry.findOne({where:{email}})
            if(!user)throw new BadRequestException("invaled email or password")
            
            const isPassWordMatch = await bcrypt.compare(password,user.password)
            if(!isPassWordMatch)throw new BadRequestException("invaled email or password")
            if(!user.isAccountVerified){
               let verificationToken =  user.verificationToken

               if(!verificationToken){
                user.verificationToken = randomBytes(32).toString('hex')
                const result = await this.UserRepostry.save(user)
                verificationToken = result.verificationToken
               }
               const link = this.generateLink(user.id,verificationToken!)
                await this.mailService.sendVervifyEmail(email,link)
          
           return {messge : "Your account is not verified. We've sent a new verification link to your email."};


            }
            const access_token = await this.GenerateJWT({id:user.id,userType:user.userType})
           return {access_token};
    
        }
       
        /** Sends a password reset link to the user's email if found. 
          @param email User email.
         @returns Success message. 
        */
        public async sendResetPassWordLink(email :string){
            const user = await this.UserRepostry.findOne({where:{email}})
            if(!user)
                throw new BadRequestException("Invalid email address")
            user.resetPassWordToken = randomBytes(32).toString('hex')
            const result = await this.UserRepostry.save(user)
            const resetPassWordLink = `${this.Config.get<string>("CLEINT_DOMIN")}/api/users/reset-password/${user?.id}/${result.resetPassWordToken}`
            await this.mailService.sendResetPasswordLink(email,resetPassWordLink)
            return { message: "Password reset link has been sent to your email." };
        }

        /** Validates the user's password reset token.
         @param userId - User ID.
         @param resetPassWordToken - Reset token.
         @returns Validity message. 
         */
        public async getResetPassWordLink(userId : number , resetPassWordToken : string){
            const user = await this.UserRepostry.findOne({where:{id:userId}})
             if(!user)
                throw new BadRequestException("Invalid link")

             if(user.resetPassWordToken === null || user.resetPassWordToken!==resetPassWordToken)
                 throw new BadRequestException("Invalid link")

             return {messge : "Invalid link"}
        }

        /** Resets the user's password using a valid token.
         @param dto - Reset password DTO containing new password and token.
        @returns Success message. 
        */
        public async resetPassWord(dto : ResetPassWordDto){
            const { newpassword ,userId , resetPassWordToken}=dto
           const user = await this.UserRepostry.findOne({where:{id:userId}})
             if(!user)
                throw new BadRequestException("Invalid link")

             if(user.resetPassWordToken === null || user.resetPassWordToken!==resetPassWordToken)
                 throw new BadRequestException("Invalid link")
            
             let hashPassword = await this.hashPassword(newpassword)
             user.password = hashPassword
             user.resetPassWordToken = null
             await this.UserRepostry.save(user)
             return {messge :"reset password secsassfly"}
            
        }

         /**
         * hashpassword for user 
         * @param password 
         * @returns hashPassword
         */
        public async hashPassword(password:string){
            const salt =await bcrypt.genSalt(10);
            const hashpasswod =await bcrypt.hash(password,salt);
            return hashpasswod;
        }


    private GenerateJWT(payload : JWTPayloadType):Promise<string>{
        return this.jwtSerivce.signAsync(payload)
   }
 private generateLink(userId:number , verificationToken:string){
    return `${this.Config.get<string>("DOMIN")}/api/users/verify-email/${userId}/${verificationToken}`
 }
}