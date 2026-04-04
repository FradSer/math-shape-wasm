import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("tailwind entry stylesheet", () => {
  it("imports tailwind v4 and the typography plugin", () => {
    const css = readFileSync(path.resolve(process.cwd(), "app/app.css"), "utf8");

    expect(css).toContain('@import "tailwindcss";');
    expect(css).toContain('@plugin "@tailwindcss/typography";');
    expect(css).toContain("@theme inline");
  });
});
