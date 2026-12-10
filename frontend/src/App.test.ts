import { matchRoutes } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { redirects } from "@/config/navigation";
import { PAGES } from "@/pages/routes";

// The paths AppRoutes registers, in its order: the pages, then the redirects,
// then the catch-all. The router ranks them by how specific they are, not by
// that order, which is what these rely on.
const routes = [
  ...PAGES.map(({ path }) => ({ path, id: `page ${path}` })),
  ...redirects.map(({ from, to }) => ({ path: from, id: `to ${to}` })),
  { path: "*", id: "not found" },
];

const routeFor = (path: string) => matchRoutes(routes, path)?.at(-1)?.route.id;

describe("the app's routes", () => {
  it("sends the workshop's first page under its second name to /workshop, ahead of the index", () => {
    // Workshop.tsx has no redirect of its own: this route is the only one.
    expect(routeFor("/workshop/page/1")).toBe("to /workshop");
  });

  it("leaves the workshop's later pages and pieces to their pages", () => {
    expect(routeFor("/workshop")).toBe("page /workshop");
    expect(routeFor("/workshop/page/2")).toBe("page /workshop/page/:page");
    expect(routeFor("/workshop/one-wave")).toBe("page /workshop/:slug");
  });
});
