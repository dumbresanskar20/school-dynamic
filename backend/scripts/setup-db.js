const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { initDatabase, db } = require('../src/config/database');

const samples = {
  "admission_enquiries": [
    {
      "student_name": "Ari Sample",
      "parent_name": "Robin Sample",
      "email": "family@example.invalid",
      "phone": "1234567890",
      "dob": "2018-05-12",
      "class_applied": "Class 3",
      "message": "Sample enquiry about the reading club."
    }
  ],
  "contact_inquiries": [
    {
      "name": "Rowan Sample",
      "email": "visitor@example.invalid",
      "phone": "1234567890",
      "subject": "Demo campus visit",
      "message": "Is the sample library open during the learning afternoon?"
    }
  ],
  "alumni_registrations": [
    {
      "name": "Kit Example",
      "email": "alumni@example.invalid",
      "phone": "1234567890",
      "graduation_year": "2024",
      "passout_year": "2024",
      "current_occupation": "Illustrator",
      "message": "A fictional alumni profile."
    }
  ],
  "announcements": [
    {
      "title": "Learning afternoon",
      "content": "Bring a notebook to the sample library on Friday.",
      "priority": "medium"
    }
  ],
  "ticker_items": [
    {
      "text": "Explore the sample learning calendar.",
      "link": "/academic-calendar.html",
      "order_num": 1
    },
    {
      "text": "The demo library welcomes readers.",
      "order_num": 2
    }
  ],
  "upcoming_events": [
    {
      "title": "Paper bridge workshop",
      "event_date": "2027-04-16",
      "event_time": "14:00",
      "venue": "Demo studio",
      "description": "Build and compare paper bridges in small groups."
    }
  ],
  "gallery": [
    {
      "title": "Illustrated demo campus",
      "category": "campus",
      "image_url": "/uploads/gallery/demo-campus.png",
      "description": "An illustration of the fictional campus."
    }
  ],
  "faculty": [
    {
      "name": "Mira Dev",
      "designation": "Principal",
      "order_num": 1,
      "department": "Administration",
      "email": "educator1@example.invalid",
      "image_url": "/uploads/faculty/demo-portrait.png"
    },
    {
      "name": "Ishan Vora",
      "designation": "Vice Principal",
      "order_num": 2,
      "department": "Mathematics",
      "email": "educator2@example.invalid",
      "image_url": "/uploads/faculty/demo-portrait.png"
    },
    {
      "name": "Tara Raman",
      "designation": "Head Teacher",
      "order_num": 3,
      "department": "Languages",
      "email": "educator3@example.invalid",
      "image_url": "/uploads/faculty/demo-portrait.png"
    },
    {
      "name": "Neel Suri",
      "designation": "Teacher",
      "order_num": 4,
      "department": "Primary",
      "email": "educator4@example.invalid",
      "image_url": "/uploads/faculty/demo-portrait.png"
    }
  ],
  "parent_downloads": [
    {
      "title": "Sample family guide",
      "file_url": "/uploads/parent-downloads/demo-guide.pdf",
      "description": "Fictional details for the learning afternoon.",
      "category": "forms"
    }
  ],
  "student_achievements": [
    {
      "title": "Paper bridge challenge",
      "student_name": "Esha Sample",
      "class_grade": "7",
      "category": "academic",
      "description": "Designed a paper bridge for the classroom display.",
      "achievement_date": "2027-03-12"
    }
  ],
  "ssc_toppers": [
    {
      "student_name": "Ari Example",
      "percentage": "92%",
      "total_marks": "460 / 500",
      "rank_num": 1,
      "academic_year": "2026-27",
      "remarks": "Fictional demonstration result."
    },
    {
      "student_name": "Kit Sample",
      "percentage": "91%",
      "total_marks": "455 / 500",
      "rank_num": 2,
      "academic_year": "2026-27",
      "remarks": "Fictional demonstration result."
    },
    {
      "student_name": "Jules Example",
      "percentage": "90%",
      "total_marks": "450 / 500",
      "rank_num": 3,
      "academic_year": "2026-27",
      "remarks": "Fictional demonstration result."
    }
  ],
  "academics": [
    {
      "type": "program",
      "section_key": "primary",
      "title": "Primary discovery studio",
      "content": "Read, measure and draw during small-group workshops.",
      "timings": "09:00 to 14:00"
    },
    {
      "type": "syllabus",
      "title": "Sample reading workshop",
      "content": "Plan a reading circle with the sample family guide.",
      "file_url": "/uploads/parent-downloads/demo-guide.pdf",
      "class_grade": "3"
    },
    {
      "type": "calendar",
      "title": "Learning afternoon",
      "content": "Meet in the demo library.",
      "event_date": "2027-04-16"
    }
  ]
};

async function seed() {
  await initDatabase();
  const connection = await db.raw.getConnection();
  try {
    await connection.beginTransaction();
    for (const [table, records] of Object.entries(samples)) {
      const [existing] = await connection.query('SELECT 1 FROM ?? LIMIT 1', [table]);
      if (!existing.length) {
        for (const record of records) await connection.query('INSERT INTO ?? SET ?', [table, record]);
      }
    }
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
    await db.raw.end();
  }
}
seed().catch(error => { console.error(error.message); process.exitCode = 1; });
