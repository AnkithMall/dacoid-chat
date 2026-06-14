import { Module } from '@nestjs/common';
import { ActionsService } from './actions.service';
import { ActionsController } from './actions.controller';
import { Action, ActionSchema } from './entities/action.entity';
import { MongooseModule } from '@nestjs/mongoose';
@Module({
  imports: [MongooseModule.forFeature([{ name: Action.name, schema: ActionSchema }])],
  controllers: [ActionsController],
  providers: [ActionsService],
})
export class ActionsModule {}
