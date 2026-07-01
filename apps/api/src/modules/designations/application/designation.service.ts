import { NotFoundError } from '@lms/shared';
import type { DesignationRepository } from '../infrastructure/designation.repository.js';
import type { DesignationDocument } from '../infrastructure/designation.model.js';
import type { CreateDesignationDto, UpdateDesignationDto } from './dto/designation.dto.js';

export class DesignationService {
  constructor(private readonly designationRepository: DesignationRepository) {}

  async create(dto: CreateDesignationDto): Promise<DesignationDocument> {
    return this.designationRepository.create(dto);
  }

  async list(departmentId?: string): Promise<DesignationDocument[]> {
    return this.designationRepository.findAll(departmentId);
  }

  async getById(id: string): Promise<DesignationDocument> {
    const designation = await this.designationRepository.findById(id);
    if (!designation) throw new NotFoundError('Designation');
    return designation;
  }

  async update(id: string, dto: UpdateDesignationDto): Promise<DesignationDocument> {
    const updated = await this.designationRepository.update(id, dto);
    if (!updated) throw new NotFoundError('Designation');
    return updated;
  }

  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.designationRepository.softDelete(id);
  }
}
