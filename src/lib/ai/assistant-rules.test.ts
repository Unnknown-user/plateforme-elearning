import { describe, expect, it } from "vitest";
import { createRateLimiter, groupBySource, trimHistory } from "./assistant-rules";

describe("assistant interne", () => {
  it("ne garde que les derniers échanges valides, en commençant par une question", () => {
    const history = Array.from({ length: 10 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", text: `m${i}` }));
    expect(trimHistory(history).map((t) => t.text)).toEqual(["m4", "m5", "m6", "m7", "m8", "m9"]);
    expect(trimHistory([{ role: "assistant", text: "seul" }, { role: "system", text: "x" }, null])).toEqual([]);
    expect(trimHistory("n'importe quoi")).toEqual([]);
  });

  it("limite les questions par personne et par période", () => {
    const allow = createRateLimiter(2, 1000);
    expect([allow("a", 0), allow("a", 10), allow("a", 20), allow("b", 20), allow("a", 1005)]).toEqual([true, true, false, true, true]);
  });

  it("regroupe les passages d'un même document", () => {
    const grouped = groupBySource([{ source: "A", content: "1" }, { source: "B", content: "2" }, { source: "A", content: "3" }]);
    expect(grouped).toEqual([{ title: "A", text: "1\n\n[…]\n\n3" }, { title: "B", text: "2" }]);
  });
});
