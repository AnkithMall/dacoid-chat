import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Note } from './entity/note.entity';
import { Model } from 'mongoose';
import { UpdateNoteDto } from './dto/update.note.dto';

@Injectable()
export class NotesService {
  constructor(@InjectModel('note') private noteModel: Model<Note>) {}

  async updateNote(updateNoteDto: UpdateNoteDto) {
    return this.noteModel.updateOne(
      { thread_id: updateNoteDto.thread_id },
      updateNoteDto,
      { upsert: true }
    );
  }

  async getNoteByThreadId(thread_id: string) {
    return this.noteModel.findOne({ thread_id });
  }
}
