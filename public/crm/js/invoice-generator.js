/**
 * Invoice Generator Logic
 */

function setInvoiceDateToToday() {
  const invDateInput = document.getElementById('invDate');
  if (invDateInput) {
    const today = new Date().toISOString().split('T')[0];
    invDateInput.value = today;
  }
}

// Call on load
document.addEventListener('DOMContentLoaded', () => {
  setInvoiceDateToToday();
});

async function fetchMemberForInvoice() {
  const memberIdInput = document.getElementById('invMemberId');
  const rawId = memberIdInput ? memberIdInput.value.trim() : '';

  if (!rawId) {
    alert('⚠️ Please enter a Member ID, Email, or Agreement ID to fetch.');
    return;
  }

  const upperId = rawId.toUpperCase();
  const lowerId = rawId.toLowerCase();

  const toast = (msg) => {
    if (typeof showToast === 'function') showToast(msg);
  };

  toast(`🔍 Searching member database for "${rawId}"...`);

  let userData = null;

  // ── Strategy 0: Direct lookup by Agreement ID (FCI-AGR-... format) ──
  if (upperId.startsWith('FCI-AGR-')) {
    try {
      const agrDoc = await firebase.firestore().collection('agreements').doc(rawId).get();
      if (agrDoc.exists) {
        const d = agrDoc.data();
        userData = {
          name:            d.fullName || d.name || '',
          phone:           d.mobileNumber || d.phone || '',
          email:           d.email || '',
          address:         d.fullAddress || d.address || '',
          state:           d.state || '',
          totalValue:      d.totalCost || '',
          amountReceived:  d.initialPayment || '',
          source:          'Agreement'
        };
      }
    } catch (e) {
      console.warn('Agreement doc lookup failed:', e);
    }

    if (!userData) {
      try {
        const agrSnap = await firebase.firestore().collection('agreements')
          .where('agreementId', '==', rawId)
          .limit(1)
          .get();
        if (!agrSnap.empty) {
          const d = agrSnap.docs[0].data();
          userData = {
            name:            d.fullName || d.name || '',
            phone:           d.mobileNumber || d.phone || '',
            email:           d.email || '',
            address:         d.fullAddress || d.address || '',
            state:           d.state || '',
            totalValue:      d.totalCost || '',
            amountReceived:  d.initialPayment || '',
            source:          'Agreement'
          };
        }
      } catch (e) {
        console.warn('Agreement search failed:', e);
      }
    }
  }

  // ── Strategy 1: Search `users` collection FIRST (Canonical Member Records) ──
  // Check in-memory allUsers first (fastest, case-insensitive)
  if (!userData && Array.isArray(window.allUsers) && window.allUsers.length > 0) {
    const matched = window.allUsers.find(u => {
      const uMid = (u.member_id || '').trim().toUpperCase();
      const uEmail = (u.email || '').trim().toLowerCase();
      const uPhone = (u.phone || '').trim();
      return (uMid && uMid === upperId) || (uEmail && uEmail === lowerId) || (uPhone && uPhone === rawId);
    });

    if (matched) {
      userData = {
        name:           matched.name || '',
        phone:          matched.phone || '',
        email:          matched.email || '',
        address:        matched.address || (matched.city ? matched.city : ''),
        state:          matched.state || '',
        totalValue:     matched.membership_amount || '',
        amountReceived: matched.advance_amount || '',
        source:         'Member'
      };
    }
  }

  // If not in in-memory array, query Firestore `users` collection
  if (!userData) {
    try {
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
            const d = res.data();
            userData = {
              name:           d.name || '',
              phone:          d.phone || '',
              email:          d.email || lowerId,
              address:        d.address || (d.city ? d.city : ''),
              state:          d.state || '',
              totalValue:     d.membership_amount || '',
              amountReceived: d.advance_amount || '',
              source:         'Member'
            };
            break;
          } else if (res.docs && res.docs.length > 0) {
            const d = res.docs[0].data();
            userData = {
              name:           d.name || '',
              phone:          d.phone || '',
              email:          d.email || '',
              address:        d.address || (d.city ? d.city : ''),
              state:          d.state || '',
              totalValue:     d.membership_amount || '',
              amountReceived: d.advance_amount || '',
              source:         'Member'
            };
            break;
          }
        }
      }
    } catch (e) {
      console.warn('Users collection query failed:', e);
    }
  }

  // ── Strategy 2: Fall back to `agreements` collection ONLY IF not found in users ──
  if (!userData) {
    try {
      const agrSnap = await firebase.firestore().collection('agreements')
        .where('memberId', 'in', [rawId, upperId])
        .get();

      if (!agrSnap.empty) {
        // Sort by createdAt descending to always pick the newest agreement
        const docs = agrSnap.docs.map(doc => doc.data());
        docs.sort((a, b) => {
          const tA = (a.createdAt && a.createdAt.seconds) ? a.createdAt.seconds : 0;
          const tB = (b.createdAt && b.createdAt.seconds) ? b.createdAt.seconds : 0;
          return tB - tA;
        });
        const d = docs[0];
        userData = {
          name:           d.fullName || d.name || '',
          phone:           d.mobileNumber || d.phone || '',
          email:           d.email || '',
          address:         d.fullAddress || d.address || '',
          state:           d.state || '',
          totalValue:      d.totalCost || '',
          amountReceived:  d.initialPayment || '',
          source:          'Agreement'
        };
      }
    } catch (e) {
      console.warn('Agreements fallback search failed:', e);
    }
  }

  if (!userData) {
    // Clear previous values so stale client details do not persist!
    document.getElementById('invClientName').value    = '';
    document.getElementById('invClientPhone').value   = '';
    document.getElementById('invClientEmail').value   = '';
    document.getElementById('invClientAddress').value = '';
    const stateEl = document.getElementById('invClientState');
    if (stateEl) stateEl.value = '';
    alert(`❌ Member ID "${rawId}" not found in database.\nTry entering Agreement ID (FCI-AGR-...) or email, or fill client details manually.`);
    return;
  }

  // Autofill invoice form fields
  document.getElementById('invClientName').value    = userData.name;
  document.getElementById('invClientPhone').value   = userData.phone;
  document.getElementById('invClientEmail').value   = userData.email;
  document.getElementById('invClientAddress').value = userData.address;
  const stateEl = document.getElementById('invClientState');
  if (stateEl) stateEl.value = userData.state || '';

  if (userData.totalValue && !document.getElementById('invTotalValue').value) {
    document.getElementById('invTotalValue').value = userData.totalValue;
  }
  if (userData.amountReceived && !document.getElementById('invAmountReceived').value) {
    document.getElementById('invAmountReceived').value = userData.amountReceived;
  }

  toast(`✅ Loaded details for ${userData.source}: ${userData.name || rawId}`);
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = src;
  });
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount).replace('₹', '').trim();
}

function generateInvoiceNumber() {
  const date = new Date();
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  // Indian financial year format e.g. FCI/26-27/XXXX
  const startYr = m >= 4 ? y : y - 1;
  const endYr = startYr + 1;
  const fy = `${startYr.toString().slice(-2)}-${endYr.toString().slice(-2)}`;
  const random = Math.floor(100 + Math.random() * 900);
  return `FCI/${fy}/${random}`;
}

function formatINRDecimal(amount) {
  const num = Number(amount) || 0;
  return num.toFixed(2);
}

function drawLabelValueLine(doc, label, value, x, y, maxValWidth, lineHeight = 4.6) {
  doc.setFont('times', 'bold');
  const labelText = `${label} `;
  const labelWidth = doc.getTextWidth(labelText);
  doc.text(labelText, x, y);

  doc.setFont('times', 'normal');
  const valStr = String(value || '—').trim();
  const firstSplit = doc.splitTextToSize(valStr, Math.max(25, maxValWidth - labelWidth));
  doc.text(firstSplit[0] || '', x + labelWidth, y);

  if (firstSplit.length === 1) {
    return y + lineHeight;
  }
  const consumedLen = firstSplit[0].length;
  const remainder = valStr.slice(consumedLen).trim();
  const restLines = doc.splitTextToSize(remainder, maxValWidth);
  restLines.forEach((line, idx) => {
    doc.text(line, x, y + (idx + 1) * lineHeight);
  });
  return y + (restLines.length + 1) * lineHeight;
}

function drawRightAlignedLabelValue(doc, label, value, rightX, y) {
  doc.setFont('times', 'normal');
  const valW = doc.getTextWidth(value);
  doc.text(value, rightX, y, { align: 'right' });
  doc.setFont('times', 'bold');
  doc.text(`${label} `, rightX - valW, y, { align: 'right' });
}

async function generateInvoicePDF() {
  const memberId = document.getElementById('invMemberId').value.trim();
  const clientName = document.getElementById('invClientName').value.trim();
  const clientPhone = document.getElementById('invClientPhone').value.trim();
  const clientEmail = document.getElementById('invClientEmail').value.trim();
  const clientState = document.getElementById('invClientState')?.value.trim() || '';
  const clientAddress = document.getElementById('invClientAddress').value.trim();
  const invoiceDate = document.getElementById('invDate').value;
  const serviceDesc = document.getElementById('invServiceDesc').value.trim() || 'Holiday Package (Sheet Attached For Details)';
  const totalValue = parseFloat(document.getElementById('invTotalValue').value) || 0;
  const amountReceived = parseFloat(document.getElementById('invAmountReceived').value) || 0;
  const gstRate = parseFloat(document.getElementById('invGstRate')?.value ?? '5');
  const paymentMethod = document.getElementById('invPaymentMethod').value || 'Transfer';
  const paymentType = document.getElementById('invPaymentType')?.value.trim() || (paymentMethod === 'Transfer' ? 'NEFT' : paymentMethod);
  const transactionId = document.getElementById('invTransactionId')?.value.trim() || 'NONE';
  const bankName = document.getElementById('invBankName')?.value.trim() || '—';
  const chequeCardNo = document.getElementById('invChequeCardNo')?.value.trim() || 'NONE';

  if (!clientName || !amountReceived) {
    alert("Please fill in Client Name and Amount Received.");
    return;
  }

  const invoiceNo = generateInvoiceNumber();
  const billedAmount = amountReceived;
  const packageTotal = totalValue || billedAmount;
  const dueAmount = Math.max(0, packageTotal - billedAmount);
  const baseAmount = gstRate > 0 ? billedAmount / (1 + gstRate / 100) : billedAmount;
  const gstAmount = billedAmount - baseAmount;
  const dateDisplay = invoiceDate || new Date().toISOString().split('T')[0];

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const margin = 14;
  const pageWidth = 210;
  const rightEdge = pageWidth - margin;
  const inkBlack = '#0f0f0f';
  const supportEmail = window.FAIRMONT_CRM_CONFIG?.brand?.supportEmail || 'sales@fairmontclub.com';
  const helpline = window.FAIRMONT_CRM_CONFIG?.brand?.helpline;
  const phoneDisplay = (helpline && !helpline.includes('Pending')) ? helpline : 'Concierge Desk (sales@fairmontclub.com)';
  const regdAddress = 'LG01, Lower Ground Floor, Triangles Business Park, Plot No. D-233, Sector-63, Noida, Gautam Buddh Nagar, UP-201301';

  // Load Fairmont Dark Logo
  let logoImg = null;
  try {
    logoImg = await loadImage('/crm/logo-dark.png');
  } catch (e) {
    console.log("Logo could not be loaded.");
  }

  // ── TOP HEADER (Matches sample layout cleanly with Fairmont branding) ──
  if (logoImg) {
    doc.addImage(logoImg, 'PNG', margin, 14, 54, 13.5);
  } else {
    doc.setFont('times', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(inkBlack);
    doc.text('Fairmont Club International', margin, 22);
  }

  // Invoice No & Date Top-Right
  doc.setFontSize(10);
  doc.setTextColor(inkBlack);
  drawRightAlignedLabelValue(doc, 'Invoice No:', invoiceNo, rightEdge, 18);
  drawRightAlignedLabelValue(doc, 'Date:', dateDisplay, rightEdge, 23);

  // Company Title, Unit, Address & Contact Block
  let y = 39;
  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(inkBlack);
  doc.text('Fairmont Club International', margin, y);

  doc.setFont('times', 'normal');
  doc.setFontSize(9);
  doc.text('(A Unit of Accor Club and Fivestar Alliance Private Limited)', margin, y + 4.5);

  y += 10;
  doc.setFontSize(9.5);
  let leftY = y;
  leftY = drawLabelValueLine(doc, 'Regd. Office:', regdAddress, margin, leftY, 108, 4.4);
  leftY = drawLabelValueLine(doc, 'Phone:', phoneDisplay, margin, leftY + 0.5, 108, 4.4);
  leftY = drawLabelValueLine(doc, 'Complaint Mail:', supportEmail, margin, leftY, 108, 4.4);
  leftY = drawLabelValueLine(doc, 'Official Mail:', supportEmail, margin, leftY, 108, 4.4);

  // Right side alignment: Website
  doc.setFontSize(9.5);
  drawRightAlignedLabelValue(doc, 'Website:', 'www.fairmontclub.com', rightEdge - 10, y);

  // ── SECTION HEADINGS: Buyer Details | Payment Details ──
  const sectionHeadY = Math.max(leftY + 6, 82);
  doc.setFont('times', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(inkBlack);
  doc.text('Buyer Details', margin, sectionHeadY);
  doc.text('Payment Details', 124, sectionHeadY);

  // Left Column: Buyer Details
  let buyerY = sectionHeadY + 10;
  doc.setFontSize(10);
  buyerY = drawLabelValueLine(doc, 'Name:', clientName.toUpperCase(), margin, buyerY, 100, 4.8);
  buyerY = drawLabelValueLine(doc, 'Email ID:', clientEmail || '—', margin, buyerY, 100, 4.8);
  buyerY = drawLabelValueLine(doc, 'Address:', (clientAddress || '—').toUpperCase(), margin, buyerY, 100, 4.8);
  buyerY = drawLabelValueLine(doc, 'Customer ID:', memberId || '—', margin, buyerY, 100, 4.8);
  buyerY = drawLabelValueLine(doc, 'Mobile No:', clientPhone || '—', margin, buyerY, 100, 4.8);
  buyerY = drawLabelValueLine(doc, 'State:', clientState || '—', margin, buyerY, 100, 4.8);

  // Right Column: Payment Details
  let payY = sectionHeadY + 10;
  payY = drawLabelValueLine(doc, 'Pay Mode:', paymentMethod, 124, payY, 72, 4.8);
  payY = drawLabelValueLine(doc, 'Payment Type:', paymentType, 124, payY, 72, 4.8);
  payY = drawLabelValueLine(doc, 'Transaction ID:', transactionId, 124, payY, 72, 4.8);
  payY = drawLabelValueLine(doc, 'Bank Name:', bankName, 124, payY, 72, 4.8);
  payY = drawLabelValueLine(doc, 'Cheque/Card No:', chequeCardNo, 124, payY, 72, 4.8);
  payY = drawLabelValueLine(doc, 'Amount:', `Rs. ${Math.round(billedAmount)}`, 124, payY, 72, 4.8);

  // ── PARTICULARS TABLE (Sample Minimal Style) ──
  let tableY = Math.max(buyerY, payY) + 12;
  doc.setFont('times', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(inkBlack);
  doc.text('S.No.', margin, tableY);
  doc.text('Particulars', margin + 22, tableY);
  doc.text('Amount', rightEdge, tableY, { align: 'right' });

  tableY += 6;
  doc.setFont('times', 'bold');
  doc.text('1.', margin, tableY);
  doc.setFont('times', 'normal');
  const partLines = doc.splitTextToSize(serviceDesc, 115);
  doc.text(partLines, margin + 22, tableY);
  doc.text(`Rs. ${formatINRDecimal(baseAmount)}`, rightEdge, tableY, { align: 'right' });

  const rowEndY = tableY + Math.max(1, partLines.length) * 4.8 + 4;

  // Subtotal line on right
  doc.setDrawColor(15, 15, 15);
  doc.setLineWidth(0.5);
  doc.line(150, rowEndY, rightEdge, rowEndY);

  let calcY = rowEndY + 5;
  doc.setFont('times', 'bold');
  doc.text(`Rs. ${formatINRDecimal(baseAmount)}`, rightEdge, calcY, { align: 'right' });

  if (gstRate > 0) {
    calcY += 5.5;
    doc.text('Add :', 118, calcY);
    doc.text(`IGST @${gstRate}%`, 148, calcY, { align: 'center' });
    doc.text(`Rs. ${formatINRDecimal(gstAmount)}`, rightEdge, calcY, { align: 'right' });
  }

  calcY += 5;
  doc.line(150, calcY, rightEdge, calcY);
  calcY += 5;
  doc.text('Total Amount', 148, calcY, { align: 'center' });
  doc.text(`Rs. ${formatINRDecimal(billedAmount)}`, rightEdge, calcY, { align: 'right' });
  doc.line(150, calcY + 2, rightEdge, calcY + 2);

  if (packageTotal > billedAmount) {
    calcY += 8;
    doc.setFont('times', 'normal');
    doc.setFontSize(9);
    doc.text(`Total Package Value: Rs. ${formatINRDecimal(packageTotal)}   |   Balance Remaining: Rs. ${formatINRDecimal(dueAmount)}`, rightEdge, calcY, { align: 'right' });
  }

  // ── TERMS AND CONDITIONS (Sample Minimal Style) ──
  let termsY = calcY + 14;
  doc.setFont('times', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(inkBlack);
  doc.text('Terms and Conditions', margin, termsY);

  termsY += 7;
  doc.setFont('times', 'normal');
  doc.setFontSize(10);
  const sampleTerms = [
    'All Cheques are subject to clearing from Bank.',
    'Holiday Amount is Non-Refundable.',
    'Sale of Holiday Package is Considered as "Sale" / "Supply of Service" under GST Act.',
  ];
  sampleTerms.forEach((line) => {
    doc.text('•', margin + 4, termsY);
    doc.text(line, margin + 9, termsY);
    termsY += 5.2;
  });

  // Footer Receipt Note
  doc.setFont('times', 'bold');
  doc.setFontSize(10);
  doc.text('This receipt is computer generated and no signature is required.', margin + 12, termsY + 9);

  // Save the PDF locally
  const safeName = clientName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  const safeInv = invoiceNo.replace(/[^a-z0-9]/gi, '_');
  const filename = `Fairmont_Invoice_${safeName}_${safeInv}.pdf`;
  doc.save(filename);

  // Send Email if clientEmail is provided
  if (clientEmail) {
    const pdfBase64 = doc.output('datauristring').split(',')[1];
    
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6;">
        <p>Dear Member,</p>
        <p>Warm Greetings from Fairmont Club International!</p>
        <p>It gives us immense pleasure to welcome you to The Fairmont Club International Family. Thank you for choosing us placing your valuable trust in our services.</p>
        <br>
        <p>Warm Regards,<br>Team Fairmont Club International.</p>
      </div>
    `;

    const emailPayload = {
      to: clientEmail,
      subject: `Invoice ${invoiceNo} from Fairmont Club International`,
      html: emailHtml,
      pdf_base64: pdfBase64,
      pdf_filename: filename
    };

    try {
      // Assuming showToast is available globally from admin-dashboard, otherwise fallback to console
      if (typeof showToast === 'function') showToast('📧 Sending invoice email...', 'info');
      
      fetch('/api/crm/send-mail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(emailPayload)
      }).then(res => res.json()).then(data => {
        if (data.status === 'success') {
          if (typeof showToast === 'function') showToast('✅ Invoice emailed to ' + clientEmail, 'success');
          else alert('✅ Invoice successfully emailed to ' + clientEmail);
        } else {
          console.error("Mail server error:", data.message);
          alert('⚠️ Invoice downloaded, but failed to send email: ' + data.message);
        }
      }).catch(err => {
        console.error("Fetch error:", err);
        alert('⚠️ Invoice downloaded, but failed to send email. Check network.');
      });
    } catch (e) {
      console.error(e);
    }
  }
}
