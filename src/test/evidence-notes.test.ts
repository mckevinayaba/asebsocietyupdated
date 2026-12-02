import { describe, expect, it } from "vitest";
import { evidence, evidenceNotes } from "@/content/evidence";

describe("Evidence notes", () => {
  it("quotes only sources that are in the Evidence Library", () => {
    for (const [id, note] of Object.entries(evidenceNotes)) {
      const match = evidence.find((item) => item.kind === "Paper" && note.source.includes(item.authors.split(",")[0]!) && note.source.includes(item.year));
      expect(match, id).toBeDefined();
      expect(note.quote.length, id).toBeLessThan(260);
      expect(note.quote, id).not.toMatch(/[—;]/);
    }
  });

  it("states where the evidence comes from", () => {
    const paper = evidence.find((item) => item.title.startsWith("Enabling Entrepreneurial Ecosystems"))!;
    expect(paper.forPractice).toContain("mainly from the United States");
    expect(paper.href).toMatch(/^https:\/\/www\.kauffman\.org\//);
  });
});
