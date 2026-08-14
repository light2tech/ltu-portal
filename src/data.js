// Initial Student Portal Data

export const initialStudentProfile = {
  fullName: "Claudius Light",
  preferredName: "Claudius",
  email: "claudius@lighttech.edu.ng",
  studentId: "LTU/CS/24/1007",
  level: "300 Level",
  faculty: "Faculty of Computer Science",
  department: "Computer Science",
  advisorName: "Dr. Alan Turing",
  phone: "+234 800 123 4567",
  avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
  cgpa: "3.82 / 4.00",
  totalUnits: 18,
  attendancePercentage: 96,
  feeStatus: "Paid",
  isTuitionPaid: true,
  tuitionBalance: 0
};

export const levelCoursesMap = {
  '100 Level': [
    { id: 'c101', code: 'CSC 101', title: 'Introduction to Computer Science & Logic', units: 3, lecturer: 'Dr. O. Adebayo', venue: 'LTU Lab 1', day: 'Mon & Wed', time: '08:00 AM - 10:00 AM' },
    { id: 'c102', code: 'MTH 101', title: 'General Mathematics I (Calculus & Algebra)', units: 3, lecturer: 'Prof. K. Ibrahim', venue: 'Math Hall A', day: 'Tue & Thu', time: '10:00 AM - 12:00 PM' },
    { id: 'c103', code: 'PHY 101', title: 'General Physics I (Mechanics & Waves)', units: 3, lecturer: 'Dr. F. Okon', venue: 'Science LT 1', day: 'Mon & Fri', time: '12:00 PM - 02:00 PM' },
    { id: 'c104', code: 'CMP 101', title: 'Fundamentals of Information Technology', units: 3, lecturer: 'Engr. S. Bello', venue: 'IT Center 2', day: 'Wednesday', time: '02:00 PM - 05:00 PM' },
    { id: 'c105', code: 'GST 111', title: 'Communication in English & Study Skills', units: 2, lecturer: 'Dr. E. Mensah', venue: 'Main Auditorium', day: 'Thursday', time: '08:00 AM - 10:00 AM' },
    { id: 'c106', code: 'GST 113', title: 'Nigerian Peoples, Culture & Heritage', units: 2, lecturer: 'Mrs. A. Yusuf', venue: 'LTU LT 2', day: 'Friday', time: '09:00 AM - 11:00 AM' },
    { id: 'c107', code: 'CMP 103', title: 'Problem Solving & Programming in C', units: 3, lecturer: 'Dr. C. Nsame', venue: 'LTU Lab 3', day: 'Tuesday', time: '02:00 PM - 04:00 PM' },
    { id: 'c108', code: 'CHM 101', title: 'General Physical Chemistry I', units: 2, lecturer: 'Prof. J. McCarthy', venue: 'Science LT 3', day: 'Monday', time: '02:00 PM - 04:00 PM' }
  ],
  '200 Level': [
    { id: 'c201', code: 'CSC 201', title: 'Object-Oriented Programming in Java', units: 3, lecturer: 'Dr. O. Adebayo', venue: 'LTU Lab 2', day: 'Mon & Wed', time: '09:00 AM - 11:00 AM' },
    { id: 'c202', code: 'MTH 201', title: 'Linear Algebra & Discrete Structures', units: 3, lecturer: 'Prof. K. Ibrahim', venue: 'Math Hall B', day: 'Tue & Thu', time: '11:00 AM - 01:00 PM' },
    { id: 'c203', code: 'CMP 203', title: 'Computer Architecture & Logic Design', units: 3, lecturer: 'Engr. S. Bello', venue: 'Hardware Lab', day: 'Mon & Fri', time: '01:00 PM - 03:00 PM' },
    { id: 'c204', code: 'CMP 205', title: 'Web Application Development', units: 3, lecturer: 'Dr. C. Nsame', venue: 'IT Center 1', day: 'Wednesday', time: '10:00 AM - 01:00 PM' },
    { id: 'c205', code: 'STA 201', title: 'Probability & Applied Statistics', units: 3, lecturer: 'Dr. F. Okon', venue: 'Science LT 2', day: 'Thursday', time: '02:00 PM - 04:00 PM' },
    { id: 'c206', code: 'GST 222', title: 'Peace Studies & Conflict Resolution', units: 2, lecturer: 'Dr. E. Mensah', venue: 'Main Auditorium', day: 'Friday', time: '08:00 AM - 10:00 AM' },
    { id: 'c207', code: 'CMP 207', title: 'Data Communication Fundamentals', units: 3, lecturer: 'Mrs. A. Yusuf', venue: 'LTU LT 1', day: 'Tuesday', time: '08:00 AM - 10:00 AM' }
  ],
  '300 Level': [
    { id: 'course-1', code: 'CSC 301', title: 'Data Structures & Algorithms', units: 3, lecturer: 'Dr. O. Adebayo', venue: 'LTU Lab 2', day: 'Mon & Wed', time: '09:30 AM - 11:30 AM' },
    { id: 'course-2', code: 'MTH 205', title: 'Advanced Calculus & Linear Algebra', units: 3, lecturer: 'Prof. K. Ibrahim', venue: 'Math Hall A', day: 'Tue & Thu', time: '02:00 PM - 04:00 PM' },
    { id: 'course-3', code: 'CMP 305', title: 'Database Systems & Analytics', units: 3, lecturer: 'Dr. C. Nsame', venue: 'IT Center 1', day: 'Mon & Fri', time: '11:30 AM - 01:00 PM' },
    { id: 'course-4', code: 'CMP 307', title: 'Operating Systems Concepts', units: 3, lecturer: 'Engr. S. Bello', venue: 'LTU LT 4', day: 'Wed & Fri', time: '01:30 PM - 03:00 PM' },
    { id: 'course-5', code: 'CMP 309', title: 'Computer Networks & Protocols', units: 3, lecturer: 'Dr. F. Okon', venue: 'Network Lab', day: 'Tuesday', time: '10:00 AM - 01:00 PM' },
    { id: 'course-6', code: 'CMP 311', title: 'Software Engineering Principles', units: 3, lecturer: 'Mrs. A. Yusuf', venue: 'LTU LT 1', day: 'Thursday', time: '09:00 AM - 12:00 PM' },
    { id: 'course-7', code: 'GST 301', title: 'Entrepreneurship & Innovation', units: 2, lecturer: 'Dr. E. Mensah', venue: 'Main Auditorium', day: 'Friday', time: '03:00 PM - 05:00 PM' },
    { id: 'course-8', code: 'AI 302', title: 'Ethical Issues in Artificial Intelligence', units: 2, lecturer: 'Prof. J. McCarthy', venue: 'AI Center', day: 'Wednesday', time: '04:00 PM - 06:00 PM' }
  ],
  '400 Level': [
    { id: 'c401', code: 'CSC 401', title: 'Software Architecture & Design Patterns', units: 3, lecturer: 'Dr. O. Adebayo', venue: 'LTU Lab 4', day: 'Mon & Wed', time: '10:00 AM - 12:00 PM' },
    { id: 'c402', code: 'CMP 403', title: 'Compiler Construction & Grammars', units: 3, lecturer: 'Engr. S. Bello', venue: 'LTU LT 3', day: 'Tue & Thu', time: '09:00 AM - 11:00 AM' },
    { id: 'c403', code: 'CMP 405', title: 'Artificial Intelligence & Machine Learning', units: 3, lecturer: 'Prof. J. McCarthy', venue: 'AI Center', day: 'Wed & Fri', time: '01:00 PM - 03:00 PM' },
    { id: 'c404', code: 'CMP 407', title: 'Cloud Computing & Distributed Systems', units: 3, lecturer: 'Dr. C. Nsame', venue: 'Cloud Lab', day: 'Thursday', time: '11:00 AM - 02:00 PM' },
    { id: 'c405', code: 'CMP 409', title: 'Cyber Security & Network Defense', units: 3, lecturer: 'Dr. F. Okon', venue: 'Security Lab', day: 'Tuesday', time: '01:00 PM - 04:00 PM' },
    { id: 'c406', code: 'CMP 499', title: 'Final Year Research Project', units: 6, lecturer: 'Dr. O. Adebayo & Faculty', venue: 'Research Office', day: 'Fridays', time: '09:00 AM - 04:00 PM' }
  ]
};

export function getCoursesForLevel(level = '100 Level', isNewlyRegistered = false) {
  const base = levelCoursesMap[level] || levelCoursesMap['100 Level'];
  return base.map((c, index) => ({
    ...c,
    // If registered student or demo, default status. For newly registered, all are Available until fees paid & registered.
    status: (isNewlyRegistered ? 'Available' : (index < 6 ? 'Registered' : 'Available'))
  }));
}

export function getTimetableForLevel(level = '100 Level') {
  const courses = levelCoursesMap[level] || levelCoursesMap['100 Level'];
  const dates = ['2026-11-20', '2026-11-22', '2026-11-25', '2026-11-27', '2026-11-29', '2026-12-02'];
  return courses.slice(0, 5).map((c, idx) => ({
    courseCode: c.code,
    courseTitle: c.title,
    date: dates[idx % dates.length],
    time: '09:00 AM - 12:00 PM',
    venue: c.venue || 'Main Exam Hall',
    invigilator: c.lecturer || 'Exam Board'
  }));
}

export function getResultsForLevel(level = '100 Level') {
  if (level === '100 Level') {
    return []; // Fresh 100 level students have no published semester results yet
  }
  const courses = levelCoursesMap[level] || levelCoursesMap['100 Level'];
  const grades = ['A', 'A-', 'A', 'B+', 'A', 'A-'];
  const points = [15, 11.1, 15, 9.9, 15, 11.1];
  return courses.slice(0, 6).map((c, idx) => ({
    code: c.code,
    title: c.title,
    units: c.units,
    grade: grades[idx % grades.length],
    point: points[idx % points.length]
  }));
}

export const initialCourses = getCoursesForLevel('300 Level', false);
export const initialTimetable = getTimetableForLevel('300 Level');
export const initialResults = getResultsForLevel('300 Level');

export const initialTransactions = [
  { id: 'tx-1', transactionId: 'TXN-847291', date: '2026-08-01', description: '300 Level First Semester Tuition Deposit', amount: 150000, status: 'Paid' },
  { id: 'tx-2', transactionId: 'TXN-847292', date: '2026-08-02', description: 'ICT & e-Learning Infrastructure Fee', amount: 30000, status: 'Paid' }
];

export const initialAnnouncements = [
  { id: 'ann-1', title: 'Exam Timetable Released for First Semester 2024/2025 Session', category: 'Urgent', content: 'The official First Semester Examination timetable has been published. All students are advised to check their course schedules and resolve any invigilation clashes before November 30.', urgent: true, date: '2024-11-10' },
  { id: 'ann-2', title: 'Extended Library Hours During Revision & Examination Week', category: 'Library', content: 'The University Main Library will remain open 24/7 starting next Monday to support students preparing for upcoming midterms and finals. Free Wi-Fi and quiet study pods are available.', urgent: false, date: '2024-11-08' },
  { id: 'ann-3', title: 'Annual Light Tech Innovation & Career Fair 2024', category: 'Events', content: 'Registration is now open for students seeking internships and graduate trainee roles with top technology companies across Africa. Upload your resume via the Career Portal.', urgent: false, date: '2024-11-05' },
  { id: 'ann-4', title: 'Scheduled Campus Network Maintenance', category: 'General', content: 'Information Technology Services will undergo routine server maintenance this Saturday from 02:00 AM to 06:00 AM. Portal access will remain unaffected.', urgent: false, date: '2024-11-01' }
];

export const initialActivities = [
  { id: 'act-1', title: 'Lab Project 2 Submitted', details: 'CSC 301: Data Structures Implementation assignment submitted successfully.', timestamp: '2 hours ago' },
  { id: 'act-2', title: 'Grade Posted', details: 'Database Systems Midterm Exam: Grade A- (92%) recorded.', timestamp: 'Yesterday' },
  { id: 'act-3', title: 'Course Material Downloaded', details: 'Downloaded "Software Architecture & Microservices Patterns" PDF slides.', timestamp: 'Oct 24' },
  { id: 'act-4', title: 'Fee Payment Receipt Generated', details: 'Payment of ₦30,000 for ICT Infrastructure confirmed.', timestamp: 'Oct 16' }
];
