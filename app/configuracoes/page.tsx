import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Page() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Configuracoes</h1>
        <p className="text-sm text-muted-foreground">Parametros de exibicao e conexao com Google Sheets.</p>
      </div>
      <Card>
        <CardHeader><CardTitle>Conexao</CardTitle></CardHeader>
        <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
          <div><span className="font-medium">Moeda:</span> BRL</div>
          <div><span className="font-medium">Formato de data:</span> AAAA-MM-DD</div>
          <div><span className="font-medium">Planilha:</span> GOOGLE_SHEETS_SPREADSHEET_ID</div>
          <div><span className="font-medium">Importacao:</span> cria categoria/conta automaticamente</div>
        </CardContent>
      </Card>
    </div>
  );
}
