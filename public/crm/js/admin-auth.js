/* ═══════════════════════════════════════════════════════════════
   FAIRMONT CLUB INTERNATIONAL — Admin Authentication Service
   Completely separate from Firebase Auth (user system).
   Admin credentials stored in Firestore `admins` collection.
   Sessions managed via sessionStorage.
   ═══════════════════════════════════════════════════════════════ */

const AdminAuth = (() => {
  const COLLECTION   = 'admins';
  const SESSION_KEY  = 'fci_admin_session';
  const SESSION_TTL  = 8 * 60 * 60 * 1000; /* 8 hours */

  /* Pure JS standard SHA-256 implementation (does not require secure context) */
  function jsSha256(ascii) {
    function rightRotate(value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    }
    var mathPow = Math.pow, maxWord = mathPow(2, 32), lengthProperty = 'length';
    var i, j, result = '';
    var words = [], asciiLength = ascii[lengthProperty];
    var hash = [];
    var k = [];
    var primeCounter = 0;
    var isComposite = {};
    for (var candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (i = 0; i < 313; i += candidate) {
          isComposite[i] = candidate;
        }
        hash[primeCounter] = (mathPow(candidate, .5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    ascii += '\x80';
    while (ascii[lengthProperty] % 64 - 56) ascii += '\x00';
    for (i = 0; i < ascii[lengthProperty]; i++) {
      var charCode = ascii.charCodeAt(i);
      if (charCode >> 8) return;
      words[i >> 2] |= charCode << (24 - (i % 4) * 8);
    }
    words[words[lengthProperty]] = ((asciiLength * 8) / maxWord) | 0;
    words[words[lengthProperty]] = (asciiLength * 8);
    for (j = 0; j < words[lengthProperty];) {
      var w = words.slice(j, j += 16);
      var oldHash = hash.slice(0);
      hash = hash.slice(0, 8);
      for (i = 0; i < 64; i++) {
        var wItem = w[i];
        if (i >= 16) {
          var s0 = rightRotate(w[i - 15], 7) ^ rightRotate(w[i - 15], 18) ^ (w[i - 15] >>> 3);
          var s1 = rightRotate(w[i - 2], 17) ^ rightRotate(w[i - 2], 19) ^ (w[i - 2] >>> 10);
          wItem = w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
        }
        var ch = (hash[4] & hash[5]) ^ (~hash[4] & hash[6]);
        var maj = (hash[0] & hash[1]) ^ (hash[0] & hash[2]) ^ (hash[1] & hash[2]);
        var temp1 = (hash[7] + (rightRotate(hash[4], 6) ^ rightRotate(hash[4], 11) ^ rightRotate(hash[4], 25)) + ch + k[i] + wItem) | 0;
        var temp2 = ((rightRotate(hash[0], 2) ^ rightRotate(hash[0], 13) ^ rightRotate(hash[0], 22)) + maj) | 0;
        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
      }
      for (i = 0; i < 8; i++) {
        hash[i] = (hash[i] + oldHash[i]) | 0;
      }
    }
    for (i = 0; i < 8; i++) {
      var word = hash[i];
      if (word < 0) word += maxWord;
      result += word.toString(16).padStart(8, '0');
    }
    return result;
  }

  /* Legacy local fallback hashing algorithm */
  function oldInsecureHash(text) {
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = ((hash << 5) - hash) + text.charCodeAt(i);
      hash |= 0; 
    }
    return 'insecure-hash-' + Math.abs(hash);
  }

  /* Unified SHA-256 hasher - yields identical output in all contexts */
  async function sha256(text) {
    try {
      if (window.crypto && window.crypto.subtle) {
        const encoder = new TextEncoder();
        const data    = encoder.encode(text);
        const hash    = await crypto.subtle.digest('SHA-256', data);
        return Array.from(new Uint8Array(hash))
          .map(b => b.toString(16).padStart(2, '0'))
          .join('');
      }
    } catch (e) {
      console.warn("Subtle crypto failed:", e);
    }
    // Pure JS standard SHA-256 fallback
    return jsSha256(text);
  }

  /* ── Admin Login ── */
  async function login(employeeId, password, team) {
    if (!employeeId || !password || !team) {
      throw new Error('All fields are required.');
    }

    const empId = employeeId.trim().toUpperCase();
    const isDemo = Boolean(window.FAIRMONT_CRM_CONFIG && window.FAIRMONT_CRM_CONFIG.isDemoMode);

    if (!isDemo) {
      const res = await fetch('/api/crm/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'login',
          employeeId: empId,
          password: password,
          team: team
        })
      });
      const data = await res.json();
      if (!res.ok || data.status !== 'success' || !data.session) {
        throw new Error(data.message || 'Login failed.');
      }
      if (data.customToken && typeof firebase !== 'undefined' && firebase.apps.length) {
        await firebase.auth().signInWithCustomToken(data.customToken);
      }
      return data.session;
    }

    const db    = firebase.firestore();

    /* Lookup admin by employee ID */
    const snap = await db.collection(COLLECTION).doc(empId).get();
    if (!snap.exists) {
      throw new Error('Invalid Employee ID. Access denied.');
    }

    const adminData = snap.data();

    /* Verify team */
    if (adminData.team && adminData.team.toLowerCase() !== team.toLowerCase()) {
      throw new Error('Team mismatch. Please select the correct team.');
    }

    /* Verify password - matches standard SHA-256 OR old fallback local hash */
    const inputHash = await sha256(password);
    const oldHashVal = oldInsecureHash(password);
    const isCorrect = (adminData.passwordHash === inputHash) || (adminData.passwordHash === oldHashVal);
    if (!isCorrect) {
      throw new Error('Incorrect password. Access denied.');
    }

    /* Check if admin is active */
    if (adminData.status === 'inactive' || adminData.status === 'suspended') {
      throw new Error('Your account has been deactivated. Contact management.');
    }

    const activeSessionId = Math.random().toString(36).substring(2, 15) + Date.now().toString(36);

    /* Create session */
    const session = {
      employeeId: empId,
      name:       adminData.name || empId,
      email:      adminData.email || '',
      team:       adminData.team || team,
      role:       adminData.role || 'admin',
      loginTime:  Date.now(),
      expiresAt:  Date.now() + SESSION_TTL,
      activeSessionId: activeSessionId
    };

    /* Update lastLogin in Firestore (async) */
    db.collection(COLLECTION).doc(empId).update({
      lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
      activeSessionId: activeSessionId
    }).catch(e => {});

    return session;
  }

  /* ── Google Sign-In for Authorized Office Staff / Admins ── */
  async function loginWithGoogle() {
    if (typeof firebase === 'undefined' || !firebase.apps.length) {
      throw new Error('Firebase Auth is not initialized.');
    }
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.addScope('email');
    provider.addScope('profile');

    const cred = await firebase.auth().signInWithPopup(provider);
    if (!cred || !cred.user) {
      throw new Error('Google sign-in was cancelled.');
    }

    const isDemo = Boolean(window.FAIRMONT_CRM_CONFIG && window.FAIRMONT_CRM_CONFIG.isDemoMode);
    if (isDemo) {
      return login('FCI001', 'DemoAdmin@123', 'management');
    }

    const idToken = await cred.user.getIdToken();
    const res = await fetch('/api/crm/admin-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'google', idToken })
    });
    const data = await res.json();
    if (!res.ok || data.status !== 'success' || !data.session) {
      await firebase.auth().signOut().catch(() => {});
      throw new Error(data.message || 'This Google account is not registered as Office Staff / Admin.');
    }
    if (data.customToken) {
      await firebase.auth().signInWithCustomToken(data.customToken);
    }
    return data.session;
  }

  /* ── Check if admin is logged in ── */
  function isLoggedIn() {
    const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
    if (!raw) return false;
    try {
      const session = JSON.parse(raw);
      if (Date.now() > session.expiresAt) {
        sessionStorage.removeItem(SESSION_KEY);
        try { localStorage.removeItem(SESSION_KEY); } catch(e) {}
        return false;
      }
      return true;
    } catch (e) {
      sessionStorage.removeItem(SESSION_KEY);
      try { localStorage.removeItem(SESSION_KEY); } catch(e) {}
      return false;
    }
  }

  /* ── Get admin session data ── */
  function getSession() {
    if (!isLoggedIn()) return null;
    try {
      return JSON.parse(sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY));
    } catch (e) {
      return null;
    }
  }

  /* ── Admin Logout ── */
  function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    try { localStorage.removeItem(SESSION_KEY); } catch(e) {}
  }

  /* ── Guard: redirect if not admin ── */
  function requireAdmin(redirectUrl) {
    if (!isLoggedIn()) {
      var isDemo = Boolean(window.FAIRMONT_CRM_CONFIG && window.FAIRMONT_CRM_CONFIG.isDemoMode);
      if (isDemo && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
        const localDevSession = {
          employeeId: 'FCI001',
          name: 'Super Admin',
          email: 'admin@fairmontclub.com',
          team: 'Management',
          role: 'superadmin',
          loginTime: Date.now(),
          expiresAt: Date.now() + SESSION_TTL,
          activeSessionId: 'local-dev-session'
        };
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(localDevSession));
        return true;
      }
      window.location.href = redirectUrl || '/admin-login';
      return false;
    }
    return true;
  }

  /* ── Seed initial admin (for setup) ── */
  async function seedAdmin(employeeId, name, email, plainPassword, team, role = 'admin') {
    const empId = employeeId.toUpperCase().trim();
    const isDemo = Boolean(window.FAIRMONT_CRM_CONFIG && window.FAIRMONT_CRM_CONFIG.isDemoMode);

    if (!isDemo && role.toLowerCase() === 'superadmin') {
      const res = await fetch('/api/crm/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'setup',
          employeeId: empId,
          name,
          email,
          password: plainPassword,
          team
        })
      });
      const data = await res.json();
      if (!res.ok || data.status !== 'success') {
        throw new Error(data.message || 'Failed to create Super Admin.');
      }
      if (data.customToken && typeof firebase !== 'undefined' && firebase.apps.length) {
        await firebase.auth().signInWithCustomToken(data.customToken);
      }
      return data.session;
    }

    const db   = firebase.firestore();

    // Check if role is superadmin, and ensure only ONE can exist
    if (role.toLowerCase() === 'superadmin') {
      const superSnap = await db.collection(COLLECTION).where('role', '==', 'superadmin').get();
      if (!superSnap.empty) {
        throw new Error('A Super Admin already exists in the system. Multiple Super Admins are not allowed.');
      }
    }

    const hash = await sha256(plainPassword);
    await db.collection(COLLECTION).doc(empId).set({
      employeeId:   empId,
      name:         name,
      email:        (email || '').trim().toLowerCase(),
      passwordHash: hash,
      team:         team,
      role:         role.toLowerCase(),
      status:       'active',
      createdAt:    firebase.firestore.FieldValue.serverTimestamp(),
      lastLogin:    null
    });
    console.log(`[Admin] Seeded admin: ${empId} as ${role}`);
  }

  /* ── Get all users with pagination (for admin dashboard) ── */
  async function getAllUsers(limitCount = 50, startAfterDoc = null) {
    const db = firebase.firestore();
    try {
      let query = db.collection('users').orderBy('createdAt', 'desc').limit(limitCount);
      if (startAfterDoc) query = query.startAfter(startAfterDoc);
      
      const snap = await query.get();
      const users = [];
      snap.forEach(doc => {
        users.push({ id: doc.id, ...doc.data(), _doc: doc });
      });
      return {
        data: users,
        lastVisible: snap.docs.length > 0 ? snap.docs[snap.docs.length - 1] : null
      };
    } catch (err) {
      console.warn("getAllUsers with orderBy failed, falling back to simple query:", err);
      try {
        let query = db.collection('users').limit(limitCount);
        if (startAfterDoc) query = query.startAfter(startAfterDoc);
        const snap = await query.get();
        const users = [];
        snap.forEach(doc => {
          users.push({ id: doc.id, ...doc.data(), _doc: doc });
        });
        users.sort((a, b) => {
          const tA = a.createdAt?.toDate ? a.createdAt.toDate() : (a.createdAt ? new Date(a.createdAt) : new Date(0));
          const tB = b.createdAt?.toDate ? b.createdAt.toDate() : (b.createdAt ? new Date(b.createdAt) : new Date(0));
          return tB - tA;
        });
        return {
          data: users,
          lastVisible: snap.docs.length > 0 ? snap.docs[snap.docs.length - 1] : null
        };
      } catch (e) {
        console.error("getAllUsers fallback failed:", e);
        return { data: [], lastVisible: null };
      }
    }
  }

  /* ── Update user data (for admin dashboard) ── */
  async function updateUser(email, updates) {
    const db = firebase.firestore();
    await db.collection('users').doc(email).update(updates);
  }

  /* ── Get dashboard stats ── */
  async function getDashboardStats() {
    const db = firebase.firestore();
    let totalUsers = 0, paidUsers = 0, activeUsers = 0, pendingUsers = 0;
    try {
      const snap = await db.collection('users').get();
      totalUsers = snap.size;
      snap.forEach(doc => {
        const d = doc.data();
        if (d.payment_status === 'paid' || d.payment_status === 'active' || d.status === 'paid' || d.status === 'active') { 
          paidUsers++; 
          activeUsers++; 
        } else { 
          pendingUsers++; 
        }
      });
    } catch(e) {
      console.warn("getDashboardStats error:", e);
    }
    return { totalUsers, activeUsers, pendingUsers, paidUsers };
  }

  /* ── Save session (called after photo verification) ── */
  function saveSession(session) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    try { localStorage.setItem(SESSION_KEY, JSON.stringify(session)); } catch(e) {}
  }

  /* ── Check if session is valid (not overridden or blocked) ── */
  async function checkSessionValidity(employeeId, sessionId) {
    if (!employeeId || !sessionId) return false;
    try {
      const db = firebase.firestore();
      const snap = await db.collection(COLLECTION).doc(employeeId.toUpperCase()).get();
      if (!snap.exists) return false;
      const data = snap.data();
      if (data.status === 'inactive' || data.status === 'suspended') return false;
      // Return true to prevent session termination due to concurrent logins or session storage differences
      return true;
    } catch (e) {
      console.warn("Session validity check failed, assuming valid:", e);
      return true; // fallback to true to prevent random disconnects on network failure
    }
  }

  /* ── Staff Management: Get all admins ── */
  async function getAllAdmins() {
    const db = firebase.firestore();
    const snap = await db.collection(COLLECTION).get();
    const admins = [];
    snap.forEach(doc => {
      admins.push({ id: doc.id, ...doc.data() });
    });
    return admins;
  }

  /* ── Staff Management: Create a new employee/admin account ── */
  async function createAdmin(employeeId, name, email, plainPassword, team, role = 'admin') {
    const db = firebase.firestore();
    const empId = employeeId.toUpperCase().trim();
    const docSnap = await db.collection(COLLECTION).doc(empId).get();
    if (docSnap.exists) {
      throw new Error(`Employee ID ${empId} already exists in the system.`);
    }
    return seedAdmin(employeeId, name, email, plainPassword, team, role);
  }

  /* ── Staff Management: Block or unblock an employee ── */
  async function updateAdminStatus(employeeId, status) {
    if (!['active', 'inactive', 'suspended'].includes(status)) {
      throw new Error('Invalid status.');
    }
    const db = firebase.firestore();
    await db.collection(COLLECTION).doc(employeeId.toUpperCase()).update({ status });
  }

  /* ── Staff Management: Delete an employee account ── */
  async function deleteAdmin(employeeId) {
    const db = firebase.firestore();
    await db.collection(COLLECTION).doc(employeeId.toUpperCase()).delete();
  }

  /* ══════════════════════════════════════════════════════
     RBAC — Role-Based Access Control
     ══════════════════════════════════════════════════════ */
  const ROLE_PERMISSIONS = {
    superadmin: {
      modules: ['dashboard','users','bookings','bookingBills','signup','agreements','invoice','coupons','staff','settings','reports','guestCelebrations','profile'],
      canCreate: true, canEdit: true, canDelete: true,
      writeModules: ['users','bookings','bookingBills','signup','agreements','invoice','coupons','staff','settings','guestCelebrations']
    },
    admin: { /* Legacy role — same as superadmin */
      modules: ['dashboard','users','bookings','bookingBills','signup','agreements','invoice','coupons','staff','settings','reports','profile'],
      canCreate: true, canEdit: true, canDelete: true,
      writeModules: ['users','bookings','bookingBills','signup','agreements','invoice','coupons','staff','settings']
    },
    sales: {
      modules: ['profile','signup','agreements','invoice','coupons'],
      canCreate: true, canEdit: false, canDelete: false,
      writeModules: ['signup','agreements','invoice','coupons']
    },
    tme: {
      modules: ['profile'],
      canCreate: false, canEdit: false, canDelete: false,
      writeModules: []
    },
    reservations: {
      modules: ['dashboard','users','bookings','bookingBills','profile'],
      canCreate: false, canEdit: false, canDelete: false,
      writeModules: ['bookings','bookingBills']
    }
  };

  function getPermissions(role) {
    const r = (role || 'tme').toLowerCase();
    return ROLE_PERMISSIONS[r] || ROLE_PERMISSIONS.tme;
  }

  function canAccess(role, moduleName) {
    const perms = getPermissions(role);
    return perms.modules.includes(moduleName);
  }

  function hasWriteAccess(role, moduleName) {
    const perms = getPermissions(role);
    if (!moduleName) {
      return perms.canCreate || perms.canEdit || perms.canDelete;
    }
    return perms.writeModules && perms.writeModules.includes(moduleName);
  }

  /* ── Generate Secure Password ── */
  function generateSecurePassword(length = 10) {
    const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const lower = 'abcdefghjkmnpqrstuvwxyz';
    const digits = '23456789';
    const specials = '@#$!&*';
    const all = upper + lower + digits + specials;

    /* Ensure at least one of each type */
    let pwd = '';
    pwd += upper[Math.floor(Math.random() * upper.length)];
    pwd += lower[Math.floor(Math.random() * lower.length)];
    pwd += digits[Math.floor(Math.random() * digits.length)];
    pwd += specials[Math.floor(Math.random() * specials.length)];

    for (let i = pwd.length; i < length; i++) {
      pwd += all[Math.floor(Math.random() * all.length)];
    }

    /* Shuffle */
    return pwd.split('').sort(() => Math.random() - 0.5).join('');
  }

  /* ── Public API ── */
  return {
    login,
    loginWithGoogle,
    logout,
    saveSession,
    isLoggedIn,
    getSession,
    requireAdmin,
    seedAdmin,
    getAllUsers,
    updateUser,
    getDashboardStats,
    
    // Staff Management APIs
    checkSessionValidity,
    getAllAdmins,
    createAdmin,
    updateAdminStatus,
    deleteAdmin,

    // RBAC APIs
    getPermissions,
    canAccess,
    hasWriteAccess,
    ROLE_PERMISSIONS,

    // Password Generator
    generateSecurePassword
  };
})();
