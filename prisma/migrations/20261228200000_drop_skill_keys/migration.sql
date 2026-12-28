-- The device on the home page no longer shows skills.
ALTER TABLE "Skill" DROP COLUMN "keyLabel", DROP COLUMN "onDevice";
