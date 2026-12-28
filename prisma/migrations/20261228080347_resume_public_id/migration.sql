/*
  Warnings:

  - You are about to drop the column `resumeUrl` on the `Profile` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Profile" DROP COLUMN "resumeUrl",
ADD COLUMN     "resumePublicId" TEXT;
