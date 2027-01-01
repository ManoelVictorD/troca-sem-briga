import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { prazoAplicavel } from "../src/lib/regras.js";

// Ramificacoes (A204, ESP-14): todos os caminhos de prazoAplicavel,
// um caso por transferencia de controle, inclusive os que devolvem
// dias nulos quando quem manda e a promessa da loja.
const base = { dataBase: "2026-12-25" };
describe("ramificacoes de prazoAplicavel", () => {
  it("arrependimento fora da loja fisica vale 7 dias", () => {
    const r = prazoAplicavel({ ...base, motivo: "arrependimento", canal: "internet", promessa: "nao-sei" });
    expect(r.tipo).toBe("arrependimento");
    expect(r.diasMin).toBe(7);
    expect(r.limiteMin).toBe("2027-01-01");
  });
  it("loja fisica com promessa segue a promessa, sem prazo legal", () => {
    const r = prazoAplicavel({ ...base, motivo: "arrependimento", canal: "loja-fisica", promessa: "sim" });
    expect(r.tipo).toBe("promessa");
    expect(r.diasMin).toBeNull();
  });
  it("loja fisica sem saber da promessa pede conferir o cupom", () => {
    const r = prazoAplicavel({ ...base, motivo: "arrependimento", canal: "loja-fisica", promessa: "nao-sei" });
    expect(r.tipo).toBe("indefinido");
  });
  it("loja fisica sem promessa cai em acordo", () => {
    const r = prazoAplicavel({ ...base, motivo: "arrependimento", canal: "loja-fisica", promessa: "nao" });
    expect(r.tipo).toBe("acordo");
    expect(r.limiteMax).toBeNull();
  });
  it("defeito duravel vale 90 e nao duravel vale 30", () => {
    expect(prazoAplicavel({ ...base, motivo: "defeito", tipoProduto: "duravel" }).diasMin).toBe(90);
    expect(prazoAplicavel({ ...base, motivo: "defeito", tipoProduto: "nao-duravel" }).diasMin).toBe(30);
  });
  it("tipo incerto devolve faixa de 30 a 90 sem escolher pela pessoa", () => {
    const r = prazoAplicavel({ ...base, motivo: "defeito", tipoProduto: "nao-sei" });
    expect(r.tipo).toBe("defeito-incerto");
    expect(r.diasMin).toBe(30);
    expect(r.diasMax).toBe(90);
  });
  it("artefatos A204 nomeados nos documentos", () => {
    expect(readFileSync("docs/REVISAO-DESENHO-SEGURANCA.md", "utf8")).toContain("PW.2");
    expect(readFileSync("docs/SLO.md", "utf8")).toContain("DiRT");
  });
});
