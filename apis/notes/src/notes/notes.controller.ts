import { Controller, Body, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { NotesService } from './notes.service.js';
import { createNoteSchema, type CreateNoteDto } from './dto/create-note.dto.js';
import { updateNoteSchema, type UpdateNoteDto } from './dto/update-note.dto.js';


@Controller('notes')
export class NotesController {
  constructor(private readonly notes: NotesService) { }

  @Post()
  create(@Body({schema: createNoteSchema}) dto: CreateNoteDto) {
    return this.notes.create(dto);
  }

  @Get()
  findAll() {
    return this.notes.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.notes.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body({ schema: updateNoteSchema }) dto: UpdateNoteDto) {
    return this.notes.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.notes.remove(id);
  }
}
