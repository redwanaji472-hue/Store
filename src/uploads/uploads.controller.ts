import { BadRequestException, Controller, Get, Param, Post,  Res, UploadedFile, UploadedFiles, UseInterceptors } from "@nestjs/common";
import { FileInterceptor, FilesInterceptor } from "@nestjs/platform-express";
import { diskStorage } from "multer";
//import {Express} from "express";
import express from 'express';
@Controller('api/uploads')
export class UploadsController {

 
    @Post()
    @UseInterceptors(FileInterceptor('file'))
    public async UploadFile(@UploadedFile() file: Express.Multer.File
    ){
        if(!file){
            throw new BadRequestException('File is required');
        }
        console.log("File uploaded:", {file});
        return {message :"File Uploaded Successfully"}
    }
    @Post('multi-file')
    @UseInterceptors(FilesInterceptor('files'))
    public async UploadMultiFile(@UploadedFiles() files: Array<Express.Multer.File>
    ){
        if(!files || files.length === 0){
            throw new BadRequestException('At least one file is required');
        }
        console.log("Files uploaded:", {files});
        return {message :"Files Uploaded Successfully"}
    }

    @Get(':imageName')
    public  GetUploadedimage(@Param('imageName') imageName: string , @Res() res:express.Response){
        return res.sendFile(imageName, { root: './images' });
    }
    
}



