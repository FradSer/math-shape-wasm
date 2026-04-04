import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import HomePage from "~/routes/home";

describe("home page shell", () => {
  it("renders a quieter hero and restrained gallery layout", () => {
    const html = renderToStaticMarkup(<HomePage />);

    expect(html).toMatch(/text-balance[^"]*text-3xl[^"]*font-medium[^"]*sm:text-5xl/);
    expect(html).toContain("rounded-[1.1rem] border border-line/80 bg-panel");
    expect(html).toContain("xl:grid-cols-3");
  });
});
