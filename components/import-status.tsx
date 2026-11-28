"use client";

import { useState } from "react";
import { previewDegiro, type DegiroKind, type DegiroPreview } from "@/lib/importers/degiro";

const platforms = ["DEGIRO", "Interactive Brokers", "Trade Republic", "Trading 212", "MyInvestor", "Revolut", "Binance", "CSV genérico"];

export function ImportStatus() {
  const [platform, setPlatform] = useState("DEGIRO");
  const [kind, setKind] = useState<DegiroKind>("transactions");
  const [date, setDate] = useState("");
  const [preview, setPreview] = useState<DegiroPreview | null>(null);
  const [error, setError] = useState("");
  async function onFile(file: File | undefined) {
    setPreview(null); setError("");
    if (!file) return;
    if (file.size > 5_000_000) { setError("El archivo supera 5 MB."); return; }
    try { setPreview(previewDegiro(new Uint8Array(await file.arrayBuffer()), kind, date)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "No se pudo leer el archivo."); }
  }
  return <section className="panel import-section" id="importacion" aria-labelledby="import-title">
    <div className="section-kicker">IMPORTACIÓN MULTIBRÓKER</div>
    <h2 id="import-title">Prepara tus extractos</h2>
    <p>Vista previa experimental en este navegador. No guarda ni envía archivos y todavía no concilia operaciones.</p>
    <div className="import-fields">
      <label>Plataforma<select value={platform} onChange={event => setPlatform(event.target.value)}>{platforms.map(name => <option key={name}>{name}</option>)}</select></label>
      <label>Cuenta de inversión<select disabled><option>Disponible tras configurar el acceso</option></select></label>
    </div>
    <div className="import-message" role="status">
      {platform === "DEGIRO" ? <><strong>DEGIRO · integración pendiente</strong><p>Se prevé admitir extractos de movimientos, transacciones y posiciones. La compatibilidad, validación, conciliación y deduplicación aún no están implementadas.</p></> : <><strong>{platform} · integración pendiente</strong><p>El formato y el adaptador todavía no se han verificado.</p></>}
    </div>
    {platform === "DEGIRO" && <div className="import-fields">
      <label>Tipo de extracto<select value={kind} onChange={event => { setKind(event.target.value as DegiroKind); setPreview(null); setError(""); }}><option value="transactions">Transacciones</option><option value="account">Estado de cuenta</option><option value="portfolio">Cartera</option></select></label>
      {kind === "portfolio" && <label>Fecha de valoración<input type="date" value={date} onChange={event => setDate(event.target.value)}/></label>}
      <label>Archivo CSV<input type="file" accept=".csv,text/csv" onChange={event => { void onFile(event.target.files?.[0]); event.target.value = ""; }}/></label>
    </div>}
    {error && <p role="alert">{error}</p>}
    {preview && <div className="import-message" role="status"><strong>{preview.events.length} registros interpretados · {preview.errors.length} con errores</strong><p>{preview.warnings.join(" ")}</p>{preview.errors.slice(0, 5).map(issue => <p key={issue.record}>Registro {issue.record}: {issue.message}</p>)}</div>}
  </section>;
}
