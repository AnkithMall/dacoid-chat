import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ActionsService } from './actions.service';
import { CreateActionDto } from './dto/create-action.dto';
import { UpdateActionDto } from './dto/update-action.dto';

@Controller('actions')
export class ActionsController {
  constructor(private readonly actionsService: ActionsService) {}

  

  @Post('create-action/:asst_id')
  createAction(@Param('asst_id') asst_id: string, @Body() createActionDto: CreateActionDto) {
    return this.actionsService.create(asst_id, createActionDto);
  }

  @Get('find-by-toolId/:toolId')
  async findByToolId(@Param('toolId') toolId: string) {
    try {
      const action = await this.actionsService.findByToolId(toolId);
      return action;
    } catch (error) {
      throw new Error(`Error fetching action: ${error.message}`);
    }
  }

  @Get('find-by-asst/:asst_id')
  async findByAsstId(@Param('asst_id') asst_id: string) {
    try {
      const actions = await this.actionsService.findByAsstId(asst_id);
      return actions;
    } catch (error) {
      throw new Error(`Error fetching action: ${error.message}`);
    }
  }

  @Patch('update-action/:id')
  updateAction(@Param('id') id: string, @Body() updateActionDto: UpdateActionDto) {
    return this.actionsService.update(id, updateActionDto);
  }

  @Delete('delete-action/:id')
  removeAction(@Param('id') id: string) {
    return this.actionsService.remove(id);
  }

}
