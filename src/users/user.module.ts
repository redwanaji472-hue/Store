
import { BadRequestException, Module,forwardRef } from "@nestjs/common";
import { UserController } from "./user.controller";
import { UserService } from "./user.service";
import { ReviewModule } from "../reviews/review.module";
import { TypeOrmModule } from "@nestjs/typeorm";
import { User } from "./user.entity";
import { JwtModule, JwtSignOptions } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { AuthService } from "./auth.service";
import { MulterModule } from "@nestjs/platform-express";
import { diskStorage } from "multer";
import { MailModule } from "../mail/mail.module";



@Module({
    
    imports : [MailModule,TypeOrmModule.forFeature([User]),
    JwtModule.registerAsync({
        inject:[ConfigService],
        useFactory:(configService:ConfigService)=>{
            return {
                global:true,
                secret:configService.get<string>('JWT_SECRET'),
                signOptions:{
                    expiresIn:configService.get<JwtSignOptions["expiresIn"]>('JWT_ACCESS_TOKEN_EXPIRATION_TIME')
                }
            }
        }
    }),
    MulterModule.register({
            storage:diskStorage({
                destination: './images/user-profile',
                filename: (req, file, cb) => {
                    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
                    const fileName = `${uniqueSuffix}-${file.originalname}`;
                    cb(null, fileName);
                }
            }
        ),
                fileFilter: (req, file, cb) => {
                if(file.mimetype.startsWith('image')){
                    cb(null, true);
    
                } else {
                    cb(new BadRequestException('Only image files are allowed'), false);
                }
            },
            limits:{fileSize  : 1024 * 1024 * 5 } // 5MB limit
        })
],
    controllers : [UserController],
    providers : [UserService,AuthService],
    exports : [UserService],

})
export class UserModule {}