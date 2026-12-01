import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Note } from './note.entity.js';
import type { CreateNoteDto } from './dto/create-note.dto.js';
import type { UpdateNoteDto } from './dto/update-note.dto.js';

@Injectable()
export class NotesService {
  constructor(@InjectRepository(Note) private readonly notes: Repository<Note>) { }

  create(dto: CreateNoteDto) {
    return this.notes.save(this.notes.create(dto));
  }

  findAll() {
    return this.notes.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string) {
    const note = await this.notes.findOneBy({ id });
    if (!note) throw new NotFoundException(`Note ${id} not found`);
    return note;
  }

  async update(id: string, dto: UpdateNoteDto) {
    const note = await this.findOne(id);
    return this.notes.save(Object.assign(note, dto));
  }

  async remove(id: string) {
    const { affected } = await this.notes.delete(id);
    if (!affected) throw new NotFoundException(`Note ${id} not found`);
  }
}
