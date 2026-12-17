import { defineRailway, github, project, service } from "railway/iac";
// This repository manages only its own resources in the environment. Other
// repositories export their own partial name.
// See https://docs.railway.com/infrastructure-as-code#multi-repo-projects
export const partial = "web";
export default defineRailway(() => {
  const web = service("web", {
    source: github("kayquecrosa/rumo-ao-ti", { branch: "main", checkSuites: false }),
    build: { buildEnvironment: "V3", builder: "RAILPACK" },
    // Uses the project's pinned Prisma, never a version downloaded on the fly.
    preDeploy: "npm run db:deploy",
    replicas: { "ams": 1 },
  });

  return project("rumo-ao-ti", {
    variables: { managed: false },
    resources: [web],
  });
});
