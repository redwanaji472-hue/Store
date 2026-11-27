import { BadRequestException, Module } from "@nestjs/common";
import { MulterModule } from "@nestjs/platform-express";
import { UploadsController } from "./uploads.controller";
import { diskStorage } from "multer";



@Module({
    controllers: [UploadsController],
    imports: [MulterModule.register({
        storage:diskStorage({
            destination: './images',
            filename: (req, file, cb) => {
                const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
                const fileName = `${uniqueSuffix}-${file.originalname}`;
                cb(null, fileName);
            }
        }),
        fileFilter: (req, file, cb) => {
            if(file.mimetype.startsWith('image')){
                cb(null, true);
            } else {
                cb(new BadRequestException('Only image files are allowed'), false);
            }
        },
        limits:{fileSize  : 1024 * 1024 * 5 } // 5MB limit

    })],
})
export class UploadsModule {}