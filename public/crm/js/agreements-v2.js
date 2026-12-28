/* ═══════════════════════════════════════════════════════════════
   FAIRMONT CLUB INTERNATIONAL — Agreements Module Controller
   ═══════════════════════════════════════════════════════════════ */

// Global State
let allAgreements = [];
let customerSigPad = null;
let nomineeSigPad = null;
let currentCameraStream = null;
let selectedFiles = {
  aadhaar: null,
  pan: null,
  photo: null
};
let capturedSelfieBase64 = null;

// NOTE: initAgreementsModule() is called from the inline switchPane()
// function in admin-dashboard.html when the agreements pane is activated.
// No DOMContentLoaded or switchPane hook needed here.

/**
 * Initialize the module, signature pads, and list agreements
 */
async function initAgreementsModule() {
  initSignaturePads();
  
  if (window.currentRole === 'sales') {
    showCreateAgreementForm();
    // Hide the "Back to List" button so they can't go back to the list
    const backBtn = document.querySelector('#agreementCreateView .admin-btn-ghost');
    if (backBtn) backBtn.style.display = 'none';
  } else {
    showAgreementList();
    await loadAgreementsList();
  }
  
  // Respect RBAC read-only mode
  const createBtn = document.querySelector('#agreementListView .admin-btn-primary');
  if (createBtn) {
    createBtn.style.display = window.isReadOnlyAgreements ? 'none' : 'inline-block';
  }

  // Run background auto-forward check
  checkAndAutoForwardAgreements();
}

/**
 * Load SignaturePad elements and make them responsive
 */

// Stores image-based snapshots of saved signatures so resize can't erase them
let _custSigSnapshot = null;
let _nomSigSnapshot  = null;

function initSignaturePads() {
  const custCanvas = document.getElementById('customerSigCanvas');
  const nomCanvas  = document.getElementById('nomineeSigCanvas');

  // Only create pads when the canvas is actually visible (has layout dimensions)
  if (custCanvas && !customerSigPad && custCanvas.offsetWidth > 0) {
    // Set canvas internal resolution to match CSS layout × devicePixelRatio
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    custCanvas.width  = custCanvas.offsetWidth  * ratio;
    custCanvas.height = custCanvas.offsetHeight * ratio;
    custCanvas.getContext('2d').scale(ratio, ratio);

    customerSigPad = new SignaturePad(custCanvas, {
      backgroundColor: 'rgb(248, 250, 252)',
      penColor: 'rgb(10, 33, 74)'
    });
  }

  if (nomCanvas && !nomineeSigPad && nomCanvas.offsetWidth > 0) {
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    nomCanvas.width  = nomCanvas.offsetWidth  * ratio;
    nomCanvas.height = nomCanvas.offsetHeight * ratio;
    nomCanvas.getContext('2d').scale(ratio, ratio);

    nomineeSigPad = new SignaturePad(nomCanvas, {
      backgroundColor: 'rgb(248, 250, 252)',
      penColor: 'rgb(10, 33, 74)'
    });
  }

  function resizeCanvas(canvas, sigPad, snapshotRef) {
    if (!canvas || !sigPad) return;
    if (canvas.offsetWidth === 0 || canvas.offsetHeight === 0) return;

    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    const newW  = Math.round(canvas.offsetWidth  * ratio);
    const newH  = Math.round(canvas.offsetHeight * ratio);

    if (canvas.width === newW && canvas.height === newH) return;

    const isEmpty  = sigPad.isEmpty();
    const snapshot = isEmpty ? null : canvas.toDataURL('image/png');

    canvas.width  = newW;
    canvas.height = newH;
    canvas.getContext('2d').scale(ratio, ratio);

    const imgSrc = snapshot || snapshotRef;
    if (imgSrc) {
      const img = new Image();
      img.onload = () => {
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.offsetWidth, canvas.offsetHeight);
      };
      img.src = imgSrc;
    }
  }

  if (!window._sigResizeListenerAdded) {
    window._sigResizeListenerAdded = true;
    window.addEventListener('resize', () => {
      if (customerSigPad) resizeCanvas(document.getElementById('customerSigCanvas'), customerSigPad, _custSigSnapshot);
      if (nomineeSigPad)  resizeCanvas(document.getElementById('nomineeSigCanvas'),  nomineeSigPad,  _nomSigSnapshot);
    });
  }

  if (custCanvas && customerSigPad) resizeCanvas(custCanvas, customerSigPad, _custSigSnapshot);
  if (nomCanvas && nomineeSigPad)   resizeCanvas(nomCanvas,  nomineeSigPad,  _nomSigSnapshot);
}

/**
 * Save Customer Signature — locks canvas so scroll cannot erase it
 */
function saveCustomerSignature() {
  if (!customerSigPad) return;
  if (customerSigPad.isEmpty()) {
    alert('Please draw the signature before saving.');
    return;
  }
  // Take an image snapshot — this survives any subsequent resize
  _custSigSnapshot = customerSigPad.toDataURL('image/png');

  // Lock the canvas: disable pointer events so the pad cannot be drawn on
  const canvas = document.getElementById('customerSigCanvas');
  if (canvas) canvas.style.pointerEvents = 'none';

  document.getElementById('custSigStatus').innerText = 'Signature Saved ✅';
  document.getElementById('custSigStatus').style.color = 'green';
}

/**
 * Clear Customer Signature — also discards the saved snapshot
 */
function clearCustomerSignature() {
  if (!customerSigPad) return;
  _custSigSnapshot = null;
  customerSigPad.clear();
  customerSigPad.on();
  const canvas = document.getElementById('customerSigCanvas');
  if (canvas) canvas.style.pointerEvents = '';
  document.getElementById('custSigStatus').innerText = 'Sign above using mouse/touch';
  document.getElementById('custSigStatus').style.color = 'var(--text-muted)';
}

/**
 * Save Nominee Signature — locks canvas so scroll cannot erase it
 */
function saveNomineeSignature() {
  if (!nomineeSigPad) return;
  if (nomineeSigPad.isEmpty()) {
    alert('Please draw the signature before saving.');
    return;
  }
  // Take an image snapshot — this survives any subsequent resize
  _nomSigSnapshot = nomineeSigPad.toDataURL('image/png');

  // Lock the canvas
  const canvas = document.getElementById('nomineeSigCanvas');
  if (canvas) canvas.style.pointerEvents = 'none';

  document.getElementById('nomSigStatus').innerText = 'Signature Saved ✅';
  document.getElementById('nomSigStatus').style.color = 'green';
}

/**
 * Clear Nominee Signature — also discards the saved snapshot
 */
function clearNomineeSignature() {
  if (!nomineeSigPad) return;
  _nomSigSnapshot = null;
  nomineeSigPad.clear();
  nomineeSigPad.on();
  const canvas = document.getElementById('nomineeSigCanvas');
  if (canvas) canvas.style.pointerEvents = '';
  document.getElementById('nomSigStatus').innerText = 'Sign above using mouse/touch';
  document.getElementById('nomSigStatus').style.color = 'var(--text-muted)';
}

/**
 * Switch to create form view
 */
function showCreateAgreementForm() {
  document.getElementById('agreementListView').style.display = 'none';
  document.getElementById('agreementCreateView').style.display = 'block';
  // Reset form
  resetAgreementForm();
  // Destroy existing pads (they may have been created while hidden with wrong dimensions)
  // then recreate them now that the form is visible
  setTimeout(() => {
    customerSigPad = null;
    nomineeSigPad  = null;
    initSignaturePads();
    if (customerSigPad) customerSigPad.clear();
    if (nomineeSigPad) nomineeSigPad.clear();
  }, 150);
}

/**
 * Switch back to list view
 */
function showAgreementList() {
  document.getElementById('agreementCreateView').style.display = 'none';
  document.getElementById('agreementListView').style.display = 'block';
  stopSelfieCameraStream();
}

/**
 * Reset form fields and state variables
 */
function resetAgreementForm() {
  document.getElementById('agreementForm').reset();
  
  // Clear custom package text field
  document.getElementById('agrCustomPackageName').style.display = 'none';
  document.getElementById('agrCustomPackageName').value = '';
  
  // Reset document indicators
  selectedFiles = { aadhaar: null, pan: null, photo: null };
  document.getElementById('aadhaarIndicator').textContent = 'No file chosen';
  document.getElementById('aadhaarIndicator').classList.remove('has-file');
  document.getElementById('panIndicator').textContent = 'No file chosen';
  document.getElementById('panIndicator').classList.remove('has-file');
  document.getElementById('photoIndicator').textContent = 'No file chosen';
  document.getElementById('photoIndicator').classList.remove('has-file');

  // Reset Camera View
  capturedSelfieBase64 = null;
  document.getElementById('agreementSelfiePreview').style.display = 'none';
  document.getElementById('agreementSelfiePreview').src = '';
  document.getElementById('agreementCamera').style.display = 'none';
  document.getElementById('cameraPlaceholder').style.display = 'flex';
  document.getElementById('btnStartCamera').style.display = 'inline-block';
  document.getElementById('btnCaptureSelfie').style.display = 'none';
  document.getElementById('btnRetakeSelfie').style.display = 'none';
  document.getElementById('cameraStatusLabel').textContent = 'Please start the camera to capture customer image.';

  // Clear signature pads
  if (customerSigPad) customerSigPad.clear();
  if (nomineeSigPad) nomineeSigPad.clear();
}

/**
 * Start Live Webcam with secure context warnings and device detection checks
 */
async function startSelfieCamera() {
  const video = document.getElementById('agreementCamera');
  const placeholder = document.getElementById('cameraPlaceholder');
  const label = document.getElementById('cameraStatusLabel');
  
  // Reset any previous previews
  document.getElementById('agreementSelfiePreview').style.display = 'none';
  document.getElementById('agreementSelfiePreview').src = '';
  capturedSelfieBase64 = null;

  // 1. Secure context diagnostic
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    console.warn("Camera mediaDevices block detected. Protocol:", location.protocol, "Host:", location.hostname);
    label.innerHTML = `❌ Browser blocked webcam (Non-Secure Context).<br>
      To use live camera, you MUST access the site via <strong>localhost</strong> (e.g. <code>http://localhost:8080</code>) or <strong>HTTPS</strong>.<br>
      <em>Fallback: You can click 'Upload Photo' to select an image file directly.</em>`;
    showToast('⚠️ Camera requires a secure context (localhost or HTTPS).');
    return;
  }

  label.textContent = 'Requesting camera access...';
  
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480, facingMode: 'user' }
    });
    
    currentCameraStream = stream;
    video.srcObject = stream;
    video.style.display = 'block';
    placeholder.style.display = 'none';
    
    document.getElementById('btnStartCamera').style.display = 'none';
    document.getElementById('btnCaptureSelfie').style.display = 'inline-block';
    document.getElementById('btnRetakeSelfie').style.display = 'none';
    label.textContent = 'Camera is active. Ready to capture!';
  } catch (err) {
    console.error('Webcam getUserMedia failed:', err);
    let errorMsg = '❌ Camera access denied or unavailable.';
    if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
      errorMsg = '❌ Camera permission denied. Please allow camera permissions in your browser address bar.';
    } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
      errorMsg = '❌ No webcam hardware detected on this device. Please connect a camera.';
    }
    label.innerHTML = `${errorMsg}<br><em>Fallback: Click 'Upload Photo' to select an image file.</em>`;
    showToast('⚠️ Camera access failed.');
  }
}

/**
 * Handle image file upload fallback if webcam is blocked or unavailable
 */
function handleSelfieFallbackFile(input) {
  const preview = document.getElementById('agreementSelfiePreview');
  const placeholder = document.getElementById('cameraPlaceholder');
  const label = document.getElementById('cameraStatusLabel');
  const video = document.getElementById('agreementCamera');
  
  if (input.files && input.files[0]) {
    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = function(e) {
      capturedSelfieBase64 = e.target.result;
      preview.src = capturedSelfieBase64;
      
      // Hide active stream and show uploaded image preview
      preview.style.display = 'block';
      video.style.display = 'none';
      placeholder.style.display = 'none';
      
      document.getElementById('btnStartCamera').style.display = 'inline-block';
      document.getElementById('btnCaptureSelfie').style.display = 'none';
      document.getElementById('btnRetakeSelfie').style.display = 'none';
      
      label.textContent = `✅ Photo uploaded: ${file.name}`;
      showToast('✅ Profile photo loaded!');
      
      stopSelfieCameraStream();
    };
    reader.readAsDataURL(file);
  }
}

/**
 * Capture frame from live video feed
 */
function captureSelfie() {
  const video = document.getElementById('agreementCamera');
  const canvas = document.getElementById('agreementSelfieCanvas');
  const preview = document.getElementById('agreementSelfiePreview');
  const label = document.getElementById('cameraStatusLabel');

  if (!currentCameraStream || !video.srcObject) return;

  const ctx = canvas.getContext('2d');
  canvas.width = 640;
  canvas.height = 480;
  
  // Mirror selfie drawing to make it feel natural
  ctx.translate(canvas.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  ctx.setTransform(1, 0, 0, 1, 0, 0); // reset transform

  capturedSelfieBase64 = canvas.toDataURL('image/png');
  preview.src = capturedSelfieBase64;
  
  // Toggle visibility
  preview.style.display = 'block';
  video.style.display = 'none';
  
  document.getElementById('btnCaptureSelfie').style.display = 'none';
  document.getElementById('btnRetakeSelfie').style.display = 'inline-block';
  label.textContent = 'Photo captured successfully!';
  
  // Stop webcam to save resources
  stopSelfieCameraStream();
}

/**
 * Reset photo capture stream
 */
function retakeSelfie() {
  capturedSelfieBase64 = null;
  document.getElementById('agreementSelfiePreview').style.display = 'none';
  document.getElementById('agreementSelfiePreview').src = '';
  startSelfieCamera();
}

/**
 * Stop active webcam stream tracks
 */
function stopSelfieCameraStream() {
  if (currentCameraStream) {
    currentCameraStream.getTracks().forEach(track => track.stop());
    currentCameraStream = null;
  }
  const video = document.getElementById('agreementCamera');
  if (video) video.srcObject = null;
}

/**
 * Update document label display when file is selected
 */
function handleFileSelected(input, type) {
  const indicator = document.getElementById(`${type}Indicator`);
  if (input.files && input.files[0]) {
    const file = input.files[0];
    selectedFiles[type] = file;
    indicator.textContent = `📄 ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
    indicator.classList.add('has-file');
  } else {
    selectedFiles[type] = null;
    indicator.textContent = 'No file chosen';
    indicator.classList.remove('has-file');
  }
}

/**
 * Show custom package entry field if Custom option selected
 */
function handlePackageSelectionChange() {
  const pkgVal = document.getElementById('agrPackageName').value;
  const customInput = document.getElementById('agrCustomPackageName');
  if (pkgVal === 'Custom Package') {
    customInput.style.display = 'block';
    customInput.required = false;
  } else {
    customInput.style.display = 'none';
    customInput.required = false;
    customInput.value = '';
  }
}

/**
 * Auto-calculate remaining balance
 */
function calculateBalance() {
  const total = parseFloat(document.getElementById('agrTotalCost').value) || 0;
  const initial = parseFloat(document.getElementById('agrInitialPayment').value) || 0;
  const balance = total - initial;
  document.getElementById('agrRemainingBalance').value = Math.max(0, balance);
}

/**
 * Fetch member details from user collection in Firestore based on Member ID
 */
async function fetchMemberDetailsForAgreement() {
  const memberIdInput = document.getElementById('agrMemberId');
  const rawId = memberIdInput ? memberIdInput.value.trim() : '';
  
  if (!rawId) {
    showToast('⚠️ Please enter a Member ID to fetch.');
    return;
  }

  const upperId = rawId.toUpperCase();
  const lowerId = rawId.toLowerCase();

  showToast(`🔍 Searching database for "${rawId}"...`);
  try {
    let userData = null;

    // 1. Check in-memory allUsers first (instant, case-insensitive)
    if (Array.isArray(window.allUsers) && window.allUsers.length > 0) {
      const matched = window.allUsers.find(u => {
        const uMid = (u.member_id || '').trim().toUpperCase();
        const uEmail = (u.email || '').trim().toLowerCase();
        const uPhone = (u.phone || '').trim();
        return (uMid && uMid === upperId) || (uEmail && uEmail === lowerId) || (uPhone && uPhone === rawId);
      });
      if (matched) userData = matched;
    }

    // 2. Query Firestore users collection
    if (!userData) {
      const queries = [
        firebase.firestore().collection('users').where('member_id', '==', rawId).limit(1).get(),
        firebase.firestore().collection('users').where('member_id', '==', upperId).limit(1).get()
      ];
      if (rawId.includes('@')) {
        queries.push(firebase.firestore().collection('users').doc(lowerId).get());
        queries.push(firebase.firestore().collection('users').where('email', '==', lowerId).limit(1).get());
      }
      const results = await Promise.all(queries);
      for (const res of results) {
        if (!userData && res) {
          if (res.exists) {
            userData = res.data();
            break;
          } else if (res.docs && res.docs.length > 0) {
            userData = res.docs[0].data();
            break;
          }
        }
      }
    }

    if (!userData) {
      showToast(`❌ Member ID "${rawId}" not found. You can enter details manually.`);
      return;
    }

    // Autofill fields
    document.getElementById('agrFullName').value = userData.name || '';
    document.getElementById('agrDob').value = userData.dob || '';
    document.getElementById('agrMobile').value = userData.phone || '';
    document.getElementById('agrAltMobile').value = userData.alt_phone || '';
    document.getElementById('agrEmail').value = userData.email || '';
    document.getElementById('agrAddress').value = userData.address || '';
    document.getElementById('agrCity').value = userData.city || '';
    
    // Total & Initial payments
    document.getElementById('agrTotalCost').value = userData.membership_amount || '';
    document.getElementById('agrInitialPayment').value = userData.advance_amount || '';
    calculateBalance();
    
    showToast(`✅ Loaded details for member: ${userData.name}`);
  } catch (err) {
    console.error('Fetch member error:', err);
    showToast('❌ Error searching database.');
  }
}

/**
 * Helper to upload files to storage safely
 */
async function safeStorageUpload(path, fileOrBlob, fallbackBase64 = '') {
  // On Firebase Free Spark tier (Storage disabled), skip upload cleanly with zero delay
  if (
    window.FAIRMONT_CRM_CONFIG &&
    !window.FAIRMONT_CRM_CONFIG.isDemoMode &&
    !window.FAIRMONT_CRM_CONFIG.firebaseStorageEnabled
  ) {
    if (fallbackBase64 && fallbackBase64.length < 220000) return fallbackBase64;
    if (typeof fileOrBlob === 'string' && fileOrBlob.length < 220000) return fileOrBlob;
    return '';
  }
  try {
    const ref = firebase.storage().ref().child(path);
    
    // 10-second timeout promise
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error("Firebase Storage upload timed out after 10 seconds")), 10000);
    });

    const uploadPromise = (async () => {
      let snap;
      if (typeof fileOrBlob === 'string' && fileOrBlob.startsWith('data:image')) {
        const base64Data = fileOrBlob.split(',')[1];
        const mime = fileOrBlob.split(',')[0].match(/:(.*?);/)[1];
        snap = await ref.putString(base64Data, 'base64', { contentType: mime });
      } else {
        snap = await ref.put(fileOrBlob);
      }
      return await snap.ref.getDownloadURL();
    })();

    // Race the upload against the 10-second timeout
    return await Promise.race([uploadPromise, timeoutPromise]);
  } catch (err) {
    console.warn(`Firebase Storage upload failed/timed out for path: ${path}. Falling back to inline data...`, err);
    return fallbackBase64 || (typeof fileOrBlob === 'string' ? fileOrBlob : '');
  }
}

/**
 * Convert Base64 dataURL to Blob for storage uploads
 */
function dataURLtoBlob(dataurl) {
  const arr = dataurl.split(',');
  const mime = arr[0].match(/:(.*?);/)[1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], { type: mime });
}

/**
 * Convert Blob to Base64
 */
function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result.split(',')[1];
      resolve(base64String);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Build Email Body HTML for Agreement Copy
 */
function buildAgreementEmailBodyHTML(data) {
  return '<div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; color: #333; background: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">' +
    '<div style="background: linear-gradient(135deg, #0f0f0f, #1c1c1c); padding: 30px 24px; text-align: center;">' +
      '<h1 style="color: #ffffff; margin: 0 0 4px 0; font-size: 22px;">Fairmont Club International</h1>' +
      '<p style="color: #d4af37; margin: 0 0 6px 0; font-size: 11px;">(A Unit of Accor Club and Fivestar Alliance Private Limited)</p>' +
      '<p style="color: #93c5fd; margin: 0; font-size: 13px;">Membership Agreement Details</p>' +
    '</div>' +
    '<div style="padding: 28px 24px;">' +
      '<h2 style="color: #0f0f0f; margin: 0 0 16px 0; font-size: 18px;">Dear ' + data.fullName + ',</h2>' +
      '<p style="line-height: 1.6; font-size: 14px; color: #475569;">Thank you for choosing <strong>Fairmont Club International</strong> (A Unit of Accor Club and Fivestar Alliance Private Limited). We are delighted to welcome you as a member!</p>' +
      '<p style="line-height: 1.6; font-size: 14px; color: #475569;">Your digital membership agreement has been successfully created and registered with Agreement ID: <strong>' + data.agreementId + '</strong>.</p>' +
      '<div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; margin: 20px 0; padding: 16px;">' +
        '<table style="width: 100%; border-collapse: collapse;">' +
          '<tr><td style="padding:6px 0; font-size:13px; color:#64748b; width:40%;">Member ID:</td><td style="padding:6px 0; font-size:13px; font-weight:700; color:#0f0f0f;">' + data.memberId + '</td></tr>' +
          '<tr><td style="padding:6px 0; font-size:13px; color:#64748b;">Membership Type:</td><td style="padding:6px 0; font-size:13px; font-weight:700; color:#0f0f0f;">' + data.membershipType + '</td></tr>' +
          '<tr><td style="padding:6px 0; font-size:13px; color:#64748b;">Duration:</td><td style="padding:6px 0; font-size:13px; color:#334155;">' + data.duration + '</td></tr>' +
          '<tr><td style="padding:6px 0; font-size:13px; color:#64748b;">Total Amount:</td><td style="padding:6px 0; font-size:13px; font-weight:700; color:#15803d;">INR ' + data.totalCost + '</td></tr>' +
        '</table>' +
      '</div>' +
      '<p style="font-size: 13px; color: #475569; line-height: 1.6;">📎 <strong>Please download the attached PDF</strong> to view the full signed agreement copy along with the terms and conditions.</p>' +
      '<p style="font-size: 12px; color: #64748b; line-height: 1.6; margin-top: 16px;">For any queries or assistance, please contact us at <a href="mailto:sales@fairmontclub.com" style="color: #2563eb;">sales@fairmontclub.com</a>.</p>' +
    '</div>' +
    '<div style="background: #f8fafc; padding: 16px 24px; text-align: center; border-top: 1px solid #e2e8f0;">' +
      '<p style="font-size: 12px; color: #94a3b8; margin: 0;">Thanks & Regards,<br><strong>Fairmont Club International</strong><br>(A Unit of Accor Club and Fivestar Alliance Private Limited)<br>LG01, Lower Ground Floor, Triangles Business Park, Plot No. D-233, Sector-63, Noida, Gautam Buddh Nagar, UP-201301<br>sales@fairmontclub.com</p>' +
    '</div>' +
  '</div>';
}

/**
 * Show Agreement Form Preview overlay
 */
function showAgreementPreview(data) {
  const modal = document.getElementById('agreementModal');
  const title = document.getElementById('agrModalTitle');
  const content = document.getElementById('agrModalContent');

  title.innerHTML = '📝 Review & Confirm Agreement Details';

  content.innerHTML = `
    <div style="font-size: 0.88rem; color: #991b1b; background: #fef2f2; border: 1px solid #fecaca; padding: 12px; border-radius: 8px; margin-bottom: 20px; font-weight: 600; text-align: center; font-family: Arial, sans-serif;">
      ⚠️ Please review all details below carefully before confirming submission.
    </div>
    <div class="modal-grid-two" style="max-height: 380px; overflow-y: auto; text-align: left; font-family: Arial, sans-serif; padding-right: 8px;">
      <div>
        <h4 class="modal-section-header" style="color: #0f0f0f; border-bottom: 1.5px solid #e2e8f0; padding-bottom: 6px; margin-bottom: 12px; font-size: 0.95rem; font-weight: 700;">Customer Profile</h4>
        <div class="admin-detail-row" style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f1f5f9; font-size: 0.85rem;"><span class="admin-detail-label" style="color: #64748b;">Member ID</span><span class="admin-detail-value" style="font-weight: 700; color: #1e293b;">${esc(data.memberId)}</span></div>
        <div class="admin-detail-row" style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f1f5f9; font-size: 0.85rem;"><span class="admin-detail-label" style="color: #64748b;">Full Name</span><span class="admin-detail-value" style="font-weight: 700; color: #0f0f0f;">${esc(data.fullName)}</span></div>
        <div class="admin-detail-row" style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f1f5f9; font-size: 0.85rem;"><span class="admin-detail-label" style="color: #64748b;">Father/Husband Name</span><span class="admin-detail-value" style="color: #334155;">${esc(data.fatherHusbandName)}</span></div>
        <div class="admin-detail-row" style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f1f5f9; font-size: 0.85rem;"><span class="admin-detail-label" style="color: #64748b;">DOB / Gender</span><span class="admin-detail-value" style="color: #334155;">${esc(data.dob)} / ${esc(data.gender)}</span></div>
        <div class="admin-detail-row" style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f1f5f9; font-size: 0.85rem;"><span class="admin-detail-label" style="color: #64748b;">Contact Number</span><span class="admin-detail-value" style="color: #334155;">${esc(data.mobileNumber)}</span></div>
        <div class="admin-detail-row" style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f1f5f9; font-size: 0.85rem; gap: 10px;"><span class="admin-detail-label" style="color: #64748b; flex-shrink: 0;">Email Address</span><span class="admin-detail-value" style="color: #334155; text-transform: none; max-width: 65%; text-align: right; word-break: break-word;">${esc(data.email)}</span></div>
        <div class="admin-detail-row" style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f1f5f9; font-size: 0.85rem; gap: 10px;"><span class="admin-detail-label" style="color: #64748b; flex-shrink: 0;">Aadhaar / PAN</span><span class="admin-detail-value" style="color: #334155; max-width: 65%; text-align: right; word-break: break-word;">${esc(data.aadhaarNumber)} / ${esc(data.panNumber)}</span></div>
        <div class="admin-detail-row" style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: none; font-size: 0.85rem;"><span class="admin-detail-label" style="color: #64748b;">Residential Address</span><span class="admin-detail-value" style="color: #334155; font-size: 0.8rem; max-width: 60%; text-align: right;">${esc(data.fullAddress)}, ${esc(data.city)}, ${esc(data.state)} - ${esc(data.pincode)}</span></div>
      </div>
      <div>
        <h4 class="modal-section-header" style="color: #0f0f0f; border-bottom: 1.5px solid #e2e8f0; padding-bottom: 6px; margin-bottom: 12px; font-size: 0.95rem; font-weight: 700;">Package & Nominee Details</h4>
        <div class="admin-detail-row" style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f1f5f9; font-size: 0.85rem;"><span class="admin-detail-label" style="color: #64748b;">Membership Type</span><span class="admin-detail-value" style="font-weight: 700; color: #1e3a8a;">${esc(data.membershipType)}</span></div>
        <div class="admin-detail-row" style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f1f5f9; font-size: 0.85rem;"><span class="admin-detail-label" style="color: #64748b;">Duration / Destination</span><span class="admin-detail-value" style="color: #334155; font-size: 0.8rem; text-align: right; max-width: 60%;">${esc(data.duration)} / ${esc(data.destination)}</span></div>
        <div class="admin-detail-row" style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f1f5f9; font-size: 0.85rem;"><span class="admin-detail-label" style="color: #64748b;">Total cost (INR)</span><span class="admin-detail-value" style="font-weight: 700; color: #15803d;">INR ${esc(data.totalCost)}</span></div>
        <div class="admin-detail-row" style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f1f5f9; font-size: 0.85rem;"><span class="admin-detail-label" style="color: #64748b;">Initial / Remaining</span><span class="admin-detail-value" style="color: #334155;">INR ${esc(data.initialPayment)} / <span style="color: #b91c1c; font-weight:700;">INR ${esc(data.remainingBalance)}</span></span></div>
        <div class="admin-detail-row" style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f1f5f9; font-size: 0.85rem;"><span class="admin-detail-label" style="color: #64748b;">Payment Method / Status</span><span class="admin-detail-value" style="color: #334155;">${esc(data.paymentMethod)} / ${esc(data.paymentStatus)}</span></div>
        <div class="admin-detail-row" style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f1f5f9; font-size: 0.85rem;"><span class="admin-detail-label" style="color: #64748b;">Nominee Name (Relation)</span><span class="admin-detail-value" style="font-weight: 700; color: #334155;">${esc(data.nomineeName)} (${esc(data.nomineeRelation)})</span></div>
        <div class="admin-detail-row" style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: none; font-size: 0.85rem;"><span class="admin-detail-label" style="color: #64748b;">Nominee Contact</span><span class="admin-detail-value" style="color: #334155;">${esc(data.nomineeMobileNumber)}</span></div>
      </div>
    </div>
    
    <h4 class="modal-section-header" style="margin-top: 16px; border-bottom: 1.5px solid #e2e8f0; padding-bottom: 6px; margin-bottom: 12px; font-size: 0.95rem; font-weight: 700; color: #0f0f0f;">Signatures & Captured Photo</h4>
    <div style="display: flex; gap: 12px; justify-content: space-between; margin-bottom: 24px; font-family: Arial, sans-serif;">
      <div style="flex: 1; border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px; text-align: center; background: #f8fafc;">
        <div style="font-size: 0.72rem; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 6px;">Customer Photo</div>
        <img src="${data.selfieUrl}" alt="Customer Photo" style="max-height: 100px; width: auto; max-width: 100%; border-radius: 4px; border: 1px solid #e2e8f0;">
      </div>
      <div style="flex: 1; border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px; text-align: center; background: #f8fafc;">
        <div style="font-size: 0.72rem; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 6px;">Customer Signature</div>
        <img src="${data.customerSignatureUrl}" alt="Customer Signature" style="max-height: 100px; width: auto; max-width: 100%; border-radius: 4px;">
      </div>
      <div style="flex: 1; border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px; text-align: center; background: #f8fafc;">
        <div style="font-size: 0.72rem; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 6px;">Nominee Signature</div>
        <img src="${data.nomineeSignatureUrl}" alt="Nominee Signature" style="max-height: 100px; width: auto; max-width: 100%; border-radius: 4px;">
      </div>
    </div>

    <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 12px 14px; margin-bottom: 16px; font-family: Arial, sans-serif; font-size: 0.78rem; color: #78350f; line-height: 1.5; text-align: left;">
      <strong>Fairmont Club International</strong> (A Unit of Accor Club and Fivestar Alliance Private Limited) — <strong>Refund Policy:</strong> Kindly note that in case of any valid point of dissatisfaction, the member can cancel their ownership within 7 days of availing their 1st holiday by writing to us at <a href="mailto:sales@fairmontclub.com" style="color: #92400e; font-weight: 700;">sales@fairmontclub.com</a>, refund will be processed after deducting administration charges, ASF &amp; GST.
    </div>

    <div style="display: flex; gap: 12px; margin-top: 20px; border-top: 1.5px solid #e2e8f0; padding-top: 16px;">
      <button type="button" class="admin-btn admin-btn-primary" id="btnConfirmSubmitAgreement" style="flex: 1; padding: 14px; background: linear-gradient(135deg, #16a34a, #15803d); border: none; color: #fff !important; font-weight: 700; border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 0.95rem; box-shadow: 0 4px 12px rgba(22,163,74,0.25);">
        <span id="confirmSubmitText" style="color: #fff !important;">✍️ Confirm & Submit Agreement</span>
        <div class="spinner" id="confirmSubmitSpin" style="display:none; width: 18px; height: 18px; border: 2px solid rgba(255,255,255,0.35); border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite;"></div>
      </button>
      <button type="button" class="admin-btn admin-btn-ghost" onclick="closeAgreementModal()" style="flex: 0 0 160px; padding: 14px; border: 1.5px solid #cbd5e1; background: #e2e8f0; color: #475569; font-weight: 600; border-radius: 8px; cursor: pointer; font-size: 0.95rem;">
        ❌ Edit Details
      </button>
    </div>
  `;

  modal.classList.add('show');

  // Bind Confirm & Submit click event
  document.getElementById('btnConfirmSubmitAgreement').onclick = async function() {
    await executeAgreementSubmission(data);
  };
}

/**
 * Run the actual agreement submission process, upload resources, email PDF copy, and save in Firestore
 */
async function executeAgreementSubmission(data) {
  const btn = document.getElementById('btnConfirmSubmitAgreement');
  const spin = document.getElementById('confirmSubmitSpin');
  const text = document.getElementById('confirmSubmitText');

  if (btn.disabled) return;

  btn.disabled = true;
  text.style.opacity = '0.5';
  spin.style.display = 'inline-block';

  const agrId = data.agreementId;

  try {
    showToast('📄 Generating digital PDF Copy...');
    const pdfResult = await window.PDFGenerator.generatePDF(data, false); // generate PDF blob
    
    showToast('📤 Uploading captured documents & assets in parallel...');

    // Storage paths
    const selfieStoragePath = `agreements/${agrId}/captured_selfie.png`;
    const custSigStoragePath = `agreements/${agrId}/customer_signature.png`;
    const nomSigStoragePath = `agreements/${agrId}/nominee_signature.png`;

    // Initialize parallel upload tasks — only upload if data is non-empty
    const selfiePromise = data.selfieUrl ? safeStorageUpload(selfieStoragePath, data.selfieUrl, data.selfieUrl) : Promise.resolve('');
    const custSigPromise = data.customerSignatureUrl ? safeStorageUpload(custSigStoragePath, data.customerSignatureUrl, data.customerSignatureUrl) : Promise.resolve('');
    const nomSigPromise = data.nomineeSignatureUrl ? safeStorageUpload(nomSigStoragePath, data.nomineeSignatureUrl, data.nomineeSignatureUrl) : Promise.resolve('');

    let aadhaarPromise = Promise.resolve('');
    if (selectedFiles.aadhaar) {
      const ext = selectedFiles.aadhaar.name.split('.').pop();
      aadhaarPromise = safeStorageUpload(`agreements/${agrId}/aadhaar.${ext}`, selectedFiles.aadhaar);
    }

    let panPromise = Promise.resolve('');
    if (selectedFiles.pan) {
      const ext = selectedFiles.pan.name.split('.').pop();
      panPromise = safeStorageUpload(`agreements/${agrId}/pan.${ext}`, selectedFiles.pan);
    }

    let photoPromise = Promise.resolve('');
    if (selectedFiles.photo) {
      const ext = selectedFiles.photo.name.split('.').pop();
      photoPromise = safeStorageUpload(`agreements/${agrId}/passport_photo.${ext}`, selectedFiles.photo);
    }

    let pdfPromise = Promise.resolve('');
    if (pdfResult && pdfResult.blob) {
      pdfPromise = safeStorageUpload(`agreements/${agrId}/agreement_form.pdf`, pdfResult.blob);
    }

    // Await all parallel uploads
    const [selfieUrl, customerSignatureUrl, nomineeSignatureUrl, aadhaarUrl, panUrl, photoUrl, pdfUrl] = await Promise.all([
      selfiePromise,
      custSigPromise,
      nomSigPromise,
      aadhaarPromise,
      panPromise,
      photoPromise,
      pdfPromise
    ]);

    // Update data paths
    data.selfieUrl = selfieUrl;
    data.customerSignatureUrl = customerSignatureUrl;
    data.nomineeSignatureUrl = nomineeSignatureUrl;
    data.aadhaarUrl = aadhaarUrl;
    data.panUrl = panUrl;
    data.photoUrl = photoUrl;
    data.pdfUrl = pdfUrl;

    // Email dispatch has been deferred for 15 days automatically via scheduled status.
    // The auto-forward background task will process it once the 15-day period has elapsed.

    // Save full document reference to Firestore
    showToast('💾 Saving Agreement record in Firestore...');
    await firebase.firestore().collection('agreements').doc(agrId).set(data);

    showToast('✅ Agreement submitted & emailed successfully!');
    closeAgreementModal();
    if (window.currentRole === 'superadmin') {
      showAgreementList();
      await loadAgreementsList();
    } else {
      resetAgreementForm();
      alert('✅ Agreement submitted successfully!');
    }
  } catch (err) {
    console.error('Final agreement submission failed:', err);
    alert('❌ Error creating agreement: ' + (err.message || err));
  } finally {
    btn.disabled = false;
    text.style.opacity = '1';
    spin.style.display = 'none';
  }
}

/**
 * Validate form details and show review preview
 */
async function handleAgreementSubmit(event) {
  event.preventDefault();

  const termsCheckbox = document.getElementById('agrTermsCheck');
  if (termsCheckbox && !termsCheckbox.checked) {
    alert('⚠️ You must declare that you have read and agree to the Terms and Conditions.');
    return;
  }
  
  // Custom Validation Checks removed
  // Gather values
  const agrId = `FCI-AGR-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
  const dateObj = new Date();
  const createdDateStr = dateObj.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const createdTimestampStr = dateObj.toLocaleString('en-IN');

  const packageName = document.getElementById('agrMembershipType').value;

  const data = {
    agreementId: agrId,
    memberId: document.getElementById('agrMemberId').value.trim(),
    fullName: document.getElementById('agrFullName').value.trim(),
    fatherHusbandName: document.getElementById('agrFatherHusbandName').value.trim(),
    dob: document.getElementById('agrDob').value,
    gender: document.getElementById('agrGender').value,
    mobileNumber: document.getElementById('agrMobile').value.trim(),
    alternateNumber: document.getElementById('agrAltMobile').value.trim(),
    email: document.getElementById('agrEmail').value.trim(),
    aadhaarNumber: document.getElementById('agrAadhaar').value.trim(),
    panNumber: document.getElementById('agrPan').value.trim(),
    occupation: document.getElementById('agrOccupation').value.trim(),
    city: document.getElementById('agrCity').value.trim(),
    state: document.getElementById('agrState').value.trim(),
    pincode: document.getElementById('agrPincode').value.trim(),
    fullAddress: document.getElementById('agrAddress').value.trim(),

    packageName: packageName,
    membershipType: document.getElementById('agrMembershipType').value,
    duration: document.getElementById('agrDuration').value.trim(),
    destination: document.getElementById('agrDestination').value.trim(),
    totalCost: document.getElementById('agrTotalCost').value,
    initialPayment: document.getElementById('agrInitialPayment').value,
    remainingBalance: document.getElementById('agrRemainingBalance').value,
    emiDetails: document.getElementById('agrEmiDetails').value.trim(),
    paymentMethod: document.getElementById('agrPaymentMethod').value,
    paymentStatus: document.getElementById('agrPaymentStatus').value,

    nomineeName: document.getElementById('agrNomineeName').value.trim(),
    nomineeRelation: document.getElementById('agrNomineeRelation').value.trim(),
    nomineeMobileNumber: document.getElementById('agrNomineeMobile').value.trim(),
    nomineeAddress: document.getElementById('agrNomineeAddress').value.trim(),

    createdDateStr: createdDateStr,
    createdTimestampStr: createdTimestampStr,
    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    
    // Scheduled forward info (15 days later)
    autoForwardScheduled: true,
    forwardStatus: 'scheduled',
    forwardDateStr: new Date(dateObj.getTime() + 15 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    forwardTimestamp: firebase.firestore.Timestamp.fromDate(new Date(dateObj.getTime() + 15 * 24 * 60 * 60 * 1000))
  };

  // Capture signature images directly — works whether or not "Save Signature" was pressed
  const custSigData   = (customerSigPad && !customerSigPad.isEmpty()) ? customerSigPad.toDataURL('image/png') : '';
  const nomSigData    = (nomineeSigPad  && !nomineeSigPad.isEmpty())  ? nomineeSigPad.toDataURL('image/png')  : '';

  data.customerSignatureUrl = custSigData;
  data.nomineeSignatureUrl  = nomSigData;
  data.selfieUrl = capturedSelfieBase64 || '';

  showAgreementPreview(data);
}

/**
 * Fetch list of agreements from Firestore
 */
async function loadAgreementsList() {
  const tbody = document.getElementById('agreementsTableBody');
  try {
    let snap;
    try {
      snap = await firebase.firestore().collection('agreements')
        .orderBy('createdAt', 'desc')
        .get();
    } catch (e) {
      console.warn('orderBy query failed, falling back to unordered get:', e);
      snap = await firebase.firestore().collection('agreements').get();
    }
      
    allAgreements = [];
    snap.forEach(doc => {
      allAgreements.push(doc.data());
    });

    // Sort in memory as fallback/guarantee
    allAgreements.sort((a, b) => {
      const timeA = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : (a.createdAt ? new Date(a.createdAt).getTime() : 0);
      const timeB = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : (b.createdAt ? new Date(b.createdAt).getTime() : 0);
      return timeB - timeA;
    });

    renderAgreementsTable(allAgreements);
    
    // Apply search filter if user already typed in the input
    filterAgreements();
  } catch (err) {
    console.error('Load agreements list error:', err);
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#ef4444;padding:40px;">⚠️ Error loading agreements. Check console.</td></tr>';
  }
}

/**
 * Render agreements into management table
 */
function renderAgreementsTable(agreements) {
  const tbody = document.getElementById('agreementsTableBody');
  if (!agreements.length) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#7A9A85;padding:40px;">No agreements found.</td></tr>';
    return;
  }

  tbody.innerHTML = agreements.map(agr => {
    // Payment status pill
    let pillClass = 'pending';
    if (agr.paymentStatus === 'Paid') pillClass = 'active';
    else if (agr.paymentStatus === 'Partially Paid') pillClass = 'pending';
    
    // Forwarding status indicator
    let forwardIndicator = '';
    if (agr.forwardStatus === 'sent') {
      forwardIndicator = `<div style="font-size:0.72rem;color:#059669;margin-top:4px;">✉️ Forwarded</div>`;
    } else if (agr.forwardStatus === 'scheduled') {
      forwardIndicator = `<div style="font-size:0.72rem;color:#d97706;margin-top:4px;" title="Scheduled to auto-forward to client in 15 days">⏱️ Forward: ${esc(agr.forwardDateStr)}</div>`;
    }

    return `
      <tr>
        <td><strong>${esc(agr.agreementId)}</strong></td>
        <td>
          <div style="font-weight:700;">${esc(agr.fullName)}</div>
          <div style="font-size:0.75rem;color:var(--text-muted)">ID: ${esc(agr.memberId)}</div>
        </td>
        <td>${esc(agr.mobileNumber)}</td>
        <td>${esc(agr.membershipType || agr.packageName || '—')}</td>
        <td><span class="status-pill ${pillClass}">${esc(agr.paymentStatus)}</span></td>
        <td>
          <div>${esc(agr.createdDateStr)}</div>
          ${forwardIndicator}
        </td>
        <td>
          <div style="display:flex;gap:6px;align-items:center;">
            <button class="admin-btn admin-btn-ghost" style="padding:6px 10px;font-size:0.68rem;" onclick="viewAgreementDetails('${esc(agr.agreementId)}')">View</button>
            <button class="admin-btn admin-btn-ghost" style="padding:6px 10px;font-size:0.68rem;" onclick="recreatePDF('${esc(agr.agreementId)}')">Download</button>
            ${(AdminAuth.getPermissions(window.currentRole || 'admin').canDelete) ? 
              `<button class="admin-btn admin-btn-ghost" style="padding:6px 10px;font-size:0.68rem;color:#dc2626;border-color:rgba(220,38,38,0.2);" onclick="deleteAgreement('${esc(agr.agreementId)}')">Delete</button>` :
              `<span style="color:var(--text-muted);font-size:0.65rem;margin-left:4px;">Read Only</span>`
            }
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

/**
 * Filter agreements list
 */
function filterAgreements() {
  const query = document.getElementById('agreementSearch').value.toLowerCase().trim();
  if (!query) {
    renderAgreementsTable(allAgreements);
    return;
  }

  const filtered = allAgreements.filter(agr => 
    (agr.agreementId || '').toLowerCase().includes(query) ||
    (agr.fullName || '').toLowerCase().includes(query) ||
    (agr.memberId || '').toLowerCase().includes(query) ||
    (agr.mobileNumber || '').toLowerCase().includes(query)
  );

  renderAgreementsTable(filtered);
}

/**
 * Open agreement details modal
 */
function viewAgreementDetails(agreementId) {
  const agr = allAgreements.find(a => a.agreementId === agreementId);
  if (!agr) return;

  const modal = document.getElementById('agreementModal');
  const title = document.getElementById('agrModalTitle');
  const content = document.getElementById('agrModalContent');

  title.textContent = `Agreement: ${agr.agreementId}`;
  
  content.innerHTML = `
    <div class="modal-grid-two">
      <div>
        <h4 class="modal-section-header">Personal Details</h4>
        <div class="admin-detail-row"><span class="admin-detail-label">Member ID</span><span class="admin-detail-value">${esc(agr.memberId)}</span></div>
        <div class="admin-detail-row"><span class="admin-detail-label">Full Name</span><span class="admin-detail-value">${esc(agr.fullName)}</span></div>
        <div class="admin-detail-row"><span class="admin-detail-label">Father / Husband</span><span class="admin-detail-value">${esc(agr.fatherHusbandName)}</span></div>
        <div class="admin-detail-row"><span class="admin-detail-label">DOB / Gender</span><span class="admin-detail-value">${esc(agr.dob)} / ${esc(agr.gender)}</span></div>
        <div class="admin-detail-row"><span class="admin-detail-label">Mobile / Alt</span><span class="admin-detail-value">${esc(agr.mobileNumber)} / ${esc(agr.alternateNumber || '—')}</span></div>
        <div class="admin-detail-row"><span class="admin-detail-label">Email</span><span class="admin-detail-value">${esc(agr.email)}</span></div>
        <div class="admin-detail-row"><span class="admin-detail-label">Aadhaar Number</span><span class="admin-detail-value">${esc(agr.aadhaarNumber)}</span></div>
        <div class="admin-detail-row"><span class="admin-detail-label">PAN Number</span><span class="admin-detail-value">${esc(agr.panNumber)}</span></div>
        <div class="admin-detail-row"><span class="admin-detail-label">Address</span><span class="admin-detail-value" style="font-size:0.75rem;">${esc(agr.fullAddress)}, ${esc(agr.city)}, ${esc(agr.state)} - ${esc(agr.pincode)}</span></div>
      </div>
      <div>
        <h4 class="modal-section-header">Package & Nominee Details</h4>
        <div class="admin-detail-row"><span class="admin-detail-label">Membership Type</span><span class="admin-detail-value">${esc(agr.membershipType)}</span></div>
        <div class="admin-detail-row"><span class="admin-detail-label">Duration / Dest.</span><span class="admin-detail-value">${esc(agr.duration)} / ${esc(agr.destination)}</span></div>
        <div class="admin-detail-row"><span class="admin-detail-label">Total / Initial Cost</span><span class="admin-detail-value">INR ${esc(agr.totalCost)} / INR ${esc(agr.initialPayment)}</span></div>
        <div class="admin-detail-row"><span class="admin-detail-label">Remaining Balance</span><span class="admin-detail-value">INR ${esc(agr.remainingBalance)}</span></div>
        <div class="admin-detail-row"><span class="admin-detail-label">Payment Method/Status</span><span class="admin-detail-value">${esc(agr.paymentMethod)} / ${esc(agr.paymentStatus)}</span></div>
        
        <div class="admin-detail-row" style="margin-top:14px;"><span class="admin-detail-label">Nominee Name</span><span class="admin-detail-value">${esc(agr.nomineeName)} (${esc(agr.nomineeRelation)})</span></div>
        <div class="admin-detail-row"><span class="admin-detail-label">Nominee Contact</span><span class="admin-detail-value">${esc(agr.nomineeMobileNumber)}</span></div>
        <div class="admin-detail-row" style="border-bottom:none"><span class="admin-detail-label">Nominee Address</span><span class="admin-detail-value" style="font-size:0.75rem;">${esc(agr.nomineeAddress)}</span></div>
      </div>
    </div>

    <h4 class="modal-section-header">Auto-Forward Status</h4>
    <div style="background:var(--cream);padding:14px 20px;border-radius:10px;border:1px solid var(--border-lt);display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
      <div>
        <div style="font-size:0.76rem;font-weight:700;text-transform:uppercase;color:var(--text-muted);">Status</div>
        <div style="font-size:0.95rem;font-weight:700;color:var(--navy);margin-top:4px;">
          ${agr.forwardStatus === 'sent' ? '✅ Sent to Client Email' : `⏱️ Scheduled for ${esc(agr.forwardDateStr)} (15 Days Later)`}
        </div>
      </div>
      <div>
        ${agr.forwardStatus === 'sent' ? '' : `<button class="admin-btn admin-btn-primary" style="font-size:0.7rem;color:var(--navy);box-shadow:none;padding:8px 16px;" onclick="forwardAgreementNow('${esc(agr.agreementId)}')">Forward Now</button>`}
      </div>
    </div>

    <h4 class="modal-section-header">Uploaded & Captured Media</h4>
    <div class="modal-image-preview-group">
      <div class="modal-image-card">
        <label>Customer Photo</label>
        ${agr.selfieUrl ? `<img src="${agr.selfieUrl}" alt="Selfie">` : `<div style="height:110px;display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-size:0.7rem;border:1px dashed var(--border);">No Photo</div>`}
      </div>
      <div class="modal-image-card">
        <label>Customer Signature</label>
        ${agr.customerSignatureUrl ? `<img src="${agr.customerSignatureUrl}" alt="Customer Signature">` : `<div style="height:110px;display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-size:0.7rem;border:1px dashed var(--border);">No Sig</div>`}
      </div>
      <div class="modal-image-card">
        <label>Nominee Signature</label>
        ${agr.nomineeSignatureUrl ? `<img src="${agr.nomineeSignatureUrl}" alt="Nominee Signature">` : `<div style="height:110px;display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-size:0.7rem;border:1px dashed var(--border);">No Sig</div>`}
      </div>
    </div>

    <h4 class="modal-section-header" style="margin-top:20px;">Verification Attachments</h4>
    <div style="display:flex;gap:12px;margin-top:10px;flex-wrap:wrap;">
      ${agr.aadhaarUrl ? `<a href="${agr.aadhaarUrl}" target="_blank" class="admin-btn admin-btn-ghost" style="font-size:0.75rem;padding:8px 16px;">📂 View Aadhaar Attachment</a>` : '<span style="font-size:0.75rem;color:var(--text-muted);">No Aadhaar file attachment</span>'}
      ${agr.panUrl ? `<a href="${agr.panUrl}" target="_blank" class="admin-btn admin-btn-ghost" style="font-size:0.75rem;padding:8px 16px;">📂 View Aadhaar Back Attachment</a>` : '<span style="font-size:0.75rem;color:var(--text-muted);">No Aadhaar Back file attachment</span>'}
      ${agr.photoUrl ? `<a href="${agr.photoUrl}" target="_blank" class="admin-btn admin-btn-ghost" style="font-size:0.75rem;padding:8px 16px;">📂 View Passport Photo File</a>` : ''}
      ${agr.pdfUrl ? `<a href="${agr.pdfUrl}" target="_blank" class="admin-btn admin-btn-ghost" style="font-size:0.75rem;padding:8px 16px;">📂 Open Stored PDF</a>` : ''}
      <button type="button" class="admin-btn admin-btn-primary" style="font-size:0.75rem;padding:8px 16px;color:var(--navy);" onclick="recreatePDF('${esc(agr.agreementId)}')">📄 Download Latest Agreement PDF</button>
    </div>
  `;

  modal.classList.add('show');
}

/**
 * Recreate and download PDF for existing agreement
 */
async function recreatePDF(agreementId) {
  const agr = allAgreements.find(a => a.agreementId === agreementId);
  if (!agr) return;
  showToast('📄 Regenerating agreement PDF...');
  await window.PDFGenerator.generatePDF(agr, true);
  showToast('✅ Downloaded agreement copy!');
}

/**
 * Close details modal
 */
function closeAgreementModal() {
  document.getElementById('agreementModal').classList.remove('show');
}

/**
 * Delete agreement document from Firestore
 */
async function deleteAgreement(agreementId) {
  if (!confirm(`⚠️ Are you sure you want to delete agreement ${agreementId}? This action is permanent and cannot be undone.`)) {
    return;
  }

  showToast('🗑️ Deleting agreement record...');
  try {
    // Delete from Firestore
    await firebase.firestore().collection('agreements').doc(agreementId).delete();
    
    // Also attempt to delete files from Firebase Storage if refs are available
    try {
      const storageRef = firebase.storage().ref();
      // Try to clean up files
      await storageRef.child(`agreements/${agreementId}/captured_selfie.png`).delete().catch(()=>{});
      await storageRef.child(`agreements/${agreementId}/customer_signature.png`).delete().catch(()=>{});
      await storageRef.child(`agreements/${agreementId}/nominee_signature.png`).delete().catch(()=>{});
      await storageRef.child(`agreements/${agreementId}/agreement_form.pdf`).delete().catch(()=>{});
    } catch (e) { /* ignore storage clean up failures */ }

    showToast('✅ Agreement deleted successfully.');
    await loadAgreementsList();
  } catch (err) {
    console.error('Delete agreement error:', err);
    showToast('❌ Failed to delete agreement.');
  }
}

/**
 * Send email via server-side PHP mail forwarder
 */
async function sendEmailPHP(to, subject, html, pdf_base64 = '', pdf_filename = '') {
  try {
    const payload = { to, subject, html };
    if (pdf_base64) {
      payload.pdf_base64 = pdf_base64;
      payload.pdf_filename = pdf_filename || 'Fairmont_Holiday_Agreement.pdf';
    }
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 90000); // 90 second timeout

    const response = await fetch('/api/crm/send-mail', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    const res = await response.json();
    console.log('PHP email delivery status:', res);
  } catch (err) {
    console.error('PHP mail helper failed:', err);
  }
}

/**
 * Manually trigger email forwarding to customer via Firebase Mail queue and PHP mailer
 */
async function forwardAgreementNow(agreementId) {
  const agr = allAgreements.find(a => a.agreementId === agreementId);
  if (!agr) return;

  showToast('✉️ Preparing mail forward...');
  try {
    const emailSubject = `Fairmont Club International Membership Agreement - ${agr.agreementId}`;
    const emailHtml = `<p>Dear <strong>${esc(agr.fullName)}</strong>,</p>
               <p>Please find attached your Fairmont Club International Membership Agreement (ID: <strong>${esc(agr.agreementId)}</strong>).</p>
               <p><a href="${agr.pdfUrl || '#'}" style="padding:10px 20px;background:#8e795e;color:#0f0f0f;text-decoration:none;border-radius:5px;font-weight:bold;">View & Download Agreement PDF</a></p>
               <p>For queries, write to us at <a href="mailto:sales@fairmontclub.com">sales@fairmontclub.com</a>.</p>
               <br>
               <p>Best Regards,<br><strong>Fairmont Club International</strong><br><span style="font-size:12px;color:#64748b;">(A Unit of Accor Club and Fivestar Alliance Private Limited)<br>LG01, Lower Ground Floor, Triangles Business Park, Plot No. D-233, Sector-63, Noida, Gautam Buddh Nagar, UP-201301</span><br>sales@fairmontclub.com</p>`;

    // Backup to Firestore
    try {
      firebase.firestore().collection('mail').add({
        to: agr.email,
        message: {
          subject: emailSubject,
          text: `Dear ${agr.fullName},\n\nPlease find attached your Fairmont Club International Membership Agreement (ID: ${agr.agreementId}).`,
          html: emailHtml
        }
      });
    } catch(e) {}

    // Recreate the PDF document, convert to base64, and attach to mail
    let pdfBase64 = '';
    let filename = `Fairmont_Agreement_${agr.memberId || 'Form'}_${agr.agreementId}.pdf`;
    try {
      const pdfResult = await window.PDFGenerator.generatePDF(agr, false);
      if (pdfResult && pdfResult.blob) {
        pdfBase64 = await blobToBase64(pdfResult.blob);
        filename = pdfResult.filename || filename;
      }
    } catch (pdfErr) {
      console.warn("Failed to generate PDF for manual forward:", pdfErr);
    }

    // Send directly via PHP with PDF attachment
    await sendEmailPHP(agr.email, emailSubject, emailHtml, pdfBase64, filename);

    // Update document status
    await firebase.firestore().collection('agreements').doc(agreementId).update({
      forwardStatus: 'sent',
      sentAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    showToast('✉️ Agreement forwarded to client!');
    
    // Refresh local list
    await loadAgreementsList();
    closeAgreementModal();
  } catch (err) {
    console.error('Mail forward error:', err);
    showToast('❌ Forward failed. Check console.');
  }
}

/**
 * Automatically check and forward scheduled agreements whose 15-day period has elapsed
 */
async function checkAndAutoForwardAgreements() {
  if (window.isReadOnlyAgreements) return; // Only write-enabled admins can update status

  try {
    const now = new Date();
    const db = firebase.firestore();
    // Fetch all scheduled agreements to avoid requiring a composite index on forwardStatus + forwardTimestamp
    const snap = await db.collection('agreements')
      .where('forwardStatus', '==', 'scheduled')
      .get();
      
    if (snap.empty) return;

    // Filter by timestamp in-memory to bypass index constraints
    const scheduledDocs = snap.docs.filter(doc => {
      const data = doc.data();
      const forwardTime = data.forwardTimestamp?.toDate ? data.forwardTimestamp.toDate() : new Date(data.forwardTimestamp);
      return forwardTime <= now;
    });

    if (scheduledDocs.length === 0) return;

    let count = 0;
    for (const doc of scheduledDocs) {
      const agr = doc.data();
      try {
        const emailSubject = `Fairmont Club International Membership Agreement - ${agr.agreementId}`;
        const emailHtml = `<p>Dear <strong>${esc(agr.fullName)}</strong>,</p>
                   <p>Please find attached your Fairmont Club International Membership Agreement (ID: <strong>${esc(agr.agreementId)}</strong>).</p>
                   <p><a href="${agr.pdfUrl || '#'}" style="padding:10px 20px;background:#8e795e;color:#0f0f0f;text-decoration:none;border-radius:5px;font-weight:bold;">View & Download Agreement PDF</a></p>
                   <br>
                   <p>Best Regards,<br><strong>Fairmont Club International</strong><br><span style="font-size:12px;color:#64748b;">(A Unit of Accor Club and Fivestar Alliance Private Limited)<br>LG01, Lower Ground Floor, Triangles Business Park, Plot No. D-233, Sector-63, Noida, Gautam Buddh Nagar, UP-201301</span><br>sales@fairmontclub.com</p>`;

        // Backup to Firestore
        try {
          await db.collection('mail').add({
            to: agr.email,
            message: {
              subject: emailSubject,
              text: `Dear ${agr.fullName},\n\nPlease find attached your Fairmont Club International Membership Agreement (ID: ${agr.agreementId}).`,
              html: emailHtml
            }
          });
        } catch(e) {}

        // Recreate the PDF document, convert to base64, and attach to mail
        let pdfBase64 = '';
        let filename = `Fairmont_Agreement_${agr.memberId || 'Form'}_${agr.agreementId}.pdf`;
        try {
          const pdfResult = await window.PDFGenerator.generatePDF(agr, false);
          if (pdfResult && pdfResult.blob) {
            pdfBase64 = await blobToBase64(pdfResult.blob);
            filename = pdfResult.filename || filename;
          }
        } catch (pdfErr) {
          console.warn("Failed to generate PDF for auto forward:", pdfErr);
        }

        // Send via PHP with PDF attachment
        await sendEmailPHP(agr.email, emailSubject, emailHtml, pdfBase64, filename);

        // Update status in Firestore
        await db.collection('agreements').doc(doc.id).update({
          forwardStatus: 'sent',
          sentAt: firebase.firestore.FieldValue.serverTimestamp()
        });

        count++;
      } catch (innerErr) {
        console.error(`Failed to auto-forward agreement ${doc.id}:`, innerErr);
      }
    }

    if (count > 0) {
      showToast(`✉️ Auto-forwarded ${count} pending agreements to clients!`);
      // Refresh list if we are currently viewing agreements
      if (document.getElementById('paneAgreements').classList.contains('active')) {
        await loadAgreementsList();
      }
    }
  } catch (err) {
    console.error('Auto-forward check failed:', err);
  }
}
