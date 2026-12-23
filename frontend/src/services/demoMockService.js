export const PATIENT_YOUSSEF_AVATAR = "/avatars/patient_youssef.jpg";

// Real-time cross-tab synchronization for profile avatar changes
let avatarSyncChannel = null;
if (typeof window !== "undefined" && window.BroadcastChannel) {
  try {
    avatarSyncChannel = new BroadcastChannel("nc_avatar_sync");
    avatarSyncChannel.onmessage = (event) => {
      const { email, avatar } = event.data || {};
      if (avatar && (email?.toLowerCase() === "tantaniayman0@gmail.com" || !email)) {
        if (DEMO_DOCTOR_PATIENTS?.[0]) {
          DEMO_DOCTOR_PATIENTS[0].clinicalAvatarUrl = avatar;
          DEMO_DOCTOR_PATIENTS[0].avatar = avatar;
        }
        if (DEMO_USERS?.patient1) {
          DEMO_USERS.patient1.clinicalAvatarUrl = avatar;
          DEMO_USERS.patient1.profilePhotoUrl = avatar;
          DEMO_USERS.patient1.avatar = avatar;
        }
      }
    };
  } catch (_) {}
}

// Automatic sanitization: purge any stale stock photos (photo-1506794778202 / photo-1535713875002) from browser cache
if (typeof window !== "undefined") {
  try {
    const rawDocPatients = localStorage.getItem("nc_demo_doctor_patients");
    if (rawDocPatients && (rawDocPatients.includes("photo-1506794778202-cad84cf45f1d") || rawDocPatients.includes("photo-1535713875002-d1d0cf377fde"))) {
      const parsed = JSON.parse(rawDocPatients);
      if (Array.isArray(parsed)) {
        const cleaned = parsed.map(p => {
          if ((p.patientEmail || p.email || "").toLowerCase().includes("tantaniayman0") || (p.patientName || "").toLowerCase().includes("youssef")) {
            return { ...p, clinicalAvatarUrl: PATIENT_YOUSSEF_AVATAR, avatar: PATIENT_YOUSSEF_AVATAR };
          }
          return p;
        });
        localStorage.setItem("nc_demo_doctor_patients", JSON.stringify(cleaned));
      }
    }
    const rawOverrides = localStorage.getItem("nc_demo_users_override");
    if (rawOverrides && (rawOverrides.includes("photo-1506794778202-cad84cf45f1d") || rawOverrides.includes("photo-1535713875002-d1d0cf377fde"))) {
      const overrides = JSON.parse(rawOverrides);
      Object.keys(overrides).forEach(k => {
        if (k.toLowerCase().includes("tantaniayman0") || k.toLowerCase().includes("fassi") || k.toLowerCase().includes("youssef")) {
          if (overrides[k]?.clinicalAvatarUrl?.includes("photo-")) overrides[k].clinicalAvatarUrl = PATIENT_YOUSSEF_AVATAR;
          if (overrides[k]?.profilePhotoUrl?.includes("photo-")) overrides[k].profilePhotoUrl = PATIENT_YOUSSEF_AVATAR;
          if (overrides[k]?.avatar?.includes("photo-")) overrides[k].avatar = PATIENT_YOUSSEF_AVATAR;
          if (overrides[k]?.communityAvatarUrl?.includes("photo-")) overrides[k].communityAvatarUrl = PATIENT_YOUSSEF_AVATAR;
        }
      });
      localStorage.setItem("nc_demo_users_override", JSON.stringify(overrides));
    }
    const rawNcUser = localStorage.getItem("nc_user");
    if (rawNcUser && (rawNcUser.includes("photo-1506794778202-cad84cf45f1d") || rawNcUser.includes("photo-1535713875002-d1d0cf377fde"))) {
      const parsedUser = JSON.parse(rawNcUser);
      if ((parsedUser.email || "").toLowerCase().includes("tantaniayman0") || (parsedUser.fullName || "").toLowerCase().includes("youssef")) {
        parsedUser.clinicalAvatarUrl = PATIENT_YOUSSEF_AVATAR;
        parsedUser.profilePhotoUrl = PATIENT_YOUSSEF_AVATAR;
        parsedUser.avatar = PATIENT_YOUSSEF_AVATAR;
        parsedUser.communityAvatarUrl = PATIENT_YOUSSEF_AVATAR;
        localStorage.setItem("nc_user", JSON.stringify(parsedUser));
      }
    }
  } catch (_) {}
}

export const DEMO_USERS = {
  doctor: {
    id: "d0c70000-0000-0000-0000-000000000001",
    email: "ayman.tantani@uit.ac.ma",
    fullName: "Dr. Ayman Tantani",
    firstName: "Ayman",
    lastName: "Tantani",
    username: "dr_tantani",
    role: "Médecin Tabacologue",
    isDoctor: true,
    profilePhotoUrl: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80",
    avatar: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80",
    smokeFreeStatus: "Médecin Référent",
    dateOfBirth: "1988-04-12",
    identityVerified: true,
    active: true,
    status: "ACTIVE",
    isDemo: true,
    patientProfile: null,
    scores: null,
    profile: {
      id: "doc-prof-01",
      active: true,
      status: "APPROVED",
      fullName: "Dr. Ayman Tantani",
      email: "ayman.tantani@uit.ac.ma",
      specialty: "Tabacologue & Addictologue",
      rppsNumber: "10109876543",
      city: "Rabat",
      countryCode: "MA",
      yearsExperience: 12,
      experienceYears: 12,
      consultationPrice: 50,
      acceptsTeleconsultation: true,
      successScore: 98,
      bio: "Médecin spécialiste en tabacologie clinique et addictologie comportementale. Accompagnement bienveillant et protocoles validés HAS / OMS."
    },
    roles: ["ROLE_DOCTOR", "ROLE_USER"]
  },
  patient1: {
    id: "p0c70000-0000-0000-0000-000000000001",
    email: "tantaniayman0@gmail.com",
    fullName: "Youssef El Fassi",
    firstName: "Youssef",
    lastName: "El Fassi",
    profilePhotoUrl: PATIENT_YOUSSEF_AVATAR,
    avatar: PATIENT_YOUSSEF_AVATAR,
    clinicalAvatarUrl: PATIENT_YOUSSEF_AVATAR,
    dateOfBirth: "1994-08-22",
    identityVerified: true,
    active: true,
    status: "ACTIVE",
    isDemo: true,
    patientProfile: {
      id: "prof-001",
      dateOfBirth: "1994-08-22",
      sex: "MALE",
      city: "Rabat",
      countryCode: "MA",
      occupation: "Architecte Logiciel",
      cigarettesPerDay: 15,
      smokingStartAge: 18,
      onboardingComplete: true,
      testsComplete: true,
      journalComplete: true,
      dependenceLevel: "SEVRÉ (J+30)",
      packPrice: 38,
      smokeFreeStartDate: new Date(Date.now() - 30 * 86400000).toISOString().split("T")[0],
      fagerstromScore: 0,
      hadAnxietyScore: 2,
      hadDepressionScore: 1
    },
    profile: {
      id: "prof-001",
      dateOfBirth: "1994-08-22",
      sex: "MALE",
      city: "Rabat",
      countryCode: "MA",
      occupation: "Architecte Logiciel",
      cigarettesPerDay: 15,
      smokingStartAge: 18,
      onboardingComplete: true,
      testsComplete: true,
      journalComplete: true,
      dependenceLevel: "SEVRÉ (J+30)",
      fagerstromScore: 0,
      hadAnxietyScore: 2,
      hadDepressionScore: 1
    },
    scores: {
      fagerstrom: 0,
      hadAnxiety: 2,
      hadDepression: 1,
      fagerstromScore: 0,
      hadAnxietyScore: 2,
      hadDepressionScore: 1
    },
    roles: ["ROLE_PATIENT", "ROLE_USER"]
  },
  patient2: {
    id: "p0c70000-0000-0000-0000-000000000002",
    email: "aymantantani18@gmail.com",
    fullName: "Karim Benali",
    firstName: "Karim",
    lastName: "Benali",
    profilePhotoUrl: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80",
    avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80",
    clinicalAvatarUrl: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80",
    dateOfBirth: "1984-03-15",
    identityVerified: true,
    active: true,
    status: "ACTIVE",
    isDemo: true,
    patientProfile: {
      id: "prof-002",
      dateOfBirth: "1984-03-15",
      sex: "MALE",
      city: "Casablanca",
      countryCode: "MA",
      occupation: "Cadre Financier",
      cigarettesPerDay: 25,
      smokingStartAge: 17,
      onboardingComplete: true,
      testsComplete: true,
      journalComplete: true,
      dependenceLevel: "FORTE DÉPENDANCE",
      packPrice: 42,
      smokeFreeStartDate: new Date(Date.now() - 4 * 86400000).toISOString().split("T")[0],
      fagerstromScore: 6,
      hadAnxietyScore: 9,
      hadDepressionScore: 4
    },
    profile: {
      id: "prof-002",
      dateOfBirth: "1984-03-15",
      sex: "MALE",
      city: "Casablanca",
      countryCode: "MA",
      occupation: "Cadre Financier",
      cigarettesPerDay: 25,
      smokingStartAge: 17,
      onboardingComplete: true,
      testsComplete: true,
      journalComplete: true,
      dependenceLevel: "FORTE DÉPENDANCE",
      fagerstromScore: 6,
      hadAnxietyScore: 9,
      hadDepressionScore: 4
    },
    scores: {
      fagerstrom: 6,
      hadAnxiety: 9,
      hadDepression: 4,
      fagerstromScore: 6,
      hadAnxietyScore: 9,
      hadDepressionScore: 4
    },
    roles: ["ROLE_PATIENT", "ROLE_USER"]
  },
  patient3: {
    id: "p0c70000-0000-0000-0000-000000000003",
    email: "projetfinetude4@gmail.com",
    fullName: "Sara Mansour",
    firstName: "Sara",
    lastName: "Mansour",
    profilePhotoUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    clinicalAvatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    dateOfBirth: "1998-11-04",
    identityVerified: true,
    active: true,
    status: "ACTIVE",
    isDemo: true,
    patientProfile: {
      id: "prof-003",
      dateOfBirth: "1998-11-04",
      sex: "FEMALE",
      city: "Marrakech",
      countryCode: "MA",
      occupation: "Enseignante",
      cigarettesPerDay: 12,
      smokingStartAge: 20,
      onboardingComplete: true,
      testsComplete: true,
      journalComplete: true,
      dependenceLevel: "DÉPENDANCE FAIBLE",
      packPrice: 35,
      smokeFreeStartDate: new Date(Date.now() - 14 * 86400000).toISOString().split("T")[0],
      fagerstromScore: 2,
      hadAnxietyScore: 4,
      hadDepressionScore: 2
    },
    profile: {
      id: "prof-003",
      dateOfBirth: "1998-11-04",
      sex: "FEMALE",
      city: "Marrakech",
      countryCode: "MA",
      occupation: "Enseignante",
      cigarettesPerDay: 12,
      smokingStartAge: 20,
      onboardingComplete: true,
      testsComplete: true,
      journalComplete: true,
      dependenceLevel: "DÉPENDANCE FAIBLE",
      fagerstromScore: 2,
      hadAnxietyScore: 4,
      hadDepressionScore: 2
    },
    scores: {
      fagerstrom: 2,
      hadAnxiety: 4,
      hadDepression: 2,
      fagerstromScore: 2,
      hadAnxietyScore: 4,
      hadDepressionScore: 2
    },
    roles: ["ROLE_PATIENT", "ROLE_USER"]
  },
  patient4: {
    id: "p0c70000-0000-0000-0000-000000000004",
    email: "saidpa1969@gmail.com",
    fullName: "Said Alaoui",
    firstName: "Said",
    lastName: "Alaoui",
    profilePhotoUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    clinicalAvatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    dateOfBirth: "1968-01-30",
    identityVerified: true,
    active: true,
    status: "ACTIVE",
    isDemo: true,
    patientProfile: {
      id: "prof-004",
      dateOfBirth: "1968-01-30",
      sex: "MALE",
      city: "Fès",
      countryCode: "MA",
      occupation: "Commerçant",
      cigarettesPerDay: 30,
      smokingStartAge: 16,
      onboardingComplete: true,
      testsComplete: true,
      journalComplete: true,
      dependenceLevel: "SEVRÉ CONSOLIDÉ",
      packPrice: 38,
      smokeFreeStartDate: new Date(Date.now() - 60 * 86400000).toISOString().split("T")[0],
      fagerstromScore: 0,
      hadAnxietyScore: 1,
      hadDepressionScore: 1
    },
    profile: {
      id: "prof-004",
      dateOfBirth: "1968-01-30",
      sex: "MALE",
      city: "Fès",
      countryCode: "MA",
      occupation: "Commerçant",
      cigarettesPerDay: 30,
      smokingStartAge: 16,
      onboardingComplete: true,
      testsComplete: true,
      journalComplete: true,
      dependenceLevel: "SEVRÉ CONSOLIDÉ",
      fagerstromScore: 0,
      hadAnxietyScore: 1,
      hadDepressionScore: 1
    },
    scores: {
      fagerstrom: 0,
      hadAnxiety: 1,
      hadDepression: 1,
      fagerstromScore: 0,
      hadAnxietyScore: 1,
      hadDepressionScore: 1
    },
    roles: ["ROLE_PATIENT", "ROLE_USER"]
  },
  patient5: {
    id: "p0c70000-0000-0000-0000-000000000005",
    email: "testaccsimo@gmail.com",
    fullName: "Mohamed Chraibi",
    firstName: "Mohamed",
    lastName: "Chraibi",
    profilePhotoUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    clinicalAvatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    dateOfBirth: "1990-06-19",
    identityVerified: true,
    active: true,
    status: "ACTIVE",
    isDemo: true,
    patientProfile: {
      id: "prof-005",
      dateOfBirth: "1990-06-19",
      sex: "MALE",
      city: "Tanger",
      countryCode: "MA",
      occupation: "Ingénieur Logistique",
      cigarettesPerDay: 20,
      smokingStartAge: 18,
      onboardingComplete: true,
      testsComplete: true,
      journalComplete: true,
      dependenceLevel: "DÉPENDANCE SÉVÈRE",
      packPrice: 40,
      smokeFreeStartDate: new Date(Date.now() - 2 * 86400000).toISOString().split("T")[0],
      fagerstromScore: 7,
      hadAnxietyScore: 12,
      hadDepressionScore: 6
    },
    profile: {
      id: "prof-005",
      dateOfBirth: "1990-06-19",
      sex: "MALE",
      city: "Tanger",
      countryCode: "MA",
      occupation: "Ingénieur Logistique",
      cigarettesPerDay: 20,
      smokingStartAge: 18,
      onboardingComplete: true,
      testsComplete: true,
      journalComplete: true,
      dependenceLevel: "DÉPENDANCE SÉVÈRE",
      fagerstromScore: 7,
      hadAnxietyScore: 12,
      hadDepressionScore: 6
    },
    scores: {
      fagerstrom: 7,
      hadAnxiety: 12,
      hadDepression: 6,
      fagerstromScore: 7,
      hadAnxietyScore: 12,
      hadDepressionScore: 6
    },
    roles: ["ROLE_PATIENT", "ROLE_USER"]
  }
};

// Aliases for backwards compatibility
DEMO_USERS.patient = DEMO_USERS.patient1;

// Helper to resolve patient profile photo across user overrides, active user state, and mock fallbacks
export const resolvePatientAvatar = (patientOrEmail, fallbackObj = null) => {
  if (!patientOrEmail && !fallbackObj) return null;
  const email = (typeof patientOrEmail === "string"
    ? patientOrEmail
    : patientOrEmail?.patientEmail || patientOrEmail?.email || ""
  ).trim().toLowerCase();

  const isYoussef = email.includes("tantaniayman0") ||
    email.includes("samy_zen") ||
    (typeof patientOrEmail === "object" && (
      patientOrEmail?.patientName?.toLowerCase().includes("youssef") ||
      patientOrEmail?.name?.toLowerCase().includes("youssef") ||
      patientOrEmail?.fullName?.toLowerCase().includes("youssef") ||
      patientOrEmail?.patientEmail?.toLowerCase().includes("tantaniayman0") ||
      patientOrEmail?.email?.toLowerCase().includes("tantaniayman0")
    )) ||
    (typeof fallbackObj === "object" && (
      fallbackObj?.patientName?.toLowerCase().includes("youssef") ||
      fallbackObj?.name?.toLowerCase().includes("youssef") ||
      fallbackObj?.fullName?.toLowerCase().includes("youssef") ||
      fallbackObj?.patientEmail?.toLowerCase().includes("tantaniayman0") ||
      fallbackObj?.email?.toLowerCase().includes("tantaniayman0")
    ));

  const cleanAvatar = (url) => {
    if (!url || typeof url !== "string") return null;
    if (url.includes("photo-1506794778202-cad84cf45f1d") || url.includes("photo-1535713875002-d1d0cf377fde")) {
      return isYoussef ? PATIENT_YOUSSEF_AVATAR : null;
    }
    return url;
  };

  // 1. Check user overrides in localStorage (nc_demo_users_override)
  if (typeof window !== "undefined" && email) {
    try {
      const overrides = JSON.parse(localStorage.getItem("nc_demo_users_override") || "{}");
      const matchedKey = Object.keys(overrides).find(k => k.trim().toLowerCase() === email);
      const override = matchedKey ? overrides[matchedKey] : (overrides[email] || null);
      if (override) {
        const custom = cleanAvatar(override.clinicalAvatarUrl || override.profilePhotoUrl || override.avatar || override.communityAvatarUrl);
        if (custom) return custom;
      }
    } catch (_) {}
  }

  // 2. Check active user in nc_user if it matches this email
  if (typeof window !== "undefined" && email) {
    try {
      const ncUser = JSON.parse(localStorage.getItem("nc_user") || "null");
      if (ncUser && (ncUser.email || "").trim().toLowerCase() === email) {
        const custom = cleanAvatar(ncUser.clinicalAvatarUrl || ncUser.profilePhotoUrl || ncUser.avatar || ncUser.communityAvatarUrl);
        if (custom) return custom;
      }
    } catch (_) {}
  }

  // 3. Check if patient object already has a custom data URL, blob, or valid perfume avatar
  const pObj = typeof patientOrEmail === "object" ? patientOrEmail : null;
  if (pObj) {
    const custom = [pObj.clinicalAvatarUrl, pObj.patientClinicalAvatarUrl, pObj.avatar, pObj.profilePhotoUrl]
      .map(cleanAvatar)
      .find(u => u && typeof u === "string" && (u.startsWith("data:") || u.startsWith("blob:") || u.includes("patient_youssef")));
    if (custom) return custom;
  }

  // 4. Check getDemoUserByEmail for custom avatar
  if (email) {
    try {
      const demoU = getDemoUserByEmail(email);
      if (demoU) {
        const custom = [demoU.clinicalAvatarUrl, demoU.profilePhotoUrl, demoU.avatar, demoU.communityAvatarUrl]
          .map(cleanAvatar)
          .find(u => u && typeof u === "string" && (u.startsWith("data:") || u.startsWith("blob:") || u.includes("patient_youssef")));
        if (custom) return custom;
      }
    } catch (_) {}
  }

  // For Youssef El Fassi, default directly to his authentic perfume avatar
  if (isYoussef) {
    return PATIENT_YOUSSEF_AVATAR;
  }

  // 5. Fallbacks for other demo patients
  return cleanAvatar(pObj?.clinicalAvatarUrl) ||
         cleanAvatar(pObj?.patientClinicalAvatarUrl) ||
         cleanAvatar(pObj?.avatar) ||
         cleanAvatar(pObj?.profilePhotoUrl) ||
         cleanAvatar(fallbackObj?.clinicalAvatarUrl) ||
         cleanAvatar(fallbackObj?.avatar) ||
         cleanAvatar(fallbackObj?.profilePhotoUrl) ||
         null;
};

export const getDemoUserByEmail = (email) => {
  if (!email) return null;
  const clean = email.toLowerCase().trim();
  let baseUser = null;
  if (clean === "ayman.tantani@uit.ac.ma" || clean.includes("dr_tantani") || clean === "doctor@demo.ma") {
    baseUser = DEMO_USERS.doctor;
  } else if (clean === "tantaniayman0@gmail.com" || clean.includes("samy_zen") || clean === "patient@demo.ma") {
    baseUser = DEMO_USERS.patient1;
  } else if (clean === "aymantantani18@gmail.com" || clean.includes("karim") || clean.includes("bennani")) {
    baseUser = DEMO_USERS.patient2;
  } else if (clean === "projetfinetude4@gmail.com" || clean.includes("sara") || clean.includes("mansour")) {
    baseUser = DEMO_USERS.patient3;
  } else if (clean === "saidpa1969@gmail.com" || clean.includes("said") || clean.includes("alaoui") || clean.includes("tazi")) {
    baseUser = DEMO_USERS.patient4;
  } else if (clean === "testaccsimo@gmail.com" || clean.includes("mohamed") || clean.includes("chraibi") || clean.includes("alami")) {
    baseUser = DEMO_USERS.patient5;
  }
  
  if (baseUser && typeof window !== "undefined") {
    const originalProfilePhotoUrl = (clean === "tantaniayman0@gmail.com" || clean.includes("samy_zen"))
      ? PATIENT_YOUSSEF_AVATAR
      : baseUser.profilePhotoUrl;
    
    try {
      const overrides = JSON.parse(localStorage.getItem("nc_demo_users_override") || "{}");
      const userKey = baseUser.email ? baseUser.email.toLowerCase() : "";
      const matchedKey = Object.keys(overrides).find(k => k.trim().toLowerCase() === userKey);
      const userOverride = matchedKey ? overrides[matchedKey] : (overrides[userKey] || overrides[baseUser.email]);
      if (userOverride) {
        baseUser = { ...baseUser, ...userOverride };
        const customAvatar = userOverride.clinicalAvatarUrl || userOverride.profilePhotoUrl || userOverride.avatar || userOverride.communityAvatarUrl;
        if (customAvatar && !customAvatar.includes("photo-1506794778202-cad84cf45f1d")) {
          baseUser.clinicalAvatarUrl = customAvatar;
          baseUser.profilePhotoUrl = customAvatar;
          baseUser.avatar = customAvatar;
          baseUser.communityAvatarUrl = customAvatar;
        }
      }
    } catch (e) {}
    
    // Provide fallback avatars so they are always present
    if (!baseUser.clinicalAvatarUrl || baseUser.clinicalAvatarUrl.includes("photo-1506794778202-cad84cf45f1d")) {
      baseUser.clinicalAvatarUrl = originalProfilePhotoUrl;
    }
    if (!baseUser.profilePhotoUrl || baseUser.profilePhotoUrl.includes("photo-1506794778202-cad84cf45f1d")) {
      baseUser.profilePhotoUrl = originalProfilePhotoUrl;
    }
    if (!baseUser.avatar || baseUser.avatar.includes("photo-1506794778202-cad84cf45f1d")) {
      baseUser.avatar = originalProfilePhotoUrl;
    }
    if (!baseUser.communityAvatarUrl || baseUser.communityAvatarUrl.includes("photo-1506794778202-cad84cf45f1d")) {
      baseUser.communityAvatarUrl = originalProfilePhotoUrl;
    }
    return baseUser;
  }
  return baseUser;
};

// Generate 35 days of realistic daily journal data
export const generateDemoDailyReports = () => {
  const reports = [];
  const now = Date.now();
  for (let i = 35; i >= 0; i--) {
    const d = new Date(now - i * 86400000);
    const dateStr = d.toISOString().split("T")[0];
    const cigs = i > 30 ? Math.max(0, 15 - (35 - i) * 3) : 0;
    const craving = Math.max(1, Math.min(10, Math.round(8 - (35 - i) * 0.2 + (Math.sin(i) * 1.2))));
    const stress = Math.max(1, Math.min(10, Math.round(7 - (35 - i) * 0.15 + (Math.cos(i) * 1))));
    const mood = Math.min(10, Math.max(2, Math.round(5 + (35 - i) * 0.12)));
    
    reports.push({
      id: `report-${i}`,
      reportDate: dateStr,
      date: dateStr,
      cigarettesSmoked: cigs,
      cravingsIntensity: craving,
      cravingIntensity: craving,
      stressScore: stress,
      stressLevel: stress,
      moodScore: mood,
      moodLevel: mood,
      mood: "Serein & Déterminé",
      withdrawalSymptoms: i > 25 ? "Légère irritabilité matinale" : "Aucun",
      triggers: i > 25 ? "Pause café" : "Aucun déclencheur",
      usedNrt: true,
      relapseEvent: false,
      notes: i === 0 ? "Journée formidable, souffle très dégagé après ma séance de sport !" : "Suivi régulier du plan.",
      createdAt: d.toISOString()
    });
  }
  return reports;
};

// Generate historical Fagerström & HAD tests
export const generateDemoTests = () => {
  const fagerstrom = [
    { id: "fag-1", totalScore: 7, score: 7, dependenceLevel: "DÉPENDANCE FORTE", level: "DÉPENDANCE FORTE", createdAt: new Date(Date.now() - 35 * 86400000).toISOString() },
    { id: "fag-2", totalScore: 5, score: 5, dependenceLevel: "DÉPENDANCE MOYENNE", level: "DÉPENDANCE MOYENNE", createdAt: new Date(Date.now() - 28 * 86400000).toISOString() },
    { id: "fag-3", totalScore: 3, score: 3, dependenceLevel: "DÉPENDANCE FAIBLE", level: "DÉPENDANCE FAIBLE", createdAt: new Date(Date.now() - 21 * 86400000).toISOString() },
    { id: "fag-4", totalScore: 1, score: 1, dependenceLevel: "TRÈS FAIBLE", level: "TRÈS FAIBLE", createdAt: new Date(Date.now() - 14 * 86400000).toISOString() },
    { id: "fag-5", totalScore: 0, score: 0, dependenceLevel: "NON DÉPENDANT", level: "NON DÉPENDANT", createdAt: new Date(Date.now() - 2 * 86400000).toISOString() }
  ];

  const had = [
    { id: "had-1", anxietyScore: 11, depressionScore: 7, anxietyInterpretation: "SYMPTOMATOLOGIE AVERÉE", depressionInterpretation: "DOUTEUSE", createdAt: new Date(Date.now() - 35 * 86400000).toISOString() },
    { id: "had-2", anxietyScore: 8, depressionScore: 5, anxietyInterpretation: "DOUTEUSE", depressionInterpretation: "NORMAL", createdAt: new Date(Date.now() - 28 * 86400000).toISOString() },
    { id: "had-3", anxietyScore: 6, depressionScore: 4, anxietyInterpretation: "NORMAL", depressionInterpretation: "NORMAL", createdAt: new Date(Date.now() - 21 * 86400000).toISOString() },
    { id: "had-4", anxietyScore: 3, depressionScore: 2, anxietyInterpretation: "NORMAL", depressionInterpretation: "NORMAL", createdAt: new Date(Date.now() - 14 * 86400000).toISOString() },
    { id: "had-5", anxietyScore: 1, depressionScore: 1, anxietyInterpretation: "NORMAL", depressionInterpretation: "NORMAL", createdAt: new Date(Date.now() - 2 * 86400000).toISOString() }
  ];

  return { fagerstrom, had };
};

// Demo Sevrage Plan
export const DEMO_SEVRAGE_PLAN = {
  id: "plan-demo-001",
  title: "Protocole Sevrage Combiné (TSN + TCC)",
  intensity: "MODERATE",
  summary: "Plan de sevrage progressif personnalisé avec substitution nicotinique combinée (patch 21mg + gommes 2mg) et soutien TCC comportemental.",
  nrtRecommendation: "Patch transdermique 21mg/24h le matin au réveil + gommes 2mg en cas de craving aigu (max 8/jour).",
  behavioralRecommendations: "Cohérence cardiaque 4-7-8 avant chaque café matinal, verre d'eau fraîche réflexe lors des envies, marche active quotidienne 20 minutes.",
  followUpPlan: "Téléconsultation de contrôle tous les 15 jours avec mesure du CO expiré et ajustement des paliers.",
  relapseProtocol: "En cas de tentation ou faux-pas, activer le bouton SOS Envie dans l'application et contacter le Dr. Tantani.",
  startDate: new Date(Date.now() - 30 * 86400000).toISOString().split("T")[0],
  targetQuitDate: new Date(Date.now() - 20 * 86400000).toISOString().split("T")[0],
  active: true,
  steps: [
    "Étape 1 : Cartographie des déclencheurs et préparation du domicile sans tabac",
    "Étape 2 : Pose du premier patch 21mg et démarrage du journal quotidien",
    "Étape 3 : Passage réussi du cap des 7 premiers jours sans aucune cigarette",
    "Étape 4 : Déconditionnement du rituel café-tabac avec les substituts oraux",
    "Étape 5 : Consolidation de l'abstinence et stabilisation du souffle"
  ]
};

// Demo Patients for Doctor Workspace (with all fields mapped for tables and modals)
export const DEMO_DOCTOR_PATIENTS = [
  {
    id: "p0c70000-0000-0000-0000-000000000001",
    patientProfileId: "p0c70000-0000-0000-0000-000000000001",
    patientName: "Youssef El Fassi",
    name: "Youssef El Fassi",
    fullName: "Youssef El Fassi",
    patientEmail: "tantaniayman0@gmail.com",
    email: "tantaniayman0@gmail.com",
    avatar: PATIENT_YOUSSEF_AVATAR,
    clinicalAvatarUrl: PATIENT_YOUSSEF_AVATAR,
    dateOfBirth: "1994-08-22",
    age: 32,
    city: "Rabat",
    occupation: "Architecte Logiciel",
    status: "SUCCÈS STABLE (J+30)",
    statusType: "success",
    daysSmokeFree: 30,
    cigarettesPerDayBefore: 15,
    currentCigarettes: 0,
    fagerstromScore: 0,
    hadAnxietyScore: 2,
    hadDepressionScore: 1,
    dependenceLevel: "SEVRÉ (J+30)",
    onboardingComplete: true,
    testsComplete: true,
    journalComplete: true,
    riskLevel: "FAIBLE",
    lastReportDate: "Aujourd'hui",
    aiSummary: "Patient très observant avec excellente adhésion au patch 14mg. Craving résiduel quasi nul. Félicitations pour le premier mois validé !",
    treatment: "Patch Nicopatch 14mg/24h + Pastilles 2mg au besoin"
  },
  {
    id: "p0c70000-0000-0000-0000-000000000002",
    patientProfileId: "p0c70000-0000-0000-0000-000000000002",
    patientName: "Karim Benali",
    name: "Karim Benali",
    fullName: "Karim Benali",
    patientEmail: "aymantantani18@gmail.com",
    email: "aymantantani18@gmail.com",
    avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80",
    clinicalAvatarUrl: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80",
    dateOfBirth: "1984-03-15",
    age: 42,
    city: "Casablanca",
    occupation: "Cadre Financier",
    status: "RISQUE DE RECHUTE",
    statusType: "warning",
    daysSmokeFree: 4,
    cigarettesPerDayBefore: 25,
    currentCigarettes: 2,
    fagerstromScore: 6,
    hadAnxietyScore: 9,
    hadDepressionScore: 4,
    dependenceLevel: "FORTE DÉPENDANCE",
    onboardingComplete: true,
    testsComplete: true,
    journalComplete: true,
    riskLevel: "ÉLEVÉ",
    lastReportDate: "Hier 22h",
    aiSummary: "Pic d'anxiété professionnelle aigu rapporté. Faux-pas de 2 cigarettes hier soir. Recommandation : adapter le dosage de nicotine et planifier une téléconsultation.",
    treatment: "Patch Nicorette 21mg/24h + Spray buccal"
  },
  {
    id: "p0c70000-0000-0000-0000-000000000003",
    patientProfileId: "p0c70000-0000-0000-0000-000000000003",
    patientName: "Sara Mansour",
    name: "Sara Mansour",
    fullName: "Sara Mansour",
    patientEmail: "projetfinetude4@gmail.com",
    email: "projetfinetude4@gmail.com",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    clinicalAvatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    dateOfBirth: "1998-11-04",
    age: 28,
    city: "Marrakech",
    occupation: "Enseignante",
    status: "EN PROGRESSION (J+14)",
    statusType: "primary",
    daysSmokeFree: 14,
    cigarettesPerDayBefore: 12,
    currentCigarettes: 0,
    fagerstromScore: 2,
    hadAnxietyScore: 4,
    hadDepressionScore: 2,
    dependenceLevel: "DÉPENDANCE FAIBLE",
    onboardingComplete: true,
    testsComplete: true,
    journalComplete: true,
    riskLevel: "MODÉRÉ",
    lastReportDate: "Aujourd'hui",
    aiSummary: "Évolution favorable. Pratique régulière de la cohérence cardiaque. Légers troubles du sommeil à surveiller.",
    treatment: "Gommes à mâcher 4mg"
  },
  {
    id: "p0c70000-0000-0000-0000-000000000004",
    patientProfileId: "p0c70000-0000-0000-0000-000000000004",
    patientName: "Said Alaoui",
    name: "Said Alaoui",
    fullName: "Said Alaoui",
    patientEmail: "saidpa1969@gmail.com",
    email: "saidpa1969@gmail.com",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    clinicalAvatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    dateOfBirth: "1968-01-30",
    age: 58,
    city: "Fès",
    occupation: "Commerçant",
    status: "SUIVI SENIOR (J+60)",
    statusType: "success",
    daysSmokeFree: 60,
    cigarettesPerDayBefore: 30,
    currentCigarettes: 0,
    fagerstromScore: 0,
    hadAnxietyScore: 1,
    hadDepressionScore: 1,
    dependenceLevel: "SEVRÉ CONSOLIDÉ",
    onboardingComplete: true,
    testsComplete: true,
    journalComplete: true,
    riskLevel: "FAIBLE",
    lastReportDate: "Il y a 2 jours",
    aiSummary: "Sevrage consolidé. Amélioration respiratoire majeure (+35% de capacité spirométrique). Diminution du palier nicotinique en cours.",
    treatment: "Patch 7mg (sevrage final)"
  },
  {
    id: "p0c70000-0000-0000-0000-000000000005",
    patientProfileId: "p0c70000-0000-0000-0000-000000000005",
    patientName: "Mohamed Chraibi",
    name: "Mohamed Chraibi",
    fullName: "Mohamed Chraibi",
    patientEmail: "testaccsimo@gmail.com",
    email: "testaccsimo@gmail.com",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    clinicalAvatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    dateOfBirth: "1990-06-19",
    age: 36,
    city: "Tanger",
    occupation: "Ingénieur Logistique",
    status: "ANXIÉTÉ SÉVÈRE",
    statusType: "danger",
    daysSmokeFree: 2,
    cigarettesPerDayBefore: 20,
    currentCigarettes: 4,
    fagerstromScore: 7,
    hadAnxietyScore: 12,
    hadDepressionScore: 6,
    dependenceLevel: "DÉPENDANCE SÉVÈRE",
    onboardingComplete: true,
    testsComplete: true,
    journalComplete: true,
    riskLevel: "CRITIQUE",
    lastReportDate: "Aujourd'hui 08h",
    aiSummary: "Score HAD anxiété au plafond (12/21). Besoin d'un renforcement du soutien psychologique TCC d'urgence.",
    treatment: "Nicopatch 21mg/24h + Inhaleur nicotine 15mg"
  }
];

export const DEMO_NEW_PATIENT_SAMIRA = {
  id: "p0c70000-0000-0000-0000-000000000006",
  patientProfileId: "p0c70000-0000-0000-0000-000000000006",
  patientName: "Samira Alami",
  name: "Samira Alami",
  fullName: "Samira Alami",
  patientEmail: "samira.alami@gmail.com",
  email: "samira.alami@gmail.com",
  avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
  clinicalAvatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
  dateOfBirth: "1992-05-14",
  age: 34,
  city: "Rabat",
  occupation: "Ingénieure Télécoms",
  status: "DEMANDE EN ATTENTE (J-0)",
  statusType: "warning",
  daysSmokeFree: 0,
  cigarettesPerDayBefore: 18,
  currentCigarettes: 18,
  fagerstromScore: 7,
  hadAnxietyScore: 11,
  hadDepressionScore: 4,
  dependenceLevel: "DÉPENDANCE FORTE",
  onboardingComplete: true,
  testsComplete: true,
  journalComplete: true,
  riskLevel: "MOYEN",
  lastReportDate: "Aujourd'hui 14h",
  aiSummary: "Nouvelle patiente en demande d'accompagnement. Dépendance physique marquée (Fagerström 7/10) avec composante anxieuse vespérale (HAD A 11/21). Protocole d'initiation combiné recommandé.",
  treatment: "Protocole d'initiation proposé : Nicopatch 21mg/24h + Spray buccal 1mg"
};

export const DEMO_DOCTOR_REQUESTS = [
  {
    id: "req-p01",
    doctorProfileId: "doc-prof-01",
    patientProfileId: "p0c70000-0000-0000-0000-000000000006",
    patientName: "Samira Alami",
    patientEmail: "samira.alami@gmail.com",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    clinicalAvatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    matchingMode: "SAME_CITY",
    matchingScore: 96,
    patientMessage: "Bonjour Docteur Tantani, je fume 18 cigarettes par jour depuis 12 ans. Forte envie d'arrêter définitivement, mais rechutes répétées en soirée sous stress professionnel. Je sollicite votre suivi médical personnalisé.",
    doctorResponseNote: null,
    answeredAt: null,
    createdAt: new Date(Date.now() - 3600000 * 2.5).toISOString(),
    status: "PENDING"
  }
];

// Helper to create a complete clinical dossier for Doctor Workspace
export const createDemoDossier = (patientProfileId) => {
  let patient = [DEMO_NEW_PATIENT_SAMIRA, ...DEMO_DOCTOR_PATIENTS].find(
    p => p.patientProfileId === patientProfileId || p.id === patientProfileId || p.email === patientProfileId
  ) || DEMO_DOCTOR_PATIENTS[0];
  // Apply avatar overrides from localStorage
  let override = null;
  try {
    const overrides = JSON.parse(localStorage.getItem("nc_demo_users_override") || "{}");
    const pEmail = (patient.patientEmail || patient.email || "").trim().toLowerCase();
    const matchedKey = Object.keys(overrides).find(k => k.trim().toLowerCase() === pEmail);
    override = matchedKey ? overrides[matchedKey] : (overrides[pEmail] || overrides[patient.patientEmail] || overrides[patient.email]);
    if (override) {
      patient = { ...patient, ...override };
      const customAv = override.clinicalAvatarUrl || override.profilePhotoUrl || override.avatar || override.communityAvatarUrl;
      if (customAv) {
        patient.clinicalAvatarUrl = customAv;
        patient.avatar = customAv;
      }
    }
  } catch (e) {}
  const tests = generateDemoTests();

  const isUrgent = patient.patientEmail === "aymantantani18@gmail.com" || patient.patientName?.includes("Karim");
  const isSevere = patient.patientEmail === "testaccsimo@gmail.com" || patient.patientName?.includes("Mohamed");
  const isSamira = patient.patientEmail === "samira.alami@gmail.com" || patient.patientName?.includes("Samira");

  const conversationMessages = isSamira
    ? [
        { id: "msg-s1", senderType: "PATIENT", senderName: "Samira Alami", content: "Bonjour Docteur Tantani, je vous transmets ma demande de prise en charge avec mon bilan initial et mes tests Fagerström / HAD complétés. J'ai hâte de commencer mon protocole médical.", createdAt: new Date(Date.now() - 3600000 * 2.4).toISOString() },
        { id: "msg-s2", senderType: "AI", senderName: "Compagnon IA NeuralConsult", content: "Bonjour Samira ! Félicitations pour votre engagement. Votre score Fagerström de 7/10 traduit une dépendance physique nette avec cravings vespéraux. Le Dr. Tantani examine votre dossier pour valider votre stratégie thérapeutique personnalisée. En attendant, identifiez vos déclencheurs de fin de journée.", createdAt: new Date(Date.now() - 3600000 * 2.3).toISOString() }
      ]
    : isUrgent

    ? [
        { id: "msg-k1", senderType: "PATIENT", senderName: patient.patientName || "Karim Benali", content: "🚨 SOS Envie : J'ai une envie de fumer incontrôlable suite à une grosse crise au travail ! Je tremble et je suis prêt à descendre acheter un paquet. Aidez-moi vite !", createdAt: new Date(Date.now() - 3600000 * 1.5).toISOString() },
        { id: "msg-k2", senderType: "AI", senderName: "Compagnon IA NeuralConsult", content: "🚨 Karim, asseyez-vous immédiatement et restez avec moi ! Ne bougez pas. Prenez votre spray nicotinique ou votre gomme 2mg tout de suite. Inspirez en 4 secondes... Bloquez 7 secondes... Expirez lentement par la bouche en 8 secondes. Cette tempête dopaminergique est violente mais elle va redescendre dans 180 secondes. J'ai alerté le Dr. Tantani en priorité sur votre dossier.", createdAt: new Date(Date.now() - 3600000 * 1.4).toISOString() },
        { id: "msg-k3", senderType: "PATIENT", senderName: patient.patientName || "Karim Benali", content: "J'ai pris la gomme et je fais les respirations... Le tremblement diminue mais le manque physique me brûle.", createdAt: new Date(Date.now() - 3600000 * 0.8).toISOString() },
        { id: "msg-k4", senderType: "AI", senderName: "Compagnon IA NeuralConsult", content: "Bravo pour votre immense courage, Karim ! Vous tenez bon. Buvez immédiatement un grand verre d'eau glacée. Le Dr. Tantani a reçu votre alerte d'urgence et peut initier une téléconsultation si nécessaire. Continuez la respiration 4-7-8.", createdAt: new Date(Date.now() - 3600000 * 0.7).toISOString() }
      ]
    : isSevere
    ? [
        { id: "msg-m1", senderType: "PATIENT", senderName: patient.patientName || "Mohamed Chraibi", content: "L'anxiété est très forte ce matin, je n'ai pas dormi de la nuit. Fumer une cigarette est la seule chose qui me vient à l'esprit.", createdAt: new Date(Date.now() - 3600000 * 4).toISOString() },
        { id: "msg-m2", senderType: "AI", senderName: "Compagnon IA NeuralConsult", content: "Mohamed, l'insomnie et l'irritabilité sont les manifestations typiques du sevrage nicotinique à J+2. Cela prouve que votre corps commence déjà à éliminer les toxines. Utilisez votre patch 21mg et accordez-vous une douche tiède pour relâcher les tensions musculaires.", createdAt: new Date(Date.now() - 3600000 * 3.9).toISOString() }
      ]
    : [
        { id: "msg-1", senderType: "PATIENT", senderName: patient.patientName || "Youssef El Fassi", content: "Bonjour, j'ai parfois un léger craving après le repas du midi. Que me conseillez-vous ?", createdAt: new Date(Date.now() - 3600000 * 5).toISOString() },
        { id: "msg-2", senderType: "AI", senderName: "Compagnon IA NeuralConsult", content: "Bonjour Youssef ! C'est un déclencheur classique lié au rituel post-prandial. Prenez une gomme 2mg immédiatement après le repas, buvez un grand verre d'eau fraîche et faites 2 minutes de respiration lente (inspirez 4 secondes, expirez 6 secondes).", createdAt: new Date(Date.now() - 3600000 * 4.9).toISOString() },
        { id: "msg-3", senderType: "PATIENT", senderName: patient.patientName || "Youssef El Fassi", content: "Merci beaucoup, la respiration m'a fait énormément de bien, l'envie est passée !", createdAt: new Date(Date.now() - 3600000 * 4).toISOString() },
        { id: "msg-4", senderType: "AI", senderName: "Compagnon IA NeuralConsult", content: "Bravo Youssef ! Chaque vague surmontée renforce votre cerveau contre la nicotine. Continuez comme cela !", createdAt: new Date(Date.now() - 3600000 * 3.9).toISOString() }
      ];

  // Strictly synchronize patient identity avatar across views
  const fallback = [DEMO_NEW_PATIENT_SAMIRA, ...DEMO_DOCTOR_PATIENTS].find(
    dp => (dp.patientProfileId === patient.patientProfileId) ||
          ((dp.patientEmail || dp.email || "").toLowerCase() === (patient.patientEmail || patient.email || "").toLowerCase())
  ) || DEMO_DOCTOR_PATIENTS[0];
  const resolvedAvatar = resolvePatientAvatar(patient, fallback);

  return {
    patientProfileId: patient.patientProfileId,
    patientName: patient.patientName,
    patientEmail: patient.patientEmail,
    clinicalAvatarUrl: resolvedAvatar,
    patientClinicalAvatarUrl: resolvedAvatar,
    profile: {
      id: patient.patientProfileId,
      clinicalAvatarUrl: resolvedAvatar,
      dateOfBirth: patient.dateOfBirth,
      sex: "MALE",
      heightCm: 180,
      weightKg: 75,
      city: patient.city,
      countryCode: "MA",
      occupation: patient.occupation,
      cigarettesPerDay: patient.cigarettesPerDayBefore,
      smokingStartAge: 19,
      dependenceLevel: patient.dependenceLevel,
      onboardingComplete: true,
      testsComplete: true,
      journalComplete: true,
      medicalHistoryNotes: "Patient suivi avec protocole de substitution active.",
      createdAt: new Date(Date.now() - 35 * 86400000).toISOString()
    },
    assessment: {
      educationLevel: "Bac+5 / Master",
      consultationObjective: "Arrêt complet définitif du tabac",
      otherSmokersAtHome: false,
      riskHypertension: false,
      riskDiabetes: false
    },
    latestFagerstrom: {
      totalScore: patient.fagerstromScore,
      dependenceLevel: patient.fagerstromScore > 5 ? "DÉPENDANCE FORTE" : patient.fagerstromScore > 2 ? "DÉPENDANCE MOYENNE" : "NON DÉPENDANT"
    },
    latestHad: {
      anxietyScore: patient.hadAnxietyScore,
      depressionScore: patient.hadDepressionScore,
      anxietyInterpretation: patient.hadAnxietyScore > 10 ? "SYMPTOMATOLOGIE SÉVÈRE" : patient.hadAnxietyScore > 7 ? "DOUTEUSE" : "NORMAL",
      depressionInterpretation: patient.hadDepressionScore > 7 ? "DOUTEUSE" : "NORMAL"
    },
    fagerstromHistory: tests.fagerstrom,
    hadHistory: tests.had,
    dailyReports: generateDemoDailyReports(),
    validatedPlan: DEMO_SEVRAGE_PLAN,
    sevragePlans: [DEMO_SEVRAGE_PLAN],
    clinicalNote: {
      medicalSummary: "Le patient suit le protocole médical. Suivi clinique régulier en cours."
    },
    clinicalIntelligence: {
      globalSummary: {
        summary: `Synthèse IA Clinique pour ${patient.patientName} : Profil ${patient.status}. Observance et biomarqueurs sous monitoring continu.`
      },
      phaseSummaries: [
        { id: "ph-1", phaseId: 1, phaseTitle: "Bilan Initial & Dépendance", summary: "Dépendance nicotinique évaluée et protocole validé.", attentionPoints: ["Surveillance du sommeil"] },
        { id: "ph-2", phaseId: 2, phaseTitle: "Phase Aiguë (J1-J7)", summary: "Stabilisation du sevrage.", attentionPoints: ["Gestion du stress"] },
        { id: "ph-3", phaseId: 3, phaseTitle: "Stabilisation (J8-J30)", summary: "Amélioration spirométrique continue.", attentionPoints: ["Cohérence cardiaque"] }
      ]
    },
    supportConversation: {
      patientProfileId: patient.patientProfileId,
      patientName: patient.patientName,
      patientEmail: patient.patientEmail,
      city: patient.city,
      status: patient.status,
      doctorName: "Dr. Ayman Tantani",
      doctorSpecialty: "Tabacologue & Médecin Référent",
      latestRiskLevel: patient.riskLevel,
      latestSummary: patient.aiSummary,
      fagerstromScore: patient.fagerstromScore,
      hadAnxietyScore: patient.hadAnxietyScore,
      hadDepressionScore: patient.hadDepressionScore,
      messages: conversationMessages
    },
    supportAlerts: [
      { id: `alt-${patient.patientProfileId}`, alertType: isUrgent ? "SOS_CRAVING" : "CRAVING", summary: patient.aiSummary, level: patient.riskLevel, createdAt: new Date(Date.now() - 3600000 * 2).toISOString() }
    ]
  };
};

const nowTime = Date.now();
const oneHour = 3600000;
const oneDay = 86400000;

// Demo Appointments (in-memory state)
export let DEMO_APPOINTMENTS = [
  // --- CONFIRMED (Confirmées à venir) ---
  {
    id: "apt-demo-02",
    startsAt: new Date(nowTime + oneHour * 2).toISOString(),
    durationMinutes: 30,
    status: "CONFIRMED",
    reason: "🚨 Consultation Urgente : Suite à l'alerte SOS Envie du patient Karim Benali (Casablanca). Pic de craving aigu et risque de rechute.",
    doctorName: "Dr. Ayman Tantani",
    doctorSpecialty: "Tabacologue & Médecin Référent",
    patientName: "Karim Benali",
    patientProfileId: "p0c70000-0000-0000-0000-000000000002",
    meetingProvider: "JITSI",
    meetingRoomName: "NeuralConsult-Urgence-Karim-Benali",
    meetingJoinUrl: "https://meet.jit.si/NeuralConsult-Urgence-Karim-Benali",
    triggeredByAiAlert: true,
    doctorNote: "Protocole d'urgence activé : cohérence cardiaque et substituts oraux d'appoint recommandés."
  },
  {
    id: "apt-demo-01",
    startsAt: new Date(nowTime + oneDay * 2 + oneHour * 4).toISOString(),
    durationMinutes: 30,
    status: "CONFIRMED",
    reason: "Consultation de suivi M+1 : Bilan biologique, contrôle du monoxyde de carbone (CO expiré) et consolidation du sevrage.",
    doctorName: "Dr. Ayman Tantani",
    doctorSpecialty: "Tabacologue & Médecin Référent",
    patientName: "Youssef El Fassi",
    patientProfileId: "p0c70000-0000-0000-0000-000000000001",
    meetingProvider: "JITSI",
    meetingRoomName: "NeuralConsult-Sevrage-Suivi-Youssef-Tantani",
    meetingJoinUrl: "https://meet.jit.si/NeuralConsult-Sevrage-Suivi-Youssef-Tantani",
    triggeredByAiAlert: false,
    doctorNote: "Préparer la réduction de dose des patchs si CO < 5 ppm."
  },
  {
    id: "apt-conf-03",
    startsAt: new Date(nowTime + oneDay * 4 + oneHour * 2).toISOString(),
    durationMinutes: 20,
    status: "CONFIRMED",
    reason: "Séance de renforcement motivationnel : Gestion des déclencheurs sociaux et du stress en milieu professionnel.",
    doctorName: "Dr. Ayman Tantani",
    doctorSpecialty: "Tabacologue & Médecin Référent",
    patientName: "Sara Mansour",
    patientProfileId: "p0c70000-0000-0000-0000-000000000003",
    meetingProvider: "JITSI",
    meetingRoomName: "NeuralConsult-Motivation-Sara-Mansour",
    meetingJoinUrl: "https://meet.jit.si/NeuralConsult-Motivation-Sara-Mansour",
    triggeredByAiAlert: false,
    doctorNote: "Focus sur les techniques cognitives de restructuration face aux pauses café."
  },

  // --- REQUESTED (Demandes en attente de validation) ---
  {
    id: "apt-req-01",
    startsAt: new Date(nowTime + oneDay * 1 + oneHour * 2).toISOString(),
    durationMinutes: 20,
    status: "REQUESTED",
    reason: "Demande de suivi S+2 : Bilan d'adaptation aux substituts nicotiniques (TSN 14mg), persistance d'envies matinales.",
    doctorName: "Dr. Ayman Tantani",
    doctorSpecialty: "Tabacologue & Médecin Référent",
    patientName: "Sara Mansour",
    patientProfileId: "p0c70000-0000-0000-0000-000000000003",
    meetingProvider: "JITSI",
    meetingRoomName: "NeuralConsult-Suivi-Sara-Mansour",
    meetingJoinUrl: "https://meet.jit.si/NeuralConsult-Suivi-Sara-Mansour",
    triggeredByAiAlert: false,
    createdAt: new Date(nowTime - oneHour * 2).toISOString()
  },
  {
    id: "apt-req-02",
    startsAt: new Date(nowTime + oneDay * 3 + oneHour * 1).toISOString(),
    durationMinutes: 20,
    status: "REQUESTED",
    reason: "Première téléconsultation tabacologique : Dépendance sévère (Fagerström 7/10), anxiété réactionnelle et demande de prescription combinée.",
    doctorName: "Dr. Ayman Tantani",
    doctorSpecialty: "Tabacologue & Médecin Référent",
    patientName: "Mohamed Chraibi",
    patientProfileId: "p0c70000-0000-0000-0000-000000000005",
    meetingProvider: "JITSI",
    meetingRoomName: "NeuralConsult-Inclusion-Mohamed-Chraibi",
    meetingJoinUrl: "https://meet.jit.si/NeuralConsult-Inclusion-Mohamed-Chraibi",
    triggeredByAiAlert: false,
    createdAt: new Date(nowTime - oneHour * 5).toISOString()
  },
  {
    id: "apt-req-03",
    startsAt: new Date(nowTime + oneDay * 5 + oneHour * 3).toISOString(),
    durationMinutes: 20,
    status: "REQUESTED",
    reason: "Point d'étape M+2 : Contrôle respiratoire, maintien de l'abstinence et sevrage progressif des pastilles 2mg.",
    doctorName: "Dr. Ayman Tantani",
    doctorSpecialty: "Tabacologue & Médecin Référent",
    patientName: "Said Alaoui",
    patientProfileId: "p0c70000-0000-0000-0000-000000000004",
    meetingProvider: "JITSI",
    meetingRoomName: "NeuralConsult-Controle-Said-Alaoui",
    meetingJoinUrl: "https://meet.jit.si/NeuralConsult-Controle-Said-Alaoui",
    triggeredByAiAlert: false,
    createdAt: new Date(nowTime - oneDay * 1).toISOString()
  },

  // --- COMPLETED (Consultations passées & terminées) ---
  {
    id: "apt-comp-01",
    startsAt: new Date(nowTime - oneDay * 14 - oneHour * 2).toISOString(),
    durationMinutes: 30,
    status: "COMPLETED",
    reason: "Consultation initiale d'inclusion : Diagnostic clinique de dépendance, fixation de la date cible d'arrêt et prescription TSN.",
    doctorName: "Dr. Ayman Tantani",
    doctorSpecialty: "Tabacologue & Médecin Référent",
    patientName: "Youssef El Fassi",
    patientProfileId: "p0c70000-0000-0000-0000-000000000001",
    meetingProvider: "JITSI",
    meetingRoomName: "NeuralConsult-Initiale-Youssef-ElFassi",
    meetingJoinUrl: "https://meet.jit.si/NeuralConsult-Initiale-Youssef-ElFassi",
    triggeredByAiAlert: false,
    doctorNote: "Patient très coopératif. CO expiré initial : 19 ppm. Plan validé : Patch Nicopatch 21mg/24h + inhaleur 15mg si besoin. Prochain contrôle M+1 fixé."
  },
  {
    id: "apt-comp-02",
    startsAt: new Date(nowTime - oneDay * 8 + oneHour * 1).toISOString(),
    durationMinutes: 30,
    status: "COMPLETED",
    reason: "Bilan médical M+1 : Évaluation de la fonction respiratoire, amélioration du sommeil et observance thérapeutique.",
    doctorName: "Dr. Ayman Tantani",
    doctorSpecialty: "Tabacologue & Médecin Référent",
    patientName: "Said Alaoui",
    patientProfileId: "p0c70000-0000-0000-0000-000000000004",
    meetingProvider: "JITSI",
    meetingRoomName: "NeuralConsult-Bilan-Said-Alaoui",
    meetingJoinUrl: "https://meet.jit.si/NeuralConsult-Bilan-Said-Alaoui",
    triggeredByAiAlert: false,
    doctorNote: "Abstinence totale maintenue sans faux-pas. Nette amélioration du souffle au repos. Pastilles réduites de 4mg à 2mg."
  },
  {
    id: "apt-comp-03",
    startsAt: new Date(nowTime - oneDay * 4 + oneHour * 3).toISOString(),
    durationMinutes: 25,
    status: "COMPLETED",
    reason: "Téléconsultation d'évaluation pré-sevrage : Analyse des stimuli conditionnés et mise en place des routines d'évitement.",
    doctorName: "Dr. Ayman Tantani",
    doctorSpecialty: "Tabacologue & Médecin Référent",
    patientName: "Karim Benali",
    patientProfileId: "p0c70000-0000-0000-0000-000000000002",
    meetingProvider: "JITSI",
    meetingRoomName: "NeuralConsult-Presevrage-Karim-Benali",
    meetingJoinUrl: "https://meet.jit.si/NeuralConsult-Presevrage-Karim-Benali",
    triggeredByAiAlert: false,
    doctorNote: "Explication de la neurobiologie du craving (pic de dopamine). Règle des 3 minutes et exercices de cohérence cardiaque 4-7-8 assimilés."
  },
  {
    id: "apt-comp-04",
    startsAt: new Date(nowTime - oneDay * 2 - oneHour * 1).toISOString(),
    durationMinutes: 20,
    status: "COMPLETED",
    reason: "Séance de soutien précoce : Gestion des troubles du sommeil et de l'irritabilité au J+3 du sevrage.",
    doctorName: "Dr. Ayman Tantani",
    doctorSpecialty: "Tabacologue & Médecin Référent",
    patientName: "Sara Mansour",
    patientProfileId: "p0c70000-0000-0000-0000-000000000003",
    meetingProvider: "JITSI",
    meetingRoomName: "NeuralConsult-Soutien-Sara-Mansour",
    meetingJoinUrl: "https://meet.jit.si/NeuralConsult-Soutien-Sara-Mansour",
    triggeredByAiAlert: false,
    doctorNote: "Insomnie d'endormissement résolue en retirant le patch 1h avant le coucher. Prescription de mélatonine végétale. Moral rehaussé."
  },

  // --- CANCELLED & REFUSED (Historique des refus et annulations) ---
  {
    id: "apt-canc-01",
    startsAt: new Date(nowTime - oneDay * 3 + oneHour * 2).toISOString(),
    durationMinutes: 20,
    status: "CANCELLED",
    reason: "Téléconsultation de cadrage : Déplacement professionnel imprévu du patient.",
    doctorName: "Dr. Ayman Tantani",
    doctorSpecialty: "Tabacologue & Médecin Référent",
    patientName: "Mohamed Chraibi",
    patientProfileId: "p0c70000-0000-0000-0000-000000000005",
    meetingProvider: "JITSI",
    meetingRoomName: "NeuralConsult-Annule-Mohamed-Chraibi",
    meetingJoinUrl: "https://meet.jit.si/NeuralConsult-Annule-Mohamed-Chraibi",
    triggeredByAiAlert: false,
    doctorNote: "Annulé par le patient en raison d'un déplacement à Tanger. Reporté à la semaine suivante."
  },
  {
    id: "apt-canc-02",
    startsAt: new Date(nowTime - oneDay * 6 + oneHour * 4).toISOString(),
    durationMinutes: 20,
    status: "REFUSED",
    reason: "Demande de téléconsultation externe sans questionnaire d'évaluation médicale préalable.",
    doctorName: "Dr. Ayman Tantani",
    doctorSpecialty: "Tabacologue & Médecin Référent",
    patientName: "Tarik Amrani",
    patientProfileId: "p0c70000-0000-0000-0000-000000000099",
    meetingProvider: "JITSI",
    meetingRoomName: "NeuralConsult-Refus-Tarik-Amrani",
    meetingJoinUrl: "https://meet.jit.si/NeuralConsult-Refus-Tarik-Amrani",
    triggeredByAiAlert: false,
    doctorNote: "Demande refusée : Patient redirigé vers le questionnaire d'évaluation initiale avant validation de rendez-vous clinique."
  }
];

export const getDemoAppointments = () => {
  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("nc_demo_appointments");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length >= 6) {
          const statuses = new Set(parsed.map(a => a.status));
          if (statuses.has("REQUESTED") && statuses.has("COMPLETED")) {
            return parsed;
          }
        }
      }
    } catch (e) {}
  }
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem("nc_demo_appointments", JSON.stringify(DEMO_APPOINTMENTS));
    } catch (e) {}
  }
  return DEMO_APPOINTMENTS;
};

export const saveDemoAppointments = (appointments) => {
  DEMO_APPOINTMENTS = appointments;
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem("nc_demo_appointments", JSON.stringify(appointments));
    } catch (e) {}
  }
};

const AVAILABILITY_DAY_NAMES = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

const formatToDateString = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

export const getDemoDoctorAvailabilities = () => {
  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem("nc_demo_availabilities");
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(a => a && typeof a === "object" && a.startTime && !a.startsAt);
          if (parsed.length > 0 && valid.length === 0) {
            // Corrupted entries from previous bug, reseed below
          } else {
            return valid;
          }
        }
      }
    } catch (e) {}
  }

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const inThreeDays = new Date(today);
  inThreeDays.setDate(today.getDate() + 3);

  const defaults = [
    {
      id: "avail-demo-01",
      availableDate: formatToDateString(today),
      dayOfWeek: AVAILABILITY_DAY_NAMES[today.getDay()],
      startTime: "09:00",
      endTime: "12:00",
      bufferMinutes: 10,
      slotDurationMinutes: 20,
      active: true
    },
    {
      id: "avail-demo-02",
      availableDate: formatToDateString(tomorrow),
      dayOfWeek: AVAILABILITY_DAY_NAMES[tomorrow.getDay()],
      startTime: "14:30",
      endTime: "17:30",
      bufferMinutes: 10,
      slotDurationMinutes: 20,
      active: true
    },
    {
      id: "avail-demo-03",
      availableDate: formatToDateString(inThreeDays),
      dayOfWeek: AVAILABILITY_DAY_NAMES[inThreeDays.getDay()],
      startTime: "10:00",
      endTime: "13:00",
      bufferMinutes: 15,
      slotDurationMinutes: 20,
      active: true
    }
  ];

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem("nc_demo_availabilities", JSON.stringify(defaults));
    } catch (e) {}
  }
  return defaults;
};

export const generateDemoAvailableSlotsForPatient = () => {
  const doctorAvailabilities = getDemoDoctorAvailabilities();
  const appointments = getDemoAppointments();
  const occupiedStarts = new Set(
    appointments
      .filter(a => a.status !== "CANCELLED" && a.status !== "REFUSED")
      .map(a => (a.startsAt ? a.startsAt.slice(0, 16) : ""))
  );

  const slots = [];
  const activeAvailabilities = doctorAvailabilities.filter(a => a.active !== false);

  for (const avail of activeAvailabilities) {
    const slotDuration = avail.slotDurationMinutes || 20;
    const buffer = avail.bufferMinutes !== undefined ? avail.bufferMinutes : 10;
    const step = slotDuration + buffer;
    const dateStr = avail.availableDate || formatToDateString(new Date());

    const startStr = (avail.startTime || "09:00").slice(0, 5);
    const endStr = (avail.endTime || "12:00").slice(0, 5);
    const [sH, sM] = startStr.split(":").map(Number);
    const [eH, eM] = endStr.split(":").map(Number);
    const startMinutes = (sH || 0) * 60 + (sM || 0);
    const endMinutes = (eH || 0) * 60 + (eM || 0);

    let cur = startMinutes;
    while (cur + slotDuration <= endMinutes) {
      const curH = String(Math.floor(cur / 60)).padStart(2, "0");
      const curM = String(cur % 60).padStart(2, "0");
      const endSlotH = String(Math.floor((cur + slotDuration) / 60)).padStart(2, "0");
      const endSlotM = String((cur + slotDuration) % 60).padStart(2, "0");

      const startsAt = `${dateStr}T${curH}:${curM}:00`;
      const endsAt = `${dateStr}T${endSlotH}:${endSlotM}:00`;
      const startKey = `${dateStr}T${curH}:${curM}`;

      if (!occupiedStarts.has(startKey)) {
        slots.push({
          doctorProfileId: "doc-prof-01",
          doctorName: "Dr. Ayman Tantani",
          startsAt,
          endsAt
        });
      }

      cur += step;
    }
  }

  slots.sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
  return slots;
};

// Demo Alerts for Doctor Support
export const DEMO_SUPPORT_ALERTS = [
  {
    id: "alt-101",
    patientProfileId: "p0c70000-0000-0000-0000-000000000002",
    patientName: "Karim Benali",
    patientEmail: "aymantantani18@gmail.com",
    level: "CRITICAL",
    summary: "🚨 SOS Envie : Pic d'anxiété professionnelle aigu. Faux-pas de 2 cigarettes hier soir. Protocole d'urgence activé.",
    createdAt: new Date(Date.now() - 3600000 * 1.5).toISOString(),
    status: "OPEN"
  },
  {
    id: "alt-102",
    patientProfileId: "p0c70000-0000-0000-0000-000000000005",
    patientName: "Mohamed Chraibi",
    patientEmail: "testaccsimo@gmail.com",
    level: "HIGH",
    summary: "Score HAD Anxiété à 12/21. Insomnies sévères et manque physique persistant.",
    createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    status: "OPEN"
  },
  {
    id: "alt-103",
    patientProfileId: "p0c70000-0000-0000-0000-000000000001",
    patientName: "Youssef El Fassi",
    patientEmail: "tantaniayman0@gmail.com",
    level: "LOW",
    summary: "Bilan J+30 validé avec succès. Abstinence consolidée.",
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    status: "RESOLVED"
  }
];

// ─── DEMO COMMUNITY MOCK DATA & PERSISTENCE ───
export const DEMO_COMMUNITY_SERVERS = [
  {
    "id": "all",
    "name": "r/tous",
    "label": "Accueil Global",
    "icon": "bi-globe2",
    "color": "#3b82f6",
    "description": "Toutes les publications de la communauté NeuralConsult"
  },
  {
    "id": "victoires",
    "name": "r/victoires_sevrage",
    "label": "Victoires & Étapes",
    "icon": "bi-trophy-fill",
    "color": "#10b981",
    "description": "Partagez vos jours sans tabac, économies et fiertés !"
  },
  {
    "id": "entraide",
    "name": "r/entraide_urgences",
    "label": "SOS & Urgences Craving",
    "icon": "bi-shield-fill-exclamation",
    "color": "#ef4444",
    "description": "Pics d'envie, moments difficiles et soutien immédiat 24/7."
  },
  {
    "id": "conseils",
    "name": "r/conseils_tabacologues",
    "label": "Conseils Médicaux",
    "icon": "bi-heart-pulse-fill",
    "color": "#8b5cf6",
    "description": "Conseils validés par les médecins tabacologues et pneumologues."
  },
  {
    "id": "tns",
    "name": "r/substituts_tns",
    "label": "Substituts & Traitements",
    "icon": "bi-capsule",
    "color": "#f59e0b",
    "description": "Avis et questions sur les patchs, gommes, sprays et posologies."
  },
  {
    "id": "sport",
    "name": "r/sport_et_bienetre",
    "label": "Sport & Respiration",
    "icon": "bi-lungs-fill",
    "color": "#06b6d4",
    "description": "Cohérence cardiaque, reprise du souffle, course et nutrition."
  }
];

export const DEMO_COMMUNITY_PEOPLE = [
  {
    "id": "user-tantani",
    "name": "Dr. Ayman Tantani",
    "username": "dr_tantani",
    "email": "ayman.tantani@uit.ac.ma",
    "profilePhotoUrl": "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80",
    "role": "Médecin Tabacologue & Addictologue",
    "isDoctor": true,
    "city": "Rabat",
    "smokeFreeStatus": "Médecin Référent",
    "bio": "Médecin spécialiste en addictologie clinique et sevrage tabagique. Accompagnement bienveillant basé sur les preuves.",
    "following": false,
    "stats": {
      "daysSmokeFree": 0,
      "savedAmount": 0,
      "postsCount": 18
    }
  },
  {
    "id": "user-benjelloun",
    "name": "Dr. Leila Benjelloun",
    "username": "dr_benjelloun",
    "profilePhotoUrl": "https://images.unsplash.com/photo-1594824813576-a4c4a40733a1?w=150&auto=format&fit=crop&q=80",
    "role": "Pneumologue Spécialiste",
    "isDoctor": true,
    "city": "Casablanca",
    "smokeFreeStatus": "Médecin Spécialiste",
    "bio": "Pneumologue hospitalière, spécialiste de la régénération pulmonaire post-sevrage et de la BPCO.",
    "following": false,
    "stats": {
      "daysSmokeFree": 0,
      "savedAmount": 0,
      "postsCount": 12
    }
  },
  {
    "id": "user-lahlou",
    "name": "Dr. Mehdi Lahlou",
    "username": "dr_lahlou_tabac",
    "profilePhotoUrl": "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=150&auto=format&fit=crop&q=80",
    "role": "Médecin Généraliste & Praticien TCC",
    "isDoctor": true,
    "city": "Marrakech",
    "smokeFreeStatus": "Médecin Praticien",
    "bio": "Thérapies comportementales et cognitives (TCC) appliquées au conditionnement tabagique.",
    "following": false,
    "stats": {
      "daysSmokeFree": 0,
      "savedAmount": 0,
      "postsCount": 9
    }
  },
  {
    "id": "user-fassi",
    "name": "Youssef El Fassi",
    "username": "youssef_fassi",
    "email": "tantaniayman0@gmail.com",
    "profilePhotoUrl": PATIENT_YOUSSEF_AVATAR,
    "role": "Patient Sevré J+30",
    "isDoctor": false,
    "city": "Rabat",
    "smokeFreeStatus": "30 jours sans tabac",
    "bio": "Architecte logiciel à Rabat. 15 cigarettes/jour pendant 10 ans. 100% sevré et libéré !",
    "following": false,
    "stats": {
      "daysSmokeFree": 30,
      "savedAmount": 280,
      "postsCount": 5
    }
  },
  {
    "id": "user-karim",
    "name": "Karim Benali",
    "username": "karim_courage",
    "email": "aymantantani18@gmail.com",
    "profilePhotoUrl": "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80",
    "role": "Patient en Sevrage (J+4)",
    "isDoctor": false,
    "city": "Casablanca",
    "smokeFreeStatus": "4 jours sans tabac",
    "bio": "Cadre financier à Casa. En plein combat contre la dépendance avec l'aide du Dr. Tantani.",
    "following": false,
    "stats": {
      "daysSmokeFree": 4,
      "savedAmount": 45,
      "postsCount": 8
    }
  },
  {
    "id": "user-sara",
    "name": "Sara Mansour",
    "username": "sara_resilience",
    "email": "projetfinetude4@gmail.com",
    "profilePhotoUrl": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    "role": "Patiente en Progression (J+14)",
    "isDoctor": false,
    "city": "Marrakech",
    "smokeFreeStatus": "14 jours sans tabac",
    "bio": "Enseignante passionnée. 2 semaines d'abstinence totale grâce aux patchs et à la sophrologie.",
    "following": false,
    "stats": {
      "daysSmokeFree": 14,
      "savedAmount": 135,
      "postsCount": 6
    }
  },
  {
    "id": "user-alaoui",
    "name": "Said Alaoui",
    "username": "said_senior_libre",
    "email": "saidpa1969@gmail.com",
    "profilePhotoUrl": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    "role": "Senior Sevré Consolidé (J+60)",
    "isDoctor": false,
    "city": "Fès",
    "smokeFreeStatus": "60 jours sans tabac",
    "bio": "Commerçant à Fès. 30 ans de tabac derrière moi. La preuve vivante qu'il n'est jamais trop tard !",
    "following": false,
    "stats": {
      "daysSmokeFree": 60,
      "savedAmount": 620,
      "postsCount": 11
    }
  },
  {
    "id": "user-simo",
    "name": "Mohamed Chraibi",
    "username": "simo_nouveau_souffle",
    "email": "testaccsimo@gmail.com",
    "profilePhotoUrl": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    "role": "Patient Début de Sevrage (J+2)",
    "isDoctor": false,
    "city": "Tanger",
    "smokeFreeStatus": "2 jours sans tabac",
    "bio": "Ingénieur logistique à Tanger. Détermination maximale malgré les insomnies des premiers jours.",
    "following": false,
    "stats": {
      "daysSmokeFree": 2,
      "savedAmount": 20,
      "postsCount": 4
    }
  },
  {
    "id": "user-tazi",
    "name": "Nadia Tazi",
    "username": "nadia_zen",
    "profilePhotoUrl": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    "role": "Patiente Sevrée (J+90)",
    "isDoctor": false,
    "city": "Rabat",
    "smokeFreeStatus": "90 jours sans tabac",
    "bio": "90 jours sans fumée. Passionnée de yoga, thé vert et vie saine sans tabac.",
    "following": false,
    "stats": {
      "daysSmokeFree": 90,
      "savedAmount": 910,
      "postsCount": 14
    }
  },
  {
    "id": "user-kabbaj",
    "name": "Amine Kabbaj",
    "username": "amine_runner",
    "profilePhotoUrl": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    "role": "Patient Sevré & Runner (J+45)",
    "isDoctor": false,
    "city": "Casablanca",
    "smokeFreeStatus": "45 jours sans tabac",
    "bio": "La course à pied a remplacé la cigarette. Préparation du 10km de Casa !",
    "following": false,
    "stats": {
      "daysSmokeFree": 45,
      "savedAmount": 450,
      "postsCount": 7
    }
  },
  {
    "id": "user-berrada",
    "name": "Sofia Berrada",
    "username": "sofia_sans_tabac",
    "profilePhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "role": "Patiente Sevrée (J+21)",
    "isDoctor": false,
    "city": "Rabat",
    "smokeFreeStatus": "21 jours sans tabac",
    "bio": "Sevrage réussi avec la cohérence cardiaque 4-7-8 et le soutien de la communauté.",
    "following": false,
    "stats": {
      "daysSmokeFree": 21,
      "savedAmount": 210,
      "postsCount": 5
    }
  },
  {
    "id": "user-naciri",
    "name": "Hassan Naciri",
    "username": "hassan_focus",
    "profilePhotoUrl": "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
    "role": "Patient Sevré (J+15)",
    "isDoctor": false,
    "city": "Casablanca",
    "smokeFreeStatus": "15 jours sans tabac",
    "bio": "Développeur fullstack. Mes astuces pour survivre aux pauses café au bureau sans replonger.",
    "following": false,
    "stats": {
      "daysSmokeFree": 15,
      "savedAmount": 150,
      "postsCount": 4
    }
  }
];

export const DEMO_COMMUNITY_POSTS = [
  {
    "id": "post-1",
    "serverId": "victoires",
    "serverName": "r/victoires_sevrage",
    "title": "Aujourd'hui cela fait exactement 30 jours sans aucune cigarette ! Mon souffle et mon énergie sont de retour 🫁",
    "content": "Il y a un mois jour pour jour, j'écrasais ma dernière cigarette après 10 ans à 1 paquet par jour. Les premiers jours étaient rudes, mais en combinant les patchs 14mg prescrits par le Dr. Tantani, la cohérence cardiaque 4-7-8 sur l'application et les encouragements du groupe, j'ai passé le cap fatidique.\n\nBilan : 280€ économisés, fréquence cardiaque au repos passée de 84 à 66 bpm et je monte enfin les escaliers sans essoufflement. Courage à tous, la liberté n'a pas de prix !",
    "flair": "🏆 Victoire J+30",
    "imageUrl": "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&auto=format&fit=crop&q=80",
    "createdAt": "2026-09-04T12:30:00.000Z",
    "upvotesCount": 94,
    "downvotesCount": 1,
    "myReaction": null,
    "reactions": {
      "LOVE": 38,
      "FIRE": 28,
      "CLAP": 22,
      "INSIGHT": 6
    },
    "commentsCount": 3,
    "author": {
      "id": "user-fassi",
      "name": "Youssef El Fassi",
      "username": "youssef_fassi",
      "profilePhotoUrl": PATIENT_YOUSSEF_AVATAR,
      "role": "Patient Sevré J+30",
      "isDoctor": false,
      "smokeFreeStatus": "30 jours sans tabac",
      "following": false
    },
    "comments": [
      {
        "id": "c-101",
        "content": "Félicitations Youssef ! Le cap du premier mois valide la chute radicale du risque d'infarctus et le début du remodelage épithélial bronchique. Bravo pour votre rigueur clinique !",
        "createdAt": "2026-09-04T12:45:00.000Z",
        "author": {
          "id": "user-tantani",
          "name": "Dr. Ayman Tantani",
          "username": "dr_tantani",
          "profilePhotoUrl": "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80",
          "role": "Médecin Tabacologue",
          "isDoctor": true
        }
      },
      {
        "id": "c-102",
        "content": "Bravo Youssef ! Tu es un exemple pour moi qui suis à J+4. Ton témoignage me redonne du courage pour la soirée.",
        "createdAt": "2026-09-04T13:10:00.000Z",
        "author": {
          "id": "user-karim",
          "name": "Karim Benali",
          "username": "karim_courage",
          "profilePhotoUrl": "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80",
          "role": "Patient en Sevrage",
          "isDoctor": false
        }
      }
    ]
  },
  {
    "id": "post-2",
    "serverId": "conseils",
    "serverName": "r/conseils_tabacologues",
    "title": "Craving matinal et café : pourquoi cette envie est la plus féroce et comment la désamorcer ☕",
    "content": "Le pic d'envie au réveil résulte de la clairance nocturne de la nicotine (chute plasmatique de 80%) conjuguée au réflexe pavlovien café-cigarette ancré dans les ganglions de la base cérébrale.\n\n💡 **Mon conseil pratique :** Prenez votre substitut oral (gomme ou pastille 2mg) 10 minutes AVANT votre café. Si l'envie persiste, remplacez temporairement le café par du thé vert matcha ou une infusion citron-gingembre pendant 15 jours. Le cerveau réécrit ce réflexe en moins de 3 semaines !",
    "flair": "🩺 Conseil Médecin",
    "imageUrl": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80",
    "createdAt": "2026-09-04T09:15:00.000Z",
    "upvotesCount": 142,
    "downvotesCount": 0,
    "myReaction": null,
    "reactions": {
      "LOVE": 44,
      "FIRE": 31,
      "CLAP": 29,
      "INSIGHT": 38
    },
    "commentsCount": 2,
    "author": {
      "id": "user-tantani",
      "name": "Dr. Ayman Tantani",
      "username": "dr_tantani",
      "profilePhotoUrl": "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80",
      "role": "Médecin Tabacologue",
      "isDoctor": true,
      "smokeFreeStatus": "Médecin Référent",
      "following": false
    },
    "comments": [
      {
        "id": "c-201",
        "content": "Merci Docteur ! C'était mon point faible numéro un. La pastille 10 min avant fonctionne à merveille.",
        "createdAt": "2026-09-04T09:40:00.000Z",
        "author": {
          "id": "user-sara",
          "name": "Sara Mansour",
          "username": "sara_resilience",
          "profilePhotoUrl": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
          "role": "Patiente en Progression",
          "isDoctor": false
        }
      }
    ]
  },
  {
    "id": "post-3",
    "serverId": "entraide",
    "serverName": "r/entraide_urgences",
    "title": "Grosse envie soudaine après une journée de travail stressante... J'ai besoin de force 🚨",
    "content": "La journée au bureau a été particulièrement tendue. Mon réflexe d'avant était d'allumer 3 cigarettes d'affilée sur le parking en partant. Là je suis dans ma voiture, les mains moites, la gorge serrée. J'ai déclenché le mode SOS avec l'IA psychologue et je viens écrire ici pour occuper mon esprit et ne pas bifurquer vers le bureau de tabac.",
    "flair": "🆘 Urgence Craving",
    "imageUrl": null,
    "createdAt": "2026-09-04T14:10:00.000Z",
    "upvotesCount": 48,
    "downvotesCount": 0,
    "myReaction": null,
    "reactions": {
      "LOVE": 26,
      "FIRE": 12,
      "CLAP": 5,
      "INSIGHT": 5
    },
    "commentsCount": 2,
    "author": {
      "id": "user-karim",
      "name": "Karim Benali",
      "username": "karim_courage",
      "profilePhotoUrl": "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80",
      "role": "Patient en Sevrage",
      "isDoctor": false,
      "smokeFreeStatus": "4 jours sans tabac",
      "following": false
    },
    "comments": [
      {
        "id": "c-301",
        "content": "Karim, tiens bon ! Une vague d'envie ne dure JAMAIS plus de 180 secondes biologiquement. Respire lentement en 4-7-8, prends une gomme et démarre ta voiture pour rentrer directement. On est tous avec toi !",
        "createdAt": "2026-09-04T14:15:00.000Z",
        "author": {
          "id": "user-alaoui",
          "name": "Said Alaoui",
          "username": "said_senior_libre",
          "profilePhotoUrl": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
          "role": "Senior Sevré",
          "isDoctor": false
        }
      }
    ]
  },
  {
    "id": "post-4",
    "serverId": "victoires",
    "serverName": "r/victoires_sevrage",
    "title": "À 55 ans et après 30 ans de tabagisme lourd (1 paquet et demi/jour), je fête mes 60 jours sans fumée. Il n'est JAMAIS trop tard ! 🏆",
    "content": "Je pensais que mes poumons étaient fichus et qu'à mon âge arrêter ne changerait plus grand chose. Erreur totale ! Mon médecin m'a confirmé ce matin que mon taux de monoxyde de carbone expiré est redescendu au niveau d'un non-fumeur strict (2 ppm). Je retrouve le goût des tajines de mon épouse et je dors d'un sommeil profond comme je n'en avais pas connu depuis 20 ans.",
    "flair": "🏆 Victoire J+30",
    "imageUrl": "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=800&auto=format&fit=crop&q=80",
    "createdAt": "2026-09-03T16:00:00.000Z",
    "upvotesCount": 126,
    "downvotesCount": 0,
    "myReaction": null,
    "reactions": {
      "LOVE": 52,
      "FIRE": 36,
      "CLAP": 32,
      "INSIGHT": 6
    },
    "commentsCount": 1,
    "author": {
      "id": "user-alaoui",
      "name": "Said Alaoui",
      "username": "said_senior_libre",
      "profilePhotoUrl": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      "role": "Senior Sevré Consolidé",
      "isDoctor": false,
      "smokeFreeStatus": "60 jours sans tabac",
      "following": false
    },
    "comments": []
  },
  {
    "id": "post-5",
    "serverId": "tns",
    "serverName": "r/substituts_tns",
    "title": "Patchs 21mg + spray buccal : le combo qui a sauvé mes 2 premières semaines 💊",
    "content": "Au début j'avais très peur du surdosage avec les patchs. Mon tabacologue m'a rassurée : le sous-dosage est la cause n°1 de rechute précoce. Le patch 21mg diffuse un plateau nicotinique continu toute la journée, et 1 pulvérisation de spray oral coupe un pic d'angoisse en 60 secondes. N'ayez pas peur des substituts, ils sont nos alliés pour sevrer le cerveau en douceur !",
    "flair": "💊 Substituts & TNS",
    "imageUrl": "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800&auto=format&fit=crop&q=80",
    "createdAt": "2026-09-03T11:20:00.000Z",
    "upvotesCount": 78,
    "downvotesCount": 0,
    "myReaction": null,
    "reactions": {
      "LOVE": 24,
      "FIRE": 16,
      "CLAP": 18,
      "INSIGHT": 20
    },
    "commentsCount": 1,
    "author": {
      "id": "user-sara",
      "name": "Sara Mansour",
      "username": "sara_resilience",
      "profilePhotoUrl": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
      "role": "Patiente en Progression",
      "isDoctor": false,
      "smokeFreeStatus": "14 jours sans tabac",
      "following": false
    },
    "comments": []
  },
  {
    "id": "post-6",
    "serverId": "sport",
    "serverName": "r/sport_et_bienetre",
    "title": "Reprise de la course à pied à J+45 : premiers 5 km sans m'arrêter ! 🏃‍♂️",
    "content": "Quand je fumais, courir 500 mètres me brûlait la trachée. Aujourd'hui à J+45 de sevrage, j'ai bouclé ma première boucle de 5 km à 6:10/km sans cracher mes poumons. La régénération des cils bronchiques est une réalité biologique spectaculaire. Quand une envie monte, chaussez vos baskets : l'endorphine naturelle terrasse la dopamine nicotinique en 15 minutes.",
    "flair": "🧘 Sport & Bien-être",
    "imageUrl": "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&auto=format&fit=crop&q=80",
    "createdAt": "2026-09-03T08:45:00.000Z",
    "upvotesCount": 89,
    "downvotesCount": 0,
    "myReaction": null,
    "reactions": {
      "LOVE": 30,
      "FIRE": 35,
      "CLAP": 20,
      "INSIGHT": 4
    },
    "commentsCount": 2,
    "author": {
      "id": "user-kabbaj",
      "name": "Amine Kabbaj",
      "username": "amine_runner",
      "profilePhotoUrl": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
      "role": "Runner Sevré",
      "isDoctor": false,
      "smokeFreeStatus": "45 jours sans tabac",
      "following": false
    },
    "comments": []
  },
  {
    "id": "post-7",
    "serverId": "conseils",
    "serverName": "r/conseils_tabacologues",
    "title": "Pourquoi vous ressentez une faim accrue au début du sevrage et comment éviter la prise de poids 🥗",
    "content": "La nicotine est un coupe-faim artificiel qui augmente la dépense énergétique de base d'environ 200 kcal/jour. À l'arrêt, le métabolisme se normalise et la recherche de récompense orale incite au grignotage.\n\n🥦 **Mes recommandations cliniques :**\n1. Prévoyez des bâtonnets de carottes, concombres et quelques amandes prêtes au frigo.\n2. Buvez une infusion cannelle-menthe (régule naturellement les fringales de glycémie).\n3. Fractionnez vos repas et buvez un grand verre d'eau 10 minutes avant chaque repas.",
    "flair": "💡 Astuce du Jour",
    "imageUrl": null,
    "createdAt": "2026-09-02T17:30:00.000Z",
    "upvotesCount": 115,
    "downvotesCount": 0,
    "myReaction": null,
    "reactions": {
      "LOVE": 38,
      "FIRE": 22,
      "CLAP": 25,
      "INSIGHT": 30
    },
    "commentsCount": 3,
    "author": {
      "id": "user-benjelloun",
      "name": "Dr. Leila Benjelloun",
      "username": "dr_benjelloun",
      "profilePhotoUrl": "https://images.unsplash.com/photo-1594824813576-a4c4a40733a1?w=150&auto=format&fit=crop&q=80",
      "role": "Pneumologue Spécialiste",
      "isDoctor": true,
      "smokeFreeStatus": "Médecin Spécialiste",
      "following": false
    },
    "comments": []
  },
  {
    "id": "post-8",
    "serverId": "entraide",
    "serverName": "r/entraide_urgences",
    "title": "J+2 : Nuit blanche, sueurs froides et angoisse... Est-ce que cela va s'atténuer ? 😰",
    "content": "48 heures sans fumer. La nuit passée a été terrifiante : insomnie totale, sueurs et un cerveau qui me supplie d'allumer une cigarette. J'ai le patch collé sur le bras, mais le manque psychologique me torture. Dites-moi que le pic diminue bientôt...",
    "flair": "🔄 Rechute & Courage",
    "imageUrl": null,
    "createdAt": "2026-09-04T07:15:00.000Z",
    "upvotesCount": 52,
    "downvotesCount": 0,
    "myReaction": null,
    "reactions": {
      "LOVE": 30,
      "FIRE": 10,
      "CLAP": 6,
      "INSIGHT": 6
    },
    "commentsCount": 2,
    "author": {
      "id": "user-simo",
      "name": "Mohamed Chraibi",
      "username": "simo_nouveau_souffle",
      "profilePhotoUrl": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
      "role": "Patient en Sevrage",
      "isDoctor": false,
      "smokeFreeStatus": "2 jours sans tabac",
      "following": false
    },
    "comments": [
      {
        "id": "c-801",
        "content": "Mohamed, vous êtes exactement au pic des 72 heures : le corps élimine les derniers métabolites de nicotine. Dès demain après-midi, l'intensité des sueurs va chuter de 50%. Tenez bon, ce n'est pas vous qui souffrez, c'est l'addiction qui meurt !",
        "createdAt": "2026-09-04T07:30:00.000Z",
        "author": {
          "id": "user-tantani",
          "name": "Dr. Ayman Tantani",
          "username": "dr_tantani",
          "profilePhotoUrl": "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80",
          "role": "Médecin Tabacologue",
          "isDoctor": true
        }
      }
    ]
  },
  {
    "id": "post-9",
    "serverId": "victoires",
    "serverName": "r/victoires_sevrage",
    "title": "3 mois sans fumer : 900€ économisés et un voyage aux Canaries financé grâce au sevrage ! ✈️🌴",
    "content": "Chaque matin, je mettais 10€ dans une tirelire transparente au lieu de les laisser au bureau de tabac. Hier, pour mes 90 jours d'abstinence totale, j'ai compté : 910€ ! J'ai réservé un séjour d'une semaine au soleil pour respirer le grand air marin. La plus belle décision de toute ma vie.",
    "flair": "🏆 Victoire J+30",
    "imageUrl": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80",
    "createdAt": "2026-09-02T10:00:00.000Z",
    "upvotesCount": 167,
    "downvotesCount": 0,
    "myReaction": null,
    "reactions": {
      "LOVE": 65,
      "FIRE": 42,
      "CLAP": 45,
      "INSIGHT": 15
    },
    "commentsCount": 3,
    "author": {
      "id": "user-tazi",
      "name": "Nadia Tazi",
      "username": "nadia_zen",
      "profilePhotoUrl": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
      "role": "Patiente Sevrée",
      "isDoctor": false,
      "smokeFreeStatus": "90 jours sans tabac",
      "following": false
    },
    "comments": []
  },
  {
    "id": "post-10",
    "serverId": "sport",
    "serverName": "r/sport_et_bienetre",
    "title": "3 minutes de cohérence cardiaque 4-7-8 : la méthode infaillible contre les crises d'irritabilité 🧘‍♀️",
    "content": "Pendant la deuxième semaine, j'étais d'une humeur massacrante avec mes proches. L'IA psychologue de l'application m'a initiée à la cohérence cardiaque 4-7-8 : inspirer par le nez 4s, retenir l'air 7s, expirer lentement par la bouche 8s. Trois cycles suffisent à stimuler le nerf vague et calmer le système nerveux parasympathique. Ça m'a sauvée !",
    "flair": "🧘 Sport & Bien-être",
    "imageUrl": null,
    "createdAt": "2026-09-01T14:20:00.000Z",
    "upvotesCount": 72,
    "downvotesCount": 0,
    "myReaction": null,
    "reactions": {
      "LOVE": 25,
      "FIRE": 18,
      "CLAP": 15,
      "INSIGHT": 14
    },
    "commentsCount": 1,
    "author": {
      "id": "user-berrada",
      "name": "Sofia Berrada",
      "username": "sofia_sans_tabac",
      "profilePhotoUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      "role": "Patiente Sevrée",
      "isDoctor": false,
      "smokeFreeStatus": "21 jours sans tabac",
      "following": false
    },
    "comments": []
  },
  {
    "id": "post-11",
    "serverId": "conseils",
    "serverName": "r/conseils_tabacologues",
    "title": "La règle des 3D face au craving : Délai, Distraction, Décompression 🛡️",
    "content": "Une pulsion nicotinique ressemble à une vague : elle monte en 90 secondes, culmine pendant 2 minutes, puis décline inévitablement.\n\n🌊 **Appliquez la règle des 3D :**\n- **Délai :** Accordez-vous 5 minutes avant toute décision impulsive.\n- **Distraction :** Changez de pièce, buvez un verre d'eau, lancez un jeu sur votre téléphone.\n- **Décompression :** Respirez profondément. 9 fois sur 10, le cerveau a déjà oublié l'envie.",
    "flair": "🩺 Conseil Médecin",
    "imageUrl": null,
    "createdAt": "2026-09-01T11:00:00.000Z",
    "upvotesCount": 138,
    "downvotesCount": 0,
    "myReaction": null,
    "reactions": {
      "LOVE": 40,
      "FIRE": 30,
      "CLAP": 32,
      "INSIGHT": 36
    },
    "commentsCount": 2,
    "author": {
      "id": "user-lahlou",
      "name": "Dr. Mehdi Lahlou",
      "username": "dr_lahlou_tabac",
      "profilePhotoUrl": "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=150&auto=format&fit=crop&q=80",
      "role": "Médecin Praticien TCC",
      "isDoctor": true,
      "smokeFreeStatus": "Médecin Praticien",
      "following": false
    },
    "comments": []
  },
  {
    "id": "post-12",
    "serverId": "tns",
    "serverName": "r/substituts_tns",
    "title": "Astuce pour les pauses professionnelles : remplacer le geste par une paille ou un stylo ☕",
    "content": "En tant que développeur, la pause clope était mon rituel de réflexion et de socialisation. Depuis 15 jours, je descends toujours avec les collègues pour prendre l'air, mais avec une gourde d'eau gazeuse fraîche et un bâton de cannelle. Aucun sentiment d'exclusion et mes poumons me remercient !",
    "flair": "💡 Astuce du Jour",
    "imageUrl": null,
    "createdAt": "2026-08-31T15:40:00.000Z",
    "upvotesCount": 63,
    "downvotesCount": 0,
    "myReaction": null,
    "reactions": {
      "LOVE": 18,
      "FIRE": 14,
      "CLAP": 20,
      "INSIGHT": 11
    },
    "commentsCount": 2,
    "author": {
      "id": "user-naciri",
      "name": "Hassan Naciri",
      "username": "hassan_focus",
      "profilePhotoUrl": "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
      "role": "Patient Sevré",
      "isDoctor": false,
      "smokeFreeStatus": "15 jours sans tabac",
      "following": false
    },
    "comments": []
  },
  {
    "id": "post-13",
    "serverId": "victoires",
    "serverName": "r/victoires_sevrage",
    "title": "Félicitations à l'ensemble de la communauté : plus de 1 200 jours sans tabac cumulés ce mois-ci sur NeuralConsult ! 👏",
    "content": "En tant que médecin coordonnateur, je suis chaque jour ému par la solidarité et le courage déployés sur cet espace. Le sevrage n'est pas une épreuve solitaire : chaque conseil partagé, chaque mot d'encouragement sous une alerte SOS sauve concrètement un parcours. Continuez à vous soutenir mutuellement !",
    "flair": "🌟 Victoire J+14",
    "imageUrl": "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&auto=format&fit=crop&q=80",
    "createdAt": "2026-08-30T10:00:00.000Z",
    "upvotesCount": 210,
    "downvotesCount": 0,
    "myReaction": null,
    "reactions": {
      "LOVE": 80,
      "FIRE": 55,
      "CLAP": 60,
      "INSIGHT": 15
    },
    "commentsCount": 3,
    "author": {
      "id": "user-tantani",
      "name": "Dr. Ayman Tantani",
      "username": "dr_tantani",
      "profilePhotoUrl": "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80",
      "role": "Médecin Tabacologue",
      "isDoctor": true,
      "smokeFreeStatus": "Médecin Référent",
      "following": false
    },
    "comments": []
  },
  {
    "id": "post-14",
    "serverId": "entraide",
    "serverName": "r/entraide_urgences",
    "title": "Soirée mariage réussie sans fumer une seule taffe malgré 50 fumeurs autour de moi ! 🎉",
    "content": "J'avais une angoisse terrible à l'idée d'aller à ce mariage hier soir. Ma stratégie : j'avais prévenu 2 amies proches de ma démarche, j'ai gardé mon spray nicotinique dans mon sac et j'ai dansé toute la nuit. Résultat : réveil ce matin sans gueule de bois de fumée, les vêtements qui sentent le propre et une fierté incommensurable !",
    "flair": "🏆 Victoire J+30",
    "imageUrl": null,
    "createdAt": "2026-08-29T18:20:00.000Z",
    "upvotesCount": 99,
    "downvotesCount": 0,
    "myReaction": null,
    "reactions": {
      "LOVE": 42,
      "FIRE": 28,
      "CLAP": 25,
      "INSIGHT": 4
    },
    "commentsCount": 2,
    "author": {
      "id": "user-sara",
      "name": "Sara Mansour",
      "username": "sara_resilience",
      "profilePhotoUrl": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
      "role": "Patiente en Progression",
      "isDoctor": false,
      "smokeFreeStatus": "14 jours sans tabac",
      "following": false
    },
    "comments": []
  }
];

export const getDemoCommunityData = () => {
  const activeDemoEmail = typeof window !== "undefined" ? localStorage.getItem("nc_active_demo_email") : null;
  const isDoctor = activeDemoEmail === "ayman.tantani@uit.ac.ma";

  let storedPosts = [];
  try {
    storedPosts = JSON.parse(localStorage.getItem("nc_demo_community_posts") || "[]");
    if (isDoctor && storedPosts.length > 0) {
      let changed = false;
      storedPosts = storedPosts.map(p => {
        if (p.author?.username === "membre_actif" || p.author?.id === "user-viewer" || !p.author?.isDoctor) {
          changed = true;
          return {
            ...p,
            serverName: (!p.serverId || p.serverId === "all" || p.serverName?.includes("victoires")) ? "r/tous · Fil Général" : p.serverName,
            serverId: (!p.serverId || p.serverId === "all" || p.serverId === "victoires") ? "all" : p.serverId,
            author: {
              id: "user-tantani",
              name: "Dr. Ayman Tantani",
              username: "dr_tantani",
              profilePhotoUrl: DEMO_COMMUNITY_PEOPLE[0].profilePhotoUrl,
              role: "Médecin Tabacologue & Addictologue",
              isDoctor: true,
              smokeFreeStatus: "Médecin Référent",
              following: false
            }
          };
        }
        return p;
      });
      if (changed) {
        localStorage.setItem("nc_demo_community_posts", JSON.stringify(storedPosts));
      }
    }
  } catch (e) {}

  const storedIds = new Set(storedPosts.map(p => p.id));
  const mergedPosts = [
    ...storedPosts,
    ...DEMO_COMMUNITY_POSTS.filter(p => !storedIds.has(p.id))
  ];

  const demoUser = activeDemoEmail ? getDemoUserByEmail(activeDemoEmail) : null;
  const commPerson = DEMO_COMMUNITY_PEOPLE.find(p => p.email === activeDemoEmail) || (isDoctor ? DEMO_COMMUNITY_PEOPLE[0] : null);

  const activeAvatar = demoUser?.communityAvatarUrl || demoUser?.profilePhotoUrl || commPerson?.profilePhotoUrl || demoUser?.clinicalAvatarUrl || PATIENT_YOUSSEF_AVATAR;

  const viewer = isDoctor ? {
    id: "user-tantani",
    name: "Dr. Ayman Tantani",
    username: "dr_tantani",
    profilePhotoUrl: demoUser?.communityAvatarUrl || demoUser?.profilePhotoUrl || DEMO_COMMUNITY_PEOPLE[0].profilePhotoUrl,
    communityAvatarUrl: demoUser?.communityAvatarUrl || demoUser?.profilePhotoUrl || DEMO_COMMUNITY_PEOPLE[0].profilePhotoUrl,
    role: "Médecin Tabacologue",
    isDoctor: true,
    smokeFreeStatus: "Médecin Référent",
    stats: {
      daysSmokeFree: 0,
      savedAmount: 0,
      postsCount: mergedPosts.filter(p => p.author?.username === "dr_tantani" || p.author?.isDoctor).length,
      badgesCount: 6
    },
    badges: ["🩺 Tabacologue Référent", "🌟 Médecin Certifié", "💡 Expert HAS/OMS", "🤝 Modérateur Clinique"]
  } : {
    id: commPerson?.id || demoUser?.id || "user-viewer",
    name: commPerson?.name || demoUser?.fullName || "Membre NeuralConsult",
    username: commPerson?.username || demoUser?.username || (demoUser?.email ? demoUser.email.split("@")[0] : "membre_nc"),
    profilePhotoUrl: activeAvatar,
    communityAvatarUrl: activeAvatar,
    role: commPerson?.role || demoUser?.role || "Patient en Sevrage",
    isDoctor: Boolean(commPerson?.isDoctor || demoUser?.isDoctor),
    smokeFreeStatus: commPerson?.smokeFreeStatus || demoUser?.smokeFreeStatus || "Suivi actif",
    stats: { daysSmokeFree: 30, savedAmount: 280, postsCount: mergedPosts.filter(p => p.author?.username === (commPerson?.username || demoUser?.username)).length, badgesCount: 4 },
    badges: ["🏆 Sevrage Actif", "🌟 Membre Vérifié", "🫁 Capacité Restaurée", "🤝 Entraide Pro"]
  };

  let overrides = {};
  try {
    overrides = JSON.parse(localStorage.getItem("nc_demo_users_override") || "{}");
  } catch (e) {}

  const mergedPeople = DEMO_COMMUNITY_PEOPLE.map(p => {
    const o = overrides[p.email];
    if (o) {
      const av = o.communityAvatarUrl || o.profilePhotoUrl || p.profilePhotoUrl;
      return {
        ...p,
        ...o,
        profilePhotoUrl: av,
        communityAvatarUrl: av
      };
    }
    return {
      ...p,
      communityAvatarUrl: p.profilePhotoUrl
    };
  });

  return {
    posts: mergedPosts,
    servers: DEMO_COMMUNITY_SERVERS,
    people: mergedPeople,
    viewer,
    conversations: [
      {
        id: "chat-1",
        peer: DEMO_COMMUNITY_PEOPLE[0],
        lastMessage: "Ravi de voir votre régularité dans les bilans, continuez ainsi !",
        unread: false,
        updatedAt: new Date(Date.now() - 3600000 * 2).toISOString()
      },
      {
        id: "chat-2",
        peer: DEMO_COMMUNITY_PEOPLE[4],
        lastMessage: "Merci pour ton conseil sous mon post, ça m'a évité de craquer hier soir !",
        unread: true,
        updatedAt: new Date(Date.now() - 3600000 * 5).toISOString()
      }
    ]
  };
};

// Mock handler for api.js (Supports GET, POST, PUT, DELETE)
export const handleDemoMockRequest = (url, method = "GET", payload = null) => {
  const activeDemoEmail = typeof window !== "undefined" ? localStorage.getItem("nc_active_demo_email") : null;
  const isDoctor = activeDemoEmail === "ayman.tantani@uit.ac.ma";
  const upperMethod = (method || "GET").toUpperCase();

  // ─── MUTATIONS (POST / PUT / DELETE) ───
  if (upperMethod !== "GET") {

    // 0. Onboarding / Clinical Evaluation Persistence & Scoring
    if (url.includes("/api/onboarding") && upperMethod === "POST") {
      const activeUser = getDemoUserByEmail(activeDemoEmail) || DEMO_USERS.patient1;
      const cageCutDown = Boolean(payload?.cageCutDown);
      const cageAnnoyed = Boolean(payload?.cageAnnoyed);
      const cageGuilty = Boolean(payload?.cageGuilty);
      const cageEyeOpener = Boolean(payload?.cageEyeOpener);
      const cageScore = (cageCutDown ? 1 : 0) + (cageAnnoyed ? 1 : 0) + (cageGuilty ? 1 : 0) + (cageEyeOpener ? 1 : 0);

      const honcAnswers = [payload?.honcQ1, payload?.honcQ2, payload?.honcQ3, payload?.honcQ4, payload?.honcQ5, payload?.honcQ6, payload?.honcQ7, payload?.honcQ8, payload?.honcQ9, payload?.honcQ10];
      const honcScore = honcAnswers.filter(Boolean).length;

      const epicesAnswers = [payload?.epicesQ49, payload?.epicesQ50, payload?.epicesQ51, payload?.epicesQ52, payload?.epicesQ53, payload?.epicesQ54, payload?.epicesQ55, payload?.epicesQ56, payload?.epicesQ57, payload?.epicesQ58, payload?.epicesQ59];
      const epicesScore = epicesAnswers.filter(Boolean).length;

      const alcFreq = payload?.alcoholFrequency != null ? Number(payload.alcoholFrequency) : null;
      const alcQty = payload?.alcoholQuantity != null ? Number(payload.alcoholQuantity) : null;
      const alcBinge = payload?.alcoholBinge != null ? Number(payload.alcoholBinge) : null;
      const alcoholScore = (alcFreq != null || alcQty != null || alcBinge != null)
        ? (alcFreq || 0) + (alcQty || 0) + (alcBinge || 0)
        : 1;

      const savedOnboarding = {
        profile: {
          ...(activeUser?.patientProfile || {}),
          ...(payload || {}),
          onboardingComplete: true
        },
        assessment: {
          ...(payload || {}),
          cageScore,
          cagePositive: cageScore >= 2,
          honcScore,
          honcHighDependence: honcScore >= 7,
          alcoholScore,
          epicesScore
        }
      };

      try {
        localStorage.setItem("nc_demo_onboarding", JSON.stringify(savedOnboarding));
      } catch (e) {}

      return savedOnboarding;
    }

    // 4. Communities Social Posts Creation
    if (url.includes("/api/communities/social/posts") && !url.includes("/reactions") && !url.includes("/comments") && upperMethod === "POST") {
      const activeUser = getDemoUserByEmail(activeDemoEmail) || DEMO_COMMUNITY_PEOPLE[3];
      const commPerson = DEMO_COMMUNITY_PEOPLE.find(p => p.email === activeDemoEmail) || (isDoctor ? DEMO_COMMUNITY_PEOPLE[0] : null);

      const authorAvatar = activeUser?.communityAvatarUrl || activeUser?.profilePhotoUrl || commPerson?.profilePhotoUrl || activeUser.avatar || PATIENT_YOUSSEF_AVATAR;
      const postAuthor = payload?.author || (isDoctor ? {
        id: "user-tantani",
        name: "Dr. Ayman Tantani",
        username: "dr_tantani",
        profilePhotoUrl: activeUser?.communityAvatarUrl || activeUser?.profilePhotoUrl || DEMO_COMMUNITY_PEOPLE[0].profilePhotoUrl,
        communityAvatarUrl: activeUser?.communityAvatarUrl || activeUser?.profilePhotoUrl || DEMO_COMMUNITY_PEOPLE[0].profilePhotoUrl,
        role: "Médecin Tabacologue & Addictologue",
        isDoctor: true,
        smokeFreeStatus: "Médecin Référent",
        following: false
      } : {
        id: commPerson?.id || activeUser.id || "user-viewer",
        name: commPerson?.name || activeUser.fullName || activeUser.name || "Membre NeuralConsult",
        username: commPerson?.username || activeUser.username || "membre_actif",
        profilePhotoUrl: authorAvatar,
        communityAvatarUrl: authorAvatar,
        role: commPerson?.role || activeUser.role || "Patient en Sevrage",
        isDoctor: Boolean(commPerson?.isDoctor || activeUser.isDoctor),
        smokeFreeStatus: commPerson?.smokeFreeStatus || activeUser.smokeFreeStatus || "Suivi actif",
        following: false
      });

      const isAllOrEmpty = !payload?.serverId || payload?.serverId === "all" || payload?.serverId === "";
      const serverId = isAllOrEmpty ? "all" : payload?.serverId;
      const serverName = isAllOrEmpty ? "r/tous · Fil Général" : (DEMO_COMMUNITY_SERVERS.find(s => s.id === serverId)?.name || `r/${serverId}`);

      const newPost = {
        id: `post-user-${Date.now()}`,
        serverId,
        serverName,
        title: payload?.title || "Témoignage de sevrage",
        content: payload?.content || "",
        flair: payload?.flair || (isDoctor ? "🩺 Conseil Médecin" : "🏆 Victoire J+30"),
        imageUrl: payload?.imageUrl || null,
        createdAt: new Date().toISOString(),
        upvotesCount: 1,
        downvotesCount: 0,
        myReaction: "UPVOTE",
        reactions: { LOVE: 1, FIRE: 1, CLAP: 0, INSIGHT: 0 },
        commentsCount: 0,
        comments: [],
        author: postAuthor
      };
      try {
        const stored = JSON.parse(localStorage.getItem("nc_demo_community_posts") || "[]");
        stored.unshift(newPost);
        localStorage.setItem("nc_demo_community_posts", JSON.stringify(stored));
      } catch (e) {}
      return newPost;
    }

    // 4b. Delete Community Post
    if (url.includes("/api/communities/social/posts/") && !url.includes("/reactions") && !url.includes("/comments") && upperMethod === "DELETE") {
      const postId = url.split("/posts/")[1].split("?")[0].replace(/\/$/, "");
      try {
        const stored = JSON.parse(localStorage.getItem("nc_demo_community_posts") || "[]");
        const filtered = stored.filter(p => p.id !== postId);
        localStorage.setItem("nc_demo_community_posts", JSON.stringify(filtered));
      } catch (e) {}
      return { success: true, id: postId, message: "Publication supprimée" };
    }

    // 4c. Edit / Update Community Post
    if (url.includes("/api/communities/social/posts/") && !url.includes("/reactions") && !url.includes("/comments") && (upperMethod === "PUT" || upperMethod === "PATCH")) {
      const postId = url.split("/posts/")[1].split("?")[0].replace(/\/$/, "");
      try {
        const stored = JSON.parse(localStorage.getItem("nc_demo_community_posts") || "[]");
        const idx = stored.findIndex(p => p.id === postId);
        if (idx !== -1) {
          stored[idx] = {
            ...stored[idx],
            ...(payload?.title ? { title: payload.title } : {}),
            ...(payload?.content !== undefined ? { content: payload.content } : {}),
            ...(payload?.flair ? { flair: payload.flair } : {}),
            updatedAt: new Date().toISOString()
          };
          localStorage.setItem("nc_demo_community_posts", JSON.stringify(stored));
          return stored[idx];
        }
      } catch (e) {}
      return { id: postId, ...payload, updatedAt: new Date().toISOString() };
    }

    // 5. Communities Social Post Reactions & Votes
    if (url.includes("/api/communities/social/posts/") && url.includes("/reactions") && upperMethod === "POST") {
      const postId = url.split("/posts/")[1].split("/reactions")[0];
      const type = payload?.type;
      const data = getDemoCommunityData();
      let target = data.posts.find(p => p.id === postId) || DEMO_COMMUNITY_POSTS[0];
      const updated = { ...target };

      if (type === "UPVOTE") {
        if (updated.myReaction === "UPVOTE") {
          updated.myReaction = null;
          updated.upvotesCount = Math.max(0, (updated.upvotesCount || 1) - 1);
        } else {
          if (updated.myReaction === "DOWNVOTE") {
            updated.downvotesCount = Math.max(0, (updated.downvotesCount || 1) - 1);
          }
          updated.myReaction = "UPVOTE";
          updated.upvotesCount = (updated.upvotesCount || 0) + 1;
        }
      } else if (type === "DOWNVOTE") {
        if (updated.myReaction === "DOWNVOTE") {
          updated.myReaction = null;
          updated.downvotesCount = Math.max(0, (updated.downvotesCount || 1) - 1);
        } else {
          if (updated.myReaction === "UPVOTE") {
            updated.upvotesCount = Math.max(0, (updated.upvotesCount || 1) - 1);
          }
          updated.myReaction = "DOWNVOTE";
          updated.downvotesCount = (updated.downvotesCount || 0) + 1;
        }
      } else if (type) {
        updated.reactions = { ...(updated.reactions || {}) };
        updated.reactions[type] = (updated.reactions[type] || 0) + 1;
      }

      try {
        const stored = JSON.parse(localStorage.getItem("nc_demo_community_posts") || "[]");
        const idx = stored.findIndex(p => p.id === postId);
        if (idx >= 0) {
          stored[idx] = updated;
        } else {
          stored.unshift(updated);
        }
        localStorage.setItem("nc_demo_community_posts", JSON.stringify(stored));
      } catch (e) {}

      return updated;
    }

    // 6. Communities Social Post Comments
    if (url.includes("/api/communities/social/posts/") && url.includes("/comments") && upperMethod === "POST") {
      const postId = url.split("/posts/")[1].split("/comments")[0];
      const activeUser = getDemoUserByEmail(activeDemoEmail) || DEMO_COMMUNITY_PEOPLE[3];
      const commPerson = DEMO_COMMUNITY_PEOPLE.find(p => p.email === activeDemoEmail) || (isDoctor ? DEMO_COMMUNITY_PEOPLE[0] : null);
      const data = getDemoCommunityData();
      let target = data.posts.find(p => p.id === postId) || DEMO_COMMUNITY_POSTS[0];
      const updated = { ...target };

      const commAuthorAvatar = activeUser?.communityAvatarUrl || activeUser?.profilePhotoUrl || commPerson?.profilePhotoUrl || activeUser.avatar || PATIENT_YOUSSEF_AVATAR;
      const commentAuthor = isDoctor ? {
        id: "user-tantani",
        name: "Dr. Ayman Tantani",
        username: "dr_tantani",
        profilePhotoUrl: activeUser?.communityAvatarUrl || activeUser?.profilePhotoUrl || DEMO_COMMUNITY_PEOPLE[0].profilePhotoUrl,
        communityAvatarUrl: activeUser?.communityAvatarUrl || activeUser?.profilePhotoUrl || DEMO_COMMUNITY_PEOPLE[0].profilePhotoUrl,
        role: "Médecin Tabacologue",
        isDoctor: true,
        smokeFreeStatus: "Médecin Référent"
      } : {
        id: commPerson?.id || activeUser.id || "user-viewer",
        name: commPerson?.name || activeUser.fullName || activeUser.name || "Membre NeuralConsult",
        username: commPerson?.username || activeUser.username || "membre_actif",
        profilePhotoUrl: commAuthorAvatar,
        communityAvatarUrl: commAuthorAvatar,
        role: commPerson?.role || activeUser.role || "Patient en Sevrage",
        isDoctor: Boolean(commPerson?.isDoctor || activeUser.isDoctor),
        smokeFreeStatus: commPerson?.smokeFreeStatus || activeUser.smokeFreeStatus || "Suivi actif"
      };

      const newComment = {
        id: `c-${Date.now()}`,
        content: payload?.content || "Excellent message, merci pour ce partage !",
        createdAt: new Date().toISOString(),
        author: commentAuthor,
        replies: []
      };

      if (payload?.parentCommentId) {
        updated.comments = (updated.comments || []).map(c => {
          if (c.id === payload.parentCommentId) {
            return { ...c, replies: [...(c.replies || []), newComment] };
          }
          return c;
        });
      } else {
        updated.comments = [...(updated.comments || []), newComment];
      }
      updated.commentsCount = (updated.commentsCount || 0) + 1;

      try {
        const stored = JSON.parse(localStorage.getItem("nc_demo_community_posts") || "[]");
        const idx = stored.findIndex(p => p.id === postId);
        if (idx >= 0) {
          stored[idx] = updated;
        } else {
          stored.unshift(updated);
        }
        localStorage.setItem("nc_demo_community_posts", JSON.stringify(stored));
      } catch (e) {}

      return updated;
    }

    // 7. Follow user toggle
    if (url.includes("/api/communities/social/users/") && url.includes("/follow")) {
      return { success: true, message: "Statut d'abonnement mis à jour." };
    }

    // 0a. Doctor availability delete
    if (url.includes("/api/appointments/availability/doctor/") && url.includes("/delete")) {
      const parts = url.split("/");
      const availabilityId = parts[parts.length - 2];
      const currentList = getDemoDoctorAvailabilities();
      const updatedList = currentList.filter(a => a.id !== availabilityId);
      try {
        localStorage.setItem("nc_demo_availabilities", JSON.stringify(updatedList));
      } catch (e) {}
      return { success: true, message: "Disponibilité supprimée avec succès." };
    }

    // 0b. Doctor availability save (create or update)
    if (url.includes("/api/appointments/availability/doctor")) {
      const currentList = getDemoDoctorAvailabilities();
      const existingId = payload?.id;
      const id = existingId || `avail-demo-${Date.now()}`;
      const dateStr = payload?.availableDate || formatToDateString(new Date());
      const dayOfWeek = payload?.dayOfWeek || (() => {
        const [y, m, d] = dateStr.split("-").map(Number);
        return AVAILABILITY_DAY_NAMES[new Date(y, m - 1, d).getDay()] || "MONDAY";
      })();

      const savedItem = {
        id,
        availableDate: dateStr,
        dayOfWeek,
        startTime: payload?.startTime || "09:00",
        endTime: payload?.endTime || "12:00",
        bufferMinutes: payload?.bufferMinutes !== undefined ? Number(payload.bufferMinutes) : 10,
        slotDurationMinutes: payload?.slotDurationMinutes !== undefined ? Number(payload.slotDurationMinutes) : 20,
        active: payload?.active !== undefined ? Boolean(payload.active) : true
      };

      let updatedList;
      if (existingId) {
        const idx = currentList.findIndex(a => a.id === existingId);
        if (idx >= 0) {
          updatedList = [...currentList];
          updatedList[idx] = savedItem;
        } else {
          updatedList = [savedItem, ...currentList];
        }
      } else {
        updatedList = [savedItem, ...currentList];
      }

      try {
        localStorage.setItem("nc_demo_availabilities", JSON.stringify(updatedList));
      } catch (e) {}

      return savedItem;
    }

    // 0c. Patient appointment booking
    if ((url.endsWith("/api/appointments") || url.endsWith("/api/appointments/")) && upperMethod === "POST") {
      const activePatient = getDemoUserByEmail(activeDemoEmail) || DEMO_USERS.patient1;
      const newApt = {
        id: `apt-patient-${Date.now()}`,
        startsAt: payload?.startsAt || new Date(Date.now() + 86400000).toISOString(),
        durationMinutes: 20,
        status: "REQUESTED",
        reason: payload?.reason || "Demande de consultation de suivi du sevrage.",
        doctorName: "Dr. Ayman Tantani",
        doctorSpecialty: "Tabacologue & Médecin Référent",
        patientName: activePatient.fullName || "Patient Démo",
        patientProfileId: activePatient.patientProfileId || "p0c70000-0000-0000-0000-000000000001",
        meetingProvider: "JITSI",
        meetingRoomName: `NeuralConsult-Demo-${Date.now()}`,
        meetingJoinUrl: `https://meet.jit.si/NeuralConsult-Demo-${Date.now()}`,
        triggeredByAiAlert: false,
        createdAt: new Date().toISOString()
      };
      const list = getDemoAppointments();
      const updated = [newApt, ...list];
      saveDemoAppointments(updated);
      return newApt;
    }

    // 1. Appointments decisions & updates (complete / confirm / refuse / cancel / doctor-update / patient-update)
    if (url.includes("/api/appointments/")) {
      const parts = url.split("/");
      const action = parts[parts.length - 1];
      const appointmentId = parts[parts.length - 2];

      if (action === "doctor-update" || action === "patient-update") {
        const list = getDemoAppointments().map(a => a.id === appointmentId ? {
          ...a,
          ...(payload?.startsAt ? { startsAt: payload.startsAt } : {}),
          ...(payload?.reason ? { reason: payload.reason } : {}),
          ...(payload?.doctorNote ? { doctorNote: payload.doctorNote } : {})
        } : a);
        saveDemoAppointments(list);
        return { success: true, message: "Rendez-vous mis à jour avec succès." };
      }

      if (action === "complete") {
        const list = getDemoAppointments().map(a => a.id === appointmentId ? { ...a, status: "COMPLETED" } : a);
        saveDemoAppointments(list);
        return { success: true, message: "Rendez-vous marqué comme terminé." };
      }
      if (action === "confirm") {
        const list = getDemoAppointments().map(a => a.id === appointmentId ? { ...a, status: "CONFIRMED" } : a);
        saveDemoAppointments(list);
        return { success: true, message: "Rendez-vous confirmé." };
      }
      if (action === "refuse" || action.includes("cancel")) {
        const list = getDemoAppointments().map(a => a.id === appointmentId ? { ...a, status: "CANCELLED" } : a);
        saveDemoAppointments(list);
        return { success: true, message: "Rendez-vous annulé." };
      }
    }

    // 2. Urgent appointment creation
    if (url.includes("/api/appointments/doctor/urgent")) {
      const patientId = payload?.patientProfileId || "p0c70000-0000-0000-0000-000000000001";
      const patient = DEMO_DOCTOR_PATIENTS.find(p => p.patientProfileId === patientId) || DEMO_DOCTOR_PATIENTS[0];
      const newApt = {
        id: `apt-urgent-${Date.now()}`,
        startsAt: payload?.startsAt || new Date(Date.now() + 3600000 * 2).toISOString(),
        durationMinutes: 30,
        status: "CONFIRMED",
        reason: payload?.reason || "Consultation urgente prioritaire programmée par le Dr. Tantani.",
        doctorName: "Dr. Ayman Tantani",
        doctorSpecialty: "Tabacologue & Médecin Référent",
        patientName: patient.patientName,
        patientProfileId: patient.patientProfileId,
        meetingProvider: "JITSI",
        meetingRoomName: `NeuralConsult-Urgent-${Date.now()}`,
        meetingJoinUrl: `https://meet.jit.si/NeuralConsult-Urgent-${Date.now()}`,
        triggeredByAiAlert: !!payload?.triggeredByAiAlert
      };
      const list = getDemoAppointments();
      const updated = [newApt, ...list];
      saveDemoAppointments(updated);
      return newApt;
    }

    if (url.includes("/api/communities/social/profile")) {
      try {
        const storedDemoUsers = JSON.parse(localStorage.getItem("nc_demo_users_override") || "{}");
        const targetEmail = activeDemoEmail || "tantaniayman0@gmail.com";
        if (targetEmail && payload?.profilePhotoUrl !== undefined) {
           const updatedRecord = {
             ...(storedDemoUsers[targetEmail] || {}),
             communityAvatarUrl: payload.profilePhotoUrl,
             profilePhotoUrl: payload.profilePhotoUrl,
             clinicalAvatarUrl: payload.profilePhotoUrl,
             avatar: payload.profilePhotoUrl,
             ...(payload?.username !== undefined ? { username: payload.username, communityUsername: payload.username } : {}),
             ...(payload?.bio !== undefined ? { bio: payload.bio, communityBio: payload.bio } : {})
           };
           storedDemoUsers[targetEmail] = updatedRecord;
           storedDemoUsers[targetEmail.toLowerCase()] = updatedRecord;
           localStorage.setItem("nc_demo_users_override", JSON.stringify(storedDemoUsers));

           // Also update any doctor patient caches
           try {
             const storedDocPatients = JSON.parse(localStorage.getItem("nc_demo_doctor_patients") || "[]");
             if (Array.isArray(storedDocPatients) && storedDocPatients.length > 0) {
               const updatedDocPatients = storedDocPatients.map(p => {
                 if ((p.patientEmail || p.email || "").toLowerCase() === targetEmail.toLowerCase()) {
                   return { ...p, clinicalAvatarUrl: payload.profilePhotoUrl, avatar: payload.profilePhotoUrl };
                 }
                 return p;
               });
               localStorage.setItem("nc_demo_doctor_patients", JSON.stringify(updatedDocPatients));
             }
           } catch (_) {}

           const demoP = DEMO_DOCTOR_PATIENTS.find(p => (p.patientEmail || p.email || "").toLowerCase() === targetEmail.toLowerCase());
           if (demoP) {
             demoP.clinicalAvatarUrl = payload.profilePhotoUrl;
             demoP.avatar = payload.profilePhotoUrl;
           }

           // Also update any posts created by this user in localStorage
           try {
             const storedPosts = JSON.parse(localStorage.getItem("nc_demo_community_posts") || "[]");
             if (storedPosts.length > 0) {
               const updated = storedPosts.map(p => {
                 if (p.author?.email === targetEmail || p.author?.username === payload.username || (isDoctor && p.author?.isDoctor)) {
                   return {
                     ...p,
                     author: {
                       ...p.author,
                       profilePhotoUrl: payload.profilePhotoUrl,
                       communityAvatarUrl: payload.profilePhotoUrl,
                       clinicalAvatarUrl: payload.profilePhotoUrl
                     }
                   };
                 }
                 return p;
               });
               localStorage.setItem("nc_demo_community_posts", JSON.stringify(updated));
             }
           } catch (_) {}
        }
      } catch (e) {}
      const commData = getDemoCommunityData();
      return commData.viewer;
    }

    if (url.includes("/api/me/clinical-avatar")) {
      try {
        const userFromStorage = typeof window !== "undefined" ? JSON.parse(localStorage.getItem("nc_user") || "{}") : {};
        const targetEmail = activeDemoEmail || userFromStorage?.email || "tantaniayman0@gmail.com";
        const storedDemoUsers = JSON.parse(localStorage.getItem("nc_demo_users_override") || "{}");
        if (targetEmail && payload?.clinicalAvatarUrl !== undefined) {
           const existing = storedDemoUsers[targetEmail] || storedDemoUsers[targetEmail.toLowerCase()] || {};
           const updatedRecord = {
             ...existing,
             clinicalAvatarUrl: payload.clinicalAvatarUrl,
             profilePhotoUrl: payload.clinicalAvatarUrl,
             avatar: payload.clinicalAvatarUrl,
             communityAvatarUrl: payload.clinicalAvatarUrl
           };
           storedDemoUsers[targetEmail] = updatedRecord;
           storedDemoUsers[targetEmail.toLowerCase()] = updatedRecord;
           localStorage.setItem("nc_demo_users_override", JSON.stringify(storedDemoUsers));

           if (userFromStorage && (userFromStorage.email === targetEmail || userFromStorage.email?.toLowerCase() === targetEmail.toLowerCase())) {
             userFromStorage.clinicalAvatarUrl = payload.clinicalAvatarUrl;
             userFromStorage.profilePhotoUrl = payload.clinicalAvatarUrl;
             userFromStorage.avatar = payload.clinicalAvatarUrl;
             userFromStorage.communityAvatarUrl = payload.clinicalAvatarUrl;
             localStorage.setItem("nc_user", JSON.stringify(userFromStorage));
           }

           try {
             const storedDocPatients = JSON.parse(localStorage.getItem("nc_demo_doctor_patients") || "[]");
             if (Array.isArray(storedDocPatients) && storedDocPatients.length > 0) {
               const updatedDocPatients = storedDocPatients.map(p => {
                 if ((p.patientEmail || p.email || "").toLowerCase() === targetEmail.toLowerCase()) {
                   return { ...p, clinicalAvatarUrl: payload.clinicalAvatarUrl, avatar: payload.clinicalAvatarUrl };
                 }
                 return p;
               });
               localStorage.setItem("nc_demo_doctor_patients", JSON.stringify(updatedDocPatients));
             }
           } catch (_) {}

           const demoP = DEMO_DOCTOR_PATIENTS.find(p => (p.patientEmail || p.email || "").toLowerCase() === targetEmail.toLowerCase());
           if (demoP) {
             demoP.clinicalAvatarUrl = payload.clinicalAvatarUrl;
             demoP.avatar = payload.clinicalAvatarUrl;
           }
        }
      } catch (e) {}
      return { success: true };
    }

    // 3. AI Support Chat Message sending
    if (url.includes("/api/support/current/messages") || url.includes("/api/support/doctor/patients")) {
      const activePatient = getDemoUserByEmail(activeDemoEmail) || DEMO_USERS.patient1;
      const userMessage = payload?.message || "Conseil clinique";
      const lowerMessage = userMessage.toLowerCase();
      const isEmergency = Boolean(
        payload?.emergencyMode ||
        lowerMessage.includes("sos") ||
        lowerMessage.includes("envie") ||
        lowerMessage.includes("craquer") ||
        lowerMessage.includes("fumer")
      );
      const isStress = /stress|anxi|angois|tendu|détendre|detendre|panique/.test(lowerMessage);

      const aiReply = isDoctor
        ? `Consigne médicale enregistrée : « ${userMessage} ». L'assistant IA intègre cette directive au protocole du patient.`
        : isEmergency
        ? `🚨 ${activePatient.firstName || "Cher patient"}, asseyez-vous immédiatement et restez avec moi ! Prenez votre substitut nicotinique oral (gomme 2mg ou spray) tout de suite. Respirez lentement avec la méthode 4-7-8 : inspirez 4 secondes, bloquez 7 secondes, expirez 8 secondes. Votre pic de manque physique va chuter d'ici 3 minutes. Le Dr. Tantani a été notifié de votre alerte d'urgence en temps réel.`
        : isStress
        ? `Je vous entends, et ce que vous ressentez est normal dans un sevrage. Prenons quelques instants pour faire baisser la tension : inspirez 4 secondes par le nez, expirez 6 secondes par la bouche, pendant 3 à 5 minutes. Qu'est-ce qui vous pèse le plus en ce moment ?`
        : `Je vous entends parfaitement. Vous avez déjà accompli un beau parcours : l'envie est temporaire et va redescendre en quelques minutes. Respirez lentement, inspirez 4 secondes et expirez 6 secondes, cinq fois. Je reste à vos côtés !`;

      const newMsg = { id: `msg-${Date.now() - 50}`, senderType: isDoctor ? "DOCTOR" : "PATIENT", content: userMessage, createdAt: new Date().toISOString() };
      const aiMsg = { id: `msg-${Date.now()}`, senderType: "AI", content: aiReply, createdAt: new Date().toISOString(), riskLevel: isEmergency ? "CRITICAL" : "LOW" };

      // Persist to demo storage
      const storedKey = `nc_demo_conv_${activePatient.email}`;
      let existing = [];
      try {
        existing = JSON.parse(localStorage.getItem(storedKey) || "[]");
        existing.push(newMsg, aiMsg);
        localStorage.setItem(storedKey, JSON.stringify(existing));

        if (isEmergency) {
          const alert = {
            id: `alt-${Date.now()}`,
            patientProfileId: activePatient.id || activePatient.patientProfile?.id,
            patientName: activePatient.fullName,
            patientEmail: activePatient.email,
            level: "CRITICAL",
            summary: `🚨 SOS Envie déclenché : « ${userMessage.slice(0, 80)}... »`,
            createdAt: new Date().toISOString(),
            status: "OPEN"
          };
          const existingAlerts = JSON.parse(localStorage.getItem("nc_demo_alerts") || "[]");
          existingAlerts.unshift(alert);
          localStorage.setItem("nc_demo_alerts", JSON.stringify(existingAlerts));
        }
      } catch (e) {}

      const dossier = createDemoDossier(activePatient.id || activePatient.patientProfile?.id);
      const baseMessages = dossier.supportConversation?.messages || [];
      return {
        ...dossier.supportConversation,
        id: "conv-live",
        patientName: activePatient.fullName,
        latestRiskLevel: isEmergency ? "CRITICAL" : "FAIBLE",
        latestSummary: isEmergency ? "🚨 Urgence SOS Envie en cours" : "Accompagnement continu actif",
        messages: [...baseMessages, ...existing]
      };
    }

    // 4. Acknowledge doctor support alert
    if (url.includes("/api/support/doctor/alerts/") && url.includes("/acknowledge")) {
      const match = url.match(/alerts\/([^/]+)\/acknowledge/);
      const alertId = match ? match[1] : null;
      if (alertId) {
        try {
          const ackList = JSON.parse(localStorage.getItem("nc_acknowledged_alerts") || "[]");
          if (!ackList.includes(alertId)) {
            ackList.push(alertId);
            localStorage.setItem("nc_acknowledged_alerts", JSON.stringify(ackList));
          }
        } catch (e) {}
      }
      return { success: true, message: "Alerte accusée et prise en charge." };
    }

    // 5. Doctor Patient Request Decision (Accept / Refuse)
    if (url.includes("/api/doctors/requests/") && (url.includes("/accept") || url.includes("/refuse"))) {
      const isAccept = url.includes("/accept");
      const match = url.match(/requests\/([^/]+)\/(accept|refuse)/);
      const requestId = match ? match[1] : "req-p01";
      let storedReqs = [];
      try {
        const raw = localStorage.getItem("nc_demo_doctor_requests");
        storedReqs = raw ? JSON.parse(raw) : [...DEMO_DOCTOR_REQUESTS];
      } catch (e) {
        storedReqs = [...DEMO_DOCTOR_REQUESTS];
      }
      const idx = storedReqs.findIndex(r => r.id === requestId);
      if (idx !== -1) {
        storedReqs[idx] = {
          ...storedReqs[idx],
          status: isAccept ? "ACCEPTED" : "REFUSED",
          answeredAt: new Date().toISOString(),
          doctorResponseNote: payload?.note || (isAccept ? "Demande acceptée par le Dr. Tantani." : "Médecin indisponible actuellement.")
        };
        try {
          localStorage.setItem("nc_demo_doctor_requests", JSON.stringify(storedReqs));
        } catch (e) {}
      }

      if (isAccept) {
        try {
          const rawPatients = localStorage.getItem("nc_demo_doctor_patients");
          const currPatients = rawPatients ? JSON.parse(rawPatients) : [...DEMO_DOCTOR_PATIENTS];
          if (!currPatients.some(p => p.patientProfileId === DEMO_NEW_PATIENT_SAMIRA.patientProfileId)) {
            currPatients.push({ ...DEMO_NEW_PATIENT_SAMIRA, status: "DOSSIER ASSOCIÉ (J-0)", statusType: "success" });
            localStorage.setItem("nc_demo_doctor_patients", JSON.stringify(currPatients));
          }
        } catch (e) {}
      }

      return {
        id: requestId,
        status: isAccept ? "ACCEPTED" : "REFUSED",
        success: true,
        message: isAccept ? "Demande acceptée et patient rattaché à votre file active." : "Demande de suivi refusée."
      };
    }

    // 8. Direct Messaging POST
    if (url.includes("/api/communities/social/direct/") && upperMethod === "POST") {
      return {
        id: `dm-${Date.now()}`,
        senderUsername: isDoctor ? "dr_tantani" : "membre_actif",
        senderName: isDoctor ? "Dr. Ayman Tantani" : "Membre NeuralConsult",
        content: payload?.content || "",
        createdAt: new Date().toISOString(),
        outgoing: true
      };
    }

    // 4. Fallback for any other POST/PUT/DELETE
    return { success: true, message: "Enregistrement effectué avec succès (Mode Démo Portfolio)." };
  }

  // ─── QUERIES (GET) ───

  if (url.includes("/api/communities/social/direct/")) {
    const targetId = url.split("/direct/")[1].split("?")[0];
    const peer = DEMO_COMMUNITY_PEOPLE.find(p => p.id === targetId || p.username === targetId) || DEMO_COMMUNITY_PEOPLE[0];
    return [
      {
        id: `dm-init`,
        senderUsername: peer.username,
        senderName: peer.name,
        content: `Bonjour ! N'hésitez pas si vous avez des questions ou si vous ressentez une envie pressante. Nous sommes là pour vous accompagner.`,
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
        outgoing: false
      }
    ];
  }

  if (url.includes("/api/communities/social/profile")) {
    const commData = getDemoCommunityData();
    return commData.viewer;
  }
  if (url.includes("/api/communities/social/users/by-username/")) {
    const rawUsername = url.split("/by-username/")[1].split("?")[0].replace("@", "").toLowerCase();
    const isDocLookup = rawUsername === "dr_tantani" || rawUsername.includes("tantani");
    const commData = getDemoCommunityData();
    let person = isDocLookup ? commData.people[0] : (commData.people.find(p => (p.username || "").toLowerCase() === rawUsername) || commData.people[0]);
    if (commData.viewer && (person.id === commData.viewer.id || person.username === commData.viewer.username)) {
      person = { ...person, ...commData.viewer };
    }
    const allPosts = commData.posts || [];
    const userPosts = allPosts.filter(p => p.author?.id === person.id || (p.author?.username || "").toLowerCase() === (person.username || "").toLowerCase() || (person.isDoctor && p.author?.isDoctor));
    return {
      user: person,
      posts: userPosts,
      followersCount: 42,
      followingCount: 15,
      isFollowing: false
    };
  }
  if (url.includes("/api/communities/social/users/")) {
    const userId = url.split("/users/")[1].split("?")[0];
    const isDocLookup = userId === "user-tantani" || userId === "d0c70000-0000-0000-0000-000000000001" || (userId.startsWith("d0c7") && isDoctor);
    const commData = getDemoCommunityData();
    let person = isDocLookup ? commData.people[0] : (commData.people.find(p => p.id === userId) || commData.people[0]);
    if (commData.viewer && (person.id === commData.viewer.id || person.username === commData.viewer.username)) {
      person = { ...person, ...commData.viewer };
    }
    const allPosts = commData.posts || [];
    const userPosts = allPosts.filter(p => p.author?.id === person.id || (p.author?.username || "").toLowerCase() === (person.username || "").toLowerCase() || (person.isDoctor && p.author?.isDoctor));
    return {
      user: person,
      posts: userPosts,
      followersCount: 42,
      followingCount: 15,
      isFollowing: false
    };
  }
  if (url.includes("/api/communities/social")) {
    return getDemoCommunityData();
  }
  if (url.includes("/api/communities/servers")) {
    return DEMO_COMMUNITY_SERVERS;
  }

  if (url.includes("/api/me")) {
    const resolved = getDemoUserByEmail(activeDemoEmail);
    if (resolved) return resolved;
    if (isDoctor) return DEMO_USERS.doctor;
    return DEMO_USERS.patient1;
  }
  if (url.includes("/api/doctors/profile/me")) {
    return {
      id: "doc-prof-01",
      active: true, // Activated by default: removes pending admin validation alert
      status: "APPROVED",
      accountStatus: "ACTIVE",
      user: DEMO_USERS.doctor,
      fullName: "Dr. Ayman Tantani",
      email: "ayman.tantani@uit.ac.ma",
      specialty: "Tabacologue & Addictologue",
      rppsNumber: "10109876543",
      city: "Rabat",
      countryCode: "MA",
      yearsExperience: 12,
      experienceYears: 12,
      consultationPrice: 50,
      acceptsTeleconsultation: true,
      successScore: 98,
      bio: "Médecin spécialiste en tabacologie clinique et addictologie comportementale. Accompagnement bienveillant et protocoles validés HAS / OMS."
    };
  }
  if (url.includes("/dossier")) {
    // Extract patientProfileId if present in URL
    const match = url.match(/patients\/([^/]+)\/dossier/);
    const patientId = match ? match[1] : "p0c70000-0000-0000-0000-000000000001";
    return createDemoDossier(patientId);
  }
  if (url.includes("/api/doctors/patients") || url.includes("/api/doctor/patients")) {
    let patients = DEMO_DOCTOR_PATIENTS;
    try {
      const storedPatients = localStorage.getItem("nc_demo_doctor_patients");
      if (storedPatients) {
        const parsed = JSON.parse(storedPatients);
        if (Array.isArray(parsed) && parsed.length > 0) patients = parsed;
      }
    } catch (e) {}
    
    // Enrich with avatars from user overrides based on email matching
    try {
      patients = patients.map(p => {
        const emailKey = (p.patientEmail || p.email || "").trim().toLowerCase();
        const fallback = DEMO_DOCTOR_PATIENTS.find(dp => (dp.email || "").toLowerCase() === emailKey || (dp.patientEmail || "").toLowerCase() === emailKey) || {};
        const resolved = resolvePatientAvatar(p, fallback);
        return {
          ...p,
          clinicalAvatarUrl: resolved,
          avatar: resolved
        };
      });
    } catch(e) {}
    
    return patients;
  }
  if (url.includes("/api/doctors/requests/doctor")) {
    let reqs = DEMO_DOCTOR_REQUESTS;
    try {
      const storedRequests = localStorage.getItem("nc_demo_doctor_requests");
      if (storedRequests) {
        const parsed = JSON.parse(storedRequests);
        if (Array.isArray(parsed)) reqs = parsed;
      }
    } catch (e) {}
    
    // Enrich with avatars
    try {
      reqs = reqs.map(r => {
        const emailKey = (r.patientEmail || r.email || "").trim().toLowerCase();
        const fallback = DEMO_DOCTOR_REQUESTS.find(dr => (dr.patientEmail || "").toLowerCase() === emailKey) || DEMO_NEW_PATIENT_SAMIRA || {};
        const resolved = resolvePatientAvatar(r, fallback);
        return {
          ...r,
          clinicalAvatarUrl: resolved,
          avatar: resolved
        };
      });
    } catch(e) {}
    
    return reqs;
  }
  if (url.includes("/api/support/doctor/alerts")) {
    let dynamicAlerts = [];
    try {
      dynamicAlerts = JSON.parse(localStorage.getItem("nc_demo_alerts") || "[]");
    } catch (e) {}
    let ackList = [];
    try {
      ackList = JSON.parse(localStorage.getItem("nc_acknowledged_alerts") || "[]");
    } catch (e) {}
    const combined = [...dynamicAlerts, ...DEMO_SUPPORT_ALERTS];
    return combined.map((a) => (ackList.includes(a.id) ? { ...a, status: "ACKNOWLEDGED" } : a));
  }
  if (url.includes("/api/support/doctor/patients/")) {
    const match = url.match(/patients\/([^/]+)/);
    const patientId = match ? match[1] : "p0c70000-0000-0000-0000-000000000001";
    const dossier = createDemoDossier(patientId);
    let dynamicMsgs = [];
    try {
      dynamicMsgs = JSON.parse(localStorage.getItem(`nc_demo_conv_${dossier.patientEmail}`) || "[]");
    } catch (e) {}
    if (dynamicMsgs.length > 0) {
      dossier.supportConversation.messages = [...dossier.supportConversation.messages, ...dynamicMsgs];
    }
    return dossier.supportConversation;
  }
  if (url.includes("/api/support/current")) {
    const activePatient = getDemoUserByEmail(activeDemoEmail) || DEMO_USERS.patient1;
    const dossier = createDemoDossier(activePatient.id || activePatient.patientProfile?.id);
    let dynamicMsgs = [];
    try {
      dynamicMsgs = JSON.parse(localStorage.getItem(`nc_demo_conv_${activePatient.email}`) || "[]");
    } catch (e) {}
    if (dynamicMsgs.length > 0) {
      dossier.supportConversation.messages = [...dossier.supportConversation.messages, ...dynamicMsgs];
    }
    return dossier.supportConversation;
  }
  if (url.includes("/api/sevrage-plan/current") || url.includes("/api/sevrage-plan")) {
    return DEMO_SEVRAGE_PLAN;
  }
  if (url.includes("/api/daily-reports")) {
    return generateDemoDailyReports();
  }
  if (url.includes("/api/tests/had")) {
    return generateDemoTests().had;
  }
  if (url.includes("/api/tests/fagerstrom")) {
    return generateDemoTests().fagerstrom;
  }
  if (url.includes("/api/appointments/availability/patient")) {
    return generateDemoAvailableSlotsForPatient();
  }
  if (url.includes("/api/appointments/availability/doctor")) {
    return getDemoDoctorAvailabilities();
  }
  if (url.includes("/api/appointments/doctor") || url.includes("/api/appointments/patient") || url.includes("/api/appointments")) {
    return getDemoAppointments();
  }
  if (url.includes("/api/doctors/association/patient")) {
    return {
      doctorProfileId: "doc-prof-01",
      doctorName: "Dr. Ayman Tantani",
      specialty: "Tabacologue & Addictologue",
      city: "Rabat",
      countryCode: "MA",
      acceptsTeleconsultation: true,
      yearsExperience: 12,
      assignedAt: new Date(Date.now() - 30 * 86400000).toISOString()
    };
  }
  if (url.includes("/api/doctors")) {
    return [
      {
        id: "doc-01",
        doctorProfileId: "doc-01",
        user: DEMO_USERS.doctor,
        doctorName: "Dr. Ayman Tantani",
        specialty: "Tabacologue & Addictologue",
        city: "Rabat",
        yearsExperience: 12,
        consultationPrice: 50,
        acceptsTeleconsultation: true
      },
      {
        id: "doc-02",
        doctorProfileId: "doc-02",
        user: { fullName: "Dr. Sarah Lahlou", email: "dr.lahlou@neural.ma" },
        doctorName: "Dr. Sarah Lahlou",
        specialty: "Pneumologue & Tabacologue",
        city: "Casablanca",
        yearsExperience: 15,
        consultationPrice: 50,
        acceptsTeleconsultation: true
      }
    ];
  }
  if (url.includes("/api/notifications")) {
    return [
      { id: "notif-1", title: "Rappel Téléconsultation", content: "Consultation de suivi avec le Dr. Tantani programmée.", status: "UNREAD", createdAt: new Date().toISOString() }
    ];
  }
  if (url.includes("/api/onboarding")) {
    try {
      const stored = localStorage.getItem("nc_demo_onboarding");
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {}

    const activeUser = getDemoUserByEmail(activeDemoEmail) || DEMO_USERS.patient1;
    return {
      profile: {
        ...(activeUser?.patientProfile || {}),
        onboardingComplete: true
      },
      assessment: {
        educationLevel: "Bac+5 / Master",
        consultationObjective: "Arrêt complet définitif du tabac",
        weeklyTobaccoSpend: 250,
        manufacturedCigarettesPerDay: 15,
        smokingStartAge: 18,
        cigarettesPerDay: 15,
        fagerstromScore: 0,
        cageScore: 0,
        cagePositive: false,
        honcScore: 1,
        honcHighDependence: false,
        epicesScore: 18,
        alcoholScore: 1,
        alcoholFrequency: 1,
        alcoholQuantity: 1,
        alcoholBinge: 0,
        cannabisFrequency: "NONE",
        physicalActivityLevel: "MODERATE"
      }
    };
  }
  if (url.includes("/api/clinical-notes")) {
    return { medicalSummary: "Patient très motivé avec sevrage consolidé à J+30." };
  }
  return null;
};
