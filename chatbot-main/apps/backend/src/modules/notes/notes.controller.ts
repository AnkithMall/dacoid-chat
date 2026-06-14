import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { NotesService } from './notes.service';
import { AuthGuard } from '../auth/auth.guard';
import { UpdateNoteDto } from './dto/update.note.dto';

@Controller('notes')
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Post()
  @UseGuards(AuthGuard)
  async updateNote(@Body() updateNoteDto: UpdateNoteDto) {
    return this.notesService.updateNote(updateNoteDto);
  }

  @Get(':thread_id')
  @UseGuards(AuthGuard)
  async getNoteByThreadId(@Param('thread_id') thread_id: string) {
    return this.notesService.getNoteByThreadId(thread_id);
  }
}
