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
    deploy: {
      // Serverless: the app sleeps after a few idle minutes and wakes on the
      // next request (the first load takes a few seconds). Saves credits.
      sleepApplication: true,
      // Hard ceiling so a bug can never run up a large bill.
      limitOverride: { containers: { cpu: 1, memoryBytes: 1024 * 1024 * 1024 } },
    },
    replicas: { "ams": 1 },
  });

  // Study reminders. Starts, checks the goal, sends the push and exits, so it is
  // billed only while it runs and never wakes the web app.
  const reminders = service("lembretes", {
    source: github("kayquecrosa/rumo-ao-ti", { branch: "main", checkSuites: false }),
    build: {
      buildEnvironment: "V3",
      builder: "RAILPACK",
      // "npm install" already generates the Prisma client. No website to build here.
      buildCommand: "npx prisma generate",
    },
    deploy: {
      startCommand: "npm run reminders",
      // UTC. In São Paulo: 20:00, 20:30, 21:00, 21:30, 23:00 and 23:30.
      // The script only sends at 20:00, 21:30 and 23:00.
      cronSchedule: "0,30 23,0,2 * * *",
      restartPolicyType: "NEVER",
      limitOverride: { containers: { cpu: 1, memoryBytes: 512 * 1024 * 1024 } },
    },
    replicas: { "ams": 1 },
  });

  return project("rumo-ao-ti", {
    variables: { managed: false },
    resources: [web, reminders],
  });
});
