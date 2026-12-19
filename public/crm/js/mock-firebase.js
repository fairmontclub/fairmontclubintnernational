/* ═══════════════════════════════════════════════════════════════════════
   Fairmont Club International — Offline / Preview Mock Firebase Shim
   Activates ONLY when FAIRMONT_CRM_CONFIG.firebaseConfigured === false.
   Once live NEXT_PUBLIC_FIREBASE_* env vars are added, this script no-ops.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  var cfg = window.FAIRMONT_CRM_CONFIG;
  if (cfg && cfg.firebaseConfigured) {
    return; // Live Firebase configured — do nothing.
  }

  var DB_STORAGE_KEY = "fci_mock_db_v1";
  var AUTH_STORAGE_KEY = "fci_mock_auth_user_v1";
  var DEMO_ADMIN_HASH =
    "59b8f8cab01a223602482e78c826862ceb139189180f3af536cc3ee4ee4a4783"; // "DemoAdmin@123"

  function makeTs(dateObj) {
    var d = dateObj instanceof Date ? dateObj : new Date(dateObj || Date.now());
    return {
      __type: "Timestamp",
      seconds: Math.floor(d.getTime() / 1000),
      nanoseconds: (d.getTime() % 1000) * 1000000,
      toDate: function () {
        return new Date(this.seconds * 1000);
      },
      toMillis: function () {
        return this.seconds * 1000;
      },
    };
  }

  function hydrateTimestamps(val) {
    if (val === null || val === undefined || typeof val !== "object") return val;
    if (Array.isArray(val)) return val.map(hydrateTimestamps);
    if (val.__type === "Timestamp") {
      return makeTs(new Date((val.seconds || 0) * 1000));
    }
    var out = {};
    Object.keys(val).forEach(function (k) {
      out[k] = hydrateTimestamps(val[k]);
    });
    return out;
  }

  function loadDb() {
    try {
      var raw = localStorage.getItem(DB_STORAGE_KEY);
      if (raw) {
        return hydrateTimestamps(JSON.parse(raw));
      }
    } catch (e) {}
    var seeded = createInitialSeed();
    saveDb(seeded);
    return seeded;
  }

  function createInitialSeed() {
    var base = {
      admins: {},
      users: {},
      bookings: {},
      agreements: {},
      guest_celebrations: {},
      attendance: {},
      attendance_photos: {},
      employee_shifts: {},
      leave_requests: {},
      scheduled_emails: {},
      mail: {},
      otp_tokens: {},
    };
    // Call seed helper cleanly
    var now = new Date();
    var twoDaysAgo = new Date(now.getTime() - 2 * 86400000);
    var fiveDaysAgo = new Date(now.getTime() - 5 * 86400000);
    var tenYearsLater = new Date(now.getFullYear() + 10, now.getMonth(), now.getDate());
    var todayStr = now.toISOString().split("T")[0];

    base.admins = {
      FCI001: {
        employeeId: "FCI001",
        name: "Super Admin (Demo)",
        email: "admin@fairmontclub.com",
        passwordHash: DEMO_ADMIN_HASH,
        team: "management",
        role: "superadmin",
        status: "active",
        activeSessionId: "demo-session-fci001",
        createdAt: makeTs(fiveDaysAgo),
        lastLogin: makeTs(now),
      },
      FCI002: {
        employeeId: "FCI002",
        name: "Vikram Sethi (Demo)",
        email: "sales@fairmontclub.com",
        passwordHash: DEMO_ADMIN_HASH,
        team: "sales",
        role: "sales",
        status: "active",
        activeSessionId: "demo-session-fci002",
        createdAt: makeTs(fiveDaysAgo),
        lastLogin: makeTs(twoDaysAgo),
      },
      FCI003: {
        employeeId: "FCI003",
        name: "Meera Nair (Demo)",
        email: "reservations@fairmontclub.com",
        passwordHash: DEMO_ADMIN_HASH,
        team: "reservations",
        role: "reservations",
        status: "active",
        activeSessionId: "demo-session-fci003",
        createdAt: makeTs(fiveDaysAgo),
        lastLogin: makeTs(twoDaysAgo),
      },
    };
    base.users = {
      "member@fairmontclub.com": {
        uid: "demo-uid-fci261029",
        name: "Aarav Mehta",
        spouse_name: "Diya Mehta",
        email: "member@fairmontclub.com",
        phone: "+91 90000 10290",
        city: "New Delhi",
        address: "Suite 14, Diplomatic Enclave, New Delhi",
        member_id: "FCI261029",
        membership_type: "Global Elite",
        plan_name: "Royal Heritage — 10 Years",
        plan_type: "Platinum Global",
        plan_years: 10,
        plans_days: 70,
        bonus_days: 14,
        used_days: 6,
        card_theme: "platinum",
        membership_status: "active",
        account_status: "active",
        is_activated: true,
        payment_status: "paid",
        total_cost: 650000,
        initial_payment: 650000,
        membership_start_date: twoDaysAgo.toISOString().split("T")[0],
        membership_expiry_date: tenYearsLater.toISOString().split("T")[0],
        role: "user",
        password: "DemoMember@123",
        createdAt: makeTs(fiveDaysAgo),
      },
      "ananya.kapoor@example.com": {
        uid: "demo-uid-fci261030",
        name: "Ananya Kapoor",
        spouse_name: "Kabir Kapoor",
        email: "ananya.kapoor@example.com",
        phone: "+91 90000 10300",
        city: "Mumbai",
        member_id: "FCI261030",
        membership_type: "Asian Elite",
        plan_name: "Sovereign Gold — 5 Years",
        plan_type: "Gold",
        plan_years: 5,
        plans_days: 35,
        bonus_days: 7,
        used_days: 0,
        card_theme: "gold",
        membership_status: "active",
        account_status: "active",
        is_activated: true,
        payment_status: "paid",
        total_cost: 375000,
        initial_payment: 250000,
        membership_start_date: fiveDaysAgo.toISOString().split("T")[0],
        membership_expiry_date: new Date(now.getFullYear() + 5, now.getMonth(), now.getDate()).toISOString().split("T")[0],
        role: "user",
        createdAt: makeTs(twoDaysAgo),
      },
      "rohan.khanna@example.com": {
        uid: "demo-uid-fci261031",
        name: "Rohan Khanna",
        email: "rohan.khanna@example.com",
        phone: "+91 90000 10310",
        city: "Bengaluru",
        member_id: "FCI261031",
        plan_name: "Imperial Explorer — 3 Years",
        plan_years: 3,
        plans_days: 21,
        bonus_days: 3,
        used_days: 0,
        membership_status: "pending",
        account_status: "pending_approval",
        is_activated: false,
        payment_status: "pending",
        total_cost: 225000,
        initial_payment: 75000,
        role: "user",
        createdAt: makeTs(now),
      },
    };
    base.bookings = {
      BK_DEMO_01: {
        bookingId: "FCI-BK-1001",
        reservationNo: "FCI-RES-8841",
        memberId: "FCI261029",
        userName: "Aarav Mehta",
        name: "Aarav Mehta",
        userEmail: "member@fairmontclub.com",
        email: "member@fairmontclub.com",
        phone: "+91 90000 10290",
        type: "stay",
        destination: "Fairmont Club Ravello Cliffside, Amalfi Coast",
        resortName: "Fairmont Club Ravello Cliffside",
        checkIn: "2027-06-12",
        checkOut: "2027-06-16",
        nights: 4,
        adults: 2,
        children: 0,
        status: "confirmed",
        remarks: "Complimentary sunset terrace upgrade arranged.",
        createdAt: makeTs(twoDaysAgo),
      },
      BK_DEMO_02: {
        bookingId: "FCI-BK-1002",
        memberId: "FCI261029",
        userName: "Aarav Mehta",
        name: "Aarav Mehta",
        userEmail: "member@fairmontclub.com",
        email: "member@fairmontclub.com",
        phone: "+91 90000 10290",
        type: "stay",
        destination: "Ranthambore Royal Reserve — Wildlife Safari",
        resortName: "Fairmont Club Ranthambore Lodge",
        checkIn: "2027-03-04",
        checkOut: "2027-03-07",
        nights: 3,
        adults: 2,
        children: 0,
        status: "pending",
        remarks: "Awaiting safari zone permit confirmation.",
        createdAt: makeTs(now),
      },
    };
    base.agreements = {
      "FCI-AGR-2026-1001": {
        agreementId: "FCI-AGR-2026-1001",
        memberId: "FCI261029",
        fullName: "Aarav Mehta",
        email: "member@fairmontclub.com",
        mobileNumber: "+91 90000 10290",
        fullAddress: "Suite 14, Diplomatic Enclave, New Delhi",
        packageName: "Royal Heritage — 10 Years",
        totalCost: "650000",
        initialPayment: "650000",
        forwardStatus: "sent",
        createdDateStr: fiveDaysAgo.toLocaleDateString("en-IN"),
        createdAt: makeTs(fiveDaysAgo),
      },
    };
    base.guest_celebrations = {
      CEL_DEMO_01: {
        refCode: "FCI-CEL-2026-01",
        fullName: "Aarav & Diya Mehta",
        city: "New Delhi",
        mobile: "+91 90000 10290",
        whatsapp: "+91 90000 10290",
        email: "member@fairmontclub.com",
        anniversaryDate: "2027-02-14",
        destinations: ["Serengeti", "Amalfi Coast"],
        budget: "Luxury Bespoke",
        status: "new",
        createdAt: makeTs(twoDaysAgo),
      },
    };
    base.employee_shifts["FCI002_" + todayStr] = {
      employeeId: "FCI002",
      employeeName: "Vikram Sethi (Demo)",
      team: "sales",
      date: todayStr,
      status: "active",
      firstLogin: "09:30 AM",
      activeSeconds: 3600,
      lastUpdated: makeTs(now),
    };
    return base;
  }

  function saveDb(dbObj) {
    try {
      localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(dbObj));
    } catch (e) {}
  }

  function resolveFieldValues(obj, existing) {
    var out = Object.assign({}, existing || {});
    Object.keys(obj || {}).forEach(function (k) {
      var v = obj[k];
      if (v && typeof v === "object" && v.__op === "serverTimestamp") {
        out[k] = makeTs(new Date());
      } else if (v && typeof v === "object" && v.__op === "increment") {
        out[k] = (Number(out[k]) || 0) + Number(v.n || 0);
      } else if (v !== undefined) {
        out[k] = hydrateTimestamps(v);
      }
    });
    return out;
  }

  function comparable(v) {
    if (v === null || v === undefined) return 0;
    if (typeof v === "object" && typeof v.toMillis === "function") return v.toMillis();
    if (typeof v === "object" && v.__type === "Timestamp") return (v.seconds || 0) * 1000;
    if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v)) {
      var t = Date.parse(v);
      if (!isNaN(t)) return t;
    }
    return v;
  }

  function matchesFilter(docData, f) {
    var actual = docData ? docData[f.field] : undefined;
    var expected = f.value;
    switch (f.op) {
      case "==":
        return actual === expected;
      case "!=":
        return actual !== expected;
      case ">=":
        return comparable(actual) >= comparable(expected);
      case "<=":
        return comparable(actual) <= comparable(expected);
      case ">":
        return comparable(actual) > comparable(expected);
      case "<":
        return comparable(actual) < comparable(expected);
      case "in":
        return Array.isArray(expected) && expected.indexOf(actual) !== -1;
      case "array-contains":
        return Array.isArray(actual) && actual.indexOf(expected) !== -1;
      default:
        return true;
    }
  }

  function makeDocSnapshot(colName, id, data) {
    return {
      id: id,
      exists: data !== undefined && data !== null,
      ref: makeDocRef(colName, id),
      data: function () {
        return data ? hydrateTimestamps(data) : undefined;
      },
    };
  }

  function makeDocRef(colName, docId) {
    var id = docId || "demo_" + Math.random().toString(36).slice(2, 10);
    return {
      id: id,
      path: colName + "/" + id,
      get: async function () {
        var db = loadDb();
        var col = db[colName] || {};
        return makeDocSnapshot(colName, id, col[id]);
      },
      set: async function (data, opts) {
        var db = loadDb();
        if (!db[colName]) db[colName] = {};
        var existing = opts && opts.merge ? db[colName][id] : null;
        db[colName][id] = resolveFieldValues(data, existing);
        saveDb(db);
      },
      update: async function (data) {
        var db = loadDb();
        if (!db[colName]) db[colName] = {};
        if (!db[colName][id]) {
          db[colName][id] = {};
        }
        db[colName][id] = resolveFieldValues(data, db[colName][id]);
        saveDb(db);
      },
      delete: async function () {
        var db = loadDb();
        if (db[colName]) {
          delete db[colName][id];
          saveDb(db);
        }
      },
    };
  }

  function makeQuery(colName, filters, orders, limitVal, startAfterDoc) {
    filters = filters || [];
    orders = orders || [];

    function runSync() {
      var db = loadDb();
      var col = db[colName] || {};
      var entries = Object.keys(col).map(function (id) {
        return { id: id, data: col[id] };
      });
      entries = entries.filter(function (entry) {
        return filters.every(function (f) {
          return matchesFilter(entry.data, f);
        });
      });
      if (orders.length) {
        entries.sort(function (a, b) {
          for (var i = 0; i < orders.length; i++) {
            var o = orders[i];
            var av = comparable(a.data[o.field]);
            var bv = comparable(b.data[o.field]);
            if (av < bv) return o.dir === "desc" ? 1 : -1;
            if (av > bv) return o.dir === "desc" ? -1 : 1;
          }
          return 0;
        });
      }
      if (startAfterDoc && startAfterDoc.id) {
        var idx = entries.findIndex(function (e) {
          return e.id === startAfterDoc.id;
        });
        if (idx !== -1) entries = entries.slice(idx + 1);
      }
      if (typeof limitVal === "number" && limitVal > 0) {
        entries = entries.slice(0, limitVal);
      }
      var docs = entries.map(function (e) {
        return makeDocSnapshot(colName, e.id, e.data);
      });
      return {
        docs: docs,
        empty: docs.length === 0,
        size: docs.length,
        forEach: function (cb) {
          docs.forEach(cb);
        },
      };
    }

    return {
      doc: function (docId) {
        return makeDocRef(colName, docId);
      },
      add: async function (data) {
        var id = "demo_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7);
        var ref = makeDocRef(colName, id);
        await ref.set(data);
        return ref;
      },
      where: function (field, op, value) {
        return makeQuery(
          colName,
          filters.concat([{ field: field, op: op, value: value }]),
          orders,
          limitVal,
          startAfterDoc
        );
      },
      orderBy: function (field, dir) {
        return makeQuery(
          colName,
          filters,
          orders.concat([{ field: field, dir: dir || "asc" }]),
          limitVal,
          startAfterDoc
        );
      },
      limit: function (n) {
        return makeQuery(colName, filters, orders, n, startAfterDoc);
      },
      startAfter: function (doc) {
        return makeQuery(colName, filters, orders, limitVal, doc);
      },
      get: async function () {
        return runSync();
      },
      onSnapshot: function (cb) {
        try {
          cb(runSync());
        } catch (e) {}
        return function () {};
      },
    };
  }

  var firestoreInstance = {
    collection: function (name) {
      return makeQuery(name);
    },
    batch: function () {
      var ops = [];
      return {
        set: function (ref, data, opts) {
          ops.push(function () {
            return ref.set(data, opts);
          });
        },
        update: function (ref, data) {
          ops.push(function () {
            return ref.update(data);
          });
        },
        delete: function (ref) {
          ops.push(function () {
            return ref.delete();
          });
        },
        commit: async function () {
          for (var i = 0; i < ops.length; i++) {
            await ops[i]();
          }
        },
      };
    },
  };

  function firestoreFn() {
    return firestoreInstance;
  }
  firestoreFn.FieldValue = {
    serverTimestamp: function () {
      return { __op: "serverTimestamp" };
    },
    increment: function (n) {
      return { __op: "increment", n: n };
    },
  };
  firestoreFn.Timestamp = {
    fromDate: function (d) {
      return makeTs(d);
    },
    now: function () {
      return makeTs(new Date());
    },
  };

  // Mock Auth state persisted in localStorage
  var authListeners = [];
  function getStoredAuthUser() {
    try {
      var raw = localStorage.getItem(AUTH_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }
  function setStoredAuthUser(u) {
    try {
      if (u) localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(u));
      else localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch (e) {}
    authInstance.currentUser = u;
    authListeners.forEach(function (cb) {
      try {
        cb(u);
      } catch (e) {}
    });
  }

  var authInstance = {
    currentUser: getStoredAuthUser(),
    onAuthStateChanged: function (cb) {
      authListeners.push(cb);
      var current = getStoredAuthUser();
      authInstance.currentUser = current;
      setTimeout(function () {
        cb(current);
      }, 20);
      return function () {
        authListeners = authListeners.filter(function (fn) {
          return fn !== cb;
        });
      };
    },
    signInWithEmailAndPassword: async function (email, password) {
      var cleanEmail = (email || "").trim().toLowerCase();
      var db = loadDb();
      var uDoc = db.users[cleanEmail];
      if (!uDoc) {
        var err = new Error("No demo account found for " + cleanEmail + ".");
        err.code = "auth/user-not-found";
        throw err;
      }
      if (uDoc.password && password && uDoc.password !== password && password !== "DemoMember@123") {
        var errPwd = new Error("Incorrect password. (Demo hint: use DemoMember@123)");
        errPwd.code = "auth/wrong-password";
        throw errPwd;
      }
      var user = {
        uid: uDoc.uid || "demo-uid-" + cleanEmail,
        email: cleanEmail,
        displayName: uDoc.name || "Fairmont Member",
        emailVerified: true,
      };
      setStoredAuthUser(user);
      return { user: user };
    },
    createUserWithEmailAndPassword: async function (email, password) {
      var cleanEmail = (email || "").trim().toLowerCase();
      var user = {
        uid: "demo-uid-" + Date.now(),
        email: cleanEmail,
        displayName: cleanEmail.split("@")[0],
        emailVerified: true,
      };
      var db = loadDb();
      if (!db.users[cleanEmail]) {
        db.users[cleanEmail] = {
          uid: user.uid,
          email: cleanEmail,
          name: user.displayName,
          password: password,
          role: "user",
          account_status: "active",
          membership_status: "pending",
          is_activated: true,
          createdAt: makeTs(new Date()),
        };
        saveDb(db);
      }
      setStoredAuthUser(user);
      return { user: user };
    },
    signInWithPopup: async function () {
      var db = loadDb();
      var uDoc = db.users["member@fairmontclub.com"];
      var user = {
        uid: uDoc.uid,
        email: "member@fairmontclub.com",
        displayName: uDoc.name,
        emailVerified: true,
      };
      setStoredAuthUser(user);
      return { user: user };
    },
    sendPasswordResetEmail: async function () {
      return true;
    },
    getRedirectResult: async function () {
      return { user: null };
    },
    signOut: async function () {
      setStoredAuthUser(null);
    },
  };

  function authFn() {
    return authInstance;
  }
  authFn.GoogleAuthProvider = function () {};

  // Mock Storage
  function makeStorageRef(pathStr) {
    return {
      child: function (sub) {
        return makeStorageRef((pathStr ? pathStr + "/" : "") + sub);
      },
      put: async function (file) {
        return new Promise(function (resolve) {
          var reader = new FileReader();
          reader.onload = function () {
            resolve({ ref: makeStorageRef(pathStr), _dataUrl: reader.result });
          };
          reader.onerror = function () {
            resolve({ ref: makeStorageRef(pathStr), _dataUrl: "#" });
          };
          reader.readAsDataURL(file);
        });
      },
      putString: async function (str) {
        return {
          ref: {
            getDownloadURL: async function () {
              return str.indexOf("data:") === 0 ? str : "data:image/png;base64," + str;
            },
          },
        };
      },
      getDownloadURL: async function () {
        return "/crm/logo-dark.png";
      },
      delete: async function () {
        return true;
      },
    };
  }

  // Install global mock `firebase` object
  window.firebase = {
    apps: [{ name: "[DEFAULT]", options: { projectId: "fairmont-demo-preview" } }],
    initializeApp: function () {
      return window.firebase.apps[0];
    },
    app: function () {
      return window.firebase.apps[0];
    },
    auth: authFn,
    firestore: firestoreFn,
    storage: function () {
      return {
        ref: function (p) {
          return makeStorageRef(p || "");
        },
      };
    },
  };

  window.FAIRMONT_CRM_CONFIG.firebaseConfigured = true;
  window.FAIRMONT_CRM_CONFIG.isDemoMode = true;
  window.initFairmontFirebase = function () {
    return true;
  };
  window.showFairmontConfigNoticeIfMissing = function () {};

  // Intercept backend CRM API fetches in Demo Mode so Send Mail / Reset Password / Delete User work cleanly
  var origFetch = window.fetch;
  if (typeof origFetch === "function") {
    window.fetch = async function (input, init) {
      var url = typeof input === "string" ? input : (input && input.url) || "";
      if (url.indexOf("/api/crm/send-mail") !== -1) {
        return new Response(
          JSON.stringify({
            status: "success",
            message: "[Demo Mode] Email simulated locally (connect SMTP env vars for live delivery).",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (url.indexOf("/api/crm/update-user-password") !== -1) {
        try {
          var payload = JSON.parse((init && init.body) || "{}");
          var db = loadDb();
          var email = (payload.email || "").toLowerCase();
          if (db.users[email] && payload.password) {
            db.users[email].password = payload.password;
            saveDb(db);
          }
        } catch (e) {}
        return new Response(
          JSON.stringify({
            status: "success",
            message: "[Demo Mode] Member password updated in local preview store.",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (url.indexOf("/api/crm/delete-user") !== -1) {
        return new Response(
          JSON.stringify({
            status: "success",
            message: "[Demo Mode] Member deleted from local preview store.",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      return origFetch.apply(this, arguments);
    };
  }

  // Render Demo Preview badge + 1-click Login helpers cleanly after DOM ready
  document.addEventListener("DOMContentLoaded", function () {
    loadDb(); // Ensure seeded

    // 1. Floating Demo Preview Banner
    if (!document.getElementById("fci-demo-mode-pill")) {
      var pill = document.createElement("div");
      pill.id = "fci-demo-mode-pill";
      pill.style.cssText =
        "position:fixed;bottom:14px;right:14px;z-index:99998;display:flex;align-items:center;gap:10px;background:#0f0f0f;color:#f8f7f5;border:1px solid #8e795e;padding:9px 14px;border-radius:999px;font-family:Inter,sans-serif;font-size:11.5px;box-shadow:0 12px 32px rgba(0,0,0,0.38);";
      pill.innerHTML =
        '<span style="width:8px;height:8px;border-radius:50%;background:#d4bc9c;display:inline-block;"></span>' +
        '<span><strong style="color:#d4bc9c;letter-spacing:0.06em;text-transform:uppercase;">Demo Mode</strong> &middot; Local Preview Data</span>' +
        '<button type="button" id="fciResetDemoBtn" style="background:rgba(142,121,94,0.22);border:1px solid #8e795e;color:#f8f7f5;padding:3px 9px;border-radius:999px;font-size:10.5px;cursor:pointer;">Reset</button>' +
        '<button type="button" onclick="this.parentElement.remove()" style="background:none;border:none;color:#aaa;cursor:pointer;font-size:14px;line-height:1;">&times;</button>';
      document.body.appendChild(pill);
      var resetBtn = document.getElementById("fciResetDemoBtn");
      if (resetBtn) {
        resetBtn.addEventListener("click", function () {
          localStorage.removeItem(DB_STORAGE_KEY);
          localStorage.removeItem(AUTH_STORAGE_KEY);
          localStorage.removeItem("fci_admin_session");
          sessionStorage.removeItem("fci_admin_session");
          window.location.reload();
        });
      }
    }

    // 2. Inject 1-Click Demo Admin box on /admin-login
    var adminLoginPane = document.getElementById("paneLogin");
    if (adminLoginPane && document.getElementById("empId")) {
      var adminDemoBox = document.createElement("div");
      adminDemoBox.style.cssText =
        "margin-top:16px;padding:14px;border:1px dashed #8e795e;border-radius:10px;background:rgba(142,121,94,0.08);";
      adminDemoBox.innerHTML =
        '<div style="font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#8e795e;margin-bottom:8px;">Preview Access (No Firebase Needed)</div>' +
        '<div style="font-size:12px;color:#555;margin-bottom:10px;">ID: <code>FCI001</code> &middot; Password: <code>DemoAdmin@123</code> &middot; Team: <code>Management</code></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
        '<button type="button" id="demoSuperAdminBtn" style="flex:1;padding:9px 12px;background:#0f0f0f;color:#fff;border:1px solid #8e795e;border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;">Enter Super Admin (FCI001)</button>' +
        '<button type="button" id="demoSalesAdminBtn" style="padding:9px 12px;background:#fff;color:#0f0f0f;border:1px solid #d5d0c8;border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;">Sales (FCI002)</button>' +
        "</div>";
      adminLoginPane.appendChild(adminDemoBox);

      document.getElementById("demoSuperAdminBtn").onclick = function () {
        document.getElementById("empId").value = "FCI001";
        document.getElementById("empPass").value = "DemoAdmin@123";
        document.getElementById("empTeam").value = "management";
        if (typeof window.handleAdminLogin === "function") window.handleAdminLogin();
      };
      document.getElementById("demoSalesAdminBtn").onclick = function () {
        document.getElementById("empId").value = "FCI002";
        document.getElementById("empPass").value = "DemoAdmin@123";
        document.getElementById("empTeam").value = "sales";
        if (typeof window.handleAdminLogin === "function") window.handleAdminLogin();
      };
    }

    // 3. Inject 1-Click Demo Member box on /member/login (auth.html)
    if (document.getElementById("loginEmail") && document.getElementById("loginPass")) {
      var memberDemoBox = document.createElement("div");
      memberDemoBox.style.cssText =
        "margin-top:16px;padding:14px;border:1px dashed #8e795e;border-radius:10px;background:rgba(142,121,94,0.08);";
      memberDemoBox.innerHTML =
        '<div style="font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#8e795e;margin-bottom:8px;">Preview Member Portal (No Firebase Needed)</div>' +
        '<div style="font-size:12px;color:#555;margin-bottom:10px;">Email: <code>member@fairmontclub.com</code> &middot; Password: <code>DemoMember@123</code></div>' +
        '<button type="button" id="demoMemberBtn" style="width:100%;padding:10px 14px;background:#0f0f0f;color:#fff;border:1px solid #8e795e;border-radius:8px;font-size:12.5px;font-weight:600;cursor:pointer;">Enter Demo Member Portal &rarr;</button>';
      var paneLogin = document.getElementById("paneLogin");
      if (paneLogin) paneLogin.appendChild(memberDemoBox);
      document.getElementById("demoMemberBtn").onclick = function () {
        document.getElementById("loginEmail").value = "member@fairmontclub.com";
        document.getElementById("loginPass").value = "DemoMember@123";
        if (typeof window.handleLogin === "function") window.handleLogin();
      };
    }

    // 4. Fill demo hint on /attendance if present
    var attIdInput = document.getElementById("attEmpId") || document.getElementById("empId");
    if (window.location.pathname.indexOf("attendance") !== -1 && attIdInput && !attIdInput.value) {
      attIdInput.placeholder = "Try FCI001 / DemoAdmin@123";
    }
  });
})();
