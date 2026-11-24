import assert from "node:assert/strict";
import test from "node:test";
import { slugify } from "../src/helpers/slug.helper.js";
import { formatCurrency, formatDate, sanitizeHtmlText } from "../src/helpers/formatters.helper.js";
import { buildPaginationMeta } from "../src/helpers/pagination.helper.js";

test("slugify correctly converts text to url-friendly slugs", () => {
  assert.equal(slugify("Master React 19 & Next.js!"), "master-react-19-nextjs");
  assert.equal(slugify("  Advanced Cloud Architecture  "), "advanced-cloud-architecture");
  assert.equal(slugify(""), "");
  assert.equal(slugify(null), "");
});

test("formatCurrency handles currencies and zeros properly", () => {
  assert.equal(formatCurrency(0, "USD"), "$0.00");
  assert.equal(formatCurrency(99.99, "USD"), "$99.99");
  assert.equal(formatCurrency(50), "$50.00");
});

test("formatDate handles date objects and strings", () => {
  const d = new Date("2026-05-15T00:00:00Z");
  assert.match(formatDate(d), /May 15, 2026/);
  assert.equal(formatDate(null), "");
});

test("sanitizeHtmlText properly escapes special characters", () => {
  assert.equal(sanitizeHtmlText("<script>alert('xss')</script>"), "&lt;script&gt;alert(&#039;xss&#039;)&lt;/script&gt;");
  assert.equal(sanitizeHtmlText("& \" '"), "&amp; &quot; &#039;");
});

test("buildPaginationMeta computes pages and handles boundaries", () => {
  const meta1 = buildPaginationMeta(1, 10, 45);
  assert.deepEqual(meta1, { page: 1, limit: 10, total: 45, pages: 5 });

  const meta2 = buildPaginationMeta(0, 0, 0);
  assert.deepEqual(meta2, { page: 1, limit: 12, total: 0, pages: 1 });
});
