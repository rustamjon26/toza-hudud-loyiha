-- EkoNazorat Phase 1 schema
CREATE TABLE IF NOT EXISTS `District` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `region` VARCHAR(191) NOT NULL,
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `Mahalla` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `districtId` VARCHAR(191) NOT NULL,
  `geojson` JSON NOT NULL,
  `score` DOUBLE NOT NULL DEFAULT 100,
  `population` INT NULL,
  PRIMARY KEY (`id`),
  INDEX `Mahalla_districtId_fkey` (`districtId`),
  CONSTRAINT `Mahalla_districtId_fkey` FOREIGN KEY (`districtId`) REFERENCES `District`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `User` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `phone` VARCHAR(191) NOT NULL,
  `passwordHash` VARCHAR(191) NOT NULL,
  `role` ENUM('ADMIN','DISPATCHER','MAHALLA_CHAIR','VIEWER') NOT NULL,
  `districtId` VARCHAR(191) NULL,
  `mahallaId` VARCHAR(191) NULL,
  `telegramChatId` VARCHAR(191) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE INDEX `User_phone_key` (`phone`),
  INDEX `User_districtId_fkey` (`districtId`),
  INDEX `User_mahallaId_fkey` (`mahallaId`),
  CONSTRAINT `User_districtId_fkey` FOREIGN KEY (`districtId`) REFERENCES `District`(`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `User_mahallaId_fkey` FOREIGN KEY (`mahallaId`) REFERENCES `Mahalla`(`id`) ON DELETE SET NULL ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `Citizen` (
  `id` VARCHAR(191) NOT NULL,
  `telegramChatId` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NULL,
  `phone` VARCHAR(191) NULL,
  `points` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `Citizen_telegramChatId_key` (`telegramChatId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `Vehicle` (
  `id` VARCHAR(191) NOT NULL,
  `plateNumber` VARCHAR(191) NOT NULL,
  `driverName` VARCHAR(191) NOT NULL,
  `traccarDeviceId` INT NOT NULL,
  `fuelNormPer100` DOUBLE NOT NULL DEFAULT 30,
  `districtId` VARCHAR(191) NOT NULL,
  `telegramChatId` VARCHAR(191) NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `Vehicle_plateNumber_key` (`plateNumber`),
  UNIQUE INDEX `Vehicle_traccarDeviceId_key` (`traccarDeviceId`),
  INDEX `Vehicle_districtId_fkey` (`districtId`),
  CONSTRAINT `Vehicle_districtId_fkey` FOREIGN KEY (`districtId`) REFERENCES `District`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `Position` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `vehicleId` VARCHAR(191) NOT NULL,
  `lat` DOUBLE NOT NULL,
  `lng` DOUBLE NOT NULL,
  `speed` DOUBLE NOT NULL,
  `recordedAt` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `Position_vehicleId_recordedAt_idx` (`vehicleId`, `recordedAt`),
  CONSTRAINT `Position_vehicleId_fkey` FOREIGN KEY (`vehicleId`) REFERENCES `Vehicle`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `VehicleDailyStat` (
  `id` VARCHAR(191) NOT NULL,
  `vehicleId` VARCHAR(191) NOT NULL,
  `date` DATE NOT NULL,
  `distanceKm` DOUBLE NOT NULL,
  `stops` INT NOT NULL,
  `activeHours` DOUBLE NOT NULL,
  `fuelCalculated` DOUBLE NOT NULL,
  `fuelReported` DOUBLE NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `VehicleDailyStat_vehicleId_date_key` (`vehicleId`, `date`),
  CONSTRAINT `VehicleDailyStat_vehicleId_fkey` FOREIGN KEY (`vehicleId`) REFERENCES `Vehicle`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `Report` (
  `id` VARCHAR(191) NOT NULL,
  `publicId` VARCHAR(191) NOT NULL,
  `lat` DOUBLE NOT NULL,
  `lng` DOUBLE NOT NULL,
  `address` VARCHAR(191) NULL,
  `photoBefore` VARCHAR(191) NOT NULL,
  `photoAfter` VARCHAR(191) NULL,
  `severity` ENUM('SMALL','MEDIUM','LARGE') NULL,
  `wasteType` ENUM('HOUSEHOLD','CONSTRUCTION','GREEN','OTHER') NULL,
  `aiConfidence` DOUBLE NULL,
  `aiVerifiedBefore` BOOLEAN NOT NULL DEFAULT false,
  `aiVerifiedAfter` BOOLEAN NOT NULL DEFAULT false,
  `status` ENUM('OPEN','ASSIGNED','IN_PROGRESS','RESOLVED','REJECTED','REOPENED','ARCHIVED') NOT NULL DEFAULT 'OPEN',
  `duplicateOfId` VARCHAR(191) NULL,
  `duplicateCount` INT NOT NULL DEFAULT 1,
  `mahallaId` VARCHAR(191) NULL,
  `citizenId` VARCHAR(191) NOT NULL,
  `assignedVehicleId` VARCHAR(191) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `resolvedAt` DATETIME(3) NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `Report_publicId_key` (`publicId`),
  INDEX `Report_status_createdAt_idx` (`status`, `createdAt`),
  INDEX `Report_duplicateOfId_fkey` (`duplicateOfId`),
  INDEX `Report_mahallaId_fkey` (`mahallaId`),
  INDEX `Report_citizenId_fkey` (`citizenId`),
  INDEX `Report_assignedVehicleId_fkey` (`assignedVehicleId`),
  CONSTRAINT `Report_duplicateOfId_fkey` FOREIGN KEY (`duplicateOfId`) REFERENCES `Report`(`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `Report_mahallaId_fkey` FOREIGN KEY (`mahallaId`) REFERENCES `Mahalla`(`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `Report_citizenId_fkey` FOREIGN KEY (`citizenId`) REFERENCES `Citizen`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `Report_assignedVehicleId_fkey` FOREIGN KEY (`assignedVehicleId`) REFERENCES `Vehicle`(`id`) ON DELETE SET NULL ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ReportEvent` (
  `id` VARCHAR(191) NOT NULL,
  `reportId` VARCHAR(191) NOT NULL,
  `type` VARCHAR(191) NOT NULL,
  `meta` JSON NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  INDEX `ReportEvent_reportId_fkey` (`reportId`),
  CONSTRAINT `ReportEvent_reportId_fkey` FOREIGN KEY (`reportId`) REFERENCES `Report`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `ReportTemplate` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `config` JSON NOT NULL,
  `schedule` VARCHAR(191) NULL,
  `recipients` JSON NULL,
  `createdById` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `_prisma_migrations` (
  `id` VARCHAR(36) NOT NULL,
  `checksum` VARCHAR(64) NOT NULL,
  `finished_at` DATETIME(3) NULL,
  `migration_name` VARCHAR(255) NOT NULL,
  `logs` TEXT NULL,
  `rolled_back_at` DATETIME(3) NULL,
  `started_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `applied_steps_count` INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
