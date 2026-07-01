/**
 * Every persisted entity embeds these fields for traceability and
 * soft-delete support, per the project's data governance rules.
 */
export interface AuditFields {
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string | null;
  updatedBy?: string | null;
  isDeleted: boolean;
  deletedAt?: Date | null;
  deletedBy?: string | null;
}
