import { expect, test } from "bun:test";

import { postBodyText } from "../src/lib/utils/text";

test("keeps the words a reader sees", () => {
  const html =
    '<!--[--><h1>Title</h1>\n<p class="a">An <em>odd</em> word.</p>\n<!--]-->';
  expect(postBodyText(html)).toBe("An odd word.");
});

test("keeps words in adjacent blocks apart", () => {
  const html = "<h2>Self</h2><p>one<br/>two</p><ul><li>three</li></ul>";
  expect(postBodyText(html)).toBe("Self one two three");
});

test("decodes entities once", () => {
  expect(postBodyText("<code>a &lt; b &#123;&#x7d; &amp;lt;</code>")).toBe(
    "a < b {} &lt;",
  );
});
