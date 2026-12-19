/* ═══════════════════════════════════════════════════════════════
   FAIRMONT CLUB INTERNATIONAL — OTP Service
   Handles OTP generation, Firestore storage, verification,
   and email delivery via EmailJS.
   ═══════════════════════════════════════════════════════════════ */

const OTPService = (() => {
  /* ── CONFIG ── */
  const OTP_LENGTH      = 6;
  const OTP_EXPIRY_MIN  = 5;
  const MAX_ATTEMPTS    = 5;
  const COLLECTION      = 'otp_tokens';

  /* EmailJS config — replace with real values when ready */
  const EMAILJS_PUBLIC_KEY  = (window.FAIRMONT_CRM_CONFIG && window.FAIRMONT_CRM_CONFIG.emailjs && window.FAIRMONT_CRM_CONFIG.emailjs.publicKey) || '';
  const EMAILJS_SERVICE_ID  = (window.FAIRMONT_CRM_CONFIG && window.FAIRMONT_CRM_CONFIG.emailjs && window.FAIRMONT_CRM_CONFIG.emailjs.serviceId) || '';
  const EMAILJS_TEMPLATE_ID = (window.FAIRMONT_CRM_CONFIG && window.FAIRMONT_CRM_CONFIG.emailjs && window.FAIRMONT_CRM_CONFIG.emailjs.templateId) || '';

  /* ── Generate a random N-digit OTP ── */
  function generate() {
    let otp = '';
    for (let i = 0; i < OTP_LENGTH; i++) {
      otp += Math.floor(Math.random() * 10).toString();
    }
    return otp;
  }

  /* ── Send OTP to user email ── */
  async function sendOTP(email) {
    if (!email || !email.includes('@')) {
      throw new Error('Please enter a valid email address.');
    }

    const isDemo = Boolean(window.FAIRMONT_CRM_CONFIG && window.FAIRMONT_CRM_CONFIG.isDemoMode);
    if (!isDemo) {
      const res = await fetch('/api/crm/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send', email: email.trim().toLowerCase() })
      });
      const data = await res.json();
      if (!res.ok || data.status !== 'success') {
        throw new Error(data.message || 'Failed to send OTP.');
      }
      return { success: true, expiresIn: data.expiresIn || OTP_EXPIRY_MIN };
    }

    /* Check if user exists in Firebase Auth */
    const db = firebase.firestore();

    /* Check user exists in Firestore */
    const userSnap = await db.collection('users').doc(email).get();
    if (!userSnap.exists) {
      throw new Error('No account found with this email. Please register first.');
    }

    /* Rate limit: check if OTP was sent recently (< 60s ago) */
    const existingSnap = await db.collection(COLLECTION).doc(email).get();
    if (existingSnap.exists) {
      const data = existingSnap.data();
      const createdAt = data.createdAt?.toDate();
      if (createdAt && (Date.now() - createdAt.getTime()) < 60000) {
        throw new Error('OTP already sent. Please wait 60 seconds before requesting again.');
      }
    }

    const code = generate();
    const now  = new Date();
    const exp  = new Date(now.getTime() + OTP_EXPIRY_MIN * 60 * 1000);

    /* Store OTP in Firestore */
    await db.collection(COLLECTION).doc(email).set({
      code:      code,
      createdAt: firebase.firestore.Timestamp.fromDate(now),
      expiresAt: firebase.firestore.Timestamp.fromDate(exp),
      verified:  false,
      attempts:  0,
      email:     email
    });

    /* Try to send via EmailJS, fall back to console */
    try {
      if (typeof emailjs !== 'undefined' && EMAILJS_PUBLIC_KEY) {
        await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
          to_email:   email,
          to_name:    userSnap.data().name || 'Valued Customer',
          otp_code:   code,
          expiry_min: OTP_EXPIRY_MIN
        }, EMAILJS_PUBLIC_KEY);
        console.log('[OTP] Email sent via EmailJS');
      } else {
        const res = await fetch('/api/crm/send-mail', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: email,
            subject: 'Fairmont Club International — Your Verification OTP',
            html: `<div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:28px;background:#ffffff;border:1px solid #e5e2dc;"><h2 style="margin:0 0 12px;color:#0f0f0f;letter-spacing:0.06em;text-transform:uppercase;">Fairmont Club International</h2><p style="color:#555;font-size:14px;">Use the verification code below to reset your password. Valid for ${OTP_EXPIRY_MIN} minutes:</p><div style="margin:20px 0;padding:16px;background:#0f0f0f;color:#d4bc9c;font-size:26px;font-weight:700;letter-spacing:0.3em;text-align:center;">${code}</div><p style="color:#888;font-size:12px;">If you did not request this code, please ignore this email.</p></div>`
          })
        });
        if (!res.ok) {
          console.log(`[OTP] Delivery queued for ${email}; verify SMTP settings.`);
        }
      }
    } catch (emailErr) {
      console.warn('[OTP] Email send failed, OTP stored in Firestore:', emailErr);
      console.log(`%c[OTP] Code for ${email}: ${code}`, 'color:#4DC87E;font-size:14px;font-weight:bold;');
    }

    return { success: true, expiresIn: OTP_EXPIRY_MIN };
  }

  /* ── Verify OTP code ── */
  async function verifyOTP(email, inputCode) {
    if (!email || !inputCode) {
      throw new Error('Email and OTP code are required.');
    }

    const isDemo = Boolean(window.FAIRMONT_CRM_CONFIG && window.FAIRMONT_CRM_CONFIG.isDemoMode);
    if (!isDemo) {
      const res = await fetch('/api/crm/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'verify',
          email: email.trim().toLowerCase(),
          code: inputCode.trim()
        })
      });
      const data = await res.json();
      if (!res.ok || data.status !== 'success') {
        throw new Error(data.message || 'OTP verification failed.');
      }
      return { success: true };
    }

    const db   = firebase.firestore();
    const ref  = db.collection(COLLECTION).doc(email);
    const snap = await ref.get();

    if (!snap.exists) {
      throw new Error('No OTP found. Please request a new one.');
    }

    const data = snap.data();

    /* Check if already verified */
    if (data.verified) {
      throw new Error('This OTP has already been used. Please request a new one.');
    }

    /* Check max attempts */
    if (data.attempts >= MAX_ATTEMPTS) {
      await ref.delete();
      throw new Error('Too many incorrect attempts. Please request a new OTP.');
    }

    /* Check expiration */
    const expiresAt = data.expiresAt?.toDate();
    if (!expiresAt || Date.now() > expiresAt.getTime()) {
      await ref.delete();
      throw new Error('OTP has expired. Please request a new one.');
    }

    /* Check code match */
    if (data.code !== inputCode.trim()) {
      await ref.update({
        attempts: firebase.firestore.FieldValue.increment(1)
      });
      const remaining = MAX_ATTEMPTS - (data.attempts + 1);
      throw new Error(`Incorrect OTP. ${remaining} attempt${remaining !== 1 ? 's' : ''} remaining.`);
    }

    /* Mark as verified */
    await ref.update({ verified: true });
    return { success: true };
  }

  /* ── Reset password after OTP verification ── */
  async function resetPassword(email, newPassword) {
    if (!newPassword || newPassword.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }

    const db   = firebase.firestore();
    const ref  = db.collection(COLLECTION).doc(email);
    const snap = await ref.get();

    /* Ensure OTP was verified */
    if (!snap.exists || !snap.data().verified) {
      throw new Error('Please verify your OTP first.');
    }

    /* Use Firebase Auth password reset email as the actual reset mechanism,
       since client-side SDK cannot directly set another user's password.
       The OTP serves as our own verification layer before triggering Firebase's reset. */
    try {
      await firebase.auth().sendPasswordResetEmail(email);
    } catch (err) {
      throw new Error('Failed to send reset email. Please try again.');
    }

    /* Clean up OTP token */
    await ref.delete();

    return { success: true };
  }

  /* ── Public API ── */
  return {
    sendOTP,
    verifyOTP,
    resetPassword
  };
})();
