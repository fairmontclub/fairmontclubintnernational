/* ═══════════════════════════════════════════════════════════════
   FAIRMONT CLUB INTERNATIONAL — Member Dashboard JavaScript
   Handles auth guard, profile rendering, membership tracking,
   notifications, password change, and logout.
   ═══════════════════════════════════════════════════════════════ */

(function() {
  'use strict';

  /* ── Firebase config (from /api/crm/config) ── */
  window.initFairmontFirebase && window.initFairmontFirebase();
  const auth = firebase.apps.length ? firebase.auth() : null;
  const db   = firebase.apps.length ? firebase.firestore() : null;

  let currentUserData = null;
  let currentAuthUser = null;

  /* ══════════════════════════════════════
     AUTH GUARD
  ══════════════════════════════════════ */
  if (!auth) {
    const loader = document.getElementById('mdLoader');
    if (loader) loader.style.display = 'none';
    return;
  }

  auth.onAuthStateChanged(async (user) => {
    const loader = document.getElementById('mdLoader');

    if (!user) {
      /* Not logged in → redirect to auth page */
      window.location.href = '/member/login';
      return;
    }

    /* User is logged in — fetch their Firestore data */
    try {
      let userData = null;
      const email = (user.email || '').trim().toLowerCase();

      /* Try fetching by lowercase email first, then original email */
      try {
        if (email) {
          const docSnap = await db.collection('users').doc(email).get();
          if (docSnap.exists) {
            userData = { id: docSnap.id, ...docSnap.data() };
          }
        }
        if (!userData && user.email) {
          const docSnapRaw = await db.collection('users').doc(user.email).get();
          if (docSnapRaw.exists) {
            userData = { id: docSnapRaw.id, ...docSnapRaw.data() };
          }
        }
      } catch (err) {
        console.warn('Doc fetch by email failed, trying UID fallback:', err);
      }

      /* Fallback: try by UID */
      if (!userData && user.uid) {
        try {
          const uidSnap = await db.collection('users').doc(user.uid).get();
          if (uidSnap.exists) {
            userData = { id: uidSnap.id, ...uidSnap.data() };
          }
        } catch (err) {
          console.warn('Doc fetch by UID failed:', err);
        }
      }

      /* Fallback 2: query by email field */
      if (!userData && email) {
        try {
          const querySnap = await db.collection('users').where('email', '==', user.email).limit(1).get();
          if (!querySnap.empty) {
            const firstDoc = querySnap.docs[0];
            userData = { id: firstDoc.id, ...firstDoc.data() };
          }
        } catch (err) {
          console.warn('Query by email failed:', err);
        }
      }

      if (!userData) {
        /* Create minimal Firestore record if none exists */
        userData = {
          email: user.email || '',
          name: user.displayName || 'Member',
          phone: '',
          role: 'user',
          payment_status: 'pending',
          plans_days: 0,
          membership_status: 'pending',
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        };
        try {
          if (email) {
            await db.collection('users').doc(email).set(userData);
            userData.id = email;
          }
        } catch(e) { console.warn('Could not auto-create user record:', e); }
      }

      /* ── Verify Account Activation Status ── */
      if (userData && (userData.account_status === 'pending_approval' || userData.is_activated === false)) {
        console.warn('User account is pending admin activation.');
        await firebase.auth().signOut();
        window.location.href = '/member/login?status=pending_verification';
        return;
      }
      if (userData && (userData.account_status === 'suspended' || userData.account_status === 'inactive')) {
        console.warn('User account is suspended.');
        await firebase.auth().signOut();
        window.location.href = '/member/login?status=deactivated';
        return;
      }

      currentUserData = userData;
      currentAuthUser = user;

      /* Render the dashboard safely */
      renderDashboard(user, userData);
    } catch (err) {
      console.error('Failed to load member data:', err);
      showToast('❌ Failed to load your data. Please try again.');
    }

    /* Hide loader */
    if (loader) loader.classList.add('hide');
  });

  /* ══════════════════════════════════════
     RENDER DASHBOARD
  ══════════════════════════════════════ */
  function renderDashboard(authUser, data) {
    if (!data) data = {};

    /* Navbar */
    try {
      setText('mdNavAvatar', (data.name || 'M').charAt(0).toUpperCase());
      setText('mdNavName', data.name || 'Member');
      setText('mdNavRole', data.membership_status === 'active' ? 'Active Member' : 'Member');
    } catch(e) { console.warn('Navbar render error:', e); }

    /* Hero */
    try {
      setText('mdHeroName', 'Welcome back, ' + (data.name || 'Member').split(' ')[0] + '!');
      const subText = [];
      if (data.member_id) subText.push('Member ID: ' + data.member_id);
      if (data.spouse_name) subText.push('Spouse: ' + data.spouse_name);
      setText('mdHeroSub', subText.length ? subText.join(' • ') : 'Your membership dashboard');
    } catch(e) { console.warn('Hero render error:', e); }

    /* Calculate membership dates */
    let membership = {};
    try {
      membership = calculateMembership(data) || {};
    } catch(e) {
      console.warn('calculateMembership error:', e);
      membership = {
        status: data.membership_status || 'pending',
        remainingPlanNights: 0,
        remainingBonusNights: 0,
        expiryFormatted: data.membership_expiry_date || '—'
      };
    }

    /* Summary Cards */
    try {
      setText('summaryPlan', data.plan_name || data.plan_type || 'Not Assigned');

      // Determine coverage scope based on plan / years / theme
      let coverageStr = 'Worldwide (100+ Countries)';
      let coverageSub = 'Global Elite';
      const pYears = parseInt(data.plan_years) || 0;
      const pDays = parseInt(data.plans_days) || 0;
      const pTheme = (data.card_theme || '').toLowerCase();
      const pName = ((data.plan_name || '') + ' ' + (data.membership_type || '')).toLowerCase();

      if (pYears >= 10 || pDays >= 70 || pTheme.includes('global') || pTheme.includes('platinum') || pName.includes('global') || pName.includes('worldwide')) {
        coverageStr = 'Worldwide (100+ Countries)';
        coverageSub = 'Global Elite';
      } else if (pYears >= 5 || pDays >= 35 || pTheme.includes('asian') || pTheme.includes('gold') || pName.includes('asian')) {
        coverageStr = 'Asian Countries';
        coverageSub = 'Asian Elite';
      } else {
        coverageStr = 'Pan-India (Domestic)';
        coverageSub = 'Bharat Brahman';
      }

      setText('summaryCoverage', coverageStr);
      setText('summaryCoverageLabel', `${coverageSub} Access`);
      
      const rawBonusDays = parseInt(data.bonus_days) || parseInt(membership.bonusDays) || 0;
      setText('summaryBonus', rawBonusDays > 0 ? `${rawBonusDays} Days` : '0 Days');
      setText('summaryValidUntil', membership.expiryFormatted || '—');
    } catch(e) { console.warn('Summary cards render error:', e); }

    /* Membership tab */
    try {
      renderMembershipTab(data, membership);
    } catch(e) { console.warn('renderMembershipTab error:', e); }

/* Financial Overview */
    try {
      renderFinancialOverview(data);
    } catch(e) { console.warn('renderFinancialOverview error:', e); }

    /* Special Offers & Vouchers */
    try {
      renderOffersCard(data);
    } catch(e) { console.warn('renderOffersCard error:', e); }

    /* Profile tab */
    try {
      renderProfileTab(authUser, data, membership);
    } catch(e) { console.warn('renderProfileTab error:', e); }

    /* Notifications tab */
    try {
      renderNotifications(data, membership);
    } catch(e) { console.warn('renderNotifications error:', e); }

    /* Trips/Bookings tab */
    try {
      renderTripsTab(data, membership);
    } catch(e) { console.warn('renderTripsTab error:', e); }
  }

  /* ══════════════════════════════════════
     RENDER TRIPS/BOOKINGS TAB
  ══════════════════════════════════════ */
  async function renderTripsTab(userData, membership) {
    const tbody = document.getElementById('mdTripsBody');
    if (!tbody) return;

    /* Set stays summary text with Nights & Days */
    const summaryTextEl = document.getElementById('tripsSummaryText');
    if (summaryTextEl && membership) {
      const pN = membership.usablePlanNights || 0;
      const pD = membership.totalDays || (pN > 0 ? pN + (pN / 6) : 0);
      const uN = membership.usedNights || 0;
      const uD = uN > 0 ? uN + 1 : 0;
      const rN = membership.remainingPlanNights || 0;
      const rD = rN > 0 ? rN + 1 : 0;
      const bN = membership.bonusDays || 0;
      const rbN = membership.remainingBonusNights || 0;
      const rbD = rbN > 0 ? rbN + 1 : 0;
      summaryTextEl.textContent = `Plan: ${pN} Nights & ${pD} Days • Used: ${uN} Nights & ${uD} Days • Remaining: ${rN} Nights & ${rD} Days | Bonus: ${bN} Nights (${rbN}N & ${rbD}D left)`;
    }

    try {
      // Query bookings of the user
      const snap = await db.collection('bookings')
        .where('email', '==', userData.email)
        .get();
      
      const bookings = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Sort client-side by date or createdAt
      bookings.sort((a,b) => {
        const ad = a.createdAt?.toDate ? a.createdAt.toDate() : (a.createdAt ? new Date(a.createdAt) : new Date(0));
        const bd = b.createdAt?.toDate ? b.createdAt.toDate() : (b.createdAt ? new Date(b.createdAt) : new Date(0));
        return bd - ad;
      });

      window.userBookings = bookings;

      // Also refresh the ledger table if rendered
      if (typeof renderEntitlementLedger === 'function') {
        renderEntitlementLedger(userData, membership);
      }

      if (!bookings.length) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:40px;font-size:0.9rem;">No stays booked yet.</td></tr>';
        return;
      }

      tbody.innerHTML = bookings.map((b, idx) => {
        // Check-in Date
        const checkInDate = b.start_date ? formatDate(new Date(b.start_date)) : (b.check_in ? formatDate(new Date(b.check_in)) : '—');
        
        // Check-out Date
        let checkOutDate = '—';
        if (b.end_date) {
          checkOutDate = formatDate(new Date(b.end_date));
        } else if (b.check_out) {
          checkOutDate = formatDate(new Date(b.check_out));
        } else if (b.start_date && (b.days_booked || b.nights_booked || b.nights)) {
          const sDate = new Date(b.start_date);
          const numDays = parseInt(b.nights_booked || b.days_booked || b.nights) || 0;
          sDate.setDate(sDate.getDate() + numDays);
          checkOutDate = formatDate(sDate);
        }

        const isFlight = b.type === 'flight_booking';
        const isCard = b.type === 'physical_card_request';
        const nightsCount = parseInt(b.nights_booked || b.days_booked || b.nights || 0) || 0;
        const daysCount = nightsCount > 0 ? nightsCount + 1 : 0;
        let durationText = isFlight ? '— (Flight)' : (nightsCount > 0 ? `${nightsCount} Nights & ${daysCount} Days (${nightsCount}N / ${daysCount}D)` : (b.stay_duration || '—'));
        if (isCard) {
          durationText = '📦 Courier Request';
          checkOutDate = '—';
        }
        const rawStatus = (b.status || 'pending').toLowerCase().trim();
        let statusClass = 'pending';
        let statusLabel = 'Pending Review';

        if (rawStatus === 'confirmed' || rawStatus === 'voucher_shared' || rawStatus === 'redeemed') {
          statusClass = 'active';
          statusLabel = isCard ? 'Dispatched' : 'Confirmed';
        } else if (rawStatus === 'accepted' || rawStatus === 'in_progress') {
          statusClass = 'pending';
          statusLabel = isCard ? 'In Processing' : 'Accepted';
        } else if (rawStatus === 'cancelled') {
          statusClass = 'expired';
          statusLabel = 'Cancelled';
        } else if (rawStatus === 'declined' || rawStatus === 'rejected') {
          statusClass = 'expired';
          statusLabel = 'Declined';
        }

        const remarksHtml = b.admin_remarks 
          ? `<div style="font-size:0.75rem;color:#8e795e;margin-top:4px;font-weight:600;line-height:1.4;background:rgba(212,168,67,0.08);padding:4px 8px;border-radius:6px;border-left:3px solid #8e795e;">💬 <strong>Reservation Remark:</strong> ${esc(b.admin_remarks)}</div>` 
          : '';

        let voucherBtn = '—';
        if (isCard) {
          voucherBtn = `<span style="font-size:0.75rem;color:#64748B;font-weight:600;">📦 Card Courier</span>`;
        } else if (rawStatus === 'confirmed' || rawStatus === 'voucher_shared' || b.voucher_shared) {
          voucherBtn = `<button class="md-btn md-btn-sm" style="background:#0f0f0f;color:#8e795e;border:1px solid #8e795e;padding:5px 12px;font-size:0.72rem;font-weight:700;border-radius:6px;cursor:pointer;" onclick="viewMemberVoucher('${esc(b.id || '')}', ${idx})">📜 View Voucher</button>`;
        }

        let locationDisplay = esc(b.location || '—');
        if (isCard) {
          locationDisplay = `
            <span style="display:inline-block;background:rgba(212,168,67,0.15);color:#855A00;font-size:0.72rem;padding:2px 8px;border-radius:4px;font-weight:700;margin-bottom:3px;">💳 Physical Card Request</span>
            <div style="font-size:0.78rem;color:#475569;font-weight:normal;line-height:1.35;">🏠 ${esc(b.delivery_address || '—')}</div>
          `;
        }

        return `
          <tr style="border-bottom: 1px solid var(--border-lt);">
            <td style="padding:12px; font-weight: 700; color: var(--navy);">${locationDisplay}${remarksHtml}</td>
            <td style="padding:12px;">${esc(checkInDate)}</td>
            <td style="padding:12px;">${esc(checkOutDate)}</td>
            <td style="padding:12px;"><strong>${esc(durationText)}</strong></td>
            <td style="padding:12px;"><span class="md-membership-badge ${statusClass}" style="font-size:0.6rem; padding: 4px 10px;">${statusLabel}</span></td>
            <td style="padding:12px; text-align:center;">${voucherBtn}</td>
          </tr>
        `;
      }).join('');
    } catch (e) {
      console.warn('Failed to load user stays:', e);
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--red);padding:40px;font-size:0.9rem;">❌ Failed to load stays.</td></tr>';
    }
  }

  /* ── Robust Safe Date Parser (Safari & Multi-format compatible) ── */
  function parseSafeDate(val) {
    if (!val) return null;
    if (val instanceof Date && !isNaN(val.getTime())) return val;
    if (val.toDate && typeof val.toDate === 'function') {
      const d = val.toDate();
      if (!isNaN(d.getTime())) return d;
    }
    if (typeof val === 'number') {
      const d = new Date(val);
      if (!isNaN(d.getTime())) return d;
    }
    if (typeof val === 'string') {
      const s = val.trim();
      if (!s) return null;
      const dmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
      if (dmy) {
        const d = new Date(parseInt(dmy[3]), parseInt(dmy[2]) - 1, parseInt(dmy[1]));
        if (!isNaN(d.getTime())) return d;
      }
      const d = new Date(s);
      if (!isNaN(d.getTime())) return d;
    }
    return null;
  }

  /* ══════════════════════════════════════
     CALCULATE MEMBERSHIP
  ══════════════════════════════════════ */
  function calculateMembership(data) {
    if (!data) data = {};
    const now = new Date();
    let startDate  = parseSafeDate(data.membership_start_date) || parseSafeDate(data.start_date) || parseSafeDate(data.createdAt) || new Date();
    let expiryDate = parseSafeDate(data.membership_expiry_date);
    let totalPlanDays  = parseInt(data.plans_days) || 0;
    let usedNights     = parseInt(data.used_days) || 0;
    let bonusDays      = parseInt(data.bonus_days) || 0;
    let status = data.membership_status || data.payment_status || 'pending';

    /* Parse expiry date if not directly provided */
    if (!expiryDate && startDate) {
      const planYrs = parseInt(data.plan_years) || (totalPlanDays > 0 ? Math.ceil(totalPlanDays / 7) : 10);
      expiryDate = new Date(startDate.getTime());
      expiryDate.setFullYear(expiryDate.getFullYear() + planYrs);
    }

    /* 6N / 7D Holiday Company Entitlement Rule:
       Every 7-day bundle gives 6 usable stay nights (e.g., 21 Days Plan = 18 Usable Stay Nights; 7D = 6N, 14D = 12N, 35D = 30N, 70D = 60N).
    */
    const usablePlanNights = totalPlanDays > 0 ? Math.floor((totalPlanDays * 6) / 7) : 0;
    const usableBonusNights = bonusDays >= 7 ? Math.floor((bonusDays * 6) / 7) : bonusDays;
    const totalUsableNights = usablePlanNights + usableBonusNights;

    let remainingPlanNights = Math.max(usablePlanNights - usedNights, 0);
    const excessUsed = Math.max(0, usedNights - usablePlanNights);
    let remainingBonusNights = Math.max(usableBonusNights - excessUsed, 0);
    let remainingNights = remainingPlanNights + remainingBonusNights;

    /* Enforce expiration */
    if (expiryDate && now > expiryDate) {
      status = 'expired';
      remainingPlanNights  = 0;
      remainingBonusNights = 0;
      remainingNights      = 0;
      usedNights           = totalUsableNights;
    } else if (data.payment_status === 'paid' || data.payment_status === 'active' || status === 'active') {
      status = 'active';
    }

    return {
      startDate,
      expiryDate,
      startFormatted:  startDate  ? formatDate(startDate)  : '—',
      expiryFormatted: expiryDate ? formatDate(expiryDate) : '—',
      totalDays: totalPlanDays,
      usablePlanNights,
      usableBonusNights,
      totalUsableNights,
      usedNights,
      usedDays: usedNights,
      remainingNights,
      remainingDays: remainingNights,
      remainingPlanDays: remainingPlanNights,
      remainingPlanNights,
      remainingBonusDays: remainingBonusNights,
      remainingBonusNights,
      bonusDays: usableBonusNights,
      status,
      percentage: totalUsableNights > 0 ? Math.min(Math.round((usedNights / totalUsableNights) * 100), 100) : 0
    };
  }

  /* ── Property Name & Date Resolvers for Robust Multi-Profile Compatibility ── */
  function isDateLikeString(str) {
    if (!str || typeof str !== 'string') return false;
    const s = str.trim();
    return /^\d{4}[-/]\d{1,2}[-/]\d{1,2}/.test(s) || 
           /^\d{1,2}[-/]\d{1,2}[-/]\d{2,4}/.test(s) ||
           /^\d{4}\.\d{2}\.\d{2}/.test(s) ||
           /^\d{1,2}\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/i.test(s);
  }

  function resolvePropertyName(booking, fallbackDest) {
    if (booking) {
      const candidates = [
        booking.hotel_name,
        booking.resort_name,
        booking.property_name,
        booking.hotelName,
        booking.resortName,
        booking.propertyName,
        booking.voucher_resort_name,
        booking.hotel,
        booking.resort,
        booking.destination,
        booking.location,
        booking.title,
        booking.package_name
      ];
      for (const c of candidates) {
        if (c && typeof c === 'string') {
          const clean = c.trim();
          if (clean && !isDateLikeString(clean) && clean !== '—' && !clean.toLowerCase().startsWith('pending')) {
            return clean;
          }
        }
      }
    }
    return fallbackDest || 'Fairmont Club Partner Resort & Spa';
  }

  function resolveBookedDateString(booking) {
    if (!booking) return '—';
    const rawStart = booking.start_date || booking.check_in || booking.checkin || booking.startDate || booking.date;
    const rawEnd = booking.end_date || booking.check_out || booking.checkout || booking.endDate;
    
    const dStart = parseSafeDate(rawStart);
    const dEnd = parseSafeDate(rawEnd);

    if (dStart && dEnd) {
      return `${formatDateShort(dStart)} to ${formatDateShort(dEnd)}`;
    } else if (dStart) {
      return formatDateShort(dStart);
    } else if (typeof rawStart === 'string' && rawStart.trim() && rawStart !== '—') {
      return rawStart.trim();
    }
    return '—';
  }

  /* ══════════════════════════════════════
     RENDER MEMBERSHIP TAB
  ══════════════════════════════════════ */
  function renderMembershipTab(data, membership) {
    /* Plan name and type */
    setText('memPlanName', data.plan_name || data.plan_type || 'Not Assigned');
    setText('memMembershipType', data.membership_type || (data.plan_years ? data.plan_years + ' Year Plan' : '—'));

    /* Status badge */
    const badgeEl = document.getElementById('memStatusBadge');
    if (badgeEl) {
      const isActive = membership.status === 'active' || membership.status === 'paid';
      badgeEl.textContent = isActive ? '● Active' : '● ' + (membership.status || 'Pending');
      badgeEl.className = 'md-membership-badge ' + (isActive ? 'active' : 'expired');
    }

    /* Grid items with both Nights & Days */
    const totalDays = data.plans_days || membership.totalDays || 0;
    const usableN = membership.usablePlanNights || 0;
    const usedN = membership.usedNights || 0;
    const usedD = usedN > 0 ? usedN + 1 : 0;
    const remPlanN = membership.remainingPlanNights || 0;
    const remPlanD = remPlanN > 0 ? remPlanN + 1 : 0;
    const rawBonusDays = parseInt(data.bonus_days) || parseInt(membership.bonusDays) || 0;

    setText('memStartDate', membership.startFormatted);
    setText('memExpiryDate', membership.expiryFormatted);
    setText('memTotalDays', `${totalDays} Days (${usableN} Stay Nights)`);
    setText('memUsedDays', usedN > 0 ? `${usedN} Nights & ${usedD} Days (${usedN}N / ${usedD}D)` : '0 Nights & 0 Days');
    setText('memRemainingDays', remPlanN > 0 ? `${remPlanN} Nights & ${remPlanD} Days (${remPlanN}N / ${remPlanD}D)` : '0 Nights');
    setText('memBonusDays', rawBonusDays > 0 ? `${rawBonusDays} Days` : '0 Days');

    /* Progress bar */
    setText('memProgressPct', membership.percentage + '% Used');
    const fill = document.getElementById('memProgressFill');
    if (fill) {
      /* Delay to trigger CSS animation */
      setTimeout(() => { fill.style.width = membership.percentage + '%'; }, 300);
    }

    /* Render Holiday Entitlement Ledger Table (Screenshot 2 & 3) */
    renderEntitlementLedger(data, membership);
  }

  /* ══════════════════════════════════════
     HOLIDAY ENTITLEMENT LEDGER (Screenshots 2 & 3)
  ══════════════════════════════════════ */
  function formatDateShort(d) {
    if (!d || isNaN(d.getTime())) return '—';
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
  }

  function renderEntitlementLedger(userData, membership) {
    const tbody = document.getElementById('memEntitlementTableBody');
    if (!tbody) return;

    try {
      if (!userData) userData = {};
      if (!membership) membership = {};

      const totalDays = parseInt(userData.plans_days) || 0;
      let planYears = parseInt(userData.plan_years) || 0;
      if (!planYears || planYears <= 0) {
        planYears = totalDays > 0 ? Math.max(1, Math.ceil(totalDays / 7)) : 5;
      }

      let startDate = parseSafeDate(membership.startDate) || parseSafeDate(userData.membership_start_date) || parseSafeDate(userData.start_date) || parseSafeDate(userData.createdAt) || new Date();
      const rows = [];
      
      // Filter strictly confirmed/active bookings (ignore cancelled/declined/pending/failed)
      const validBookings = (window.userBookings || []).filter(b => {
        const st = (b.status || 'pending').toLowerCase().trim();
        if (st === 'cancelled' || st === 'declined' || st === 'rejected' || st === 'failed' || st === 'pending' || st === 'new') {
          return false;
        }
        return st === 'confirmed' || st === 'voucher_shared' || st === 'redeemed';
      });

      for (let i = 1; i <= planYears; i++) {
        const yrStart = new Date(startDate.getTime());
        yrStart.setFullYear(yrStart.getFullYear() + (i - 1));
        const yrEnd = new Date(yrStart.getTime());
        yrEnd.setFullYear(yrEnd.getFullYear() + 1);

        let propertyName = '—';
        let bookedDate = '—';
        let bookingDetails = '—';
        let availHtml = '';

        const bookingForYr = validBookings[i - 1];

        if (bookingForYr) {
          propertyName = resolvePropertyName(bookingForYr, 'Fairmont Club Luxury Partner Resort');
          bookedDate = resolveBookedDateString(bookingForYr);
          
          // Determine actual stay nights booked (e.g. 3N / 4D -> 3 nights)
          let bN = 0;
          if (bookingForYr.nights_booked != null && parseInt(bookingForYr.nights_booked) > 0) {
            bN = parseInt(bookingForYr.nights_booked);
          } else if (bookingForYr.nights != null && parseInt(bookingForYr.nights) > 0) {
            bN = parseInt(bookingForYr.nights);
          } else if (bookingForYr.stay_duration) {
            const m = String(bookingForYr.stay_duration).match(/(\d+)\s*N/i);
            if (m) bN = parseInt(m[1]);
          }
          if (!bN && bookingForYr.days_booked) {
            const dVal = parseInt(bookingForYr.days_booked);
            bN = (dVal > 1 && dVal <= 7) ? (dVal === 7 ? 6 : (dVal > 3 ? dVal - 1 : dVal)) : dVal;
          }
          if (!bN) bN = 1;

          const usedNightsInSlot = Math.min(6, bN);
          const bDays = usedNightsInSlot + 1;
          bookingDetails = `${usedNightsInSlot} ${usedNightsInSlot === 1 ? 'Night' : 'Nights'} & ${bDays} Days (${usedNightsInSlot}N / ${bDays}D)`;

          if (usedNightsInSlot >= 6) {
            availHtml = `<span style="color:#0f0f0f;font-weight:700;background:rgba(10,33,74,0.08);padding:4px 10px;border-radius:6px;">Booked (6N & 7D)</span>`;
          } else {
            const remN = 6 - usedNightsInSlot;
            const remD = remN + 1;
            availHtml = `<span style="color:#D97706;font-weight:700;background:rgba(217,119,6,0.12);padding:4px 10px;border-radius:6px;">${remN} Nights & ${remD} Days Left (${remN}N / ${remD}D)</span>`;
          }
        } else {
          // No booking for this entitlement year -> 100% Available
          availHtml = `<span style="color:#10B981;font-weight:700;background:rgba(16,185,129,0.12);padding:4px 10px;border-radius:6px;">Available (6 Nights & 7 Days)</span>`;
        }

        const bookBtn = `<button class="md-btn md-btn-sm" style="background:#E2A03F;color:#fff;border:none;padding:5px 14px;border-radius:5px;font-weight:700;cursor:pointer;" onclick="bookStayForYear(${i})">Book</button>`;

        rows.push(`
          <tr>
            <td style="font-weight:700;">${i}</td>
            <td style="font-weight:700;color:var(--navy);">6 Nights & 7 Days</td>
            <td style="font-weight:600;color:var(--navy);">${propertyName}</td>
            <td style="color:#475569;">${bookedDate}</td>
            <td><strong>${bookingDetails}</strong></td>
            <td>${availHtml}</td>
            <td style="text-align:center;">${bookBtn}</td>
          </tr>
        `);
      }

      if (rows.length > 0) {
        tbody.innerHTML = rows.join('');
      } else {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:24px;color:var(--text-muted);">No entitlement records found for your plan.</td></tr>`;
      }

      // Bonus section
      const bonusSec = document.getElementById('memBonusLedgerSection');
      const bonusTbody = document.getElementById('memBonusTableBody');
      const rawBonusDays = parseInt(userData.bonus_days) || parseInt(membership.bonusDays) || 0;
      if (bonusSec && bonusTbody) {
        if (rawBonusDays > 0) {
          bonusSec.style.display = 'block';
          const bStatus = `<span style="color:#10B981;font-weight:700;background:rgba(16,185,129,0.12);padding:4px 10px;border-radius:6px;">Available (${rawBonusDays} Days)</span>`;

          bonusTbody.innerHTML = `
            <tr>
              <td style="font-weight:700;">1</td>
              <td style="font-weight:700;color:var(--navy);">${rawBonusDays} Bonus Days</td>
              <td style="font-weight:600;color:var(--navy);">Fairmont Club Special Bonus Resort Voucher</td>
              <td>—</td>
              <td><strong>${rawBonusDays} Bonus Days Offer</strong></td>
              <td>${bStatus}</td>
              <td style="text-align:center;">
                <button class="md-btn md-btn-sm" style="background:#E2A03F;color:#fff;border:none;padding:5px 14px;border-radius:5px;font-weight:700;cursor:pointer;" onclick="mdSwitchTab('booking')">Book</button>
              </td>
            </tr>
          `;
        } else {
          bonusSec.style.display = 'none';
        }
      }
    } catch (err) {
      console.error('Error rendering entitlement ledger:', err);
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:24px;color:var(--text-muted);">Entitlement schedule active for your ${userData.plan_name || 'Membership'} plan.</td></tr>`;
    }
  }

  window.bookStayForYear = function(yearIndex) {
    window.mdSwitchTab('booking');
    const typeEl = document.getElementById('selfHolidayType');
    if (typeEl) typeEl.focus();
    showToast(`🏖️ Booking for Entitlement Year ${yearIndex}. Choose your stay duration.`);
  };



  /* ══════════════════════════════════════
     RENDER FINANCIAL OVERVIEW
  ══════════════════════════════════════ */
  async function renderFinancialOverview(data) {
    const card = document.getElementById('memFinancialCard');
    if (!card) return;

    // Show the card if member has a registered membership_amount or duration.
    if (!data.membership_amount && !data.plans_days) {
      card.style.display = 'none';
      return;
    }

    card.style.display = 'block';

    const total = data.membership_amount || 0;
    const advance = data.advance_amount || 0;
    const due = data.due_amount || 0;
    const amc = data.amc_amount || 12000;

    setText('finTotalAmount', '₹' + total);
    setText('finAdvancePaid', '₹' + advance);
    setText('finDueBalance', '₹' + due);
    setText('finAmcAmount', '₹' + amc);

    try {
      const emiEl = document.getElementById('finEmiDetails');
      if (emiEl) emiEl.textContent = 'Checking...';

      let emiText = 'No';
      if (data.member_id) {
        const snap = await db.collection('agreements')
          .where('memberId', '==', data.member_id)
          .limit(1)
          .get();
        if (!snap.empty) {
          const agrData = snap.docs[0].data();
          if (agrData.emiDetails && agrData.emiDetails.trim()) {
            emiText = agrData.emiDetails.trim();
          }
        }
      }

      if (emiText === 'No' && due > 0) {
        emiText = 'Yes (Details Pending)';
      }

      if (emiEl) emiEl.textContent = emiText;
    } catch (err) {
      console.warn('Failed to load agreement EMI details:', err);
      const emiEl = document.getElementById('finEmiDetails');
      if (emiEl) emiEl.textContent = due > 0 ? 'Yes' : 'No';
    }
  }

  /* ══════════════════════════════════════
     RENDER OFFERS CARD
  ══════════════════════════════════════ */
  function renderOffersCard(data) {
    const card = document.getElementById('memOffersCard');
    if (!card) return;

    const offers = data.offers || {};
    const has3N4D = !!offers.offer3N4D;
    const has1N = !!offers.offer1NightIndia;
    const customOffers = Array.isArray(offers.customOffers) ? offers.customOffers.filter(co => co && co.title) : [];
    const hasCustom = customOffers.length > 0;
    const hasBonus = !!(data.bonus_days && data.bonus_days > 0);

    if (!has3N4D && !has1N && !hasBonus && !hasCustom) {
      card.style.display = 'none';
      return;
    }

    card.style.display = 'block';

    const row3N4D = document.getElementById('offer3N4DCardRow');
    if (row3N4D) {
      if (has3N4D) {
        row3N4D.style.display = 'flex';
        const locVal = document.getElementById('offer3N4DLocationVal');
        if (locVal) locVal.textContent = 'Location: ' + (offers.offer3N4D_location || 'Not Specified');
        const badge = document.getElementById('offer3N4DStatusBadge');
        if (badge) {
          const isUsed = offers.offer3N4D_status === 'used';
          badge.textContent = isUsed ? '● Used' : '● Unused';
          badge.className = 'md-membership-badge ' + (isUsed ? 'expired' : 'active');
        }
      } else {
        row3N4D.style.display = 'none';
      }
    }

    const row1N = document.getElementById('offer1NCardRow');
    if (row1N) {
      if (has1N) {
        row1N.style.display = 'flex';
        const locVal = document.getElementById('offer1NLocationVal');
        if (locVal) {
          locVal.textContent = offers.offer1NightIndia_location ? ('Location: ' + offers.offer1NightIndia_location) : 'Active Offer';
        }
        const badge = document.getElementById('offer1NStatusBadge');
        if (badge) {
          const isUsed = offers.offer1NightIndia_status === 'used';
          badge.textContent = isUsed ? '● Used' : '● Unused';
          badge.className = 'md-membership-badge ' + (isUsed ? 'expired' : 'active');
        }
      } else {
        row1N.style.display = 'none';
      }
    }

    const customWrap = document.getElementById('memCustomOffersContainer');
    if (customWrap) {
      customWrap.innerHTML = '';
      customOffers.forEach(co => {
        const isUsed = co.status === 'used';
        const div = document.createElement('div');
        div.className = 'financial-row';
        const safeTitle = (co.title || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const safeLoc = (co.location || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        div.innerHTML = `
          <div class="financial-icon-box">🎁</div>
          <div class="financial-info" style="flex:1">
            <span class="financial-label">${safeTitle}</span>
            <span class="financial-value">${safeLoc ? ('Location: ' + safeLoc) : 'Active Offer'}</span>
          </div>
          <span class="md-membership-badge ${isUsed ? 'expired' : 'active'}" style="margin-left:auto">${isUsed ? '● Used' : '● Unused'}</span>
        `;
        customWrap.appendChild(div);
      });
    }

    const rowBonus = document.getElementById('offerBonusRow');
    if (rowBonus) {
      if (hasBonus) {
        rowBonus.style.display = 'flex';
        const valEl = document.getElementById('offerBonusVal');
        if (valEl) {
          valEl.innerHTML = `<strong>${data.bonus_days} Days</strong> (Bonus Weeks are equivalent to the membership nights, can be used after the usage of all the membership night, valid till complete tenure)`;
        }
      } else {
        rowBonus.style.display = 'none';
      }
    }
  }

  /* ══════════════════════════════════════
     RENDER PROFILE TAB
  ══════════════════════════════════════ */
  function renderProfileTab(authUser, data, membership) {
    /* Avatar */
    setText('profAvatar', (data.name || 'M').charAt(0).toUpperCase());
    setText('profName', data.name || 'Member');
    setText('profEmail', data.email || authUser.email || '—');

    /* Detail rows */
    setText('profFullName', data.name || '—');
    if (data.spouse_name) {
      setText('profSpouseVal', data.spouse_name);
      const spouseRow = document.getElementById('profSpouseRow');
      if (spouseRow) spouseRow.style.display = 'flex';
    } else {
      const spouseRow = document.getElementById('profSpouseRow');
      if (spouseRow) spouseRow.style.display = 'none';
    }
    setText('profEmailVal', data.email || authUser.email || '—');
    setText('profPhone', data.phone || '—');
    setText('profMemberId', data.member_id || '—');
    setText('profRegDate', data.createdAt ? formatTimestamp(data.createdAt) : '—');
    setText('profStatus', membership ? membership.status : (data.membership_status || data.payment_status || 'pending'));
  }

  /* ══════════════════════════════════════
     RENDER NOTIFICATIONS
  ══════════════════════════════════════ */
  function renderNotifications(data, membership) {
    const list = document.getElementById('mdNotifList');
    if (!list) return;

    const notifications = [];
    const now = new Date();

    /* Welcome notification */
    notifications.push({
      icon: '👋',
      title: 'Welcome to Fairmont Club International!',
      text: 'Your member dashboard is ready. Explore your membership details and plan.',
      time: 'System'
    });

    /* Membership status */
    if (membership.status === 'active' || membership.status === 'paid') {
      notifications.push({
        icon: '✅',
        title: 'Membership Active',
        text: 'Your membership is active with ' + membership.remainingDays + ' days remaining.',
        time: 'Now'
      });
    } else if (membership.status === 'expired') {
      notifications.push({
        icon: '⚠️',
        title: 'Membership Expired',
        text: 'Your membership has expired. Please contact support for renewal.',
        time: 'Urgent'
      });
    }

    /* Expiry warning */
    if (membership.remainingDays > 0 && membership.remainingDays <= 30) {
      notifications.push({
        icon: '⏰',
        title: 'Membership Expiring Soon',
        text: 'Your membership expires in ' + membership.remainingDays + ' days. Renew now to continue enjoying benefits.',
        time: membership.remainingDays + ' days left'
      });
    }

    /* Bonus days */
    if (membership.bonusDays > 0) {
      notifications.push({
        icon: '🎁',
        title: 'Bonus Days Credited',
        text: 'You have been credited with ' + membership.bonusDays + ' bonus days on your membership.',
        time: 'Bonus'
      });
    }

    /* Booking Review Notifications */
    if (window.userBookings && window.userBookings.length > 0) {
      window.userBookings.forEach(b => {
        if (b.admin_remarks || b.status === 'confirmed' || b.status === 'declined' || b.status === 'pending') {
          let icon = '💬';
          let statusText = 'Pending Reservation Review';
          if (b.status === 'confirmed') { icon = '✅'; statusText = 'Confirmed'; }
          if (b.status === 'declined') { icon = '❌'; statusText = 'Declined'; }
          
          let remarkText = `Status: ${statusText}`;
          if (b.admin_remarks) {
            remarkText += ` • Admin Review: "${b.admin_remarks}"`;
          }

          notifications.push({
            icon: icon,
            title: `Reservation Update — ${b.location || 'Vacation Stay'}`,
            text: remarkText,
            time: b.start_date || 'Reservation'
          });
        }
      });
    }

    /* Render */
    list.innerHTML = notifications.map(n => `
      <li class="md-notif-item">
        <span class="md-notif-icon">${n.icon}</span>
        <div class="md-notif-content">
          <div class="md-notif-title">${esc(n.title)}</div>
          <div class="md-notif-text">${esc(n.text)}</div>
        </div>
        <span class="md-notif-time">${esc(n.time)}</span>
      </li>
    `).join('');
  }

  /* ══════════════════════════════════════
     TAB SWITCHING
  ══════════════════════════════════════ */
  window.mdSwitchTab = function(tabId) {
    document.querySelectorAll('.md-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.md-tab-pane').forEach(p => p.classList.remove('active'));

    const tab = document.querySelector('[data-tab="' + tabId + '"]');
    const pane = document.getElementById('mdPane_' + tabId);
    if (tab) tab.classList.add('active');
    if (pane) pane.classList.add('active');

    if (tabId === 'leave' && typeof window.loadMemberRecentLeaves === 'function') {
      window.loadMemberRecentLeaves();
    }
  };

  /* ══════════════════════════════════════
     PASSWORD CHANGE
  ══════════════════════════════════════ */
  window.mdChangePassword = async function() {
    const currentPw = document.getElementById('pwdCurrent').value;
    const newPw     = document.getElementById('pwdNew').value;
    const confirmPw = document.getElementById('pwdConfirm').value;
    const msgEl = document.getElementById('pwdMsg');

    /* Validate */
    if (!currentPw || !newPw || !confirmPw) {
      showMsg(msgEl, '⚠️ All fields are required.', 'error');
      return;
    }
    if (newPw.length < 6) {
      showMsg(msgEl, '❌ New password must be at least 6 characters.', 'error');
      return;
    }
    if (newPw !== confirmPw) {
      showMsg(msgEl, '❌ Passwords do not match.', 'error');
      return;
    }

    const btn = document.getElementById('btnChangePwd');
    if (btn) btn.disabled = true;

    try {
      const user = auth.currentUser;
      /* Re-authenticate with current password */
      const credential = firebase.auth.EmailAuthProvider.credential(user.email, currentPw);
      await user.reauthenticateWithCredential(credential);

      /* Update password */
      await user.updatePassword(newPw);

      /* Mark auto_password_generated as false */
      try {
        await db.collection('users').doc(user.email).update({
          auto_password_generated: false
        });
      } catch(e) {}

      showMsg(msgEl, '✅ Password changed successfully!', 'success');
      document.getElementById('pwdCurrent').value = '';
      document.getElementById('pwdNew').value = '';
      document.getElementById('pwdConfirm').value = '';
      showToast('✅ Password updated!');
    } catch(err) {
      let errText = '❌ ';
      switch(err.code) {
        case 'auth/wrong-password': errText += 'Current password is incorrect.'; break;
        case 'auth/weak-password': errText += 'New password is too weak (min 6 chars).'; break;
        case 'auth/requires-recent-login': errText += 'Please log out and log back in before changing your password.'; break;
        default: errText += err.message;
      }
      showMsg(msgEl, errText, 'error');
    }

    if (btn) btn.disabled = false;
  };

  /* ══════════════════════════════════════
     LOGOUT
  ══════════════════════════════════════ */
  window.mdLogout = function() {
    auth.signOut().then(() => {
      window.location.href = '/member/login';
    });
  };

  /* ══════════════════════════════════════
     HELPERS
  ══════════════════════════════════════ */
  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function esc(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function formatDate(date) {
    try {
      return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch(e) { return '—'; }
  }

  function formatTimestamp(ts) {
    try {
      const d = ts.toDate ? ts.toDate() : new Date(ts);
      return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch(e) { return '—'; }
  }

  function showMsg(el, text, type) {
    if (!el) return;
    el.textContent = text;
    el.className = 'md-msg show ' + type;
  }

  function showToast(msg) {
    const t = document.getElementById('mdToast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 3500);
  }

  /* ══════════════════════════════════════
     SELF-BOOKING WIZARD HANDLERS
  ══════════════════════════════════════ */
  window.switchBookingSubTab = function(subTabId) {
    document.getElementById('btnToggleHolidays').classList.remove('active');
    document.getElementById('btnToggleFlights').classList.remove('active');
    document.getElementById('subPane_holidays').style.display = 'none';
    document.getElementById('subPane_flights').style.display = 'none';

    if (subTabId === 'holidays') {
      document.getElementById('btnToggleHolidays').classList.add('active');
      document.getElementById('subPane_holidays').style.display = 'block';
    } else {
      document.getElementById('btnToggleFlights').classList.add('active');
      document.getElementById('subPane_flights').style.display = 'block';
    }
  };

  window.switchFlightTripType = function(tripType) {
    document.getElementById('btnFlightOneWay').classList.remove('active');
    document.getElementById('btnFlightRoundTrip').classList.remove('active');
    document.getElementById('selfFlightReturnGroup').style.display = 'none';

    if (tripType === 'oneway') {
      document.getElementById('btnFlightOneWay').classList.add('active');
    } else {
      document.getElementById('btnFlightRoundTrip').classList.add('active');
      document.getElementById('selfFlightReturnGroup').style.display = 'block';
    }
  };

  let selectedServices = [];
  window.toggleAdditionalService = function(el, serviceName) {
    el.classList.toggle('active');
    if (el.classList.contains('active')) {
      if (!selectedServices.includes(serviceName)) {
        selectedServices.push(serviceName);
      }
    } else {
      selectedServices = selectedServices.filter(s => s !== serviceName);
    }
  };

  window.updateHolidayNights = function() {
    const checkinStr = document.getElementById('selfHolidayCheckin')?.value;
    const durationSelect = document.getElementById('selfHolidayDuration');
    const checkoutEl = document.getElementById('selfHolidayCheckout');
    const labelEl = document.getElementById('calcNightsLabel');
    const subEl = document.getElementById('calcNightsSub');
    const badgeEl = document.getElementById('calcNightsBadge');
    const submitBtn = document.getElementById('btnSelfHolidaySubmit');

    const duration = parseInt(durationSelect?.value) || 1;
    const daysCount = duration + 1;

    if (!checkinStr) {
      if (labelEl) labelEl.textContent = `Selected: ${duration}N / ${daysCount}D (${duration} Night Stay)`;
      if (subEl) subEl.textContent = 'Select check-in date to compute check-out date & entitlement deduction.';
      if (badgeEl) badgeEl.textContent = `${duration} Night${duration > 1 ? 's' : ''}`;
      if (checkoutEl) checkoutEl.value = '';
      return duration;
    }

    const checkin = new Date(checkinStr);
    const checkout = new Date(checkin);
    checkout.setDate(checkout.getDate() + duration);
    const checkoutStr = checkout.toISOString().split('T')[0];
    if (checkoutEl) checkoutEl.value = checkoutStr;

    if (!currentUserData) {
      if (labelEl) labelEl.textContent = `Total Stay: ${duration} Night${duration > 1 ? 's' : ''} (${duration}N / ${daysCount}D)`;
      if (badgeEl) badgeEl.textContent = `${duration} Night${duration > 1 ? 's' : ''}`;
      return duration;
    }

    const membership = calculateMembership(currentUserData);
    const availableNights = membership.remainingNights;

    if (labelEl) labelEl.textContent = `Total Stay: ${duration} Night${duration > 1 ? 's' : ''} (${duration}N / ${daysCount}D)`;
    if (badgeEl) badgeEl.textContent = `${duration} Night${duration > 1 ? 's' : ''}`;

    if (duration > availableNights) {
      if (subEl) {
        subEl.textContent = `⚠️ Insufficient stay nights. You have ${availableNights} nights available on your plan — but ${duration} nights requested.`;
        subEl.style.color = 'var(--red)';
      }
      if (submitBtn) submitBtn.disabled = true;
    } else {
      if (subEl) {
        const leftAfter = availableNights - duration;
        subEl.textContent = `Will deduct ${duration} stay night${duration > 1 ? 's' : ''} from your ${availableNights} available nights (${leftAfter} nights will remain).`;
        subEl.style.color = 'var(--green)';
      }
      if (submitBtn) submitBtn.disabled = false;
    }

    return duration;
  };

  window.handleSelfHolidaySubmit = async function() {
    if (!currentUserData) return;

    const holidayType = document.getElementById('selfHolidayType').value;
    const destination = document.getElementById('selfHolidayDest').value.trim();
    const adults = parseInt(document.getElementById('selfHolidayAdults').value) || 1;
    const children = parseInt(document.getElementById('selfHolidayChildren').value) || 0;
    const rooms = parseInt(document.getElementById('selfHolidayRooms').value) || 1;
    const checkinStr = document.getElementById('selfHolidayCheckin').value;
    const checkoutStr = document.getElementById('selfHolidayCheckout').value;
    const duration = parseInt(document.getElementById('selfHolidayDuration')?.value) || 1;
    const daysCount = duration + 1;
    const stayDurationText = `${duration}N / ${daysCount}D`;

    if (!destination) {
      showToast('⚠️ Please enter a destination city.');
      return;
    }
    if (!checkinStr || !checkoutStr) {
      showToast('⚠️ Please select a check-in date.');
      return;
    }

    const membership = calculateMembership(currentUserData);
    if (duration > membership.remainingNights) {
      showToast(`⚠️ Insufficient stay nights. You only have ${membership.remainingNights} nights available.`);
      return;
    }

    const btn = document.getElementById('btnSelfHolidaySubmit');
    btn.disabled = true;
    btn.textContent = 'Processing Booking Request...';

    try {
      const email = currentUserData.email;
      const db = firebase.firestore();

      // Create the booking document with pending status (Awaiting Reservation Approval)
      const bookingRef = db.collection('bookings').doc();
      const bookingData = {
        email: email,
        uid: currentUserData.uid || currentUserData.id || '',
        phone: currentUserData.phone || currentUserData.mobile || '',
        member_id: currentUserData.member_id || '—',
        name: currentUserData.name || '—',
        location: `${destination} (${holidayType.toUpperCase()})`,
        destination: destination,
        stay_duration: stayDurationText,
        nights_booked: duration,
        days_booked: duration,
        start_date: checkinStr,
        end_date: checkoutStr,
        adults: adults,
        children: children,
        rooms: rooms,
        services: selectedServices,
        type: 'self_booking',
        status: 'pending',
        admin_remarks: '',
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      };
      await bookingRef.set(bookingData);

      showToast('✅ Reservation request submitted! Awaiting Reservation Department approval.');

      // Dispatch Email to reservation@fairmontclub.com
      const servicesText = selectedServices.length > 0 ? selectedServices.join(', ') : 'None';
      const emailHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #1e293b; }
            .container { max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; }
            .header { background: #0f0f0f; padding: 24px; text-align: center; color: #fff; }
            .header h2 { margin: 0; font-family: Georgia, serif; color: #8e795e; }
            .content { padding: 32px; }
            .field-table { width: 100%; border-collapse: collapse; margin-top: 16px; }
            .field-table td { padding: 10px; border-bottom: 1px solid #f1f5f9; }
            .label { font-weight: bold; color: #475569; width: 40%; }
            .value { color: #0f172a; }
            .footer { background: #f8fafc; padding: 16px; text-align: center; font-size: 11px; color: #94a3b8; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2>New Stay / Holiday Self-Booking Request</h2>
              <p style="margin: 4px 0 0; font-size: 13px; color: #F0D78C;">Fairmont Club International Member Request</p>
            </div>
            <div class="content">
              <p>A member has submitted a holiday stay request directly from their portal:</p>
               <table class="field-table">
                 <tr><td class="label">Member Name</td><td class="value">${esc(currentUserData.name || '—')}</td></tr>
                 <tr><td class="label">Member ID</td><td class="value">${esc(currentUserData.member_id || '—')}</td></tr>
                 <tr><td class="label">Member Email</td><td class="value">${esc(email)}</td></tr>
                 <tr><td class="label">Destination</td><td class="value">${esc(destination)} (${holidayType.toUpperCase()})</td></tr>
                 <tr><td class="label">Stay Duration</td><td class="value"><strong>${stayDurationText} (${duration} Night Stay)</strong></td></tr>
                 <tr><td class="label">Check-in Date</td><td class="value">${esc(checkinStr)}</td></tr>
                 <tr><td class="label">Check-out Date</td><td class="value">${esc(checkoutStr)}</td></tr>
                 <tr><td class="label">Accommodation</td><td class="value">${adults} Adults, ${children} Children (${rooms} Room[s])</td></tr>
                 <tr><td class="label">Additional Services</td><td class="value">${esc(servicesText)}</td></tr>
               </table>
            </div>
            <div class="footer">
              <p>© 2026 Fairmont Club International. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `;

      try {
        await fetch('/api/crm/send-mail', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: 'reservation@fairmontclub.com',
            subject: `New Holiday Booking Request - ${currentUserData.name || 'Member'} (${currentUserData.member_id || 'No ID'})`,
            html: emailHtml
          })
        });
      } catch (mailErr) {
        console.warn('Booking email dispatch failed:', mailErr);
      }

      // Reset form
      document.getElementById('selfHolidayDest').value = '';
      document.getElementById('selfHolidayCheckin').value = '';
      document.getElementById('selfHolidayCheckout').value = '';
      document.getElementById('selfHolidayDuration').value = '1';
      document.getElementById('selfHolidayAdults').value = '1';
      document.getElementById('selfHolidayChildren').value = '0';
      document.getElementById('selfHolidayRooms').value = '1';
      selectedServices = [];
      document.querySelectorAll('.service-card.active').forEach(c => c.classList.remove('active'));
      updateHolidayNights();

      // Force manual reload of data
      const freshDoc = await db.collection('users').doc(email).get();
      if (freshDoc.exists) {
        currentUserData = { id: freshDoc.id, ...freshDoc.data() };
        renderDashboard(firebase.auth().currentUser, currentUserData);
      }

      // Switch to Stays history tab
      window.mdSwitchTab('trips');
    } catch (err) {
      console.error("Booking error:", err);
      showToast("❌ Booking failed: " + err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = 'Book My Holiday →';
    }
  };

  window.handleSelfFlightSubmit = async function() {
    if (!currentUserData) return;

    const from = document.getElementById('selfFlightFrom').value.trim();
    const to = document.getElementById('selfFlightTo').value.trim();
    const departure = document.getElementById('selfFlightDeparture').value;
    const tripType = document.getElementById('btnFlightRoundTrip').classList.contains('active') ? 'roundtrip' : 'oneway';
    const returnDate = tripType === 'roundtrip' ? document.getElementById('selfFlightReturn').value : '';
    const flightClass = document.getElementById('selfFlightClass').value;
    const pax = parseInt(document.getElementById('selfFlightPax').value) || 1;

    if (!from || !to) {
      showToast('⚠️ Please enter both origin and destination cities.');
      return;
    }
    if (!departure) {
      showToast('⚠️ Please select departure date.');
      return;
    }
    if (tripType === 'roundtrip' && !returnDate) {
      showToast('⚠️ Please select return date.');
      return;
    }

    const btn = document.getElementById('btnSelfFlightSubmit');
    btn.disabled = true;
    btn.textContent = 'Submitting Request...';

    try {
      const email = currentUserData.email;
      const db = firebase.firestore();

      // Create flight request stay document
      const bookingRef = db.collection('bookings').doc();
      const bookingData = {
        email: email,
        member_id: currentUserData.member_id || '—',
        name: currentUserData.name || '—',
        location: `Flight: ${from} to ${to} (${tripType.toUpperCase()})`,
        days_booked: 0,
        start_date: departure,
        end_date: returnDate || '—',
        flight_class: flightClass,
        pax: pax,
        type: 'flight_booking',
        status: 'requested',
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      };
      await bookingRef.set(bookingData);

      showToast('✅ Flight request submitted successfully!');

      // Dispatch Email to concierge@fairmontclub.com
      const emailHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #1e293b; }
            .container { max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; }
            .header { background: #0f0f0f; padding: 24px; text-align: center; color: #fff; }
            .header h2 { margin: 0; font-family: Georgia, serif; color: #8e795e; }
            .content { padding: 32px; }
            .field-table { width: 100%; border-collapse: collapse; margin-top: 16px; }
            .field-table td { padding: 10px; border-bottom: 1px solid #f1f5f9; }
            .label { font-weight: bold; color: #475569; width: 40%; }
            .value { color: #0f172a; }
            .footer { background: #f8fafc; padding: 16px; text-align: center; font-size: 11px; color: #94a3b8; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2>New Flight Booking Request</h2>
              <p style="margin: 4px 0 0; font-size: 13px; color: #F0D78C;">Fairmont Club International Member Request</p>
            </div>
            <div class="content">
              <p>A member has submitted a flight booking request from their portal. Stays package days were not deducted.</p>
               <table class="field-table">
                 <tr><td class="label">Member Name</td><td class="value">${esc(currentUserData.name || '—')}</td></tr>
                 <tr><td class="label">Member ID</td><td class="value">${esc(currentUserData.member_id || '—')}</td></tr>
                 <tr><td class="label">Member Email</td><td class="value">${esc(email)}</td></tr>
                 <tr><td class="label">Flight Detail</td><td class="value">${esc(from)} to ${esc(to)} (${tripType.toUpperCase()})</td></tr>
                 <tr><td class="label">Departure Date</td><td class="value">${esc(departure)}</td></tr>
                 <tr><td class="label">Return Date</td><td class="value">${esc(returnDate || '—')}</td></tr>
                 <tr><td class="label">Travel Class</td><td class="value">${esc(flightClass.replace('_', ' ').toUpperCase())}</td></tr>
                 <tr><td class="label">Passengers (Pax)</td><td class="value">${pax} Person[s]</td></tr>
               </table>
            </div>
            <div class="footer">
              <p>© 2026 Fairmont Club International. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `;

      try {
        await fetch('/api/crm/send-mail', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: 'reservation@fairmontclub.com',
            subject: `New Flight Booking Request - ${currentUserData.name || 'Member'} (${currentUserData.member_id || 'No ID'})`,
            html: emailHtml
          })
        });
      } catch (mailErr) {
        console.warn('Flight email dispatch failed:', mailErr);
      }

      // Reset form
      document.getElementById('selfFlightFrom').value = '';
      document.getElementById('selfFlightTo').value = '';
      document.getElementById('selfFlightDeparture').value = '';
      document.getElementById('selfFlightReturn').value = '';
      document.getElementById('selfFlightPax').value = '1';
      switchFlightTripType('oneway');

      // Refresh Dashboard data and Switch to Trips history tab
      const freshDoc = await db.collection('users').doc(email).get();
      if (freshDoc.exists) {
        currentUserData = { id: freshDoc.id, ...freshDoc.data() };
        renderDashboard(firebase.auth().currentUser, currentUserData);
      }
      window.mdSwitchTab('trips');
    } catch (err) {
      console.error("Flight request error:", err);
      showToast("❌ Flight request failed: " + err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = 'Search & Request Flights →';
    }
  };

})();

/* ══════════════════════════════════════════════════════════════
   PWA CUSTOM INSTALL BANNER LOGIC (MEMBER PORTAL)
   ══════════════════════════════════════════════════════════════ */
(function() {
  let deferredPrompt = null;

  // CSS styles for dynamic PWA banner
  const pwaStyles = `
    .pwa-install-banner {
      position: fixed;
      bottom: 20px;
      left: 20px;
      right: 20px;
      background: #0f0f0f;
      border: 2px solid #8e795e;
      border-radius: 16px;
      padding: 16px;
      box-shadow: 0 12px 36px rgba(0,0,0,0.25);
      display: none; /* Shown dynamically */
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      z-index: 9999;
      font-family: 'Nunito', sans-serif;
      color: #FFFFFF;
      animation: pwaSlideUp 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    }
    @keyframes pwaSlideUp {
      from { transform: translateY(120%); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
    .pwa-banner-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .pwa-banner-icon {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      border: 2px solid #8e795e;
      object-fit: cover;
    }
    .pwa-banner-text h4 {
      margin: 0 0 3px 0;
      font-size: 0.95rem;
      font-weight: 700;
      color: #8e795e;
    }
    .pwa-banner-text p {
      margin: 0;
      font-size: 0.78rem;
      color: rgba(255,255,255,0.8);
      line-height: 1.3;
    }
    .pwa-banner-right {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .pwa-install-action-btn {
      background: #8e795e;
      color: #0f0f0f;
      border: none;
      border-radius: 40px;
      padding: 10px 20px;
      font-size: 0.8rem;
      font-weight: 800;
      text-transform: uppercase;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.2s;
    }
    .pwa-install-action-btn:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(212,175,55,0.4);
    }
    .pwa-banner-close {
      background: transparent;
      color: rgba(255,255,255,0.6);
      border: none;
      font-size: 1.4rem;
      cursor: pointer;
      line-height: 1;
      padding: 4px;
      transition: color 0.2s;
    }
    .pwa-banner-close:hover {
      color: #FFFFFF;
    }
    @media (max-width: 480px) {
      .pwa-install-banner {
        flex-direction: column;
        align-items: stretch;
        gap: 12px;
        padding: 14px;
      }
      .pwa-banner-right {
        justify-content: flex-end;
      }
      .pwa-install-action-btn {
        width: 100%;
        text-align: center;
      }
    }
  `;

  // Inject CSS styles
  const styleSheet = document.createElement("style");
  styleSheet.innerText = pwaStyles;
  document.head.appendChild(styleSheet);

  // Create Banner HTML dynamically
  function createPwaBanner() {
    if (document.getElementById('pwaInstallBanner')) return;

    const banner = document.createElement('div');
    banner.id = 'pwaInstallBanner';
    banner.className = 'pwa-install-banner';
    banner.innerHTML = `
      <div class="pwa-banner-left">
        <img src="/crm/favicon.png" class="pwa-banner-icon" alt="Fairmont Club App Logo">
        <div class="pwa-banner-text">
          <h4>Fairmont Club International App</h4>
          <p>Install our app for offline support & faster stay booking.</p>
        </div>
      </div>
      <div class="pwa-banner-right">
        <button class="pwa-install-action-btn" onclick="triggerPwaInstall()">Install App</button>
        <button class="pwa-banner-close" onclick="dismissPwaBanner()">×</button>
      </div>
    `;
    document.body.appendChild(banner);
  }

  // Function to dismiss PWA banner
  window.dismissPwaBanner = function() {
    const banner = document.getElementById('pwaInstallBanner');
    if (banner) {
      banner.style.display = 'none';
      localStorage.setItem('pwa_dismissed', 'true');
    }
  };

  // Listen for install prompt
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;

    // Show banner if not dismissed before
    if (!localStorage.getItem('pwa_dismissed')) {
      createPwaBanner();
      const banner = document.getElementById('pwaInstallBanner');
      if (banner) {
        banner.style.display = 'flex';
      }
    }
  });

  // Trigger install prompt
  window.triggerPwaInstall = function() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then((choiceResult) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('User accepted the PWA install');
      }
      deferredPrompt = null;
      const banner = document.getElementById('pwaInstallBanner');
      if (banner) banner.style.display = 'none';
    });
  };

  /* ══════════════════════════════════════
     MEMBER VOUCHER VIEWER (Screenshot 1)
  ══════════════════════════════════════ */
  window.viewMemberVoucher = function(bookingId, idx) {
    let b = null;
    if (window.userBookings) {
      b = window.userBookings.find(x => x.id === bookingId) || window.userBookings[idx];
    }
    if (!b) {
      showToast('⚠️ Booking details not found.');
      return;
    }

    const vd = b.voucher_data || {};
    const bookingIdCode = b.reservation_no || b.voucher_no || vd.bookingId || ('OHB-' + (b.id ? b.id.slice(0, 10).toUpperCase() : '90508EE065694'));
    const confirmedBy = vd.confirmedBy || 'DIRECT';
    let bookingDate = '—';
    if (b.createdAt) {
      const cd = b.createdAt.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
      bookingDate = cd.toISOString().replace('T', ' ').slice(0, 19);
    } else {
      bookingDate = new Date().toISOString().replace('T', ' ').slice(0, 19);
    }

    const guestName = (vd.guestName || b.name || currentUserData?.name || '—').toUpperCase();
    const membershipId = (vd.membershipId || b.member_id || currentUserData?.member_id || '—').toUpperCase();
    const email = vd.memberEmail || b.email || currentUserData?.email || '—';
    const mobile = vd.mobile || b.phone || b.mobile || currentUserData?.phone || '—';
    const destination = vd.destination || b.location || '—';
    const propertyName = vd.propertyName || b.hotel_name || b.resort_name || `${destination} Partner Resort & Spa`;
    const location = vd.location || b.address || `${destination}, India`;
    const contactNo = vd.contactNo || '+91 97739 82236 / +91 97739 82237';
    const rooms = vd.rooms || b.rooms || '1';
    const roomType = vd.roomType || b.room_type || 'Deluxe Room, King Bed';
    const includes = vd.includes || b.includes || 'Na';
    const adults = vd.adults || b.adults || '2';
    const children = String(vd.children !== undefined ? vd.children : (b.children || '00')).padStart(2, '0');
    const checkin = b.start_date || vd.checkin || '—';
    const checkout = b.end_date || vd.checkout || '—';

    const voucherHtml = `
      <div id="memberPrintableVoucher" style="background:#ffffff; color:#000000; font-family:'Outfit', Arial, sans-serif; max-width:780px; margin:0 auto; padding:32px 36px; border:1px solid #E2E8F0; border-radius:8px; position:relative; box-sizing:border-box;">
        <!-- Header -->
        <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:16px;">
          <div style="flex:1; text-align:center; padding-left:80px;">
            <h2 style="font-size:1.45rem; font-weight:800; color:#000000; margin:0; text-transform:none; letter-spacing:0.3px;">Booking Confirmation</h2>
          </div>
          <div style="text-align:right;">
            <img src="${window.FAIRMONT_LOGO_DATA || '/crm/logo-dark.png'}" alt="Fairmont Club International" style="height:52px; max-width:160px; object-fit:contain; display:inline-block;" onerror="this.src='/crm/logo-dark.png'">
          </div>
        </div>

        <!-- Booking Meta -->
        <div style="font-size:0.82rem; font-weight:700; color:#000000; line-height:1.7; margin-bottom:10px;">
          <div>BOOKING ID: <span style="font-weight:700;">${esc(bookingIdCode)}</span></div>
          <div>CONFIRMED BY: <span style="font-weight:700;">${esc(confirmedBy)}</span></div>
          <div>DATE: <span style="font-weight:700;">${esc(bookingDate)}</span></div>
        </div>

        <div style="border-top:1.5px solid #222222; margin:12px 0;"></div>

        <!-- Details Grid -->
        <table style="width:100%; border-collapse:collapse; font-size:0.83rem; line-height:1.65; color:#000000;">
          <tbody>
            <tr><td style="width:200px; font-weight:800; padding:2px 0;">GUEST NAME :</td><td style="font-weight:700;">${esc(guestName)}</td></tr>
            <tr><td style="font-weight:800; padding:2px 0;">MEMBERSHIP ID :</td><td style="font-weight:700;">${esc(membershipId)}</td></tr>
            <tr><td style="font-weight:800; padding:2px 0;">MEMBER EMAIL ID :</td><td style="font-weight:700;">${esc(email)}</td></tr>
            <tr><td style="font-weight:800; padding:2px 0;">MOBILE NUMBER :</td><td style="font-weight:700;">${esc(mobile)}</td></tr>
            <tr><td style="font-weight:800; padding:2px 0;">DESTINATION :</td><td style="font-weight:700;">${esc(destination)}</td></tr>
            <tr><td style="font-weight:800; padding:2px 0;">PROPERTY NAME :</td><td style="font-weight:700;">${esc(propertyName)}</td></tr>
            <tr><td style="font-weight:800; padding:2px 0; vertical-align:top;">LOCATION :</td><td style="font-weight:600; line-height:1.4;">${esc(location)}</td></tr>
            <tr><td style="font-weight:800; padding:2px 0;">CONTACT NO. :</td><td style="font-weight:700;">${esc(contactNo)}</td></tr>
            <tr><td style="font-weight:800; padding:2px 0;">NO. OF ROOMS :</td><td style="font-weight:700;">${esc(rooms)}</td></tr>
            <tr><td style="font-weight:800; padding:2px 0;">ROOM TYPE :</td><td style="font-weight:700;">${esc(roomType)}</td></tr>
            <tr><td style="font-weight:800; padding:2px 0;">INCLUDES :</td><td style="font-weight:700;">${esc(includes)}</td></tr>
            <tr><td style="font-weight:800; padding:2px 0;">NO. OF ADULTS :</td><td style="font-weight:700;">${esc(adults)}</td></tr>
            <tr><td style="font-weight:800; padding:2px 0;">NO. OF CHILD :</td><td style="font-weight:700;">${esc(children)}</td></tr>
            <tr><td style="font-weight:800; padding:2px 0;">CHECK IN :</td><td style="font-weight:700;">${esc(checkin)}</td></tr>
            <tr><td style="font-weight:800; padding:2px 0;">CHECK OUT :</td><td style="font-weight:700;">${esc(checkout)}</td></tr>
          </tbody>
        </table>

        <div style="border-top:1.5px solid #222222; margin:14px 0;"></div>

        <!-- Policies & Terms -->
        <div style="font-size:0.75rem; color:#111111; line-height:1.45;">
          <div style="font-weight:800; margin-bottom:4px;">TERMS AND CONDITIONS :</div>
          <div style="margin-bottom:10px;">Complementary stay for child below 6 years (without extra bed).</div>

          <div style="font-weight:800; margin-bottom:4px;">Reservation & Cancellation Policies:</div>
          <div style="margin-bottom:2px;">i) Reservation can be done via email but the confirmation will be given only after receiving payment in advance.</div>
          <div style="margin-bottom:2px;">ii) Confirmation of rooms will be subject to availability at the time of receipt of payment.</div>
          <div style="margin-bottom:2px;">iii) Check-in time - 02:00 PM & Check-out time - 11:00 AM.</div>
          <div style="margin-bottom:2px;">iv) Note: The booking can't be cancelled or altered once confirmed.</div>
          <div style="margin-bottom:2px;">v) The Resort reserves the right to reject any bookings received from non-approved distribution channels.</div>
          <div style="margin-bottom:10px;">vi) No refund will be made if the cancellation is not received at least 15 days before the date of reservation.</div>

          <div style="font-weight:800; margin-bottom:4px;">Notes:</div>
          <div style="margin-bottom:2px;">* If the booking is cancelled due to force majeure (such as acts of God, war, government regulation, disasters, or civil disorder), the guest can re-book within six months as per resort availability.</div>
          <div style="margin-bottom:12px;">* No refund will be made and no claims will be entertained for 'NO SHOW' or un-availed facilities.</div>

          <div style="margin-top:12px; font-weight:700;">
            Thanks and Regards,<br>
            <span style="font-size:0.8rem; color:#000;">Fairmont Club Internationals International</span>
          </div>
        </div>
      </div>
    `;

    const container = document.getElementById('mdVoucherPrintContainer');
    if (container) container.innerHTML = voucherHtml;
    const modal = document.getElementById('mdVoucherModal');
    if (modal) modal.style.display = 'flex';
  };

  window.closeMemberVoucherModal = function() {
    const modal = document.getElementById('mdVoucherModal');
    if (modal) modal.style.display = 'none';
  };

  window.printMemberVoucherPdf = function() {
    const card = document.getElementById('memberPrintableVoucher');
    if (!card) return;
    const origin = window.location.origin || '';
    const win = window.open('', '_blank');
    win.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <base href="${origin}/">
        <title>Fairmont Club International Booking Confirmation</title>
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800&display=swap" rel="stylesheet">
        <style>
          body { margin: 20px; font-family: 'Outfit', sans-serif; background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          @media print {
            body { margin: 0; }
            @page { margin: 10mm; size: A4 portrait; }
          }
        </style>
      </head>
      <body>
        ${card.outerHTML}
        <script>
          setTimeout(() => { window.print(); window.close(); }, 600);
        <\/script>
      </body>
      </html>
    `);
    win.document.close();
  };



  function escapeHtml(str) {
    const d = document.createElement('div');
    d.textContent = str || '';
    return d.innerHTML;
  }

  /* ══════════════════════════════════════
     EMPLOYEE LEAVE REQUEST
  ══════════════════════════════════════ */
  window.calculateMemLeaveDays = function() {
    const fromVal = document.getElementById('memLeaveFrom')?.value;
    const toVal = document.getElementById('memLeaveTo')?.value;
    const badge = document.getElementById('memLeaveDaysBadge');
    const text = document.getElementById('memLeaveDaysText');
    if (!fromVal || !toVal) {
      if (badge) badge.style.display = 'none';
      return 0;
    }
    const from = new Date(fromVal);
    const to = new Date(toVal);
    if (to < from) {
      if (badge) {
        badge.style.display = 'flex';
        badge.style.background = '#FEF2F2';
        badge.style.borderColor = '#FCA5A5';
        badge.style.color = '#DC2626';
        text.textContent = '⚠️ To Date cannot be earlier than From Date!';
      }
      return 0;
    }
    const diffTime = Math.abs(to - from);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    if (badge) {
      badge.style.display = 'flex';
      badge.style.background = '#F0FDF4';
      badge.style.borderColor = '#86EFAC';
      badge.style.color = '#15803D';
      text.textContent = `Total Leave Duration: ${diffDays} Day${diffDays > 1 ? 's' : ''} (${fromVal} to ${toVal})`;
    }
    return diffDays;
  };

  window.handleMemLeaveSubmit = async function(e) {
    if (e) e.preventDefault();
    const name = document.getElementById('memLeaveName')?.value.trim();
    const empId = document.getElementById('memLeaveEmpId')?.value.trim().toUpperCase();
    const dept = document.getElementById('memLeaveDept')?.value.trim() || 'Staff';
    const phone = document.getElementById('memLeavePhone')?.value.trim();
    const leaveType = document.getElementById('memLeaveType')?.value;
    const fromDate = document.getElementById('memLeaveFrom')?.value;
    const toDate = document.getElementById('memLeaveTo')?.value;
    const reason = document.getElementById('memLeaveReason')?.value.trim();
    const msgEl = document.getElementById('memLeaveSubmitMsg');
    const btn = document.getElementById('btnMemSubmitLeave');

    if (!name || !empId || !phone || !fromDate || !toDate || !reason) {
      if (msgEl) {
        msgEl.style.display = 'block';
        msgEl.style.background = '#FEF2F2';
        msgEl.style.border = '1px solid #FCA5A5';
        msgEl.style.color = '#DC2626';
        msgEl.textContent = '⚠️ Please fill all required fields.';
      }
      return;
    }

    const days = window.calculateMemLeaveDays();
    if (days <= 0) {
      if (msgEl) {
        msgEl.style.display = 'block';
        msgEl.style.background = '#FEF2F2';
        msgEl.style.border = '1px solid #FCA5A5';
        msgEl.style.color = '#DC2626';
        msgEl.textContent = '⚠️ Invalid date range. "To Date" must be on or after "From Date".';
      }
      return;
    }

    if (btn) {
      btn.disabled = true;
      btn.innerHTML = 'Submitting to HR...';
    }

    const submissionDate = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; background:#f4f6f8; margin:0; padding:20px; color:#222; }
          .card { max-width:600px; margin:0 auto; background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 4px 16px rgba(0,0,0,0.08); border-top:6px solid #8e795e; }
          .hdr { background:#0f0f0f; color:#ffffff; padding:24px 28px; }
          .hdr h1 { margin:0 0 6px; font-size:20px; color:#8e795e; }
          .hdr p { margin:0; font-size:13px; color:#E2E8F0; }
          .cnt { padding:28px; }
          .row { display:flex; justify-content:space-between; padding:10px 0; border-bottom:1px solid #f0f0f0; font-size:14px; }
          .lbl { font-weight:700; color:#475569; width:38%; }
          .val { font-weight:600; color:#0f0f0f; width:62%; }
          .box { background:#F8FAFC; border:1px solid #E2E8F0; border-radius:8px; padding:14px; margin-top:16px; font-size:14px; line-height:1.5; color:#334155; }
          .ftr { background:#F1F5F9; padding:14px 28px; text-align:center; font-size:12px; color:#64748B; }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="hdr">
            <h1>🏖️ Employee Leave Application</h1>
            <p>Fairmont Club International • HR Department Portal</p>
          </div>
          <div class="cnt">
            <div class="row"><div class="lbl">Employee Name:</div><div class="val">${escapeHtml(name)}</div></div>
            <div class="row"><div class="lbl">Employee ID:</div><div class="val"><strong style="color:#0F492C">${escapeHtml(empId)}</strong></div></div>
            <div class="row"><div class="lbl">Department / Team:</div><div class="val">${escapeHtml(dept)}</div></div>
            <div class="row"><div class="lbl">Emergency Phone:</div><div class="val">${escapeHtml(phone)}</div></div>
            <div class="row"><div class="lbl">Leave Type:</div><div class="val"><span style="background:#FEF3C7;color:#92400E;padding:3px 8px;border-radius:4px;font-weight:700;">${escapeHtml(leaveType)}</span></div></div>
            <div class="row"><div class="lbl">Duration:</div><div class="val"><strong>${escapeHtml(fromDate)}</strong> to <strong>${escapeHtml(toDate)}</strong> (${days} Day${days > 1 ? 's' : ''})</div></div>
            <div class="row"><div class="lbl">Submitted At:</div><div class="val">${escapeHtml(submissionDate)}</div></div>
            
            <div style="margin-top:18px;">
              <strong style="color:#0f0f0f;font-size:13px;text-transform:uppercase;letter-spacing:0.5px;">Reason for Leave:</strong>
              <div class="box">${escapeHtml(reason).replace(/\n/g, '<br>')}</div>
            </div>
          </div>
          <div class="ftr">
            Sent automatically via Fairmont Club International Portal to HR (hr@fairmontclub.com).
          </div>
        </div>
      </body>
      </html>
    `;

    let mailSent = false;
    try {
      const res = await fetch('/api/crm/send-mail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: 'hr@fairmontclub.com',
          subject: `Leave Application: ${name} (${empId}) - ${leaveType} [${fromDate} to ${toDate}]`,
          html: emailHtml
        })
      });
      const json = await res.json().catch(() => null);
      if (res.ok && (!json || json.status === 'success' || json.success)) {
        mailSent = true;
      }
    } catch (mErr) {
      console.warn('/api/crm/send-mail notice:', mErr);
    }

    try {
      const db = firebase.firestore();
      await db.collection('leave_requests').add({
        employeeName: name,
        employeeId: empId,
        department: dept,
        phone: phone,
        leaveType: leaveType,
        fromDate: fromDate,
        toDate: toDate,
        totalDays: days,
        reason: reason,
        emailSent: mailSent,
        status: 'Pending',
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        source: 'member-dashboard'
      });
    } catch (fsErr) {
      console.warn('Firestore write warning:', fsErr);
    }

    if (btn) {
      btn.disabled = false;
      btn.innerHTML = '✈️ Submit Leave Request to HR';
    }

    showToast('✅ Leave request submitted successfully to HR (hr@fairmontclub.com)!');
    if (msgEl) {
      msgEl.style.display = 'block';
      msgEl.style.background = '#F0FDF4';
      msgEl.style.border = '1.5px solid #86EFAC';
      msgEl.style.color = '#15803D';
      msgEl.innerHTML = `✅ <strong>Leave application submitted successfully!</strong> An email notification has been dispatched to <strong>hr@fairmontclub.com</strong>.`;
    }

    document.getElementById('memLeaveReason').value = '';
    document.getElementById('memLeaveFrom').value = '';
    document.getElementById('memLeaveTo').value = '';
    const badge = document.getElementById('memLeaveDaysBadge');
    if (badge) badge.style.display = 'none';

    window.loadMemberRecentLeaves();
  };

  /* ══════════════════════════════════════
     LOAD MEMBER RECENT LEAVE APPLICATIONS
  ══════════════════════════════════════ */
  window.loadMemberRecentLeaves = async function() {
    const container = document.getElementById('memLeaveRecentList');
    if (!container) return;

    const user = window.currentUserData || {};
    const empId = document.getElementById('memLeaveEmpId')?.value.trim().toUpperCase() || user.member_id || user.phone || '';

    try {
      const db = firebase.firestore();
      const snap = await db.collection('leave_requests').orderBy('createdAt', 'desc').limit(30).get();

      if (snap.empty) {
        container.innerHTML = '<div style="color:#64748B;font-size:0.84rem;text-align:center;padding:20px 0;">No leave applications found.</div>';
        return;
      }

      const records = [];
      snap.forEach(doc => {
        const d = doc.data();
        if (!empId || (d.employeeId && d.employeeId.toUpperCase() === empId) || (user.name && d.employeeName === user.name) || (user.phone && d.phone === user.phone)) {
          records.push({ id: doc.id, ...d });
        }
      });

      if (records.length === 0) {
        container.innerHTML = '<div style="color:#64748B;font-size:0.84rem;text-align:center;padding:20px 0;">No leave applications submitted under your employee ID / profile yet.</div>';
        return;
      }

      const rows = records.map(r => {
        const isApproved = r.status === 'Approved';
        const isRejected = r.status === 'Rejected';
        const stBg = isApproved ? '#DCFCE7' : (isRejected ? '#FEE2E2' : '#FEF3C7');
        const stBorder = isApproved ? '#86EFAC' : (isRejected ? '#FCA5A5' : '#FDE68A');
        const stColor = isApproved ? '#15803D' : (isRejected ? '#DC2626' : '#B45309');
        const stIcon = isApproved ? '✓' : (isRejected ? '✕' : '⏳');
        const stText = isApproved ? 'Approved' : (isRejected ? 'Rejected' : 'Pending HR Review');

        let createdStr = '—';
        if (r.createdAt) {
          try {
            const d = r.createdAt.toDate ? r.createdAt.toDate() : new Date(r.createdAt);
            createdStr = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
          } catch(e){}
        }

        return `
          <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:14px 16px;margin-bottom:12px;">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
              <div>
                <strong style="color:#0f0f0f;font-size:0.92rem;">${escapeHtml(r.leaveType || 'Leave')}</strong>
                <span style="font-size:0.75rem;color:#64748B;margin-left:6px;">Applied: ${createdStr}</span>
              </div>
              <span style="display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:16px;background:${stBg};border:1px solid ${stBorder};color:${stColor};font-size:0.75rem;font-weight:700;">
                <span>${stIcon}</span> ${stText}
              </span>
            </div>
            <div style="font-size:0.84rem;color:#1E293B;margin-bottom:6px;">
              📅 <strong>${escapeHtml(r.fromDate)}</strong> to <strong>${escapeHtml(r.toDate)}</strong> (${r.totalDays || 1} Days)
            </div>
            <div style="font-size:0.8rem;color:#475569;background:#FFFFFF;border-left:3px solid #0F492C;padding:6px 10px;border-radius:0 4px 4px 0;">
              <strong>Reason:</strong> ${escapeHtml(r.reason || '—')}
            </div>
            ${r.reviewedBy ? `
              <div style="margin-top:8px;font-size:0.76rem;color:#64748B;background:#F1F5F9;padding:6px 10px;border-radius:6px;">
                👤 Reviewed by <strong>${escapeHtml(r.reviewedBy)}</strong> ${r.reviewNotes ? `• <em>Remarks: "${escapeHtml(r.reviewNotes)}"</em>` : ''}
              </div>
            ` : ''}
          </div>
        `;
      }).join('');

      container.innerHTML = `<div style="display:flex;flex-direction:column;">${rows}</div>`;
    } catch(err) {
      console.warn('loadMemberRecentLeaves error:', err);
      container.innerHTML = '<div style="color:#DC2626;font-size:0.8rem;text-align:center;padding:12px;">Failed to load leave records.</div>';
    }
  };
})();

