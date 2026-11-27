import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import  { DocumentBuilder , SwaggerModule} from "@nestjs/swagger"
import helmet from 'helmet';
async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });
  app.useGlobalPipes(new ValidationPipe({
    whitelist:true,
    forbidNonWhitelisted:true
  }))
app.enableCors({
  origin: 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
});
 app.use(helmet())


  const swagger = new DocumentBuilder ()
  .setTitle("This is Store Project")
  .setDescription("this is the 4 module ")
  .addServer("http://localhost:5000/")
  .setTermsOfService("http://localhost:5000/Terms-Of-Service")
  .setLicense("MIL","https://www.google.com/")
  .setVersion("1.0")
  .addSecurity('bearer' , {type :"http" , scheme :"bearer"})
  .addBearerAuth()
  .build()
  const documentation  = SwaggerModule.createDocument(app,swagger)
    //http://localhost:5000/docs
  SwaggerModule.setup("docs",app,documentation)
  

  await app.listen(process.env.PORT ?? 5000);
}
void bootstrap();
