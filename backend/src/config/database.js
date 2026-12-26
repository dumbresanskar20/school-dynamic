/**
 * database.js — Pure MySQL Connection & Schema Initialization
 *
 * Dedicated cPanel MySQL Database Driver (school_demo)
 * Connects directly to MySQL / MariaDB via connection pooling with mysql2/promise.
 */
const mysql = require('mysql2/promise');
const logger = require('../utils/logger');

// Environment / Credentials (from .env)
const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = parseInt(process.env.DB_PORT, 10) || 3306;
const DB_NAME = process.env.DB_NAME || 'school_demo';
const DB_USER = process.env.DB_USER || 'school_demo';
const DB_PASSWORD = process.env.DB_PASSWORD || 'local-demo-only';

// MySQL Connection Pool
const pool = mysql.createPool({
  host: DB_HOST,
  port: DB_PORT,
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  multipleStatements: true,
  dateStrings: true,
  timezone: '+00:00',
});

/**
 * Promise-based query helpers for MySQL
 */
const db = {
  type: 'mysql',
  dbName: DB_NAME,
  raw: pool,

  /**
   * Run a modifying query (INSERT, UPDATE, DELETE)
   * Returns { lastID, changes }
   */
  async run(sql, params = []) {
    const [result] = await pool.query(sql, params);
    return {
      lastID: result.insertId,
      changes: result.affectedRows,
    };
  },

  /**
   * Fetch a single row (SELECT ... LIMIT 1)
   */
  async get(sql, params = []) {
    const [rows] = await pool.query(sql, params);
    return rows && rows.length > 0 ? rows[0] : null;
  },

  /**
   * Fetch multiple rows (SELECT ...)
   */
  async all(sql, params = []) {
    const [rows] = await pool.query(sql, params);
    return rows || [];
  },

  /**
   * Execute multiple statements
   */
  async exec(sql) {
    await pool.query(sql);
  },

  /**
   * Graceful connection close
   */
  close(callback) {
    pool.end()
      .then(() => {
        logger.info('✅ MySQL connection pool closed cleanly');
        if (callback) callback();
      })
      .catch((err) => {
        logger.error('⚠️ Error closing MySQL pool:', err.message);
        if (callback) callback(err);
      });
  },
};

/**
 * Initialize all database tables and indexes in MySQL
 */
async function initDatabase() {
  try {
    // Step 1: Verify MySQL connection
    const connection = await pool.getConnection();
    connection.release();
    logger.info(`✅ MySQL Database connected: ${DB_NAME}@${DB_HOST}:${DB_PORT}`);

    // Step 2: Auto-create tables if they do not exist
    const schema = `
      CREATE TABLE IF NOT EXISTS \`users\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`email\` VARCHAR(191) NOT NULL UNIQUE,
        \`password_hash\` VARCHAR(255) NOT NULL,
        \`name\` VARCHAR(255) DEFAULT 'School Admin',
        \`role\` VARCHAR(50) DEFAULT 'admin',
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

      CREATE TABLE IF NOT EXISTS \`admission_enquiries\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`student_name\` VARCHAR(255) NOT NULL,
        \`parent_name\` VARCHAR(255) NOT NULL,
        \`email\` VARCHAR(191) NOT NULL,
        \`phone\` VARCHAR(50) NOT NULL,
        \`dob\` VARCHAR(50) DEFAULT NULL,
        \`class_applied\` VARCHAR(100) NOT NULL,
        \`message\` TEXT DEFAULT NULL,
        \`status\` VARCHAR(50) DEFAULT 'new',
        \`admin_notes\` TEXT DEFAULT NULL,
        \`submitted_from\` VARCHAR(255) DEFAULT NULL,
        \`ip_address\` VARCHAR(100) DEFAULT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        KEY \`idx_admissions_status\` (\`status\`, \`created_at\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

      CREATE TABLE IF NOT EXISTS \`contact_inquiries\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`name\` VARCHAR(255) NOT NULL,
        \`email\` VARCHAR(191) NOT NULL,
        \`phone\` VARCHAR(50) DEFAULT NULL,
        \`subject\` VARCHAR(255) NOT NULL,
        \`message\` TEXT NOT NULL,
        \`status\` VARCHAR(50) DEFAULT 'new',
        \`admin_notes\` TEXT DEFAULT NULL,
        \`submitted_from\` VARCHAR(255) DEFAULT NULL,
        \`ip_address\` VARCHAR(100) DEFAULT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        KEY \`idx_contacts_status\` (\`status\`, \`created_at\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

      CREATE TABLE IF NOT EXISTS \`alumni_registrations\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`name\` VARCHAR(255) NOT NULL,
        \`email\` VARCHAR(191) NOT NULL,
        \`phone\` VARCHAR(50) DEFAULT NULL,
        \`graduation_year\` VARCHAR(50) DEFAULT NULL,
        \`passout_year\` VARCHAR(50) DEFAULT NULL,
        \`current_occupation\` VARCHAR(255) DEFAULT NULL,
        \`message\` TEXT DEFAULT NULL,
        \`status\` VARCHAR(50) DEFAULT 'new',
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

      CREATE TABLE IF NOT EXISTS \`announcements\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`title\` VARCHAR(255) NOT NULL,
        \`content\` TEXT NOT NULL,
        \`priority\` VARCHAR(50) DEFAULT 'medium',
        \`expires_at\` VARCHAR(50) DEFAULT NULL,
        \`is_active\` TINYINT(1) DEFAULT 1,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        KEY \`idx_announcements_active\` (\`is_active\`, \`created_at\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

      CREATE TABLE IF NOT EXISTS \`ticker_items\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`text\` TEXT NOT NULL,
        \`link\` VARCHAR(500) DEFAULT NULL,
        \`order_num\` INT DEFAULT 0,
        \`is_active\` TINYINT(1) DEFAULT 1,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        KEY \`idx_ticker_active\` (\`is_active\`, \`order_num\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

      CREATE TABLE IF NOT EXISTS \`upcoming_events\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`title\` VARCHAR(255) NOT NULL,
        \`type\` VARCHAR(50) DEFAULT 'general',
        \`event_date\` VARCHAR(50) NOT NULL,
        \`event_time\` VARCHAR(50) DEFAULT NULL,
        \`venue\` VARCHAR(255) DEFAULT NULL,
        \`description\` TEXT DEFAULT NULL,
        \`is_active\` TINYINT(1) DEFAULT 1,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        KEY \`idx_events_active\` (\`is_active\`, \`event_date\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

      CREATE TABLE IF NOT EXISTS \`gallery\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`title\` VARCHAR(255) NOT NULL,
        \`category\` VARCHAR(100) NOT NULL,
        \`class_grade\` VARCHAR(50) DEFAULT NULL,
        \`image_url\` TEXT DEFAULT NULL,
        \`cloudinary_public_id\` VARCHAR(255) DEFAULT NULL,
        \`images_json\` LONGTEXT DEFAULT NULL,
        \`description\` TEXT DEFAULT NULL,
        \`is_active\` TINYINT(1) DEFAULT 1,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        KEY \`idx_gallery_cat\` (\`category\`, \`is_active\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

      CREATE TABLE IF NOT EXISTS \`faculty\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`name\` VARCHAR(255) NOT NULL,
        \`designation\` VARCHAR(255) NOT NULL,
        \`department\` VARCHAR(100) DEFAULT NULL,
        \`qualification\` VARCHAR(255) DEFAULT NULL,
        \`experience\` VARCHAR(100) DEFAULT NULL,
        \`email\` VARCHAR(191) DEFAULT NULL,
        \`phone\` VARCHAR(50) DEFAULT NULL,
        \`image_url\` TEXT DEFAULT NULL,
        \`cloudinary_public_id\` VARCHAR(255) DEFAULT NULL,
        \`order_num\` INT DEFAULT 0,
        \`is_active\` TINYINT(1) DEFAULT 1,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        KEY \`idx_faculty_order\` (\`is_active\`, \`order_num\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

      CREATE TABLE IF NOT EXISTS \`parent_downloads\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`title\` VARCHAR(255) NOT NULL,
        \`category\` VARCHAR(100) DEFAULT 'forms',
        \`class_grade\` VARCHAR(50) DEFAULT 'all',
        \`file_url\` TEXT NOT NULL,
        \`cloudinary_public_id\` VARCHAR(255) DEFAULT NULL,
        \`file_size\` INT DEFAULT NULL,
        \`description\` TEXT DEFAULT NULL,
        \`is_active\` TINYINT(1) DEFAULT 1,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        KEY \`idx_downloads_cat\` (\`category\`, \`is_active\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

      CREATE TABLE IF NOT EXISTS \`student_achievements\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`title\` VARCHAR(255) NOT NULL,
        \`student_name\` VARCHAR(255) DEFAULT NULL,
        \`class_grade\` VARCHAR(50) DEFAULT NULL,
        \`category\` VARCHAR(100) DEFAULT 'academic',
        \`achievement_date\` VARCHAR(50) DEFAULT NULL,
        \`description\` TEXT DEFAULT NULL,
        \`image_url\` TEXT DEFAULT NULL,
        \`cloudinary_public_id\` VARCHAR(255) DEFAULT NULL,
        \`is_active\` TINYINT(1) DEFAULT 1,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        KEY \`idx_achievements_cat\` (\`category\`, \`is_active\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

      CREATE TABLE IF NOT EXISTS \`ssc_toppers\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`student_name\` VARCHAR(255) NOT NULL,
        \`percentage\` VARCHAR(50) NOT NULL,
        \`total_marks\` VARCHAR(50) DEFAULT NULL,
        \`rank_num\` INT DEFAULT 1,
        \`academic_year\` VARCHAR(50) NOT NULL,
        \`image_url\` TEXT DEFAULT NULL,
        \`cloudinary_public_id\` VARCHAR(255) DEFAULT NULL,
        \`stream\` VARCHAR(100) DEFAULT NULL,
        \`remarks\` TEXT DEFAULT NULL,
        \`is_active\` TINYINT(1) DEFAULT 1,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

      CREATE TABLE IF NOT EXISTS \`student_life\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`title\` VARCHAR(255) NOT NULL,
        \`category\` VARCHAR(100) NOT NULL,
        \`class_grade\` VARCHAR(50) DEFAULT NULL,
        \`description\` TEXT DEFAULT NULL,
        \`image_url\` TEXT DEFAULT NULL,
        \`images_json\` LONGTEXT DEFAULT NULL,
        \`is_active\` TINYINT(1) DEFAULT 1,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        KEY \`idx_student_life_cat\` (\`category\`, \`is_active\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

      CREATE TABLE IF NOT EXISTS \`academics\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`type\` VARCHAR(100) NOT NULL,
        \`title\` VARCHAR(255) NOT NULL,
        \`content\` TEXT DEFAULT NULL,
        \`file_url\` TEXT DEFAULT NULL,
        \`cloudinary_public_id\` VARCHAR(255) DEFAULT NULL,
        \`section_key\` VARCHAR(100) DEFAULT NULL,
        \`class_grade\` VARCHAR(100) DEFAULT NULL,
        \`highlights\` TEXT DEFAULT NULL,
        \`timings\` VARCHAR(100) DEFAULT NULL,
        \`age_criteria\` VARCHAR(100) DEFAULT NULL,
        \`event_date\` VARCHAR(50) DEFAULT NULL,
        \`exam_type\` VARCHAR(100) DEFAULT NULL,
        \`image_url\` TEXT DEFAULT NULL,
        \`is_active\` TINYINT(1) DEFAULT 1,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

      CREATE TABLE IF NOT EXISTS \`circulars_holidays\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`type\` VARCHAR(50) NOT NULL,
        \`title\` VARCHAR(255) NOT NULL,
        \`event_date\` VARCHAR(50) DEFAULT NULL,
        \`file_url\` TEXT DEFAULT NULL,
        \`cloudinary_public_id\` VARCHAR(255) DEFAULT NULL,
        \`description\` TEXT DEFAULT NULL,
        \`is_active\` TINYINT(1) DEFAULT 1,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `;

    await pool.query(schema);
    logger.info('✅ MySQL Schema & Tables verified successfully');

    // Step 3: Auto-seed default admin user if users table is empty
    const [users] = await pool.query('SELECT COUNT(*) as count FROM users');
    if (users[0].count === 0) {
      const bcrypt = require('bcryptjs');
      const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123', 12);
      await pool.query(
        'INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)',
        [process.env.ADMIN_EMAIL || 'admin@dynamic.in', hash, 'Demo Administrator', 'admin']
      );
    }
  } catch (err) {
    logger.error('❌ Failed to connect to MySQL database:', err.message);
    throw err;
  }
}

module.exports = { db, initDatabase };
