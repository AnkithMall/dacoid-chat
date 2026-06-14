import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CannedMessage } from './entities/canned-message.entity';
import { CreateCannedMessageDto } from './dto/create-canned-message.dto';

@Injectable()
export class CannedMessagesService {
  constructor(
    @InjectModel(CannedMessage.name) private cannedMessageModel: Model<CannedMessage>,
  ) {}

  async create(createDto: CreateCannedMessageDto): Promise<CannedMessage> {
    // Check if trigger text already exists for this account
    const existing = await this.cannedMessageModel.findOne({ 
      triggerText: createDto.triggerText,
      account: createDto.account 
    });
    if (existing) {
      throw new ConflictException('Trigger text already exists for this account');
    }

    const newMessage = new this.cannedMessageModel(createDto);
    return newMessage.save();
  }

  async findAll(account: string): Promise<CannedMessage[]> {
    return this.cannedMessageModel.find({ account }).sort({ createdAt: -1 });
  }

  async findOne(id: string, account: string): Promise<CannedMessage> {
    const message = await this.cannedMessageModel.findOne({ _id: id, account });
    if (!message) {
      throw new NotFoundException('Canned message not found');
    }
    return message;
  }

  async update(id: string, updateDto: CreateCannedMessageDto): Promise<CannedMessage> {
    // Check if new trigger text conflicts with existing ones
    const existing = await this.cannedMessageModel.findOne({
      triggerText: updateDto.triggerText,
      account: updateDto.account,
      _id: { $ne: id }
    });
    if (existing) {
      throw new ConflictException('Trigger text already exists for this account');
    }

    const message = await this.cannedMessageModel.findOneAndUpdate(
      { _id: id, account: updateDto.account },
      updateDto,
      { new: true }
    );
    if (!message) {
      throw new NotFoundException('Canned message not found');
    }
    return message;
  }

  async duplicate(id: string, account: string): Promise<CannedMessage> {
    const message = await this.findOne(id, account);
    const copyNumber = await this.cannedMessageModel.countDocuments({
      triggerText: new RegExp(`^${message.triggerText}_copy\\d*$`),
      account
    });

    const newTriggerText = `${message.triggerText}_copy${copyNumber > 0 ? copyNumber + 1 : ''}`;
    const duplicateMessage = new this.cannedMessageModel({
      triggerText: newTriggerText,
      message: message.message,
      account: message.account
    });

    return duplicateMessage.save();
  }

  async remove(id: string, account: string): Promise<void> {
    const result = await this.cannedMessageModel.deleteOne({ _id: id, account });
    if (result.deletedCount === 0) {
      throw new NotFoundException('Canned message not found');
    }
  }
}