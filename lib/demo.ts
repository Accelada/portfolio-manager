import { xirr } from "./finance";
// Serie ficticia mensual, creada ?nicamente para ilustrar la interfaz.
export const history = Array.from({ length: 37 }, (_, i) => { const date = new Date(Date.UTC(2023, i, 1)); const contributions = 30000 + i * 1200; const value = Math.round(contributions * (1 + i * .005 + Math.sin(i * .7) * .025)); return { date: date.toISOString().slice(0, 10), contributions, value, inflationIndex: 100 * Math.pow(1.002, i) }; });
export const assets = [
 { name: "Vanguard FTSE All-World", ticker: "VWCE", type: "ETF global", value: Math.round(history[36].value * .30), weight: 30, gain: 18.4, color: "#6557dd" },
 { name: "iShares Core MSCI World", ticker: "IWDA", type: "ETF global", value: Math.round(history[36].value * .24), weight: 24, gain: 14.2, color: "#9287f0" },
 { name: "Microsoft", ticker: "MSFT", type: "Acciones", value: Math.round(history[36].value * .16), weight: 16, gain: 27.6, color: "#b7aff7" },
 { name: "Bono gubernamental EUR", ticker: "BOND", type: "Renta fija", value: Math.round(history[36].value * .15), weight: 15, gain: 3.1, color: "#c9c4ee" },
 { name: "Liquidez", ticker: "EUR", type: "Efectivo", value: Math.round(history[36].value * .15), weight: 15, gain: 0, color: "#e2dff5" },
];
// Valor final y aportaciones coherentes con la serie ficticia.
const last = history[history.length - 1];
export const summary = { value: last.value, contributions: last.contributions, profit: last.value - last.contributions, cash: Math.round(last.value * .15), xirr: xirr([{ date: history[0].date, amount: -30000 }, ...history.slice(1).map(p => ({ date: p.date, amount: -1200 })), { date: last.date, amount: last.value }]) };
export const transactions = [
 { date: "01 dic 2025", name: "Vanguard FTSE All-World", ticker: "VWCE", type: "Compra", amount: -1200 },
 { date: "18 nov 2025", name: "Microsoft", ticker: "MSFT", type: "Dividendo", amount: 42.50 },
 { date: "03 nov 2025", name: "iShares Core MSCI World", ticker: "IWDA", type: "Compra", amount: -850 },
 { date: "01 oct 2025", name: "Vanguard FTSE All-World", ticker: "VWCE", type: "Compra", amount: -1200 },
];
