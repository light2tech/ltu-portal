// Firebase is loaded straight from Google's CDN as native ES modules —
// no npm install and no bundler (Vite/webpack) required. This is the
// official way to use modular Firebase SDK v9+ directly in the browser.
// Docs: https://firebase.google.com/docs/web/setup#using-module-bundlers
const FIREBASE_SDK_VERSION = "12.17.1";

const { initializeApp } = await import(
  `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-app.js`
);
const {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} = await import(
  `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-auth.js`
);
const {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc
} = await import(
  `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-firestore.js`
);

// Web App's Firebase configuration (LTU Student Portal)
// NOTE: this was previously read from Vite env vars (import.meta.env.VITE_*).
// Since there's no build step anymore, the values are set directly here.
// Swap these for your own project's config from the Firebase Console
// (Project settings -> General -> Your apps -> SDK setup and configuration).
export const firebaseConfig = {
  apiKey: "AIzaSyC-bmzfjq3Umh64LM0GySd8r-L607d1iBA",
  authDomain: "ltu-student-portal.firebaseapp.com",
  projectId: "ltu-student-portal",
  storageBucket: "ltu-student-portal.firebasestorage.app",
  messagingSenderId: "337472664177",
  appId: "1:337472664177:web:a2d3e9f7ef35e817fc61d0"
};

let app = null;
let auth = null;
let db = null;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  console.log("🔥 Firebase initialized successfully with project:", firebaseConfig.projectId);
} catch (err) {
  console.warn("Firebase initialization warning:", err);
}

export { app, auth, db };

// Mock In-Memory / LocalStorage Users Store for smooth fallback
const LOCAL_USERS_KEY = 'ltu_registered_students';
const SERIAL_COUNTER_KEY = 'ltu_student_serial_counter';

// Get current serial number (starts at 1001)
export function getNextSerialStudentId(dept = 'Computer Science') {
  let counter = 1001;
  try {
    const saved = localStorage.getItem(SERIAL_COUNTER_KEY);
    if (saved) {
      counter = parseInt(saved, 10) || 1001;
    }
  } catch (e) {}

  const deptCodeMap = {
    'Computer Science': 'CS',
    'Software Engineering': 'SE',
    'Information Technology': 'IT',
    'Cyber Security': 'CY',
    'Data Science & AI': 'DS'
  };

  const code = deptCodeMap[dept] || 'CS';
  const year = new Date().getFullYear().toString().slice(-2);
  
  return {
    studentId: `LTU/${code}/${year}/${counter}`,
    serialNumber: counter
  };
}

export function incrementSerialCounter() {
  try {
    const saved = localStorage.getItem(SERIAL_COUNTER_KEY);
    const counter = saved ? parseInt(saved, 10) || 1001 : 1001;
    localStorage.setItem(SERIAL_COUNTER_KEY, (counter + 1).toString());
  } catch (e) {}
}

function getLocalUsers() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '{}');
  } catch (e) {
    return {};
  }
}

function saveLocalUser(email, password, profile, customUid = null) {
  const users = getLocalUsers();
  const cleanEmail = (email || '').toLowerCase().trim();
  const uid = customUid || users[cleanEmail]?.userId || `student_${Date.now()}`;
  users[cleanEmail] = { password, profile, userId: uid };
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
  return users[cleanEmail];
}

// Find local user by Email OR Student ID
export function findUserByIdentifier(identifier) {
  if (!identifier) return null;
  const clean = identifier.toLowerCase().trim();
  const users = getLocalUsers();

  // Direct email match
  if (users[clean]) {
    return { email: clean, userRecord: users[clean] };
  }

  // Student ID match (e.g., LTU/CS/26/1001, 1001, etc.)
  for (const email in users) {
    const record = users[email];
    const sId = (record.profile?.studentId || '').toLowerCase();
    if (sId === clean || sId.endsWith(`/${clean}`) || clean === sId.split('/').pop()) {
      return { email, userRecord: record };
    }
  }

  // Demo user check by ID
  if (clean === 'ltu/cs/24/1007' || clean === '1007' || clean === 'ltu/cs/26/1007') {
    return {
      email: 'claudius@lighttech.edu.ng',
      userRecord: {
        userId: 'demo_user_1007',
        password: 'password123',
        profile: {
          fullName: 'Claudius Light',
          preferredName: 'Claudius',
          email: 'claudius@lighttech.edu.ng',
          studentId: 'LTU/CS/24/1007',
          department: 'Computer Science',
          faculty: 'Faculty of Computer Science',
          level: '300 Level',
          cgpa: '3.82 / 4.00',
          attendancePercentage: 96,
          feeStatus: 'Paid',
          isTuitionPaid: true,
          tuitionBalance: 0
        }
      }
    };
  }

  return null;
}

// Helper with timeout to prevent network hanging
const withTimeout = (promise, ms = 1200) => {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error("Network timeout")), ms))
  ]);
};

// Firebase Auth & Firestore Helpers
export async function firebaseRegister(email, password, profileData = {}) {
  const cleanEmail = (email || '').toLowerCase().trim();
  const users = getLocalUsers();

  // 1. If email already exists locally with same password, update profile & proceed
  if (users[cleanEmail]) {
    if (!users[cleanEmail].password || users[cleanEmail].password === password) {
      const updatedUser = saveLocalUser(cleanEmail, password, { ...users[cleanEmail].profile, ...profileData, email: cleanEmail }, users[cleanEmail].userId);
      return { uid: updatedUser.userId, email: cleanEmail, studentId: updatedUser.profile.studentId, profile: updatedUser.profile };
    } else {
      throw new Error("An account with this email address already exists. Please switch to 'Sign In' or check your password.");
    }
  }

  // 2. Try Firebase Auth registration or existing account resolution
  let userUid = null;

  if (auth) {
    try {
      const userCredential = await withTimeout(createUserWithEmailAndPassword(auth, cleanEmail, password), 2000);
      userUid = userCredential.user.uid;
    } catch (err) {
      console.warn("Firebase Auth Register notice:", err.message);
      if (err.code === 'auth/email-already-in-use') {
        // Attempt to sign in to existing Firebase Auth account
        try {
          const signinCred = await withTimeout(signInWithEmailAndPassword(auth, cleanEmail, password), 2000);
          userUid = signinCred.user.uid;
        } catch (signInErr) {
          throw new Error("This email is already registered in the university system. Please switch to 'Sign In' to access your account.");
        }
      }
    }
  }

  // 3. Increment counter and save locally
  incrementSerialCounter();
  const localUser = saveLocalUser(cleanEmail, password, { ...profileData, email: cleanEmail }, userUid);
  const finalUid = userUid || localUser.userId;

  // 4. Update local user record with finalUid
  if (userUid && userUid !== localUser.userId) {
    saveLocalUser(cleanEmail, password, { ...profileData, email: cleanEmail }, userUid);
  }

  // 5. Sync to Firestore in background
  if (db && finalUid) {
    const userRef = doc(db, "students", finalUid);
    withTimeout(
      setDoc(userRef, { ...profileData, email: cleanEmail, uid: finalUid, createdAt: new Date().toISOString() }, { merge: true }),
      2000
    ).catch(e => console.warn("Firestore sync notice:", e.message));
  }

  return { uid: finalUid, email: cleanEmail, studentId: profileData.studentId || localUser.profile.studentId, profile: localUser.profile };
}

export async function firebaseLogin(identifier, password) {
  const cleanInput = (identifier || '').toLowerCase().trim();
  
  // Resolve whether user passed an Email or a Serial Student ID
  const foundByLookup = findUserByIdentifier(cleanInput);
  const targetEmail = foundByLookup ? foundByLookup.email : cleanInput;

  // 1. Local user / Demo user check
  if (foundByLookup) {
    const record = foundByLookup.userRecord;
    if (record.password && record.password !== password) {
      throw new Error("Incorrect password. Please check your password and try again.");
    }
    return { 
      user: { uid: record.userId, email: foundByLookup.email }, 
      profile: record.profile,
      isFirebase: false 
    };
  }

  // 2. Firebase Auth check if input looks like an email or targetEmail is resolved
  let firebaseUser = null;
  let authErrorMsg = null;

  if (auth && targetEmail.includes('@')) {
    try {
      const userCred = await withTimeout(signInWithEmailAndPassword(auth, targetEmail, password), 2500);
      firebaseUser = userCred.user;
    } catch (err) {
      console.warn("Firebase Auth Login notice:", err.message);
      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        authErrorMsg = "Incorrect password. Please check your password and try again.";
      }
    }
  }

  if (authErrorMsg) {
    throw new Error(authErrorMsg);
  }

  if (firebaseUser) {
    let profile = await getProfileFromFirestore(firebaseUser.uid, firebaseUser.email);
    if (!profile) {
      profile = {
        fullName: firebaseUser.displayName || targetEmail.split('@')[0],
        preferredName: targetEmail.split('@')[0],
        email: targetEmail,
        studentId: `LTU/CS/26/${Math.floor(1000 + Math.random() * 9000)}`,
        department: 'Computer Science',
        faculty: 'Faculty of Computer Science',
        level: '100 Level',
        cgpa: '0.00 / 4.00 (Fresh Student)',
        attendancePercentage: 100,
        feeStatus: 'Unpaid',
        isTuitionPaid: false,
        tuitionBalance: 180000
      };
    }
    
    // Save to local cache
    saveLocalUser(targetEmail, password, profile, firebaseUser.uid);

    return {
      user: firebaseUser,
      profile: profile,
      isFirebase: true
    };
  }

  // 3. Fallback demo user check
  if (
    cleanInput === 'claudius@lighttech.edu.ng' || 
    cleanInput === 'student@lighttech.edu.ng' || 
    cleanInput.includes('demo') ||
    cleanInput.includes('claudius') ||
    cleanInput === 'ltu/cs/24/1007' ||
    cleanInput === '1007'
  ) {
    const demoProfile = {
      fullName: 'Claudius Light',
      preferredName: 'Claudius',
      email: 'claudius@lighttech.edu.ng',
      studentId: 'LTU/CS/24/1007',
      department: 'Computer Science',
      faculty: 'Faculty of Computer Science',
      level: '300 Level',
      cgpa: '3.82 / 4.00',
      attendancePercentage: 96,
      feeStatus: 'Paid',
      isTuitionPaid: true,
      tuitionBalance: 0
    };
    saveLocalUser('claudius@lighttech.edu.ng', password || 'password123', demoProfile, 'demo_user_1007');
    return {
      user: { uid: 'demo_user_1007', email: 'claudius@lighttech.edu.ng' },
      profile: demoProfile,
      isFirebase: false
    };
  }

  throw new Error("No registered account found with this Email or Student ID. Please click 'Create Account' to register.");
}

export async function firebaseLogout() {
  if (auth) {
    try {
      await withTimeout(signOut(auth), 1000);
    } catch (e) {}
  }
}

export async function saveProfileToFirestore(userId, profileData) {
  // Local cache update immediately
  const users = getLocalUsers();
  for (const email in users) {
    if (users[email].userId === userId || users[email].profile?.email === profileData.email) {
      users[email].profile = { ...users[email].profile, ...profileData };
      localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
      break;
    }
  }

  if (db && userId) {
    try {
      const userRef = doc(db, "students", userId);
      withTimeout(
        setDoc(userRef, profileData, { merge: true }),
        1000
      ).catch(err => console.warn("Firestore profile save notice:", err));
    } catch (err) {
      console.warn("Firestore profile save notice:", err);
    }
  }
}

export async function getProfileFromFirestore(userId, userEmail = null) {
  // Check local first for immediate speed!
  const users = getLocalUsers();
  if (userEmail && users[userEmail.toLowerCase().trim()]) {
    return users[userEmail.toLowerCase().trim()].profile;
  }
  for (const email in users) {
    if (users[email].userId === userId) {
      return users[email].profile;
    }
  }

  if (db && userId) {
    try {
      const userRef = doc(db, "students", userId);
      const snap = await withTimeout(getDoc(userRef), 1000);
      if (snap.exists()) {
        return snap.data();
      }
    } catch (err) {
      console.warn("Firestore fetch notice:", err.message);
    }
  }

  return null;
}

export async function subscribeToAuthState(callback) {
  if (auth) {
    return onAuthStateChanged(auth, callback);
  }
}
