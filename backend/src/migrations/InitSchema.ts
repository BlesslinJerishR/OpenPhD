import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * InitSchema initial schema for OpenPhD.
 * Mirrors backend/DB.sql so it can be applied via the TypeORM CLI as well.
 * The authoritative single-file SQL to run in phpMyAdmin is backend/DB.sql.
 */
export class InitSchema1719900000000 implements MigrationInterface {
  name = 'InitSchema1719900000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS \`users\` (
        \`id\` CHAR(36) NOT NULL,
        \`email\` VARCHAR(191) NOT NULL,
        \`password_hash\` VARCHAR(255) NOT NULL,
        \`full_name\` VARCHAR(191) NOT NULL,
        \`display_name\` VARCHAR(191) NULL DEFAULT NULL,
        \`orcid\` VARCHAR(32) NULL DEFAULT NULL,
        \`institution\` VARCHAR(191) NULL DEFAULT NULL,
        \`bio\` TEXT NULL,
        \`avatar_url\` VARCHAR(255) NULL DEFAULT NULL,
        \`role\` ENUM('user','admin') NOT NULL DEFAULT 'user',
        \`is_active\` TINYINT(1) NOT NULL DEFAULT 1,
        \`refresh_token_hash\` VARCHAR(255) NULL DEFAULT NULL,
        \`last_login_at\` DATETIME NULL DEFAULT NULL,
        \`created_at\` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        PRIMARY KEY (\`id\`),
        UNIQUE INDEX \`uniq_users_email\` (\`email\`),
        INDEX \`idx_users_email\` (\`email\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    );

    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS \`papers\` (
        \`id\` CHAR(36) NOT NULL,
        \`user_id\` CHAR(36) NOT NULL,
        \`title\` VARCHAR(320) NOT NULL,
        \`abstract\` TEXT NOT NULL,
        \`doi\` VARCHAR(128) NULL DEFAULT NULL,
        \`keywords\` LONGTEXT NOT NULL,
        \`authors\` LONGTEXT NOT NULL,
        \`field_of_study\` VARCHAR(128) NULL DEFAULT NULL,
        \`language\` VARCHAR(64) NOT NULL DEFAULT 'English',
        \`status\` ENUM('draft','submitted','selfApproved','published','archived') NOT NULL DEFAULT 'draft',
        \`pdf_url\` VARCHAR(255) NULL DEFAULT NULL,
        \`source_url\` VARCHAR(255) NULL DEFAULT NULL,
        \`version\` INT NOT NULL DEFAULT 1,
        \`is_featured\` TINYINT(1) NOT NULL DEFAULT 0,
        \`views_count\` INT NOT NULL DEFAULT 0,
        \`downloads_count\` INT NOT NULL DEFAULT 0,
        \`citations_count\` INT NOT NULL DEFAULT 0,
        \`published_at\` DATETIME NULL DEFAULT NULL,
        \`created_at\` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updated_at\` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        PRIMARY KEY (\`id\`),
        INDEX \`idx_papers_user_id\` (\`user_id\`),
        INDEX \`idx_papers_status\` (\`status\`),
        INDEX \`idx_papers_published_at\` (\`published_at\`),
        CONSTRAINT \`fk_papers_user_id\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    );

    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS \`paper_versions\` (
        \`id\` CHAR(36) NOT NULL,
        \`paper_id\` CHAR(36) NOT NULL,
        \`version\` INT NOT NULL,
        \`pdf_url\` VARCHAR(255) NULL DEFAULT NULL,
        \`changelog\` TEXT NULL,
        \`created_at\` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        PRIMARY KEY (\`id\`),
        INDEX \`idx_paper_versions_paper_id\` (\`paper_id\`),
        CONSTRAINT \`fk_paper_versions_paper_id\` FOREIGN KEY (\`paper_id\`) REFERENCES \`papers\` (\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    );

    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS \`paper_attestations\` (
        \`id\` CHAR(36) NOT NULL,
        \`paper_id\` CHAR(36) NOT NULL,
        \`user_id\` CHAR(36) NOT NULL,
        \`statement\` TEXT NOT NULL,
        \`signature_hash\` VARCHAR(128) NULL DEFAULT NULL,
        \`signed_at\` DATETIME NOT NULL,
        \`created_at\` DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        PRIMARY KEY (\`id\`),
        INDEX \`idx_paper_attestations_paper_id\` (\`paper_id\`),
        INDEX \`idx_paper_attestations_user_id\` (\`user_id\`),
        CONSTRAINT \`fk_paper_attestations_paper_id\` FOREIGN KEY (\`paper_id\`) REFERENCES \`papers\` (\`id\`) ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT \`fk_paper_attestations_user_id\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE ON UPDATE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    );

    await queryRunner.query(
      `INSERT INTO \`users\` (\`id\`, \`email\`, \`password_hash\`, \`full_name\`, \`display_name\`, \`role\`, \`is_active\`, \`created_at\`, \`updated_at\`)
       SELECT '00000000-0000-0000-0000-000000000001',
              'admin@openphd.local',
              '$2b$12$dOKVr6ZVnbwEFKonXOsyqORXH6cSvyPHUmxr32Y3VQ/yg10BDuTnO',
              'OpenPhD Administrator',
              'Administrator',
              'admin',
              1,
              NOW(),
              NOW()
       WHERE NOT EXISTS (SELECT 1 FROM \`users\` WHERE \`email\` = 'admin@openphd.local')`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS \`paper_attestations\``);
    await queryRunner.query(`DROP TABLE IF EXISTS \`paper_versions\``);
    await queryRunner.query(`DROP TABLE IF EXISTS \`papers\``);
    await queryRunner.query(`DROP TABLE IF EXISTS \`users\``);
  }
}
