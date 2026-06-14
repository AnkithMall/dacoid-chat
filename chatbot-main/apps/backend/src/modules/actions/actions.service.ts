import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateActionDto } from './dto/create-action.dto';
import { UpdateActionDto } from './dto/update-action.dto';
import { Action } from './entities/action.entity';
import { OpenAI } from 'openai';

@Injectable()
export class ActionsService {
  private openai: OpenAI;
  constructor(
    @InjectModel('Action') private readonly actionModel: Model<Action>,
  ) {
    // Initialize OpenAI API with your key
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  async create(asst_id: string, createActionDto: CreateActionDto) {
    const timestamp = new Date().toISOString().replace(/[:.-]/g, '');
    // console.log('Timestamp:', timestamp);
    const actionType = createActionDto.action_type.replace(/[^a-zA-Z0-9-]/g, '-');
    // console.log('Action Type:', actionType);
    const toolName = `action_${actionType}_${timestamp}`.replace(/[^a-zA-Z0-9_-]/g, '-');
    // console.log("tool => ", toolName);
    // Call the OpenAI API with the tool name and action details
    //await this.openai.callToolFunction(toolName, createActionDto);
    // Save the action to MongoDB
    const asst = await this.openai.beta.assistants.retrieve(asst_id);
    await this.openai.beta.assistants.update(asst_id, { tools: [...asst.tools, { type:"function", function:{name:toolName,description:createActionDto.trigger}}] });
    const action = new this.actionModel({
      toolId: toolName,
      asst_id,
      label: createActionDto.label,
      action_type: createActionDto.action_type,
      trigger: createActionDto.trigger,
      fields: createActionDto.fields,
    });
    // console.log("action => ", action);
    return action.save();
  }

  async findByToolId(toolId: string) {
    // Fetch the action from MongoDB based on the toolId
    const action = await this.actionModel.findOne({ toolId }).exec();
    if (!action) {
      throw new Error(`Action with toolId ${toolId} not found`);
    }
    return action;
  }
  async findByAsstId(asst_id: string) {
    // Fetch the action from MongoDB based on the toolId
    const actions = await this.actionModel.find({ asst_id }).exec();
    if (!actions) {
      throw new Error(`Action with AsstId ${asst_id} not found`);
    }
    return actions;
  }

  async update(id: string, updateActionDto: UpdateActionDto) {
    
    const action = await this.actionModel.findByIdAndUpdate(id, updateActionDto, { new: true });
    if (!action) {
        throw new Error(`Action with id ${id} not found`);
    }
    const asst_id = action.asst_id ;
    const asst = await this.openai.beta.assistants.retrieve(asst_id);
    const updatedToolList = asst.tools.filter(tool => { 
      if(tool.type === "function" && tool.function.name === action.toolId){
        
        return updateActionDto;
      }else{
        return tool
      }
    });
    await this.openai.beta.assistants.update(asst_id, { tools: [...updatedToolList] });
    return action;
    //return await this.actionModel.findByIdAndUpdate(id, updateActionDto, { new: true });
  }

  async remove(id: string) {
    const action =  await this.actionModel.findOne({ _id: id }).exec();
    const asst = await this.openai.beta.assistants.retrieve(action.asst_id);
    const updatedToolList = asst.tools.filter(tool => tool.type === "function" && tool.function.name !== action.toolId);
    this.openai.beta.assistants.update(asst.id, { tools: updatedToolList });
    return await this.actionModel.findByIdAndDelete(id);
  }

}
