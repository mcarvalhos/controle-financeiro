import { appendRow, appendRows, readSheet, SheetName, SHEET_HEADERS, updateRowById } from "@/lib/google-sheets";
import { nowIso } from "@/lib/utils";

type Parser<T> = (record: Record<string, string>) => T;

export class SheetsRepository<T extends { id: string; created_at?: string; updated_at?: string; deleted_at?: string }> {
  constructor(
    private readonly sheetName: SheetName,
    private readonly parse: Parser<T>
  ) {}

  async list(includeDeleted = false) {
    const rows = await readSheet(this.sheetName);
    const headers = rows[0] ?? [];
    return rows
      .slice(1)
      .filter((row) => row.some(Boolean))
      .map((row) => this.parse(this.rowToRecord(headers, row)))
      .filter((record) => includeDeleted || !record.deleted_at);
  }

  async findById(id: string) {
    return (await this.list(true)).find((record) => record.id === id);
  }

  async create(input: Omit<T, "id" | "created_at" | "updated_at" | "deleted_at"> & Partial<T>) {
    const timestamp = nowIso();
    const record = {
      ...input,
      id: crypto.randomUUID(),
      created_at: timestamp,
      updated_at: timestamp
    } as T;
    await appendRow(this.sheetName, this.recordToRow(record));
    return record;
  }

  async createMany(inputs: Array<Omit<T, "id" | "created_at" | "updated_at" | "deleted_at"> & Partial<T>>) {
    const timestamp = nowIso();
    const records = inputs.map((input) => ({
      ...input,
      id: crypto.randomUUID(),
      created_at: timestamp,
      updated_at: timestamp
    })) as T[];
    await appendRows(this.sheetName, records.map((record) => this.recordToRow(record)));
    return records;
  }

  async update(id: string, input: Partial<T>) {
    const current = await this.findById(id);
    if (!current) throw new Error("Linha nao encontrada");
    const updated = { ...current, ...input, id, updated_at: nowIso() } as T;
    await updateRowById(this.sheetName, id, updated as Record<string, unknown>);
    return updated;
  }

  async softDelete(id: string) {
    return this.update(id, { deleted_at: nowIso() } as Partial<T>);
  }

  rowToRecord(headers: string[], row: string[]) {
    return headers.reduce<Record<string, string>>((record, header, index) => {
      record[header] = row[index] ?? "";
      return record;
    }, {});
  }

  recordToRow(record: T) {
    return [...SHEET_HEADERS[this.sheetName]].map((header) => String((record as Record<string, unknown>)[header] ?? ""));
  }
}
