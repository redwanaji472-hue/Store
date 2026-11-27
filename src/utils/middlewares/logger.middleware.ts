import { NestMiddleware } from "@nestjs/common";
import { Request , Response , NextFunction } from "express";
import { hostname } from "os";


export class LoggerMiddelware implements NestMiddleware {
    use(req: Request, res: Response, next: NextFunction ){
        console.log({
            hostname : req.hostname,
            header : req.headers,
        })
        next()
    }

}