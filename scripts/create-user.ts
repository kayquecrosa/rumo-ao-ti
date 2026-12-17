/**
 * Creates the only user of the app, or updates its password.
 * The password is typed in the terminal (hidden) and stored only as a hash.
 * Usage: npm run user:create
 */
import { randomUUID } from "node:crypto";
import { stdin, stdout } from "node:process";
import { createInterface } from "node:readline/promises";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "better-auth/crypto";
import { PrismaClient } from "../src/generated/prisma/client";

const MIN_PASSWORD_LENGTH = 12;

async function ask(question: string) {
  const rl = createInterface({ input: stdin, output: stdout });
  const answer = await rl.question(question);
  rl.close();
  return answer.trim();
}

/** Reads a line without echoing the characters. */
function askHidden(question: string): Promise<string> {
  return new Promise((resolve) => {
    stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    let value = "";
    // A single "data" event can hold many characters (pasting, fast typing),
    // so handle the chunk one character at a time.
    const onData = (chunk: string) => {
      for (const char of chunk) {
        if (char === "\r" || char === "\n") {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.off("data", onData);
          stdout.write("\n");
          resolve(value);
          return;
        } else if (char === "\u0003") {
          process.exit(130); // Ctrl+C
        } else if (char === "\u007f" || char === "\b") {
          value = value.slice(0, -1); // Backspace
        } else {
          value += char;
        }
      }
    };
    stdin.on("data", onData);
  });
}

async function main() {
  if (!stdin.isTTY) throw new Error("Run this in an interactive terminal.");
  const db = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });

  try {
    const email = (await ask("Email: ")).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Invalid email.");

    const existing = await db.user.findUnique({ where: { email } });
    const name = existing ? existing.name : await ask("Nome: ");

    const password = await askHidden(`Senha (mínimo ${MIN_PASSWORD_LENGTH} caracteres): `);
    if (password.length < MIN_PASSWORD_LENGTH) throw new Error("Password too short.");
    const confirm = await askHidden("Confirme a senha: ");
    if (password !== confirm) throw new Error("Passwords do not match.");

    const hash = await hashPassword(password);

    if (existing) {
      await db.account.updateMany({
        where: { userId: existing.id, providerId: "credential" },
        data: { password: hash },
      });
      // Log out every device, since the password changed.
      await db.session.deleteMany({ where: { userId: existing.id } });
      console.log(`Password updated for ${email}. All sessions were signed out.`);
      return;
    }

    const userCount = await db.user.count();
    if (userCount > 0) throw new Error("A different user already exists. This app has one user.");

    const userId = randomUUID();
    await db.user.create({
      data: {
        id: userId,
        name,
        email,
        emailVerified: true,
        accounts: {
          create: { id: randomUUID(), accountId: userId, providerId: "credential", password: hash },
        },
      },
    });
    console.log(`User created: ${name} <${email}>`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
