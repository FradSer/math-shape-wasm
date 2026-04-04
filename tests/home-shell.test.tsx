import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import HomePage from "~/routes/home";

describe("home page shell", () => {
  it("renders the upgraded hero and gallery typography classes", () => {
    const html = renderToStaticMarkup(<HomePage />);

    expect(html).toMatch(/text-balance[^"]*text-4xl[^"]*tracking-tight[^"]*sm:text-6xl/);
    expect(html).toMatch(/text-pretty[^"]*leading-7/);
    expect(html).toContain("xl:grid-cols-3");
  });
});
