
-- ============================================================
-- Database: school_demo
-- Fictional school demonstration database
-- Compatible with MySQL 5.7+, MySQL 8.0+, MariaDB 10.3+
-- ============================================================

SET FOREIGN_KEY_CHECKS = 0;
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET time_zone = "+00:00";

-- Drop existing tables to ensure clean schema recreation
DROP TABLE IF EXISTS `circulars_holidays`;
DROP TABLE IF EXISTS `academics`;
DROP TABLE IF EXISTS `student_life`;
DROP TABLE IF EXISTS `ssc_toppers`;
DROP TABLE IF EXISTS `student_achievements`;
DROP TABLE IF EXISTS `parent_downloads`;
DROP TABLE IF EXISTS `faculty`;
DROP TABLE IF EXISTS `gallery`;
DROP TABLE IF EXISTS `upcoming_events`;
DROP TABLE IF EXISTS `ticker_items`;
DROP TABLE IF EXISTS `announcements`;
DROP TABLE IF EXISTS `alumni_registrations`;
DROP TABLE IF EXISTS `contact_inquiries`;
DROP TABLE IF EXISTS `admission_enquiries`;
DROP TABLE IF EXISTS `users`;

-- --------------------------------------------------------
-- Table structure for table `users`
-- --------------------------------------------------------
CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `email` VARCHAR(191) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `name` VARCHAR(255) DEFAULT 'School Admin',
  `role` VARCHAR(50) DEFAULT 'admin',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `admission_enquiries`
-- --------------------------------------------------------
CREATE TABLE `admission_enquiries` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `student_name` VARCHAR(255) NOT NULL,
  `parent_name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `phone` VARCHAR(50) NOT NULL,
  `dob` VARCHAR(50) DEFAULT NULL,
  `class_applied` VARCHAR(100) NOT NULL,
  `message` TEXT DEFAULT NULL,
  `status` VARCHAR(50) DEFAULT 'new',
  `admin_notes` TEXT DEFAULT NULL,
  `submitted_from` VARCHAR(255) DEFAULT NULL,
  `ip_address` VARCHAR(100) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `idx_admissions_status` (`status`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `contact_inquiries`
-- --------------------------------------------------------
CREATE TABLE `contact_inquiries` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `phone` VARCHAR(50) DEFAULT NULL,
  `subject` VARCHAR(255) NOT NULL,
  `message` TEXT NOT NULL,
  `status` VARCHAR(50) DEFAULT 'new',
  `admin_notes` TEXT DEFAULT NULL,
  `submitted_from` VARCHAR(255) DEFAULT NULL,
  `ip_address` VARCHAR(100) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `idx_contacts_status` (`status`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `alumni_registrations`
-- --------------------------------------------------------
CREATE TABLE `alumni_registrations` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `phone` VARCHAR(50) DEFAULT NULL,
  `graduation_year` VARCHAR(50) DEFAULT NULL,
  `passout_year` VARCHAR(50) DEFAULT NULL,
  `current_occupation` VARCHAR(255) DEFAULT NULL,
  `message` TEXT DEFAULT NULL,
  `status` VARCHAR(50) DEFAULT 'new',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `announcements`
-- --------------------------------------------------------
CREATE TABLE `announcements` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `content` TEXT NOT NULL,
  `priority` VARCHAR(50) DEFAULT 'medium',
  `expires_at` VARCHAR(50) DEFAULT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `idx_announcements_active` (`is_active`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `ticker_items`
-- --------------------------------------------------------
CREATE TABLE `ticker_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `text` TEXT NOT NULL,
  `link` VARCHAR(500) DEFAULT NULL,
  `order_num` INT DEFAULT 0,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `idx_ticker_active` (`is_active`, `order_num`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `upcoming_events`
-- --------------------------------------------------------
CREATE TABLE `upcoming_events` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `type` VARCHAR(50) DEFAULT 'general',
  `event_date` VARCHAR(50) NOT NULL,
  `event_time` VARCHAR(50) DEFAULT NULL,
  `venue` VARCHAR(255) DEFAULT NULL,
  `description` TEXT DEFAULT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `idx_events_active` (`is_active`, `event_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `gallery`
-- --------------------------------------------------------
CREATE TABLE `gallery` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `category` VARCHAR(100) NOT NULL,
  `class_grade` VARCHAR(50) DEFAULT NULL,
  `image_url` TEXT DEFAULT NULL,
  `cloudinary_public_id` VARCHAR(255) DEFAULT NULL,
  `images_json` LONGTEXT DEFAULT NULL,
  `description` TEXT DEFAULT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `idx_gallery_cat` (`category`, `is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `faculty`
-- --------------------------------------------------------
CREATE TABLE `faculty` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `designation` VARCHAR(255) NOT NULL,
  `department` VARCHAR(100) DEFAULT NULL,
  `qualification` VARCHAR(255) DEFAULT NULL,
  `experience` VARCHAR(100) DEFAULT NULL,
  `email` VARCHAR(191) DEFAULT NULL,
  `phone` VARCHAR(50) DEFAULT NULL,
  `image_url` TEXT DEFAULT NULL,
  `cloudinary_public_id` VARCHAR(255) DEFAULT NULL,
  `order_num` INT DEFAULT 0,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `idx_faculty_order` (`is_active`, `order_num`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `parent_downloads`
-- --------------------------------------------------------
CREATE TABLE `parent_downloads` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `category` VARCHAR(100) DEFAULT 'forms',
  `class_grade` VARCHAR(50) DEFAULT 'all',
  `file_url` TEXT NOT NULL,
  `cloudinary_public_id` VARCHAR(255) DEFAULT NULL,
  `file_size` INT DEFAULT NULL,
  `description` TEXT DEFAULT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `idx_downloads_cat` (`category`, `is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `student_achievements`
-- --------------------------------------------------------
CREATE TABLE `student_achievements` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `student_name` VARCHAR(255) DEFAULT NULL,
  `class_grade` VARCHAR(50) DEFAULT NULL,
  `category` VARCHAR(100) DEFAULT 'academic',
  `achievement_date` VARCHAR(50) DEFAULT NULL,
  `description` TEXT DEFAULT NULL,
  `image_url` TEXT DEFAULT NULL,
  `cloudinary_public_id` VARCHAR(255) DEFAULT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `idx_achievements_cat` (`category`, `is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `ssc_toppers`
-- --------------------------------------------------------
CREATE TABLE `ssc_toppers` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `student_name` VARCHAR(255) NOT NULL,
  `percentage` VARCHAR(50) NOT NULL,
  `total_marks` VARCHAR(50) DEFAULT NULL,
  `rank_num` INT DEFAULT 1,
  `academic_year` VARCHAR(50) NOT NULL,
  `image_url` TEXT DEFAULT NULL,
  `cloudinary_public_id` VARCHAR(255) DEFAULT NULL,
  `stream` VARCHAR(100) DEFAULT NULL,
  `remarks` TEXT DEFAULT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `student_life`
-- --------------------------------------------------------
CREATE TABLE `student_life` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `category` VARCHAR(100) NOT NULL,
  `class_grade` VARCHAR(50) DEFAULT NULL,
  `description` TEXT DEFAULT NULL,
  `image_url` TEXT DEFAULT NULL,
  `images_json` LONGTEXT DEFAULT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `idx_student_life_cat` (`category`, `is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `academics`
-- --------------------------------------------------------
CREATE TABLE `academics` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `type` VARCHAR(100) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `content` TEXT DEFAULT NULL,
  `file_url` TEXT DEFAULT NULL,
  `cloudinary_public_id` VARCHAR(255) DEFAULT NULL,
  `section_key` VARCHAR(100) DEFAULT NULL,
  `class_grade` VARCHAR(100) DEFAULT NULL,
  `highlights` TEXT DEFAULT NULL,
  `timings` VARCHAR(100) DEFAULT NULL,
  `age_criteria` VARCHAR(100) DEFAULT NULL,
  `event_date` VARCHAR(50) DEFAULT NULL,
  `exam_type` VARCHAR(100) DEFAULT NULL,
  `image_url` TEXT DEFAULT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `circulars_holidays`
-- --------------------------------------------------------
CREATE TABLE `circulars_holidays` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `type` VARCHAR(50) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `event_date` VARCHAR(50) DEFAULT NULL,
  `file_url` TEXT DEFAULT NULL,
  `cloudinary_public_id` VARCHAR(255) DEFAULT NULL,
  `description` TEXT DEFAULT NULL,
  `is_active` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================

-- Synthetic demo records
INSERT INTO `users` (`email`, `password_hash`, `name`, `role`) VALUES ('admin@dynamic.in', '$2b$12$D6iJO0zTuZrcRR8bNE80WuqtTWL1x614yykxG4Bd/bOPJyf3mD1nS', 'Demo Administrator', 'admin');
INSERT INTO `admission_enquiries` (`student_name`, `parent_name`, `email`, `phone`, `dob`, `class_applied`, `message`) VALUES ('Ari Sample', 'Robin Sample', 'family@example.invalid', '1234567890', '2018-05-12', 'Class 3', 'Sample enquiry about the reading club.');
INSERT INTO `contact_inquiries` (`name`, `email`, `phone`, `subject`, `message`) VALUES ('Rowan Sample', 'visitor@example.invalid', '1234567890', 'Demo campus visit', 'Is the sample library open during the learning afternoon?');
INSERT INTO `alumni_registrations` (`name`, `email`, `phone`, `graduation_year`, `passout_year`, `current_occupation`, `message`) VALUES ('Kit Example', 'alumni@example.invalid', '1234567890', '2024', '2024', 'Illustrator', 'A fictional alumni profile.');
INSERT INTO `announcements` (`title`, `content`, `priority`) VALUES ('Learning afternoon', 'Bring a notebook to the sample library on Friday.', 'medium');
INSERT INTO `ticker_items` (`text`, `link`, `order_num`) VALUES ('Explore the sample learning calendar.', '/academic-calendar.html', 1);
INSERT INTO `ticker_items` (`text`, `order_num`) VALUES ('The demo library welcomes readers.', 2);
INSERT INTO `upcoming_events` (`title`, `event_date`, `event_time`, `venue`, `description`) VALUES ('Paper bridge workshop', '2027-04-16', '14:00', 'Demo studio', 'Build and compare paper bridges in small groups.');
INSERT INTO `gallery` (`title`, `category`, `image_url`, `description`) VALUES ('Illustrated demo campus', 'campus', '/uploads/gallery/demo-campus.png', 'An illustration of the fictional campus.');
INSERT INTO `faculty` (`name`, `designation`, `order_num`, `department`, `email`, `image_url`) VALUES ('Mira Dev', 'Principal', 1, 'Administration', 'educator1@example.invalid', '/uploads/faculty/demo-portrait.png');
INSERT INTO `faculty` (`name`, `designation`, `order_num`, `department`, `email`, `image_url`) VALUES ('Ishan Vora', 'Vice Principal', 2, 'Mathematics', 'educator2@example.invalid', '/uploads/faculty/demo-portrait.png');
INSERT INTO `faculty` (`name`, `designation`, `order_num`, `department`, `email`, `image_url`) VALUES ('Tara Raman', 'Head Teacher', 3, 'Languages', 'educator3@example.invalid', '/uploads/faculty/demo-portrait.png');
INSERT INTO `faculty` (`name`, `designation`, `order_num`, `department`, `email`, `image_url`) VALUES ('Neel Suri', 'Teacher', 4, 'Primary', 'educator4@example.invalid', '/uploads/faculty/demo-portrait.png');
INSERT INTO `parent_downloads` (`title`, `file_url`, `description`, `category`) VALUES ('Sample family guide', '/uploads/parent-downloads/demo-guide.pdf', 'Fictional details for the learning afternoon.', 'forms');
INSERT INTO `student_achievements` (`title`, `student_name`, `class_grade`, `category`, `description`, `achievement_date`) VALUES ('Paper bridge challenge', 'Esha Sample', '7', 'academic', 'Designed a paper bridge for the classroom display.', '2027-03-12');
INSERT INTO `ssc_toppers` (`student_name`, `percentage`, `total_marks`, `rank_num`, `academic_year`, `remarks`) VALUES ('Ari Example', '92%', '460 / 500', 1, '2026-27', 'Fictional demonstration result.');
INSERT INTO `ssc_toppers` (`student_name`, `percentage`, `total_marks`, `rank_num`, `academic_year`, `remarks`) VALUES ('Kit Sample', '91%', '455 / 500', 2, '2026-27', 'Fictional demonstration result.');
INSERT INTO `ssc_toppers` (`student_name`, `percentage`, `total_marks`, `rank_num`, `academic_year`, `remarks`) VALUES ('Jules Example', '90%', '450 / 500', 3, '2026-27', 'Fictional demonstration result.');
INSERT INTO `academics` (`type`, `section_key`, `title`, `content`, `timings`) VALUES ('program', 'primary', 'Primary discovery studio', 'Read, measure and draw during small-group workshops.', '09:00 to 14:00');
INSERT INTO `academics` (`type`, `title`, `content`, `file_url`, `class_grade`) VALUES ('syllabus', 'Sample reading workshop', 'Plan a reading circle with the sample family guide.', '/uploads/parent-downloads/demo-guide.pdf', '3');
INSERT INTO `academics` (`type`, `title`, `content`, `event_date`) VALUES ('calendar', 'Learning afternoon', 'Meet in the demo library.', '2027-04-16');
SET FOREIGN_KEY_CHECKS = 1;
