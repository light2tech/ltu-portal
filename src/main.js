console.log('🚀 LTU Student Portal loaded');

import { 
  initialStudentProfile, 
  initialCourses, 
  initialTimetable, 
  initialResults, 
  initialTransactions, 
  initialAnnouncements, 
  initialActivities,
  getCoursesForLevel,
  getTimetableForLevel,
  getResultsForLevel 
} from './data.js';
import { 
  firebaseLogin, 
  firebaseRegister, 
  firebaseLogout, 
  saveProfileToFirestore, 
  getProfileFromFirestore,
  subscribeToAuthState,
  getNextSerialStudentId,
  findUserByIdentifier,
  firebaseConfig 
} from './firebase.js';

// Application State
let state = {
  isLoggedIn: false,
  currentTab: 'dashboard', // dashboard, courses, timetable, results, attendance, fees, announcements, profile
  userEmail: '',
  userId: null,
  profile: { ...initialStudentProfile },
  courses: [...initialCourses],
  timetable: [...initialTimetable],
  results: [...initialResults],
  transactions: [...initialTransactions],
  announcements: [...initialAnnouncements],
  activities: [...initialActivities],
  searchQuery: '',
  announcementFilter: 'All',
  selectedAnnouncement: null,
  showPaymentModal: false,
  showRestrictionModal: false,
  paymentAmount: 180000,
  paymentSuccess: false,
  profileImageError: '',
  profileImageSizeKb: null,
  profileSaving: false,
  profileSavedSuccess: false,
  authScreenMode: 'login', // 'login' or 'register'
  authError: '',
  authSuccessMsg: '',
  registeredEmail: '',
  registeredStudentId: '',
  selectedRegisterDept: 'Computer Science',
  authLoading: false
};

// SVG Icon Helper Collection
const SVGIcons = {
  dashboard: `<svg class="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>`,
  courses: `<svg class="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>`,
  timetable: `<svg class="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>`,
  results: `<svg class="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/></svg>`,
  attendance: `<svg class="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/></svg>`,
  fees: `<svg class="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>`,
  announcements: `<svg class="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"/></svg>`,
  profile: `<svg class="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>`,
  arrowRight: `<svg class="w-3.5 h-3.5 inline-block shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>`,
  locationPin: `<svg class="w-4 h-4 text-blue-600 inline-block shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>`,
  clock: `<svg class="w-4 h-4 text-amber-600 inline-block shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`,
  teacher: `<svg class="w-4 h-4 text-emerald-600 inline-block shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>`,
  lock: `<svg class="w-3.5 h-3.5 text-slate-400 inline-block shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>`,
  alert: `<svg class="w-4 h-4 text-rose-600 inline-block shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>`,
  checkCircle: `<svg class="w-4 h-4 text-emerald-600 inline-block shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`,
  close: `<svg class="w-5 h-5 text-slate-400 hover:text-slate-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>`,
  plus: `<svg class="w-3.5 h-3.5 inline-block shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>`,
  minus: `<svg class="w-3.5 h-3.5 inline-block shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"/></svg>`,
  userPlus: `<svg class="w-4 h-4 inline-block shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"/></svg>`,
  login: `<svg class="w-4 h-4 inline-block shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"/></svg>`
};

// SVG School Crest Logo
function renderSchoolLogo(variant = 'horizontal', size = 'md', lightText = false) {
  const emblemSizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
    xl: 'w-20 h-20',
  };
  const sizeClass = emblemSizes[size] || emblemSizes.md;

  const logoSvg = `
    <svg viewBox="0 0 200 220" class="${sizeClass} drop-shadow-md shrink-0" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="shieldGrad" x1="100" y1="10" x2="100" y2="190" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#1e3a8a" />
          <stop offset="50%" stop-color="#2563eb" />
          <stop offset="100%" stop-color="#0f172a" />
        </linearGradient>
        <linearGradient id="orangeBorder" x1="0" y1="0" x2="200" y2="220" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#f97316" />
          <stop offset="50%" stop-color="#fb923c" />
          <stop offset="100%" stop-color="#ea580c" />
        </linearGradient>
        <linearGradient id="towerGrad" x1="100" y1="35" x2="100" y2="135" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#38bdf8" />
          <stop offset="30%" stop-color="#1d4ed8" />
          <stop offset="100%" stop-color="#0f172a" />
        </linearGradient>
        <linearGradient id="bookGrad" x1="100" y1="130" x2="100" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#ffffff" />
          <stop offset="100%" stop-color="#e2e8f0" />
        </linearGradient>
      </defs>

      <path d="M100 2 L103 18 L118 20 L105 28 L109 43 L100 33 L91 43 L95 28 L82 20 L97 18 Z" fill="#fde047" />
      <line x1="100" y1="0" x2="100" y2="25" stroke="#facc15" stroke-width="2.5" stroke-linecap="round" />
      <line x1="75" y1="12" x2="125" y2="12" stroke="#facc15" stroke-width="2" stroke-linecap="round" />

      <path d="M30 35 Q100 15 170 35 C170 120 140 180 100 205 C60 180 30 120 30 35 Z" fill="url(#shieldGrad)" stroke="url(#orangeBorder)" stroke-width="7" />
      <path d="M38 42 Q100 25 162 42 C162 115 135 170 100 193 C65 170 38 115 38 42 Z" fill="none" stroke="#f97316" stroke-width="2" stroke-dasharray="4 3" opacity="0.8" />

      <path d="M85 75 Q110 70 125 80 C120 105 130 115 115 140 Q105 155 100 160 Q95 150 90 130 Q80 110 85 75 Z" fill="#f97316" opacity="0.95" />
      <path d="M93 85 L102 85 L102 122 L116 122 L116 130 L93 130 Z" fill="#fef08a" stroke="#ca8a04" stroke-width="1" />

      <path d="M90 60 L110 60 L113 135 L87 135 Z" fill="url(#towerGrad)" stroke="#1e293b" stroke-width="2" />
      <rect x="91" y="45" width="18" height="15" rx="3" fill="#fef08a" stroke="#ea580c" stroke-width="2" />
      <line x1="100" y1="45" x2="100" y2="60" stroke="#ea580c" stroke-width="1.5" />

      <polygon points="100,52.5 15,30 25,75" fill="#fef08a" opacity="0.25" />
      <polygon points="100,52.5 185,30 175,75" fill="#fef08a" opacity="0.25" />

      <path d="M20 155 Q100 135 100 160 Q100 135 180 155 L170 195 Q100 175 100 200 Q100 175 30 195 Z" fill="url(#bookGrad)" stroke="#0f172a" stroke-width="3.5" />
      <path d="M100 160 L100 200" stroke="#0f172a" stroke-width="3" />
      <text x="40" y="182" fill="#0f172a" font-size="10" font-family="monospace" font-weight="bold">010101</text>
      <text x="115" y="182" fill="#0f172a" font-size="10" font-family="monospace" font-weight="bold">010101</text>
    </svg>
  `;

  if (variant === 'icon') return logoSvg;

  const textColor = lightText ? 'text-white' : 'text-slate-900';
  const subColor = lightText ? 'text-amber-400' : 'text-orange-600';

  return `
    <div class="flex items-center gap-3">
      ${logoSvg}
      <div class="text-left">
        <h2 class="font-black tracking-tight leading-tight uppercase ${size === 'lg' ? 'text-lg sm:text-xl' : 'text-sm sm:text-base'} ${textColor}">
          Light Tech <span class="${lightText ? 'text-sky-300' : 'text-blue-700'}">University</span>
        </h2>
        <p class="font-black tracking-widest text-[10px] sm:text-xs uppercase leading-none ${subColor}">
          OF AFRICA
        </p>
      </div>
    </div>
  `;
}

// Render Functions for Views
function renderHeader() {
  return `
    <header class="bg-white border-b border-slate-200/80 sticky top-0 z-30 shadow-xs">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        <div class="flex items-center gap-4">
          <button id="toggle-sidebar" class="p-2 rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden">
            <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
          </button>

          <div class="cursor-pointer" onclick="window.navigateTo('dashboard')">
            ${renderSchoolLogo('horizontal', 'sm')}
          </div>
        </div>

        <div class="flex items-center gap-3 sm:gap-4">
          <div class="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/60 text-emerald-700 text-xs font-semibold">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            Portal Live
          </div>

          <button onclick="window.navigateTo('announcements')" class="p-2 rounded-xl text-slate-500 hover:bg-slate-100 relative">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
            <span class="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500"></span>
          </button>

          <div class="flex items-center gap-3 pl-3 border-l border-slate-200">
            <img src="${state.profile.avatarUrl}" alt="Avatar" class="w-9 h-9 rounded-xl object-cover ring-2 ring-blue-500/20 cursor-pointer" onclick="window.navigateTo('profile')">
            <div class="hidden sm:block text-left cursor-pointer" onclick="window.navigateTo('profile')">
              <p class="text-xs font-extrabold text-slate-900 leading-tight">${state.profile.fullName}</p>
              <p class="text-[10px] font-semibold text-slate-500">${state.profile.studentId}</p>
            </div>
            <button onclick="window.handleLogout()" title="Sign Out" class="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors ml-1">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
            </button>
          </div>
        </div>

      </div>
    </header>
  `;
}

function renderSidebar() {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>' },
    { id: 'courses', label: 'Courses & Registration', icon: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>' },
    { id: 'timetable', label: 'Exam Timetable', icon: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>' },
    { id: 'results', label: 'Results & Transcript', icon: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/></svg>' },
    { id: 'attendance', label: 'Attendance Tracker', icon: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/></svg>' },
    { id: 'fees', label: 'Tuition & Fee Payment', icon: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>' },
    { id: 'announcements', label: 'Campus Announcements', icon: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"/></svg>' },
    { id: 'profile', label: 'Student Profile', icon: '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>' }
  ];

  return `
    <aside id="sidebar-container" class="w-64 bg-white border-r border-slate-200/80 shrink-0 hidden lg:block p-4">
      <div class="space-y-6">
        <div>
          <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 mb-2">Navigation Menu</p>
          <nav class="space-y-1">
            ${navItems.map(item => `
              <button 
                onclick="window.navigateTo('${item.id}')"
                class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-bold text-xs transition-all ${
                  state.currentTab === item.id 
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20' 
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }"
              >
                ${item.icon}
                <span>${item.label}</span>
              </button>
            `).join('')}
          </nav>
        </div>

        <div class="pt-4 border-t border-slate-100">
          <div class="p-3.5 bg-gradient-to-br from-slate-900 to-blue-950 rounded-2xl text-white">
            <p class="text-xs font-bold text-amber-400">Light Tech University</p>
            <p class="text-[11px] font-medium text-slate-300 mt-0.5">Faculty of Computing & IT</p>
            <p class="text-[10px] font-semibold text-slate-400 mt-2">Current Session: 2024/2025</p>
          </div>
        </div>
      </div>
    </aside>
  `;
}

// View Components
function renderDashboard() {
  const registeredCount = state.courses.filter(c => c.status === 'Registered').length;
  const totalRegisteredUnits = state.courses
    .filter(c => c.status === 'Registered')
    .reduce((sum, c) => sum + c.units, 0);

  const isPaid = state.profile.isTuitionPaid;
  const balance = state.profile.tuitionBalance ?? (isPaid ? 0 : 180000);
  const currentLevel = state.profile.level || '100 Level';

  return `
    <div class="space-y-6 animate-fade-in">
      <!-- Welcome Banner -->
      <div class="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl">
        <div class="relative z-10 max-w-2xl">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-semibold mb-3">
            ${currentLevel} • First Semester
          </span>
          <h2 class="text-2xl sm:text-3xl font-black tracking-tight">Welcome back, ${state.profile.preferredName || 'Student'}!</h2>
          <p class="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
            Welcome to your ${currentLevel} student portal at Light Tech University of Africa. Review your current GPA, exam schedule, and registered courses below.
          </p>
        </div>
      </div>

      <!-- Overview Stats Grid -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div class="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <p class="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Current CGPA</p>
          <h3 class="text-2xl font-black text-slate-900 mt-1">${state.profile.cgpa}</h3>
          <p class="text-[11px] font-semibold text-emerald-600 mt-1">${currentLevel === '100 Level' ? 'Fresh Student Standing' : 'Academic Standing'}</p>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <p class="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Registered Units</p>
          <h3 class="text-2xl font-black text-slate-900 mt-1">${totalRegisteredUnits} Units</h3>
          <p class="text-[11px] font-semibold text-blue-600 mt-1">${registeredCount} Active Courses</p>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <p class="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Attendance Rate</p>
          <h3 class="text-2xl font-black text-slate-900 mt-1">${state.profile.attendancePercentage}%</h3>
          <p class="text-[11px] font-semibold text-emerald-600 mt-1">Good Attendance</p>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <p class="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Tuition Balance</p>
          <h3 class="text-2xl font-black ${balance > 0 ? 'text-rose-600' : 'text-slate-900'} mt-1">₦${balance.toLocaleString()}</h3>
          ${isPaid ? `
            <span class="text-[11px] font-bold text-emerald-600 mt-1 inline-block">✓ Tuition Paid</span>
          ` : `
            <button onclick="window.navigateTo('fees')" class="text-[11px] font-extrabold text-rose-600 hover:underline mt-1 inline-block">Pay School Fees →</button>
          `}
        </div>
      </div>

      <!-- Registered Courses Summary & Announcements -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-extrabold text-slate-900 text-base">Your Active ${currentLevel} Courses</h3>
            <button onclick="window.navigateTo('courses')" class="text-xs font-bold text-blue-600 hover:underline">Manage Registration →</button>
          </div>

          ${state.courses.filter(c => c.status === 'Registered').length === 0 ? `
            <div class="p-6 text-center bg-slate-50 border border-slate-200/60 rounded-2xl space-y-2">
              <p class="font-extrabold text-xs text-slate-700">No Courses Registered Yet</p>
              <p class="text-[11px] text-slate-500 font-medium">
                ${isPaid ? 'You have cleared your school fees. Go to the Course Registration tab to select your first semester courses.' : 'Course registration is locked until you pay your school fees under the Fees tab.'}
              </p>
              <button onclick="window.navigateTo('courses')" class="mt-1 py-2 px-4 bg-blue-600 text-white font-bold text-xs rounded-xl inline-block cursor-pointer">
                Go to Course Registration →
              </button>
            </div>
          ` : `
            <div class="divide-y divide-slate-100">
              ${state.courses.filter(c => c.status === 'Registered').map(c => `
                <div class="py-3 flex items-center justify-between gap-4">
                  <div>
                    <span class="inline-block px-2 py-0.5 bg-blue-50 text-blue-700 font-extrabold text-[10px] rounded mb-1">${c.code}</span>
                    <p class="font-bold text-slate-900 text-xs sm:text-sm">${c.title}</p>
                    <p class="text-[11px] font-medium text-slate-500">${c.lecturer} • ${c.venue}</p>
                  </div>
                  <div class="text-right">
                    <span class="text-xs font-bold text-slate-800">${c.units} Units</span>
                    <p class="text-[10px] font-medium text-slate-400">${c.time}</p>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>

        <div class="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-extrabold text-slate-900 text-base">Latest Announcements</h3>
            <button onclick="window.navigateTo('announcements')" class="text-xs font-bold text-blue-600 hover:underline">View All →</button>
          </div>

          <div class="space-y-3">
            ${state.announcements.slice(0, 3).map(a => `
              <div class="p-3 bg-slate-50 rounded-xl border border-slate-200/60 cursor-pointer hover:bg-slate-100 transition-colors" onclick="window.navigateTo('announcements')">
                <span class="text-[10px] font-extrabold px-2 py-0.5 rounded ${a.urgent ? 'bg-rose-100 text-rose-800' : 'bg-blue-100 text-blue-800'}">${a.category}</span>
                <p class="font-bold text-slate-900 text-xs mt-1 leading-snug">${a.title}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderCourses() {
  const registeredCount = state.courses.filter(c => c.status === 'Registered').length;
  const totalRegisteredUnits = state.courses
    .filter(c => c.status === 'Registered')
    .reduce((sum, c) => sum + c.units, 0);

  const isPaid = state.profile.isTuitionPaid;
  const balance = state.profile.tuitionBalance ?? (isPaid ? 0 : 180000);
  const currentLevel = state.profile.level || '100 Level';

  return `
    <div class="space-y-6 animate-fade-in">
      
      <!-- SCHOOL FEES UNPAID RESTRICTION WARNING BANNER -->
      ${!isPaid ? `
        <div class="p-5 bg-rose-50/90 border-2 border-rose-300 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm animate-fade-in">
          <div class="flex items-start gap-3">
            <div class="p-2.5 bg-rose-100 text-rose-700 rounded-2xl shrink-0 mt-0.5">
              ${SVGIcons.alert}
            </div>
            <div>
              <h3 class="font-extrabold text-rose-950 text-sm sm:text-base flex items-center gap-2">
                <span>Course Registration Restricted</span>
                <span class="px-2 py-0.5 bg-rose-600 text-white rounded text-[10px] font-black uppercase tracking-wider">Unpaid School Fees</span>
              </h3>
              <p class="text-xs text-rose-800 font-medium mt-1 leading-relaxed">
                You are registered as a <strong>${currentLevel}</strong> student. Official University regulations strictly require complete school fee payment (<strong>₦${balance.toLocaleString()}</strong>) before registering for First Semester courses.
              </p>
            </div>
          </div>
          <button onclick="window.navigateTo('fees')" class="py-3 px-5 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-rose-600/20 shrink-0 whitespace-nowrap cursor-pointer transition-colors flex items-center gap-2">
            <span>Pay School Fees Now</span> ${SVGIcons.arrowRight}
          </button>
        </div>
      ` : ''}

      <div class="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Course Registration Portal</h2>
          <p class="text-xs sm:text-sm text-slate-500 font-medium mt-1">${currentLevel} • First Semester 2024/2025 • Maximum Credit Limit: 24 Units</p>
        </div>
        <div class="bg-blue-50 border border-blue-200 px-4 py-2.5 rounded-2xl text-right">
          <p class="text-[10px] font-extrabold text-blue-600 uppercase">Registered Credits</p>
          <p class="text-lg font-black text-blue-950">${totalRegisteredUnits} / 24 Units</p>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div class="p-5 border-b border-slate-100 flex items-center justify-between">
          <h3 class="font-extrabold text-slate-900 text-base">Available ${currentLevel} Departmental Courses</h3>
          <span class="text-xs font-semibold text-slate-500">${state.courses.length} Total Courses</span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                <th class="p-4">Code</th>
                <th class="p-4">Course Title</th>
                <th class="p-4">Units</th>
                <th class="p-4">Lecturer</th>
                <th class="p-4">Schedule</th>
                <th class="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-xs">
              ${state.courses.map(course => `
                <tr class="hover:bg-slate-50/80 transition-colors">
                  <td class="p-4 font-black text-blue-600">${course.code}</td>
                  <td class="p-4 font-bold text-slate-900">${course.title}</td>
                  <td class="p-4 font-bold text-slate-700">${course.units}</td>
                  <td class="p-4 font-medium text-slate-600">${course.lecturer}</td>
                  <td class="p-4 font-medium text-slate-500">${course.day} (${course.time})</td>
                  <td class="p-4 text-right">
                    ${!isPaid ? `
                      <button 
                        onclick="window.showTuitionRestrictionModal()" 
                        class="px-3.5 py-1.5 bg-slate-100 border border-slate-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-slate-500 rounded-xl font-extrabold text-[11px] transition-colors cursor-pointer inline-flex items-center gap-1.5"
                      >
                        ${SVGIcons.lock} <span>Locked (Pay Fees)</span>
                      </button>
                    ` : course.status === 'Registered' ? `
                      <button onclick="window.toggleCourseStatus('${course.id}')" class="px-3 py-1.5 bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 rounded-xl font-bold text-[11px] transition-colors cursor-pointer">Drop Course</button>
                    ` : `
                      <button onclick="window.toggleCourseStatus('${course.id}')" class="px-3 py-1.5 bg-blue-600 text-white hover:bg-blue-700 rounded-xl font-bold text-[11px] transition-colors shadow-xs cursor-pointer">+ Register</button>
                    `}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function renderTimetable() {
  const currentLevel = state.profile.level || '100 Level';
  return `
    <div class="space-y-6 animate-fade-in">
      <div class="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <h2 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">${currentLevel} Examination Schedule</h2>
        <p class="text-xs sm:text-sm text-slate-500 font-medium mt-1">Official University Exam Timetable • 2024/2025 Academic Session</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${state.timetable.map(t => `
          <div class="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
            <div class="flex items-center justify-between">
              <span class="px-2.5 py-1 bg-blue-100 text-blue-800 font-extrabold text-xs rounded-lg">${t.courseCode}</span>
              <span class="text-xs font-bold text-slate-500">${t.date}</span>
            </div>
            <h3 class="font-extrabold text-slate-900 text-base leading-snug">${t.courseTitle}</h3>
            <div class="pt-2 border-t border-slate-100 text-xs font-medium text-slate-600 space-y-1">
              <p>📍 Venue: <strong>${t.venue}</strong></p>
              <p>⏰ Time: <strong>${t.time}</strong></p>
              <p>👨‍🏫 Chief Invigilator: <strong>${t.invigilator}</strong></p>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderResults() {
  const currentLevel = state.profile.level || '100 Level';
  return `
    <div class="space-y-6 animate-fade-in">
      <div class="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Academic Grade Transcript</h2>
          <p class="text-xs sm:text-sm text-slate-500 font-medium mt-1">${currentLevel} Official Grades • Semester Results</p>
        </div>
        <div class="bg-emerald-50 border border-emerald-200 px-5 py-2.5 rounded-2xl text-right">
          <p class="text-[10px] font-extrabold text-emerald-700 uppercase">Cumulative GPA</p>
          <p class="text-xl font-black text-emerald-950">${state.profile.cgpa}</p>
        </div>
      </div>

      ${state.results.length === 0 ? `
        <div class="bg-white p-8 rounded-2xl border border-slate-200/80 shadow-xs text-center space-y-3">
          <div class="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto text-xl font-bold">
            🎓
          </div>
          <h3 class="font-extrabold text-slate-900 text-base">First Semester Examinations Pending</h3>
          <p class="text-xs text-slate-500 font-medium max-w-md mx-auto leading-relaxed">
            As a newly registered <strong>${currentLevel}</strong> student, your official academic transcript will be published here by the Senate upon completion and grading of your First Semester examinations.
          </p>
        </div>
      ` : `
        <div class="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                  <th class="p-4">Code</th>
                  <th class="p-4">Course Title</th>
                  <th class="p-4">Units</th>
                  <th class="p-4">Grade</th>
                  <th class="p-4 text-right">Credit Points</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-xs">
                ${state.results.map(r => `
                  <tr class="hover:bg-slate-50/80 transition-colors">
                    <td class="p-4 font-black text-slate-900">${r.code}</td>
                    <td class="p-4 font-bold text-slate-800">${r.title}</td>
                    <td class="p-4 font-bold text-slate-600">${r.units}</td>
                    <td class="p-4"><span class="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-extrabold rounded-lg text-xs">${r.grade}</span></td>
                    <td class="p-4 font-black text-right text-slate-900">${r.point}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `}
    </div>
  `;
}

function renderAttendance() {
  const currentLevel = state.profile.level || '100 Level';
  return `
    <div class="space-y-6 animate-fade-in">
      <div class="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <h2 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Class Attendance Record</h2>
        <p class="text-xs sm:text-sm text-slate-500 font-medium mt-1">Minimum 75% attendance required for examination eligibility</p>
      </div>

      <div class="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <div class="flex items-center justify-between">
          <span class="font-extrabold text-slate-900 text-base">Overall Semester Attendance</span>
          <span class="text-lg font-black text-emerald-600">${state.profile.attendancePercentage}%</span>
        </div>
        <div class="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
          <div class="bg-emerald-500 h-full rounded-full transition-all duration-500" style="width: ${state.profile.attendancePercentage}%"></div>
        </div>
        <p class="text-xs text-slate-500 font-medium">Status: <strong class="text-emerald-600">Eligible for all ${currentLevel} examinations.</strong></p>
      </div>
    </div>
  `;
}

function renderFees() {
  const isPaid = state.profile.isTuitionPaid;
  const balance = state.profile.tuitionBalance ?? (isPaid ? 0 : 180000);
  const currentLevel = state.profile.level || '100 Level';

  return `
    <div class="space-y-6 animate-fade-in">
      <div class="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Tuition & Administrative Fees</h2>
          <p class="text-xs sm:text-sm text-slate-500 font-medium mt-1">${currentLevel} • First Semester 2024/2025 Academic Year</p>
        </div>
        ${isPaid ? `
          <div class="px-4 py-2.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-emerald-800 text-xs font-extrabold">
            ${SVGIcons.checkCircle} <span>Tuition Fully Paid (Access Unlocked)</span>
          </div>
        ` : `
          <button onclick="window.openPaymentModal()" class="py-3 px-5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-blue-600/20 transition-all cursor-pointer flex items-center gap-2">
            <span>Pay School Fees (₦${balance.toLocaleString()})</span> ${SVGIcons.arrowRight}
          </button>
        `}
      </div>

      <!-- Fees Summary Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <p class="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Total ${currentLevel} Fee</p>
          <h3 class="text-2xl font-black text-slate-900 mt-1">₦180,000</h3>
          <p class="text-[11px] font-semibold text-slate-500 mt-1">Tuition, ICT & Lab Amenities</p>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <p class="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Outstanding Balance</p>
          <h3 class="text-2xl font-black ${balance > 0 ? 'text-rose-600' : 'text-emerald-600'} mt-1">₦${balance.toLocaleString()}</h3>
          <p class="text-[11px] font-semibold ${balance > 0 ? 'text-rose-600' : 'text-emerald-600'} mt-1">${balance > 0 ? 'Payment Outstanding' : 'Fully Cleared'}</p>
        </div>

        <div class="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <p class="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Course Registration Status</p>
          <h3 class="text-base font-black ${isPaid ? 'text-emerald-700' : 'text-rose-700'} mt-1 flex items-center gap-1.5">
            ${isPaid ? `${SVGIcons.checkCircle} Registration Unlocked` : `${SVGIcons.lock} Registration Blocked`}
          </h3>
          <p class="text-[11px] font-semibold text-slate-500 mt-1">${isPaid ? 'Access granted for all courses' : 'Pay fees to unlock registration'}</p>
        </div>
      </div>

      <!-- Payment Transactions -->
      <div class="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div class="p-5 border-b border-slate-100 flex items-center justify-between">
          <h3 class="font-extrabold text-slate-900 text-base">Payment History & Clearance Receipts</h3>
          <span class="text-xs font-semibold text-slate-500">${state.transactions.length} Transactions</span>
        </div>
        ${state.transactions.length === 0 ? `
          <div class="p-8 text-center text-slate-500">
            <p class="font-bold text-xs text-slate-700">No tuition payment recorded yet.</p>
            <p class="text-[11px] mt-1 text-slate-500">Click "Pay School Fees" above to complete your clearance and unlock course registration.</p>
          </div>
        ` : `
          <div class="divide-y divide-slate-100 text-xs">
            ${state.transactions.map(tx => `
              <div class="p-4 flex items-center justify-between gap-4">
                <div>
                  <p class="font-extrabold text-slate-900">${tx.description}</p>
                  <p class="text-[11px] font-medium text-slate-500">${tx.transactionId} • ${tx.date}</p>
                </div>
                <div class="text-right">
                  <p class="font-black text-slate-900">₦${tx.amount.toLocaleString()}</p>
                  <span class="text-[10px] font-bold px-2 py-0.5 rounded ${tx.status === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">${tx.status}</span>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    </div>
  `;
}

function renderAnnouncements() {
  const categories = ['All', 'Urgent', 'Library', 'Events', 'General'];

  return `
    <div class="space-y-6 animate-fade-in">
      <div class="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <h2 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Campus News & Announcements</h2>
        <p class="text-xs sm:text-sm text-slate-500 font-medium mt-1">Official circulars from the University Registrar and Vice-Chancellor</p>
        
        <div class="flex flex-wrap gap-2 mt-4 pt-4 border-t border-slate-100">
          ${categories.map(cat => `
            <button 
              onclick="window.setAnnouncementFilter('${cat}')"
              class="px-3 py-1.5 rounded-xl font-bold text-xs transition-colors ${state.announcementFilter === cat ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}"
            >
              ${cat}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${state.announcements
          .filter(a => state.announcementFilter === 'All' || a.category === state.announcementFilter)
          .map(a => `
            <div class="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between gap-2 mb-2">
                  <span class="text-[10px] font-extrabold px-2.5 py-0.5 rounded ${a.urgent ? 'bg-rose-100 text-rose-800' : 'bg-blue-100 text-blue-800'}">${a.category}</span>
                  <span class="text-[10px] font-semibold text-slate-400">${a.date}</span>
                </div>
                <h3 class="font-extrabold text-slate-900 text-base leading-snug">${a.title}</h3>
                <p class="text-xs text-slate-600 font-medium mt-2 leading-relaxed">${a.content}</p>
              </div>
            </div>
          `).map(el => el).join('')}
      </div>
    </div>
  `;
}

function renderProfile() {
  const currentLevel = state.profile.level || '100 Level';
  const isPaid = state.profile.isTuitionPaid;
  const balance = state.profile.tuitionBalance ?? (isPaid ? 0 : 180000);

  return `
    <div class="space-y-6 animate-fade-in">
      <!-- Header -->
      <div class="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            Student Profile & Identity Records
          </h2>
          <p class="text-xs sm:text-sm text-slate-500 font-medium mt-1">
            Note: Students are strictly restricted to editing <strong>Phone Number</strong> and <strong>Profile Picture (Max 70 KB)</strong>.
          </p>
        </div>
        <div class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs font-bold shrink-0">
          Official Identity Locked
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Left: Avatar Photo Upload (Max 70 KB) -->
        <div class="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs text-center flex flex-col items-center">
          <div class="relative group mb-3">
            <img id="profile-avatar-preview" src="${state.profile.avatarUrl}" alt="Avatar" class="w-32 h-32 rounded-3xl object-cover ring-4 ring-blue-500/20 shadow-md">
            <button type="button" onclick="document.getElementById('avatar-file-input').click()" class="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-3xl flex flex-col items-center justify-center text-white gap-1 backdrop-blur-[1px]">
              <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h0.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
              <span class="text-[10px] font-bold">Upload (Max 70KB)</span>
            </button>
          </div>

          <input type="file" id="avatar-file-input" accept="image/*" class="hidden" onchange="window.handleImageUpload(event)">

          <button type="button" onclick="document.getElementById('avatar-file-input').click()" class="py-1.5 px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors mb-2">
            Change Photo
          </button>

          <span class="text-[11px] font-semibold text-slate-400">
            ${state.profileImageSizeKb ? `Selected size: ${state.profileImageSizeKb} KB / 70 KB max` : 'Allowed image size: Up to 70 KB'}
          </span>

          ${state.profileImageError ? `
            <div class="mt-3 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-medium text-left">
              ⚠️ ${state.profileImageError}
            </div>
          ` : ''}

          <h3 class="font-extrabold text-slate-900 text-lg mt-3">${state.profile.fullName}</h3>
          <p class="text-xs text-slate-500 font-medium">${state.profile.email}</p>

          <div class="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
            ${currentLevel} Registered Student
          </div>
        </div>

        <!-- Right: Editable Phone + Locked Records -->
        <div class="lg:col-span-8 space-y-6">
          <div class="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
            <h3 class="font-bold text-slate-900 text-base mb-4">Editable Contact Information</h3>

            ${state.profileSavedSuccess ? `
              <div class="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold rounded-xl">
                ✓ Profile changes saved successfully!
              </div>
            ` : ''}

            <form onsubmit="window.handleSaveProfile(event)" class="space-y-4">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                  <span>Phone Number</span>
                  <span class="text-[10px] font-bold uppercase text-blue-600 bg-blue-50 px-2 py-0.5 rounded">Editable</span>
                </label>
                <input 
                  type="text" 
                  id="profile-phone-input" 
                  value="${state.profile.phone}" 
                  class="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-blue-600 outline-none"
                >
              </div>

              <div class="pt-3 border-t border-slate-100 flex items-center justify-end">
                <button 
                  type="submit" 
                  ${state.profileImageError ? 'disabled' : ''}
                  class="py-2.5 px-5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50"
                >
                  Save Profile Changes
                </button>
              </div>
            </form>
          </div>

          <!-- Locked Official Identity -->
          <div class="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
            <h3 class="font-bold text-slate-900 text-base mb-4 pb-2 border-b border-slate-100">
              Locked Official Identity Records (Registrar Managed)
            </h3>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
                <p class="text-[10px] font-bold text-slate-400 uppercase">🔒 Full Name</p>
                <p class="font-bold text-slate-900 text-sm mt-0.5">${state.profile.fullName}</p>
              </div>
              <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
                <p class="text-[10px] font-bold text-slate-400 uppercase">🔒 Student Matric / ID</p>
                <p class="font-bold text-slate-900 text-sm mt-0.5 font-mono">${state.profile.studentId}</p>
              </div>
              <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
                <p class="text-[10px] font-bold text-slate-400 uppercase">🔒 University Email</p>
                <p class="font-bold text-slate-900 text-sm mt-0.5">${state.profile.email}</p>
              </div>
              <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
                <p class="text-[10px] font-bold text-slate-400 uppercase">🔒 Academic Level</p>
                <p class="font-bold text-blue-700 text-sm mt-0.5">${currentLevel}</p>
              </div>
              <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
                <p class="text-[10px] font-bold text-slate-400 uppercase">🔒 Department & Faculty</p>
                <p class="font-bold text-slate-900 text-sm mt-0.5">${state.profile.department} (${state.profile.faculty})</p>
              </div>
              <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60">
                <p class="text-[10px] font-bold text-slate-400 uppercase">🔒 School Fee Clearance</p>
                <p class="font-bold ${isPaid ? 'text-emerald-700' : 'text-rose-700'} text-sm mt-0.5">
                  ${isPaid ? '✓ Fully Paid (Access Granted)' : ` Unpaid (₦${balance.toLocaleString()} Due)`}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderPaymentModal() {
  if (!state.showPaymentModal) return '';

  const isPaid = state.profile.isTuitionPaid;
  const balance = state.profile.tuitionBalance ?? (isPaid ? 0 : 180000);
  const payAmount = state.paymentAmount || balance || 180000;
  const currentLevel = state.profile.level || '100 Level';

  return `
    <div class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl animate-fade-in">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 class="font-extrabold text-slate-900 text-lg">Pay ${currentLevel} School Fees</h3>
          <button onclick="window.closePaymentModal()" class="p-1 rounded-lg text-slate-400 hover:text-slate-600">✕</button>
        </div>

        ${state.paymentSuccess ? `
          <div class="p-5 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-3">
            <div class="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto text-xl font-bold">
              ✓
            </div>
            <h4 class="text-emerald-950 font-extrabold text-base">School Fees Paid Successfully!</h4>
            <p class="text-xs text-emerald-800 leading-relaxed font-medium">
              Official university payment receipt generated. Your <strong>Course Registration Portal</strong> for ${currentLevel} is now fully UNLOCKED!
            </p>
            <div class="pt-2">
              <button onclick="window.closePaymentModalAndGoToCourses()" class="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold rounded-xl shadow-md transition-colors cursor-pointer flex items-center justify-center gap-2">
                <span>Proceed to Course Registration</span> →
              </button>
            </div>
          </div>
        ` : `
          <div class="space-y-4">
            <div class="p-4 bg-blue-50/80 rounded-2xl border border-blue-200/80 flex items-center justify-between">
              <div>
                <p class="text-[10px] font-bold text-blue-800 uppercase tracking-wider">Student & Level</p>
                <p class="text-xs font-black text-slate-900">${state.profile.fullName} (${currentLevel})</p>
              </div>
              <div class="text-right">
                <p class="text-[10px] font-bold text-blue-800 uppercase tracking-wider">Tuition Due</p>
                <p class="text-lg font-black text-blue-700 font-mono">₦${payAmount.toLocaleString()}</p>
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Select Payment Amount</label>
              <select onchange="window.handlePaymentAmountChange(this.value)" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none cursor-pointer">
                <option value="180000" ${payAmount === 180000 ? 'selected' : ''}>Full Tuition Clearance (₦180,000)</option>
                <option value="90000" ${payAmount === 90000 ? 'selected' : ''}>50% First Installment Deposit (₦90,000)</option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Select Payment Channel</label>
              <select class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none cursor-pointer">
                <option>Interswitch / Paystack Debit Card (Mastercard / Visa / Verve)</option>
                <option>Direct Bank Transfer / USSD</option>
                <option>LTU Student Portal e-Wallet</option>
              </select>
            </div>

            <button onclick="window.processPayment()" class="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-blue-600/20 cursor-pointer transition-all flex items-center justify-center gap-2">
              <span>Confirm Payment of ₦${payAmount.toLocaleString()}</span>
            </button>
          </div>
        `}
      </div>
    </div>
  `;
}

function renderRestrictionModal() {
  if (!state.showRestrictionModal) return '';

  const balance = state.profile.tuitionBalance ?? 180000;
  const currentLevel = state.profile.level || '100 Level';

  return `
    <div class="fixed inset-0 bg-slate-900/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl animate-fade-in border border-rose-100">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100">
          <div class="flex items-center gap-2 text-rose-600 font-extrabold text-sm">
            ${SVGIcons.alert} <span>Course Registration Blocked</span>
          </div>
          <button onclick="window.closeRestrictionModal()" class="p-1 rounded-lg text-slate-400 hover:text-slate-600">✕</button>
        </div>

        <div class="space-y-3">
          <div class="p-4 bg-rose-50 border border-rose-200 rounded-2xl space-y-1">
            <p class="text-[10px] font-black text-rose-900 uppercase tracking-wider">Tuition Fee Clearance Required</p>
            <p class="text-xs text-rose-800 leading-relaxed font-medium">
              You are currently registered as a <strong>${currentLevel}</strong> student with an outstanding school fee balance of <strong>₦${balance.toLocaleString()}</strong>.
            </p>
          </div>

          <p class="text-xs text-slate-600 leading-relaxed font-medium">
            University academic regulations strictly require complete school fee payment before students can register or modify course choices for the semester.
          </p>

          <div class="pt-2 space-y-2">
            <button onclick="window.closeRestrictionModal(); window.openPaymentModal();" class="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-blue-600/20 cursor-pointer transition-all flex items-center justify-center gap-2">
              <span>Pay School Fees Now (₦${balance.toLocaleString()})</span> ${SVGIcons.arrowRight}
            </button>
            <button onclick="window.closeRestrictionModal()" class="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer">
              Cancel & Back to Portal
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderAuthScreen() {
  const isRegister = state.authScreenMode === 'register';
  const serialInfo = getNextSerialStudentId(state.selectedRegisterDept || 'Computer Science');

  return `
    <div class="min-h-screen bg-slate-950 flex items-center justify-center p-4 py-8">
      <div class="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
        
        <!-- Header & Logo -->
        <div class="text-center">
          ${renderSchoolLogo('stacked', 'lg')}
          <p class="text-[11px] font-black text-slate-400 tracking-widest uppercase mt-3">
            ${isRegister ? 'Student Account Registration' : 'Student Academic Portal'}
          </p>
        </div>

        <!-- Auth Navigation Tabs -->
        <div class="grid grid-cols-2 p-1.5 bg-slate-100 rounded-2xl text-xs font-extrabold gap-1">
          <button 
            type="button" 
            onclick="window.switchAuthMode('register')"
            class="py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              isRegister 
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20' 
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }"
          >
            ${SVGIcons.userPlus} <span>Create Account</span>
          </button>

          <button 
            type="button" 
            onclick="window.switchAuthMode('login')"
            class="py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              !isRegister 
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20' 
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }"
          >
            ${SVGIcons.login} <span>Sign In</span>
          </button>
        </div>

        <!-- Success Notification Banner -->
        ${state.authSuccessMsg ? `
          <div class="p-4 bg-emerald-50 border border-emerald-200/80 rounded-2xl text-xs text-emerald-800 font-semibold space-y-1.5 animate-fade-in">
            <div class="flex items-center gap-1.5 font-extrabold text-emerald-700">
              ${SVGIcons.checkCircle} <span>Registration Complete</span>
            </div>
            <div class="text-emerald-900 leading-relaxed">${state.authSuccessMsg}</div>
          </div>
        ` : ''}

        <!-- Error Notification Banner -->
        ${state.authError ? `
          <div class="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 font-bold flex items-center gap-2 animate-fade-in">
            ${SVGIcons.alert} <span>${state.authError}</span>
          </div>
        ` : ''}

        <!-- REGISTER PAGE FORM -->
        ${isRegister ? `
          <form onsubmit="window.handleRegisterSubmit(event)" class="space-y-4">
            
            <!-- Serial Student ID Assignment Box -->
            <div class="p-3.5 bg-blue-50/90 border border-blue-200/90 rounded-2xl flex items-center justify-between shadow-sm">
              <div class="space-y-0.5">
                <div class="text-[10px] font-black uppercase text-blue-900 tracking-wider flex items-center gap-1.5">
                  <span>Assigned Serial Student ID</span>
                  <span class="px-1.5 py-0.5 bg-blue-600 text-white rounded font-extrabold text-[9px] tracking-wider uppercase">Serial #${serialInfo.serialNumber}</span>
                </div>
                <div class="text-sm font-black text-blue-700 tracking-widest font-mono">
                  ${serialInfo.studentId}
                </div>
              </div>
              <div class="text-right">
                <span class="text-[10px] font-bold text-slate-500 block">Status</span>
                <span class="text-[11px] font-black text-emerald-600 flex items-center gap-1 justify-end">
                  <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Reserved
                </span>
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Full Student Name *</label>
              <input 
                type="text" 
                id="reg-fullname" 
                placeholder="e.g. Claudius Light" 
                required 
                class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
              >
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Department</label>
                <select 
                  id="reg-dept" 
                  onchange="window.handleDeptChange(this.value)"
                  class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white cursor-pointer"
                >
                  <option value="Computer Science" ${state.selectedRegisterDept === 'Computer Science' ? 'selected' : ''}>Computer Science</option>
                  <option value="Software Engineering" ${state.selectedRegisterDept === 'Software Engineering' ? 'selected' : ''}>Software Engineering</option>
                  <option value="Information Technology" ${state.selectedRegisterDept === 'Information Technology' ? 'selected' : ''}>Information Technology</option>
                  <option value="Cyber Security" ${state.selectedRegisterDept === 'Cyber Security' ? 'selected' : ''}>Cyber Security</option>
                  <option value="Data Science & AI" ${state.selectedRegisterDept === 'Data Science & AI' ? 'selected' : ''}>Data Science & AI</option>
                </select>
              </div>

              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Academic Level</label>
                <select id="reg-level" class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white cursor-pointer">
                  <option value="100 Level">100 Level</option>
                  <option value="200 Level">200 Level</option>
                  <option value="300 Level">300 Level</option>
                  <option value="400 Level">400 Level</option>
                </select>
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">University Email Address *</label>
              <input 
                type="email" 
                id="reg-email" 
                placeholder="student@lighttech.edu.ng" 
                required 
                class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
              >
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
              <input 
                type="text" 
                id="reg-phone" 
                placeholder="+234 801 234 5678" 
                class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
              >
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Password *</label>
                <input 
                  type="password" 
                  id="reg-password" 
                  placeholder="••••••••" 
                  required 
                  class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
                >
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Confirm Password *</label>
                <input 
                  type="password" 
                  id="reg-confirm" 
                  placeholder="••••••••" 
                  required 
                  class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
                >
              </div>
            </div>

            <button 
              type="submit" 
              ${state.authLoading ? 'disabled' : ''} 
              class="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-blue-600/20 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              ${state.authLoading ? 'Registering Student Account...' : 'Register Student Account'}
            </button>
          </form>
        ` : `
          <!-- LOGIN PAGE FORM -->
          <form onsubmit="window.handleLoginSubmit(event)" class="space-y-4">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">University Email Address or Student ID *</label>
              <input 
                type="text" 
                id="login-identifier" 
                value="${state.registeredStudentId || state.registeredEmail || ''}" 
                placeholder="e.g. student@lighttech.edu.ng OR LTU/CS/26/1001"
                required 
                class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all font-mono"
              >
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Password *</label>
              <input 
                type="password" 
                id="login-password" 
                value="" 
                placeholder="••••••••"
                required 
                class="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
              >
            </div>

            <button 
              type="submit" 
              ${state.authLoading ? 'disabled' : ''} 
              class="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-blue-600/20 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              ${state.authLoading ? 'Verifying Credentials...' : 'Sign In to Student Portal'}
            </button>

            <p class="text-[11px] text-slate-500 font-medium text-center leading-snug">
              💡 Tip: You can sign in using either your <strong>Email</strong> or your <strong>Serial Student ID</strong> (e.g. <code>LTU/CS/26/1001</code>).
            </p>
          </form>
        `}

        <div class="relative flex items-center justify-center my-4">
          <div class="border-t border-slate-200 w-full"></div>
          <span class="bg-white px-3 text-[10px] font-bold text-slate-400 uppercase relative z-10">Or Demo Access</span>
        </div>

        <button 
          onclick="window.handleDemoLogin()" 
          class="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-xs rounded-xl transition-colors cursor-pointer"
        >
          Explore as Demo Student (LTU/CS/24/1007)
        </button>
      </div>
    </div>
  `;
}

function renderApp() {
  const appContainer = document.getElementById('app');

  if (!state.isLoggedIn) {
    appContainer.innerHTML = renderAuthScreen();
    return;
  }

  let mainContent = '';
  switch (state.currentTab) {
    case 'courses': mainContent = renderCourses(); break;
    case 'timetable': mainContent = renderTimetable(); break;
    case 'results': mainContent = renderResults(); break;
    case 'attendance': mainContent = renderAttendance(); break;
    case 'fees': mainContent = renderFees(); break;
    case 'announcements': mainContent = renderAnnouncements(); break;
    case 'profile': mainContent = renderProfile(); break;
    default: mainContent = renderDashboard(); break;
  }

  appContainer.innerHTML = `
    <div class="min-h-screen flex flex-col bg-slate-50">
      ${renderHeader()}
      <div class="flex-1 max-w-7xl w-full mx-auto flex">
        ${renderSidebar()}
        <main class="flex-1 p-4 sm:p-6 lg:p-8 max-w-full overflow-hidden">
          ${mainContent}
        </main>
      </div>
      ${renderPaymentModal()}
      ${renderRestrictionModal()}
    </div>
  `;
}

// Global Window Event Handlers
window.navigateTo = (tab) => {
  state.currentTab = tab;
  renderApp();
};

window.switchAuthMode = (mode) => {
  state.authScreenMode = mode;
  state.authError = '';
  state.authSuccessMsg = '';
  renderApp();
};

window.handleDeptChange = (dept) => {
  state.selectedRegisterDept = dept;
  renderApp();
};

window.handleRegisterSubmit = async (e) => {
  e.preventDefault();
  state.authError = '';
  state.authSuccessMsg = '';

  const fullName = document.getElementById('reg-fullname').value.trim();
  const dept = document.getElementById('reg-dept').value;
  const level = document.getElementById('reg-level').value;
  const email = document.getElementById('reg-email').value.trim();
  const phone = document.getElementById('reg-phone')?.value.trim() || '+234 803 123 4567';
  const password = document.getElementById('reg-password').value;
  const confirm = document.getElementById('reg-confirm').value;

  if (password !== confirm) {
    state.authError = "Passwords do not match. Please verify both fields.";
    renderApp();
    return;
  }

  if (password.length < 6) {
    state.authError = "Password must be at least 6 characters long.";
    renderApp();
    return;
  }

  state.authLoading = true;
  renderApp();

  try {
    // Generate Serial Student ID
    const serialObj = getNextSerialStudentId(dept);
    const matricNum = serialObj.studentId;
    const is100Level = level === '100 Level';

    const newStudentProfile = {
      ...initialStudentProfile,
      fullName: fullName || "Registered Student",
      preferredName: fullName ? fullName.split(' ')[0] : "Student",
      email: email,
      phone: phone,
      department: dept,
      faculty: `Faculty of ${dept}`,
      level: level,
      studentId: matricNum,
      cgpa: is100Level ? "0.00 / 4.00 (Fresh Student)" : "0.00 / 4.00",
      attendancePercentage: 100,
      feeStatus: "Unpaid",
      isTuitionPaid: false,
      tuitionBalance: 180000,
      avatarUrl: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80`
    };

    // Save to Firebase Auth and Firestore
    const regResult = await firebaseRegister(email, password, newStudentProfile);

    // Directly log into the newly registered student account
    state.userId = regResult.uid;
    state.userEmail = email;
    state.profile = { ...newStudentProfile };
    
    state.courses = getCoursesForLevel(level, true);
    state.timetable = getTimetableForLevel(level);
    state.results = getResultsForLevel(level);
    state.transactions = [];

    // Save active session locally
    localStorage.setItem('ltu_current_user_email', email);

    state.isLoggedIn = true;
    state.currentTab = 'dashboard';
    state.registeredEmail = email;
    state.registeredStudentId = matricNum;
    state.authSuccessMsg = `Account created successfully! Welcome, <strong>${fullName}</strong> (${matricNum}).`;
  } catch (err) {
    console.error("Firebase Registration Error:", err);
    state.authError = err.message || "Registration failed. Please check your details.";
    state.isLoggedIn = false;
  } finally {
    state.authLoading = false;
    renderApp();
  }
};

window.handleLoginSubmit = async (e) => {
  e.preventDefault();
  state.authError = '';
  state.authSuccessMsg = '';
  state.authLoading = true;
  renderApp();

  const identifier = document.getElementById('login-identifier').value.trim();
  const password = document.getElementById('login-password').value;

  try {
    const loginResult = await firebaseLogin(identifier, password);
    const userId = loginResult.user.uid;

    state.userId = userId;
    state.userEmail = loginResult.user.email || identifier;

    // Retrieve full registered profile
    const firestoreProfile = await getProfileFromFirestore(userId, state.userEmail);
    const loadedProfile = firestoreProfile || loginResult.profile;

    if (!loadedProfile) {
      throw new Error("Unable to retrieve student profile. Please re-check your credentials.");
    }

    state.profile = { ...loadedProfile };
    const level = loadedProfile.level || '100 Level';
    const isPaid = loadedProfile.isTuitionPaid ?? false;

    state.courses = getCoursesForLevel(level, !isPaid);
    state.timetable = getTimetableForLevel(level);
    state.results = getResultsForLevel(level);
    state.transactions = isPaid ? [...initialTransactions] : [];

    // Save active user email in localStorage
    localStorage.setItem('ltu_current_user_email', state.userEmail);

    state.isLoggedIn = true;
  } catch (err) {
    console.error("Login error:", err);
    state.authError = err.message || "Invalid credentials. Please verify your email or Student ID and password.";
    state.isLoggedIn = false;
  } finally {
    state.authLoading = false;
    renderApp();
  }
};

window.handleDemoLogin = () => {
  state.isLoggedIn = true;
  state.userEmail = 'claudius@lighttech.edu.ng';
  state.userId = 'demo_user_1007';
  state.profile = { ...initialStudentProfile };
  state.courses = getCoursesForLevel('300 Level', false);
  state.timetable = getTimetableForLevel('300 Level');
  state.results = getResultsForLevel('300 Level');
  state.transactions = [...initialTransactions];
  localStorage.setItem('ltu_current_user_email', 'claudius@lighttech.edu.ng');
  renderApp();
};

window.handleLogout = async () => {
  try {
    await firebaseLogout();
  } catch (err) {}
  localStorage.removeItem('ltu_current_user_email');
  state.isLoggedIn = false;
  state.userId = null;
  state.profile = { ...initialStudentProfile };
  state.authScreenMode = 'login';
  renderApp();
};

window.toggleCourseStatus = (courseId) => {
  if (!state.profile.isTuitionPaid) {
    window.showTuitionRestrictionModal();
    return;
  }
  state.courses = state.courses.map(c => {
    if (c.id === courseId) {
      const newStatus = c.status === 'Registered' ? 'Available' : 'Registered';
      return { ...c, status: newStatus };
    }
    return c;
  });
  renderApp();
};

window.handleImageUpload = (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  state.profileImageError = '';
  const sizeKb = (file.size / 1024).toFixed(1);

  if (file.size > 70 * 1024) { // 70 KB strict limit
    state.profileImageError = `Image size (${sizeKb} KB) exceeds the maximum limit of 70 KB. Please select a smaller photo.`;
    renderApp();
    return;
  }

  state.profileImageSizeKb = sizeKb;
  const reader = new FileReader();
  reader.onloadend = () => {
    state.profile.avatarUrl = reader.result;
    renderApp();
  };
  reader.readAsDataURL(file);
};

window.handleSaveProfile = async (e) => {
  e.preventDefault();
  const phoneInput = document.getElementById('profile-phone-input');
  if (phoneInput) {
    state.profile.phone = phoneInput.value;
  }

  state.profileSavedSuccess = true;
  if (state.userId) {
    try {
      await saveProfileToFirestore(state.userId, state.profile);
    } catch (err) {}
  }

  renderApp();
  setTimeout(() => {
    state.profileSavedSuccess = false;
    renderApp();
  }, 3000);
};

window.openPaymentModal = () => {
  state.showPaymentModal = true;
  state.paymentSuccess = false;
  state.paymentAmount = state.profile.tuitionBalance || 180000;
  renderApp();
};

window.closePaymentModal = () => {
  state.showPaymentModal = false;
  renderApp();
};

window.closePaymentModalAndGoToCourses = () => {
  state.showPaymentModal = false;
  state.currentTab = 'courses';
  renderApp();
};

window.handlePaymentAmountChange = (val) => {
  state.paymentAmount = Number(val);
  renderApp();
};

window.showTuitionRestrictionModal = () => {
  state.showRestrictionModal = true;
  renderApp();
};

window.closeRestrictionModal = () => {
  state.showRestrictionModal = false;
  renderApp();
};

window.processPayment = async () => {
  const payAmount = state.paymentAmount || state.profile.tuitionBalance || 180000;
  
  state.paymentSuccess = true;
  state.profile.isTuitionPaid = true;
  state.profile.tuitionBalance = Math.max(0, (state.profile.tuitionBalance || 180000) - payAmount);
  state.profile.feeStatus = state.profile.tuitionBalance === 0 ? 'Paid' : 'Partially Paid';

  // Enable course status toggling by regenerating level courses with status if needed
  state.courses = getCoursesForLevel(state.profile.level || '100 Level', false);

  const newTx = {
    id: `tx-${Date.now()}`,
    transactionId: `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
    date: new Date().toISOString().split('T')[0],
    description: `${state.profile.level || '100 Level'} First Semester Tuition & Amenities Clearance`,
    amount: payAmount,
    status: 'Paid'
  };

  state.transactions.unshift(newTx);

  if (state.userId) {
    try {
      await saveProfileToFirestore(state.userId, state.profile);
    } catch (err) {
      console.error("Error updating profile in firestore:", err);
    }
  }

  renderApp();
};

window.setAnnouncementFilter = (filter) => {
  state.announcementFilter = filter;
  renderApp();
};

// Initial Boot - Initialize app when module is ready
const initApp = () => {
  const savedEmail = localStorage.getItem('ltu_current_user_email');
  if (savedEmail) {
    const found = findUserByIdentifier(savedEmail);
    if (found) {
      const rec = found.userRecord;
      state.userEmail = found.email;
      state.userId = rec.userId;
      state.profile = { ...rec.profile };
      const level = rec.profile?.level || '100 Level';
      const isPaid = rec.profile?.isTuitionPaid ?? false;
      state.courses = getCoursesForLevel(level, !isPaid);
      state.timetable = getTimetableForLevel(level);
      state.results = getResultsForLevel(level);
      state.transactions = isPaid ? [...initialTransactions] : [];
      state.isLoggedIn = true;
    } else {
      state.isLoggedIn = false;
    }
  } else {
    state.isLoggedIn = false;
  }
  renderApp();
};

// Initialize immediately if DOM is ready, or wait for DOMContentLoaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
};

