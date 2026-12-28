import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { seoPageKeys, seoPages } from "../config/pages";
import { db } from "../lib/db";
import * as data from "./seed-data";

const ordered = <T extends object>(items: T[]) => items.map((item, position) => ({ ...item, position }));

/** Fills only what is empty, so running it again never overwrites an edit from the dashboard. */
async function seedContent() {
  if (await db.profile.findUnique({ where: { id: "profile" } })) {
    console.log("Content is already there. Nothing changed.");
    return;
  }
  await db.$transaction([
    db.profile.create({ data: data.profile }),
    db.experience.createMany({ data: ordered(data.experience) }),
    db.education.createMany({ data: ordered(data.education) }),
    db.skill.createMany({ data: ordered(data.skills) }),
    db.certification.createMany({ data: ordered(data.certifications) }),
    db.service.createMany({ data: ordered(data.services) }),
    db.project.createMany({ data: ordered(data.projects) }),
    db.media.createMany({ data: data.mediaItems }),
    db.pageSeo.createMany({
      data: seoPageKeys.map((key) => ({ key, title: seoPages[key].title, description: seoPages[key].description })),
    }),
  ]);
  console.log("Content added.");
}

async function seedAdmin() {
  if ((await db.user.count()) > 0) {
    console.log("A dashboard account exists. Nothing changed.");
    return;
  }
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD first.");

  const id = randomUUID();
  await db.user.create({
    data: {
      id,
      name: data.profile.name,
      email,
      emailVerified: true,
      accounts: {
        create: { id: randomUUID(), accountId: id, providerId: "credential", password: await hashPassword(password) },
      },
    },
  });
  console.log("Dashboard account created.");
}

async function main() {
  await seedContent();
  await seedAdmin();
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
