import { useState } from "react";
import { MapPin, Search } from "lucide-react";
import type { Perfil } from "../../data/mockData";

interface Props { perfil: Perfil }

export default function EnderecoTab({ perfil }: Props) {
  const [editing, setEditing] = useState(false);
  const end = perfil.endereco;

  if (!end) {
    return (
      <div className="bg-card border border-border rounded-xl p-12 flex flex-col items-center justify-center text-center">
        <MapPin size={40} className="text-muted-foreground mb-3 opacity-40" />
        <p className="text-sm text-muted-foreground">Nenhum endereço cadastrado</p>
        <button className="mt-3 text-xs px-4 py-2 rounded-lg font-medium" style={{ background: "#C6A34E", color: "#0B0D12" }}>
          Adicionar endereço
        </button>
      </div>
    );
  }

  const fullAddress = `${end.logradouro}, ${end.numero}${end.complemento ? `, ${end.complemento}` : ""} — ${end.bairro}, ${end.cidade}/${end.uf}`;

  return (
    <div className="space-y-4">
      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-bold uppercase tracking-widest" style={{ color: "#C6A34E" }}>Endereço</h3>
          <button
            onClick={() => setEditing(!editing)}
            className="text-xs px-3 py-1.5 rounded-lg font-medium border border-border hover:bg-secondary transition-colors"
          >
            {editing ? "Cancelar" : "Editar"}
          </button>
        </div>

        {editing ? (
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2 flex gap-2">
              <div className="flex-1">
                <label className="text-xs text-muted-foreground mb-1 block">CEP</label>
                <input defaultValue={end.cep} className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-secondary text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
              </div>
              <button className="mt-5 flex items-center gap-1 px-3 py-2 text-xs rounded-lg font-medium" style={{ background: "#C6A34E", color: "#0B0D12" }}>
                <Search size={13} /> Buscar
              </button>
            </div>
            {[
              { label: "Logradouro", val: end.logradouro, span: 2 },
              { label: "Número", val: end.numero, span: 1 },
              { label: "Complemento", val: end.complemento || "", span: 1 },
              { label: "Bairro", val: end.bairro, span: 1 },
              { label: "Cidade", val: end.cidade, span: 1 },
              { label: "Estado (UF)", val: end.uf, span: 1 },
              { label: "Ponto de referência", val: end.referencia || "", span: 2 },
            ].map(f => (
              <div key={f.label} className={f.span === 2 ? "col-span-2" : ""}>
                <label className="text-xs text-muted-foreground mb-1 block">{f.label}</label>
                <input defaultValue={f.val} className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-secondary text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
              </div>
            ))}
            <div className="col-span-2 flex justify-end mt-2">
              <button
                onClick={() => setEditing(false)}
                className="px-5 py-2 text-sm rounded-lg font-semibold"
                style={{ background: "#C6A34E", color: "#0B0D12" }}
              >
                Salvar endereço
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-0">
            {[
              { label: "CEP", value: end.cep },
              { label: "Logradouro", value: end.logradouro },
              { label: "Número", value: end.numero },
              { label: "Complemento", value: end.complemento || "—" },
              { label: "Bairro", value: end.bairro },
              { label: "Cidade", value: end.cidade },
              { label: "Estado", value: end.uf },
              { label: "Ponto de referência", value: end.referencia || "—" },
            ].map(row => (
              <div key={row.label} className="flex justify-between py-3 border-b border-border last:border-0">
                <span className="text-sm text-muted-foreground">{row.label}</span>
                <span className="text-sm text-foreground font-medium">{row.value}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Map placeholder */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="h-40 flex flex-col items-center justify-center gap-2" style={{ background: "rgba(255,255,255,0.02)" }}>
          <MapPin size={28} className="opacity-30" style={{ color: "#C6A34E" }} />
          <p className="text-xs text-muted-foreground">{fullAddress}</p>
          <a
            href={`https://maps.google.com/?q=${encodeURIComponent(fullAddress)}`}
            target="_blank"
            rel="noreferrer"
            className="text-xs underline"
            style={{ color: "#C6A34E" }}
          >
            Abrir no Google Maps
          </a>
        </div>
      </div>
    </div>
  );
}
