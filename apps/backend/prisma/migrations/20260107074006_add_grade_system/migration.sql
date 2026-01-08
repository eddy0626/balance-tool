-- CreateTable
CREATE TABLE "Skill" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "skillId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "desc" TEXT NOT NULL,
    "coefficient" INTEGER NOT NULL,
    "cooldown" INTEGER,
    "special" TEXT,
    "chainDamage" TEXT,
    "maxStacks" INTEGER,
    "hpPercent" INTEGER,
    "armorBreak" INTEGER,
    "atkBonus" INTEGER,
    "vampBonus" INTEGER,
    "slot" TEXT,
    "currentGrade" TEXT NOT NULL DEFAULT 'Normal',
    "radius" REAL,
    "duration" REAL,
    "uniqueEffect" TEXT,
    "legendaryEffect" TEXT,
    "uniqueEffects" TEXT,
    "legendaryEffects" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Build" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "statsJson" TEXT NOT NULL,
    "selectedSkills" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "SkillVersion" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "version" TEXT NOT NULL,
    "skillId" TEXT NOT NULL,
    "dataJson" TEXT NOT NULL,
    "changelog" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SkillVersion_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Skill" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Simulation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "buildId" TEXT,
    "statsJson" TEXT NOT NULL,
    "enemyJson" TEXT NOT NULL,
    "skillIds" TEXT NOT NULL,
    "resultJson" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE UNIQUE INDEX "Skill_skillId_key" ON "Skill"("skillId");

-- CreateIndex
CREATE INDEX "Skill_category_idx" ON "Skill"("category");

-- CreateIndex
CREATE INDEX "Skill_type_idx" ON "Skill"("type");

-- CreateIndex
CREATE INDEX "Skill_skillId_category_idx" ON "Skill"("skillId", "category");

-- CreateIndex
CREATE INDEX "Skill_slot_idx" ON "Skill"("slot");

-- CreateIndex
CREATE INDEX "Skill_currentGrade_idx" ON "Skill"("currentGrade");

-- CreateIndex
CREATE INDEX "Build_name_idx" ON "Build"("name");

-- CreateIndex
CREATE INDEX "Build_createdAt_idx" ON "Build"("createdAt");

-- CreateIndex
CREATE INDEX "Build_updatedAt_idx" ON "Build"("updatedAt");

-- CreateIndex
CREATE INDEX "SkillVersion_version_idx" ON "SkillVersion"("version");

-- CreateIndex
CREATE INDEX "SkillVersion_skillId_idx" ON "SkillVersion"("skillId");

-- CreateIndex
CREATE INDEX "SkillVersion_version_skillId_idx" ON "SkillVersion"("version", "skillId");

-- CreateIndex
CREATE UNIQUE INDEX "SkillVersion_version_skillId_key" ON "SkillVersion"("version", "skillId");

-- CreateIndex
CREATE INDEX "Simulation_buildId_idx" ON "Simulation"("buildId");

-- CreateIndex
CREATE INDEX "Simulation_createdAt_idx" ON "Simulation"("createdAt");
