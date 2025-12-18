import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS for frontend (allowing all for this demo)
  app.enableCors();

  await app.listen(3000);
}
bootstrap();
