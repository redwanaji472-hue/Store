import { Inject, Injectable, RequestTimeoutException } from "@nestjs/common";
import { User } from "../users/user.entity";
import { MailerService } from "@nestjs-modules/mailer";



@Injectable()
export class MailService {
    constructor(
        private readonly mailerService: MailerService,
    ){}
    /**
     * send email to user when they log in
     * @param email email of the user to send the email to
     * @returns void
     * @throws RequestTimeoutException if the email could not be sent
     */

    public async sendEmail(email : string ) {
        try{
            const tody = new Date();
            await this.mailerService.sendMail({
            to: email,
            from:`<no-reply@nestapp-toApprove-email>`,
            subject: 'Login Notification',
          template : 'logIn',
          context : {email,tody},
           
        });
        
        }catch(err){
            console.log(err)
            throw new RequestTimeoutException()
    }
}

    /**
    * Send verification email to the user
    * @param email User's email address
    * @param link Verification URL
    */
      public async sendVervifyEmail(email : string , link : string) {
        try{
            await this.mailerService.sendMail({
            to: email,
            from:`<no-reply@nestapp-toApprove-email>`,
            subject: 'Verify Email',
            template : 'VerifyEmail',
          context : {link},
           
        });
        
        }catch(err){
            console.log(err)
            throw new RequestTimeoutException()
    }
  }
     /**
 * Send reset password email to the user
 * @param email User's email address
 * @param resetPasswordLink Reset Password URL
 */
      public async sendResetPasswordLink(email : string , resetPasswordlink : string) {
        try{
            await this.mailerService.sendMail({
            to: email,
            from:`<no-reply@nestapp-toApprove-email>`,
            subject: 'Reset PassWord',
            template : 'reset-password',
          context : {resetPasswordlink},
           
        });
        
        }catch(err){
            console.log(err)
            throw new RequestTimeoutException()
    }
}
}