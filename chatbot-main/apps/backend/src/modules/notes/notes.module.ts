import { Module } from '@nestjs/common';
import { NotesService } from './notes.service';
import { NotesController } from './notes.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { NoteSchema } from './entity/note.entity';
import { AuthModule } from '../auth/auth.module'; // Import the AuthModule

@Module({
  imports: [
    MongooseModule.forFeature([{ name: 'note', schema: NoteSchema }]),
    AuthModule, // Add AuthModule to imports
  ],
  providers: [NotesService],
  controllers: [NotesController],
})
export class NotesModule {}
