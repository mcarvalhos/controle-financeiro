export function getGoogleSheetsEnv() {
    const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
    const serviceAccountEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n");

    if (!spreadsheetId) {
        throw new Error("GOOGLE_SHEETS_SPREADSHEET_ID não configurado");
    }

    if (!serviceAccountEmail) {
        throw new Error("GOOGLE_SERVICE_ACCOUNT_EMAIL não configurado");
    }

    if (!privateKey) {
        throw new Error("GOOGLE_PRIVATE_KEY não configurado");
    }

    return {
        spreadsheetId,
        serviceAccountEmail,
        privateKey,
    };
}
