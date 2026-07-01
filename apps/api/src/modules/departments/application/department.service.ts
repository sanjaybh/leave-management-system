import { ConflictError, NotFoundError } from '@lms/shared';
import type { DepartmentRepository } from '../infrastructure/department.repository.js';
import type { DepartmentDocument } from '../infrastructure/department.model.js';
import type { CreateDepartmentDto, UpdateDepartmentDto } from './dto/department.dto.js';

export class DepartmentService {
  constructor(private readonly departmentRepository: DepartmentRepository) {}

  async create(dto: CreateDepartmentDto): Promise<DepartmentDocument> {
    const exists = await this.departmentRepository.existsByNameOrCode(dto.name, dto.code);
    if (exists) throw new ConflictError('A department with this name or code already exists');
    return this.departmentRepository.create(dto);
  }

  async list(activeOnly = false): Promise<DepartmentDocument[]> {
    return this.departmentRepository.findAll(activeOnly);
  }

  async getById(id: string): Promise<DepartmentDocument> {
    const dept = await this.departmentRepository.findById(id);
    if (!dept) throw new NotFoundError('Department');
    return dept;
  }

  async update(id: string, dto: UpdateDepartmentDto): Promise<DepartmentDocument> {
    const updated = await this.departmentRepository.update(id, dto);
    if (!updated) throw new NotFoundError('Department');
    return updated;
  }

  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.departmentRepository.softDelete(id);
  }
}
