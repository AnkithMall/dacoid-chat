// src/logs/logs.service.ts
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Log } from './entities/log.entity';
import { CreateLogDto } from './dto/create-log.dto';
import { UpdateLogDto } from './dto/update-log.dto';

@Injectable()
export class LogsService {
  private logQueue: Partial<Log>[] = []; // In-memory queue
  private isProcessing: boolean = false; // Prevent multiple processors running

  // New asynchronous queue method
  async queueLog(createLogDto: CreateLogDto): Promise<void> {
    this.logQueue.push({
      ...createLogDto
    });
  }

  // Process the queue asynchronously
  private async startProcessing() {
    if (this.isProcessing) return;
    this.isProcessing = true;

    const processNext = async () => {
      while (this.logQueue.length > 0) {
        const logData = this.logQueue.shift(); // Take the first log
        try {
          const log = new this.logModel({
            message: logData.message,
            src: logData.src,
            thread_id: logData.thread_id,
            asst_id: logData.asst_id,
            level: logData.level || 'info',
            stack: logData.stack,
          });
          await log.save();
          // Optional: Log to console for debugging
          // console.log(`Log written: ${logData.message}`);
        } catch (error) {
          console.error(`Failed to write log: ${error.message}`);
          // Re-queue for retry (optional)
          this.logQueue.push(logData);
          await new Promise(resolve => setTimeout(resolve, 1000)); // Delay retry by 1s
          break; // Exit loop to avoid infinite retries in one cycle
        }
      }
      this.isProcessing = false;
    };

    setImmediate(async () => {
      await processNext();
      if (this.logQueue.length > 0) this.startProcessing(); // Restart if more logs
    });
  }

  constructor(@InjectModel(Log.name) private logModel: Model<Log>) {
    this.startProcessing();
  }

  async create(createLogDto: CreateLogDto): Promise<Log> {
    //await new Promise((resolve) => setTimeout(resolve, 50000));
    const log = new this.logModel({
      message: createLogDto.message,
      src: createLogDto.src,
      thread_id: createLogDto.thread_id,
      asst_id: createLogDto.asst_id,
      level: createLogDto.level || 'info', // Default to 'info' if not provided
      stack: createLogDto.stack,
    });
    return log.save();
  }

  async findAll(): Promise<Log[]> {
    return this.logModel.find().exec();
  }

  async findOne(id: string): Promise<Log> {
    return this.logModel.findById(id).exec(); // Use string ID for MongoDB
  }

  async update(id: string, updateLogDto: UpdateLogDto): Promise<Log> {
    return this.logModel
      .findByIdAndUpdate(id, updateLogDto, { new: true }) // Return updated document
      .exec();
  }

  async remove(id: string): Promise<Log> {
    return this.logModel.findByIdAndDelete(id).exec();
  }

  

}