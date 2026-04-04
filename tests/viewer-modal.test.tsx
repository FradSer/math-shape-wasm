import { createRef } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { curves } from "~/data/curves";
import { ViewerModal } from "~/components/ViewerModal";

describe("viewer modal", () => {
  it("uses typography-focused utility classes for narrative and code content", () => {
    const html = renderToStaticMarkup(
      <ViewerModal
        curve={curves[0]}
        cardRect={null}
        language="en"
        viewerInstanceRef={createRef()}
        startTime={0}
        phaseOffset={0}
        onClose={() => {}}
      />,
    );

    expect(html).toContain("prose prose-invert");
    expect(html).toContain("not-prose");
    expect(html).toContain("tabular-nums");
    expect(html).toContain("font-mono");
  });
});
