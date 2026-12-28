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
    alert(`❌ Member ID "${rawId}" not found in database.\nTry entering Agreement ID (FCI-AGR-...) or email, or fill client details manually.`);
    return;
  }

  // Autofill invoice form fields
  document.getElementById('invClientName').value    = userData.name;
  document.getElementById('invClientPhone').value   = userData.phone;
  document.getElementById('invClientEmail').value   = userData.email;
  document.getElementById('invClientAddress').value = userData.address;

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
  const year = date.getFullYear().toString().slice(-2);
  const month = ('0' + (date.getMonth() + 1)).slice(-2);
  const day = ('0' + date.getDate()).slice(-2);
  const random = Math.floor(1000 + Math.random() * 9000);
  return `INV-${year}${month}${day}-${random}`;
}

function formatDateToDDMMYYYY(dateString) {
  if (!dateString) return '';
  const parts = dateString.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateString;
}

async function generateInvoicePDF() {
  // Check inputs
  const memberId = document.getElementById('invMemberId').value.trim();
  const clientName = document.getElementById('invClientName').value.trim();
  const clientPhone = document.getElementById('invClientPhone').value.trim();
  const clientEmail = document.getElementById('invClientEmail').value.trim();
  const clientAddress = document.getElementById('invClientAddress').value.trim();
  const invoiceDate = document.getElementById('invDate').value;
  const serviceDesc = document.getElementById('invServiceDesc').value.trim();
  const totalValue = parseFloat(document.getElementById('invTotalValue').value) || 0;
  const amountReceived = parseFloat(document.getElementById('invAmountReceived').value) || 0;
  const paymentMethod = document.getElementById('invPaymentMethod').value;

  if (!clientName || !serviceDesc || !totalValue || !amountReceived) {
    alert("Please fill in the client name, service description, total value, and amount received.");
    return;
  }

  const invoiceNo = generateInvoiceNumber();
  const dueAmount = totalValue - amountReceived;
  const formattedDate = formatDateToDDMMYYYY(invoiceDate);

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  // Fonts & Colors
  const textColor = '#333333';
  const primaryColor = '#0f0f0f'; // Adjust to Fairmont Club theme if needed (e.g., #0f0f0f)
  const fairmontInk = '#8e795e'; 
  const margin = 14;

  // Header Data
  const companyName = "Fairmont Club International";
  const unitName = "(A Unit of Accor Club and Fivestar Alliance Private Limited)";
  const corpAddress = "Regd. Office: LG01, Lower Ground Floor, Triangles Business Park,";
  const hqAddress = "Plot No. D-233, Sector-63, Noida, Gautam Buddh Nagar, UP-201301";
  const companyPhone = 'Concierge: ' + (window.FAIRMONT_CRM_CONFIG?.brand?.helpline || 'Official Concierge Desk'), _legacyPhone = "Phone: Pending Official Helpline";
  const companyEmail = 'Email: ' + (window.FAIRMONT_CRM_CONFIG?.brand?.supportEmail || 'sales@fairmontclub.com'), _legacyEmail = "Email: sales@fairmontclub.com";
  const companyWebsite = "Website: www.fairmontclub.com";

  // Load Logo
  let logoImg = null;
  try {
    logoImg = await loadImage('/crm/logo-dark.png');
  } catch (e) {
    console.log("Logo could not be loaded.");
  }

  // Draw Logo
  if (logoImg) {
    doc.addImage(logoImg, 'PNG', margin, 14, 52, 13);
  } else {
    doc.setFontSize(22);
    doc.setTextColor(fairmontInk);
    doc.text("FAIRMONT CLUB INTERNATIONAL", margin, 25);
  }

  // Header Texts
  doc.setTextColor(fairmontInk);
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text(companyName, 200 - margin, 17.5, { align: 'right' });

  doc.setTextColor(textColor);
  doc.setFontSize(7.5);
  doc.setFont("helvetica", "normal");
  doc.text(unitName, 200 - margin, 22, { align: 'right' });
  doc.setFontSize(8);
  doc.text(corpAddress, 200 - margin, 26.5, { align: 'right' });
  doc.text(hqAddress, 200 - margin, 30.5, { align: 'right' });
  
  doc.setFont("helvetica", "bold");
  doc.text(companyPhone, 200 - margin, 35.5, { align: 'right' });
  doc.text(companyEmail, 200 - margin, 40, { align: 'right' });
  doc.text(companyWebsite, 200 - margin, 44.5, { align: 'right' });

  // Add a line below header
  doc.setDrawColor(230, 230, 230);
  doc.line(margin, 50, 200 - margin, 50);

  // Invoice Meta
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text(`Member ID: ${memberId || 'N/A'}`, margin, 60);
  doc.text(`Invoice No: ${invoiceNo}`, margin, 65);
  doc.text(`Date of Issue: ${formattedDate}`, margin, 70);

  // Billed To
  doc.setFontSize(12);
  doc.setTextColor(fairmontInk);
  doc.text("Billed To:", margin, 82);
  
  doc.setDrawColor(200, 220, 240);
  doc.line(margin, 85, 200 - margin, 85);

  doc.setFontSize(10);
  doc.setTextColor(textColor);
  doc.setFont("helvetica", "bold");
  doc.text("Client Name:", margin, 93);
  doc.setFont("helvetica", "normal");
  doc.text(clientName, margin + 25, 93);

  doc.setFont("helvetica", "bold");
  doc.text("Address:", margin, 99);
  doc.setFont("helvetica", "normal");
  doc.text(clientAddress || 'N/A', margin + 25, 99);

  doc.setFont("helvetica", "bold");
  doc.text("Phone:", margin, 105);
  doc.setFont("helvetica", "normal");
  doc.text(clientPhone || 'N/A', margin + 25, 105);

  doc.setFont("helvetica", "bold");
  doc.text("Email:", margin, 111);
  doc.setFont("helvetica", "normal");
  doc.text(clientEmail || 'N/A', margin + 25, 111);

  // Description of Service
  doc.setFontSize(12);
  doc.setTextColor(fairmontInk);
  doc.setFont("helvetica", "bold");
  doc.text("Description of Service", margin, 125);

  // Table
  const tableData = [
    ["1.", serviceDesc, `${totalValue}`, `${amountReceived}`]
  ];

  doc.autoTable({
    startY: 128,
    head: [["SR NO.", "DESCRIPTION OF SERVICES", "TOTAL AMOUNT (Rs.)", "AMOUNT RECEIVED (Rs.)"]],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [240, 240, 240],
      textColor: [50, 50, 50],
      fontStyle: 'bold',
      fontSize: 9,
      halign: 'center'
    },
    bodyStyles: {
      fontSize: 9,
      textColor: [60, 60, 60]
    },
    columnStyles: {
      0: { cellWidth: 20, halign: 'center' },
      1: { cellWidth: 80 },
      2: { cellWidth: 40, halign: 'right' },
      3: { cellWidth: 40, halign: 'right' }
    },
    margin: { left: margin, right: margin }
  });

  const finalY = doc.lastAutoTable.finalY + 10;

  // Totals Area
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  const totalsXLabel = 110; // moved further left to prevent overlap
  const totalsXValue = 186; // Right aligned
  
  doc.text("Total Package Value:", totalsXLabel, finalY);
  doc.setFont("helvetica", "normal");
  doc.text(`${totalValue}`, totalsXValue, finalY, { align: 'right' });

  doc.setFont("helvetica", "bold");
  doc.text("Total Advance Amount Received:", totalsXLabel, finalY + 6);
  doc.setFont("helvetica", "normal");
  doc.text(`${amountReceived}`, totalsXValue, finalY + 6, { align: 'right' });

  doc.setFont("helvetica", "bold");
  doc.text("Due Amount Remaining:", totalsXLabel, finalY + 12);
  doc.setFont("helvetica", "normal");
  doc.text(`${dueAmount}`, totalsXValue, finalY + 12, { align: 'right' });

  doc.setFont("helvetica", "bold");
  doc.text("Total Cost with GST (as per", totalsXLabel, finalY + 18);
  doc.text("Agreement):", totalsXLabel, finalY + 22);
  doc.setFont("helvetica", "normal");
  doc.text(`${totalValue}`, totalsXValue, finalY + 22, { align: 'right' });

  // Payment Method
  const pmY = finalY + 35;
  doc.setFontSize(11);
  doc.setTextColor(fairmontInk);
  doc.setFont("helvetica", "normal");
  doc.text("Payment Method: ", margin, pmY);
  doc.setTextColor(textColor);
  doc.text(paymentMethod, margin + 35, pmY);

  // Additional Details Box
  const adY = pmY + 8;
  doc.setFillColor(235, 243, 250);
  doc.setDrawColor(200, 220, 240);
  doc.roundedRect(margin, adY, 200 - (margin * 2), 40, 3, 3, 'FD');

  doc.setFontSize(11);
  doc.setTextColor(fairmontInk);
  doc.setFont("helvetica", "normal");
  doc.text("Additional Details:", margin + 5, adY + 8);

  doc.setFontSize(9);
  doc.setTextColor(textColor);
  const terms = [
    "• All disputes are subject to applicable agreed jurisdiction per Member Terms.",
    "• Prices are inclusive of all taxes.",
    "• All cheques are subject to clearing from bank.",
    "• Holiday amount is Non-Refundable."
  ];
  let currentAdY = adY + 16;
  terms.forEach(term => {
    doc.text(term, margin + 5, currentAdY);
    currentAdY += 6;
  });

  // Declaration
  const decY = adY + 50;
  doc.setFontSize(11);
  doc.setTextColor(fairmontInk);
  doc.text("Declaration:", margin, decY);

  doc.setFontSize(9);
  doc.setTextColor(textColor);
  doc.text("We declare that this invoice shows the actual price of the services described and that all particulars are true and correct.", margin, decY + 6);

  // Signatures / Footer
  const footY = decY + 25;
  
  doc.setDrawColor(220, 220, 220);
  doc.setLineDashPattern([1, 1], 0);
  doc.line(margin, footY, 200 - margin, footY);
  doc.setLineDashPattern([], 0); // Reset

  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text("Date:", margin, footY + 8);
  doc.setFont("helvetica", "normal");
  doc.text(formattedDate, margin, footY + 13);

  doc.setTextColor(fairmontInk);
  doc.setFont("helvetica", "bold");
  doc.text("From Fairmont Club International", 200 - margin, footY + 8, { align: 'right' });

  // GST Number centered
  doc.setTextColor(textColor);
  doc.setFontSize(10);
  doc.text("GSTIN: Updated Upon Final Compliance Filing", 105, footY + 25, { align: 'center' });

  doc.setFontSize(8);
  doc.setFont("helvetica", "italic");
  doc.text("Note: This is a system-generated invoice and does not require a signature or stamp.", 105, footY + 30, { align: 'center' });

  // Save the PDF locally
  const safeName = clientName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  const filename = `Invoice_${safeName}_${invoiceNo}.pdf`;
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
