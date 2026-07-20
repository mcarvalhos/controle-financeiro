import { google, sheets_v4 } from "googleapis";
import { getGoogleSheetsEnv } from "./env";
export const SHEET_HEADERS = {
    Lancamentos: [
        "id",
        "tipo",
        "descricao",
        "valor",
        "data",
        "data_vencimento",
        "data_pagamento",
        "categoria_id",
        "conta_id",
        "cartao_id",
        "parcela_id",
        "forma_pagamento",
        "status",
        "observacao",
        "created_at",
        "updated_at",
        "deleted_at",
    ],
    Categorias: ["id", "nome", "tipo", "ativo", "created_at", "updated_at"],
    Contas: [
        "id",
        "nome",
        "tipo",
        "saldo_inicial",
        "ativo",
        "created_at",
        "updated_at",
    ],
    Cartoes: [
        "id",
        "nome",
        "limite",
        "dia_fechamento",
        "dia_vencimento",
        "conta_pagamento_id",
        "ativo",
        "created_at",
        "updated_at",
    ],
    Parcelas: [
        "id",
        "compra_id",
        "descricao",
        "valor_total",
        "valor_parcela",
        "quantidade_parcelas",
        "numero_parcela",
        "cartao_id",
        "categoria_id",
        "data_compra",
        "data_vencimento",
        "status",
        "lancamento_id",
        "created_at",
        "updated_at",
    ],
    Configuracoes: ["chave", "valor"],
    Logs: [
        "id",
        "acao",
        "entidade",
        "entidade_id",
        "dados_anteriores",
        "dados_novos",
        "created_at",
    ],
} as const;

export type SheetName = keyof typeof SHEET_HEADERS;

type CacheEntry = {
    expiresAt: number;
    values: string[][];
};

const cache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 15_000;

function spreadsheetId() {
    const id = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
    if (!id) throw new Error("GOOGLE_SHEETS_SPREADSHEET_ID nao configurado");
    return id;
}

function serviceAccountEmail() {
    const email =
        process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL ||
        process.env.GOOGLE_CLIENT_EMAIL;
    if (!email) throw new Error("GOOGLE_SERVICE_ACCOUNT_EMAIL nao configurado");
    return email;
}

function privateKey() {
    const key = process.env.GOOGLE_PRIVATE_KEY;
    if (!key) throw new Error("GOOGLE_PRIVATE_KEY nao configurado");
    return key.replace(/\\n/g, "\n");
}

export async function getSheetsClient() {
    const auth = new google.auth.JWT({
        email: serviceAccountEmail(),
        key: privateKey(),
        scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });
    return google.sheets({ version: "v4", auth });
}

function handleGoogleError(error: unknown): never {
    const message = error instanceof Error ? error.message : String(error);
    if (/not found/i.test(message))
        throw new Error(
            "Planilha nao encontrada. Confira GOOGLE_SHEETS_SPREADSHEET_ID.",
        );
    if (/permission|forbidden/i.test(message))
        throw new Error(
            "Permissao negada. Compartilhe a planilha com o e-mail da service account.",
        );
    if (/quota|rate|429/i.test(message))
        throw new Error(
            "Limite de requisicoes do Google Sheets excedido. Tente novamente em instantes.",
        );
    throw new Error(message);
}

export function clearSheetsCache() {
    cache.clear();
}

export async function readSheet(sheetName: SheetName) {
    const key = `${sheetName}!A:Z`;
    const cached = cache.get(key);
    if (cached && cached.expiresAt > Date.now()) return cached.values;

    try {
        const client = await getSheetsClient();
        const response = await client.spreadsheets.values.get({
            spreadsheetId: spreadsheetId(),
            range: key,
        });
        const values = (response.data.values ?? []) as string[][];
        cache.set(key, { values, expiresAt: Date.now() + CACHE_TTL_MS });
        return values;
    } catch (error) {
        handleGoogleError(error);
    }
}

export async function writeSheet(sheetName: SheetName, rows: unknown[][]) {
    try {
        const client = await getSheetsClient();
        await client.spreadsheets.values.update({
            spreadsheetId: spreadsheetId(),
            range: `${sheetName}!A1`,
            valueInputOption: "USER_ENTERED",
            requestBody: { values: rows },
        });
        clearSheetsCache();
    } catch (error) {
        handleGoogleError(error);
    }
}

export async function appendRow(sheetName: SheetName, row: unknown[]) {
    return appendRows(sheetName, [row]);
}

export async function appendRows(sheetName: SheetName, rows: unknown[][]) {
    try {
        const client = await getSheetsClient();
        await client.spreadsheets.values.append({
            spreadsheetId: spreadsheetId(),
            range: `${sheetName}!A1`,
            valueInputOption: "USER_ENTERED",
            insertDataOption: "INSERT_ROWS",
            requestBody: { values: rows },
        });
        clearSheetsCache();
    } catch (error) {
        handleGoogleError(error);
    }
}

export async function batchRead(ranges: string[]) {
    try {
        const client = await getSheetsClient();
        const response = await client.spreadsheets.values.batchGet({
            spreadsheetId: spreadsheetId(),
            ranges,
        });
        return response.data.valueRanges ?? [];
    } catch (error) {
        handleGoogleError(error);
    }
}

export async function updateRowById(
    sheetName: SheetName,
    id: string,
    data: Record<string, unknown>,
) {
    const rows = await readSheet(sheetName);
    const headers = rows[0] ?? [];
    const index = rows.findIndex(
        (row, rowIndex) => rowIndex > 0 && row[0] === id,
    );
    if (index === -1) throw new Error("Linha nao encontrada");
    const nextRow = headers.map((header, columnIndex) =>
        String(data[header] ?? rows[index][columnIndex] ?? ""),
    );
    const client = await getSheetsClient();
    await client.spreadsheets.values.update({
        spreadsheetId: spreadsheetId(),
        range: `${sheetName}!A${index + 1}`,
        valueInputOption: "USER_ENTERED",
        requestBody: { values: [nextRow] },
    });
    clearSheetsCache();
}

export async function softDeleteRowById(sheetName: SheetName, id: string) {
    await updateRowById(sheetName, id, {
        id,
        deleted_at: new Date().toISOString(),
    });
}

export async function ensureRequiredSheets() {
    const client = await getSheetsClient();
    const metadata = await client.spreadsheets.get({
        spreadsheetId: spreadsheetId(),
    });
    const existing = new Set(
        metadata.data.sheets
            ?.map((sheet) => sheet.properties?.title)
            .filter(Boolean),
    );
    const requests: sheets_v4.Schema$Request[] = [];

    for (const sheetName of Object.keys(SHEET_HEADERS) as SheetName[]) {
        if (!existing.has(sheetName)) {
            requests.push({ addSheet: { properties: { title: sheetName } } });
        }
    }

    if (requests.length) {
        await client.spreadsheets.batchUpdate({
            spreadsheetId: spreadsheetId(),
            requestBody: { requests },
        });
    }

    for (const sheetName of Object.keys(SHEET_HEADERS) as SheetName[]) {
        const rows = await readSheet(sheetName);
        const expected = [...SHEET_HEADERS[sheetName]];
        if (!rows.length) {
            await writeSheet(sheetName, [expected]);
            continue;
        }
        const current = rows[0].slice(0, expected.length);
        if (current.join("|") !== expected.join("|")) {
            throw new Error(
                `Cabecalho invalido na aba ${sheetName}. Esperado: ${expected.join(", ")}`,
            );
        }
    }
}

export async function validateSheetStructure() {
    await ensureRequiredSheets();
    return { ok: true };
}
