import PocketBase from 'pocketbase';

if (!process.argv.includes('--demo')) {
  console.error('This seeder only creates synthetic demo data. Re-run with: npm run seed:demo');
  process.exit(1);
}

const baseUrl = process.env.PB_URL || 'http://127.0.0.1:8090';
const required = (name) => {
  const value = process.env[name];
  if (!value) throw new Error(`${name} must be set before seeding demo data.`);
  if (value.length < 16) throw new Error(`${name} must contain at least 16 characters.`);
  return value;
};

const superuserEmail = process.env.PB_SUPERUSER_EMAIL;
const superuserPassword = process.env.PB_SUPERUSER_PASSWORD;
if (!superuserEmail || !superuserPassword) {
  throw new Error('Set PB_SUPERUSER_EMAIL and PB_SUPERUSER_PASSWORD for a PocketBase superuser.');
}

const pb = new PocketBase(baseUrl);

async function findOrCreate(collection, filter, data) {
  try {
    return await pb.collection(collection).getFirstListItem(filter);
  } catch (error) {
    if (error?.status !== 404) throw error;
    return pb.collection(collection).create(data);
  }
}

async function seedDemo() {
  await pb.collection('_superusers').authWithPassword(superuserEmail, superuserPassword);

  const lecturer = await findOrCreate('users', 'email = "lecturer@demo.com"', {
    email: 'lecturer@demo.com',
    password: required('DEMO_LECTURER_PASSWORD'),
    passwordConfirm: process.env.DEMO_LECTURER_PASSWORD,
    name: 'Demo Lecturer',
    role: 'lecturer',
  });

  await findOrCreate('users', 'email = "admin@demo.com"', {
    email: 'admin@demo.com',
    password: required('DEMO_ADMIN_PASSWORD'),
    passwordConfirm: process.env.DEMO_ADMIN_PASSWORD,
    name: 'Demo Administrator',
    role: 'admin',
  });

  const studentsData = [
    { matric_number: 'DEMO/2026/001', full_name: 'Alex Johnson', department: 'Computer Science', level: '400', email: 'alex@example.test', phone: '' },
    { matric_number: 'DEMO/2026/002', full_name: 'Jordan Williams', department: 'Computer Science', level: '400', email: 'jordan@example.test', phone: '' },
    { matric_number: 'DEMO/2026/003', full_name: 'Taylor Brown', department: 'Computer Science', level: '400', email: 'taylor@example.test', phone: '' },
    { matric_number: 'DEMO/2026/004', full_name: 'Morgan Lee', department: 'Computer Science', level: '400', email: 'morgan@example.test', phone: '' },
    { matric_number: 'DEMO/2026/005', full_name: 'Casey Davis', department: 'Computer Science', level: '400', email: 'casey@example.test', phone: '' },
  ];
  const students = [];
  for (const student of studentsData) {
    students.push(await findOrCreate('students', `matric_number = "${student.matric_number}"`, student));
  }

  const coursesData = [
    { course_code: 'CSC 401', title: 'Software Engineering', unit: 3, lecturer: lecturer.id },
    { course_code: 'CSC 402', title: 'Database Systems', unit: 3, lecturer: lecturer.id },
  ];
  const courses = [];
  for (const course of coursesData) {
    courses.push(await findOrCreate('courses', `course_code = "${course.course_code}"`, course));
  }

  for (const student of students) {
    for (const course of courses) {
      await findOrCreate('course_enrollments', `student = "${student.id}" && course = "${course.id}"`, {
        student: student.id,
        course: course.id,
        session: process.env.DEMO_ACADEMIC_SESSION || '2026/2027',
      });
    }
  }

  console.log(`Created or verified ${students.length} synthetic students, ${courses.length} courses, and their enrollments.`);
  console.log('Demo accounts: lecturer@demo.com and admin@demo.com. Passwords came from your environment and are not printed.');
}

seedDemo().catch((error) => {
  console.error('Demo seed failed:', error.message || error);
  process.exitCode = 1;
});
