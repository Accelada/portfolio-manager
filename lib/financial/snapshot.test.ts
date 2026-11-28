import { describe, expect, it } from "vitest";
import { summarizeSnapshot } from "./snapshot";
describe("valoración de snapshots", () => {
  it("incluye efectivo una sola vez y suma cantidades decimales", () => {
    expect(summarizeSnapshot([{instrumentId:"a",valueEur:"0.1",isCash:false},{instrumentId:"a",valueEur:"0.2",isCash:false},{instrumentId:null,valueEur:"10.05",isCash:true}])).toEqual({navEur:"10.35",cashEur:"10.05",positionsEur:"0.3",quality:"complete"});
  });
  it("no inventa valores ausentes ni patrimonio para un snapshot vacío", () => {
    expect(summarizeSnapshot([{instrumentId:"a",valueEur:null,isCash:false}]).navEur).toBeNull();
    expect(summarizeSnapshot([]).quality).toBe("incomplete");
  });
});
