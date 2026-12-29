/**
 * Fairmont Club International - Premium Voucher Generation & PDF Email Service
 * Multi-select vouchers → generates combined PDF → sends as email attachment
 */

(function () {

  // Polyfill / safeguard against html2canvas zero-dimension createPattern crash on mobile devices
  if (typeof window !== 'undefined' && window.CanvasRenderingContext2D) {
    (function () {
      var origCP = CanvasRenderingContext2D.prototype.createPattern;
      CanvasRenderingContext2D.prototype.createPattern = function (img, rep) {
        if (!img || img.width === 0 || img.height === 0) {
          var dummy = document.createElement('canvas');
          dummy.width = 1;
          dummy.height = 1;
          return origCP.call(this, dummy, rep || 'repeat');
        }
        return origCP.apply(this, arguments);
      };
    })();
  }
  
  let currentVoucherData = null;
  let generatedVoucherHtml = {};

  // ═══════════════════════════════════════
  //  STEP 1: Handle form submission
  // ═══════════════════════════════════════
  window.handleGenerateCoupon = async function (e) {
    e.preventDefault();
    try {

    const customerType = document.getElementById('couponCustomerType').value;
    const name = document.getElementById('couponName').value.trim();
    const email = document.getElementById('couponEmail').value.trim();
    const phone = document.getElementById('couponPhone').value.trim();

    if (!name || !email || !phone) {
      showCouponMsg('Please fill all required fields.', 'error');
      return;
    }

    // Show spinner
    const btnText = document.getElementById('couponBtnText');
    const spinner = document.getElementById('couponSpin');
    const btn = document.getElementById('btnGenerateCoupon');
    btn.disabled = true;
    btnText.style.display = 'none';
    spinner.style.display = 'block';

    // Generate unique voucher codes & persistent voucherId
    const voucherId = generateVoucherRecordId();
    const codes = {
      movie: generateVoucherCode('MOV'),
      holiday: generateVoucherCode('HOL'),
      savings: generateVoucherCode('SAV')
    };

    const issueDate = new Date();
    const expiryDate = new Date(issueDate);
    expiryDate.setFullYear(expiryDate.getFullYear() + 1);

    currentVoucherData = { 
      voucherId,
      name,
      email: email.toLowerCase(),
      phone,
      phoneNormalized: normalizePhone10(phone),
      customerType,
      codes,
      savedToDb: false,
      issueDate: issueDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }),
      expiryDate: expiryDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
    };

    // Setup review page
    document.getElementById('reviewCustomerName').textContent = name;
    
    // Clear previous selection
    const selectionArea = document.getElementById('voucherSelectionArea');
    selectionArea.innerHTML = '';
    
    // Reset Checkbox & Button
    document.getElementById('acceptVoucherTerms').checked = false;
    toggleSendVoucherBtn();

    // Render Voucher HTML for selection
    const htmlStrings = generatePremiumVoucherHTML(currentVoucherData);
    generatedVoucherHtml = htmlStrings;

    // Create cards for each voucher — CHECKBOXES for multi-select
    const vouchers = [
      { id: 'movie', title: '🎬 Movie Voucher', html: htmlStrings.movie },
      { id: 'holiday', title: '🌴 Holiday Gift Voucher', html: htmlStrings.holiday },
      { id: 'savings', title: '✈️ Holiday Savings Coupon', html: htmlStrings.savings }
    ];

    vouchers.forEach(function(v) {
      var card = document.createElement('label');
      card.className = 'voucher-select-card';
      card.style.cssText = 'display:flex; align-items:flex-start; gap:16px; padding:20px; border:2.5px solid #e2e8f0; border-radius:14px; cursor:pointer; transition:all 0.25s ease; background:#fff; margin-bottom:8px;';
      
      var checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.name = 'selectedVoucher';
      checkbox.value = v.id;
      checkbox.style.cssText = 'margin-top:12px; width:22px; height:22px; cursor:pointer; accent-color:#16a34a; flex-shrink:0;';
      
      // Update button state + highlight card on change
      checkbox.addEventListener('change', function() {
        toggleSendVoucherBtn();
        // Update card highlight
        var parent = this.closest('.voucher-select-card') || this.parentElement;
        if (this.checked) {
          parent.style.borderColor = '#16a34a';
          parent.style.backgroundColor = '#f0fdf4';
          parent.style.boxShadow = '0 0 0 3px rgba(22,163,74,0.12)';
        } else {
          parent.style.borderColor = '#e2e8f0';
          parent.style.backgroundColor = '#fff';
          parent.style.boxShadow = 'none';
        }
        // Update selection count
        updateSelectionCount();
      });

      var content = document.createElement('div');
      content.style.cssText = 'flex:1; overflow:hidden;';
      content.innerHTML = '<div style="font-weight:700; font-size:1rem; color:#0f0f0f; margin-bottom:12px; font-family:\'Playfair Display\',serif;">' + v.title + '</div><div style="transform:scale(0.85); transform-origin:top left; width:118%;">' + v.html + '</div>';

      card.appendChild(checkbox);
      card.appendChild(content);
      selectionArea.appendChild(card);
    });

    // Re-enable form
    btn.disabled = false;
    btnText.style.display = 'inline';
    spinner.style.display = 'none';

    // Switch pane to VoucherView
    try {
      if (typeof window.switchPane === 'function') {
        window.switchPane('voucherView', null);
      } else {
        document.querySelectorAll('.admin-pane').forEach(function(p) { 
          p.classList.remove('active'); 
          p.style.display = 'none'; 
        });
        document.querySelectorAll('.admin-sidebar-link').forEach(function(l) { 
          l.classList.remove('active'); 
        });
        var voucherPane = document.getElementById('paneVoucherView');
        if (voucherPane) {
          voucherPane.style.display = 'block';
          voucherPane.classList.add('active');
        }
      }
    } catch(navErr) {
      console.error('Navigation error:', navErr);
      alert('Navigation error: ' + navErr.message);
    }
    } catch(mainErr) {
      console.error('Voucher generation error:', mainErr);
      alert('Error: ' + mainErr.message);
      var btnEl = document.getElementById('btnGenerateCoupon');
      var btnTxtEl = document.getElementById('couponBtnText');
      var spinEl = document.getElementById('couponSpin');
      if (btnEl) btnEl.disabled = false;
      if (btnTxtEl) btnTxtEl.style.display = 'inline';
      if (spinEl) spinEl.style.display = 'none';
    }
  };

  // Show how many vouchers selected
  function updateSelectionCount() {
    var checked = document.querySelectorAll('input[name="selectedVoucher"]:checked');
    var countEl = document.getElementById('voucherSelectionCount');
    if (countEl) {
      countEl.textContent = checked.length + ' voucher' + (checked.length !== 1 ? 's' : '') + ' selected';
      countEl.style.color = checked.length > 0 ? '#16a34a' : '#94a3b8';
    }
  }

  // ═══════════════════════════════════════
  //  Enable/Disable Send Button
  // ═══════════════════════════════════════
  window.toggleSendVoucherBtn = function () {
    var isChecked = document.getElementById('acceptVoucherTerms').checked;
    var selectedVouchers = document.querySelectorAll('input[name="selectedVoucher"]:checked');
    var btn = document.getElementById('btnSendFinalVoucher');
    var btnDl = document.getElementById('btnDownloadVoucherLocal');

    if (isChecked && selectedVouchers.length > 0) {
      btn.disabled = false;
      btn.style.background = 'linear-gradient(135deg, #16a34a, #15803d)';
      btn.style.cursor = 'pointer';
      btn.style.boxShadow = '0 4px 16px rgba(22,163,74,0.25)';
      
      if (btnDl) {
        btnDl.disabled = false;
        btnDl.style.borderColor = '#16a34a';
        btnDl.style.color = '#16a34a';
        btnDl.style.cursor = 'pointer';
        btnDl.style.boxShadow = '0 4px 12px rgba(22,163,74,0.1)';
      }
    } else {
      btn.disabled = true;
      btn.style.background = '#94a3b8';
      btn.style.cursor = 'not-allowed';
      btn.style.boxShadow = 'none';
      
      if (btnDl) {
        btnDl.disabled = true;
        btnDl.style.borderColor = '#94a3b8';
        btnDl.style.color = '#94a3b8';
        btnDl.style.cursor = 'not-allowed';
        btnDl.style.boxShadow = 'none';
      }
    }
  };

  // Shared combined PDF generation helper
  async function generateCombinedPDF() {
    var selectedEls = document.querySelectorAll('input[name="selectedVoucher"]:checked');
    if (!selectedEls.length || !currentVoucherData) return null;

    var selectedTypes = [];
    selectedEls.forEach(function(el) { selectedTypes.push(el.value); });

    var jsPDF = window.jspdf.jsPDF;
    var pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    // A4 landscape: 297mm x 210mm

    var pdfHeaderHtml = 
      '<div style="text-align: center; margin-bottom: 20px; font-family: \'Playfair Display\', \'Georgia\', serif; width: 100%; border-bottom: 1.5px solid #eaeaea; padding-bottom: 12px; box-sizing: border-box;">' +
        '<div style="color: #d4af37; font-size: 18px; margin-bottom: 2px; letter-spacing: 2px;">✨ ❖ ✨</div>' +
        '<h1 style="color: #0f0f0f; margin: 0; font-size: 26px; font-weight: 700; letter-spacing: 4px; text-transform: uppercase;">Fairmont Club International</h1>' +
        '<div style="display: flex; align-items: center; justify-content: center; margin: 6px auto;">' +
          '<div style="width: 50px; height: 2px; background: #d4af37; border-radius: 1px; flex-shrink: 0;"></div>' +
          '<div style="width: 6px; height: 6px; border: 1px solid #d4af37; transform: rotate(45deg); margin: 0 8px; background: #0f0f0f; flex-shrink: 0;"></div>' +
          '<div style="width: 50px; height: 2px; background: #d4af37; border-radius: 1px; flex-shrink: 0;"></div>' +
        '</div>' +
        '<p style="color: #64748b; margin: 0; font-size: 9px; text-transform: uppercase; letter-spacing: 3px; font-weight: 600;">Premium Privilege Pass</p>' +
      '</div>';

    async function addHtmlToPdfPage(htmlContent, isFirstPage) {
      var container = null;
      try {
        if (!isFirstPage) {
          pdf.addPage('a4', 'landscape');
        }

        container = document.createElement('div');
        container.style.position = 'absolute';
        container.style.left = '-9999px';
        container.style.top = '0';
        container.style.width = '948px';
        container.style.minWidth = '948px';
        container.style.maxWidth = '948px';
        container.style.height = 'auto';
        container.style.overflow = 'visible';
        container.style.pointerEvents = 'none';
        container.innerHTML = '<div style="box-sizing: border-box; width:948px; min-width:948px; padding:24px; font-family: Arial, Helvetica, sans-serif; background: #fff;">' + htmlContent + '</div>';
        document.body.appendChild(container);

        if (document.fonts && document.fonts.ready) {
          try { await document.fonts.ready; } catch(e) {}
        }
        await new Promise(function(r) { setTimeout(r, 250); });

        var captureEl = container.firstElementChild;
        if (!captureEl) {
          throw new Error("Capture element not found in container");
        }

        var canvas = await html2canvas(captureEl, {
          scale: 2,
          useCORS: true,
          allowTaint: true,
          backgroundColor: '#ffffff',
          logging: false,
          scrollX: 0,
          scrollY: 0,
          windowWidth: 1200,
          onclone: function(clonedDoc) {
            // Guard against zero-dimension canvas pattern crash in iframe context
            if (clonedDoc.defaultView && clonedDoc.defaultView.CanvasRenderingContext2D) {
              var iframeProto = clonedDoc.defaultView.CanvasRenderingContext2D.prototype;
              var origCP = iframeProto.createPattern;
              iframeProto.createPattern = function(img, rep) {
                if (!img || img.width === 0 || img.height === 0) {
                  var dummy = clonedDoc.createElement('canvas');
                  dummy.width = 1;
                  dummy.height = 1;
                  return origCP.call(this, dummy, rep || 'repeat');
                }
                return origCP.apply(this, arguments);
              };
            }
          }
        });

        var imgData = canvas.toDataURL('image/jpeg', 0.92);
        var pageW = 297;
        var pageH = 210;
        var imgW = canvas.width;
        var imgH = canvas.height;
        var ratio = imgW / imgH;

        var margin = 10;
        var availW = pageW - (margin * 2);
        var availH = pageH - (margin * 2);
        var fitW, fitH;

        if (availW / availH > ratio) {
          fitH = availH;
          fitW = fitH * ratio;
        } else {
          fitW = availW;
          fitH = fitW / ratio;
        }

        var xOffset = margin + (availW - fitW) / 2;
        var yOffset = margin + (availH - fitH) / 2;

        pdf.addImage(imgData, 'JPEG', xOffset, yOffset, fitW, fitH);
      } catch (err) {
        console.error("Error in addHtmlToPdfPage:", err);
        throw err;
      } finally {
        if (container && container.parentNode) {
          container.parentNode.removeChild(container);
        }
      }
    }

    // Combine all selected vouchers on Page 1
    var vouchersHtmlCombined = '';
    for (var i = 0; i < selectedTypes.length; i++) {
      var vType = selectedTypes[i];
      var vHtml = generatedVoucherHtml[vType];
      if (i > 0) {
        // Add a small gap between stacked vouchers
        vouchersHtmlCombined += '<div style="margin-top: 15px; box-sizing: border-box;"></div>';
      }
      vouchersHtmlCombined += vHtml;
    }

    var pageHtml = pdfHeaderHtml + '<div style="margin-top: 15px; box-sizing: border-box;">' + vouchersHtmlCombined + '</div>';

    // Add Terms and Conditions right below it on the same page
    var termsPageHtml = 
      '<div style="margin-top: 25px; text-align: center; font-family: \'Playfair Display\', \'Georgia\', serif; width: 100%; border-bottom: 1.5px solid #eaeaea; padding-bottom: 8px; box-sizing: border-box;">' +
        '<p style="color: #64748b; margin: 0; font-size: 11px; text-transform: uppercase; letter-spacing: 3px; font-weight: 700;">Terms & Conditions</p>' +
      '</div>' +
      '<table style="width: 100%; border-collapse: collapse; border: none; table-layout: fixed; text-align: left; margin-top: 10px;">' +
        '<tr>' +
          '<td style="width: 50%; vertical-align: top; padding-right: 15px; font-size: 9px; color: #475569; line-height: 1.5; font-family: Arial, sans-serif; box-sizing: border-box;">' +
            '<div style="margin-bottom: 8px;"><strong style="color: #0f0f0f;">1. MOVIE VOUCHER:</strong> Promo code maximum limit Rs.500 valid only for movie tickets. The movie tickets will be available only for Monday to Thursday, not available for Friday to Sunday and gazetted holidays. Reservation against movie voucher can be done on 7 working days prior notification.</div>' +
            '<div style="margin-bottom: 8px;"><strong style="color: #0f0f0f;">2. HOLIDAY GIFT VOUCHER — VALIDITY:</strong> 1 Year Validity from date of issuance. Locations and properties are timely amended. Booking is purely subject to availability as per the off-peak season.</div>' +
            '<div style="margin-bottom: 8px;"><strong style="color: #0f0f0f;">3. ACCOMMODATION:</strong> The accommodation is in respect of a studio unit, which accommodates 2 adults and two kids below 8 years (same bed). Occupancy cannot be exceeded. Food and travel expenses to be borne by the recipient. It will expire in one year from the date of issuance.</div>' +
            '<div style="margin-bottom: 8px;"><strong style="color: #0f0f0f;">4. RESORT PROPERTIES:</strong> The voucher allows you to experience the Fairmont Club International associate properties. This offer is for off-peak accommodation which is defined by each resort.</div>' +
            '<div style="margin-bottom: 8px;"><strong style="color: #0f0f0f;">5. RESERVATION & BOOKING:</strong> Reservation for 2 Nights can be done on 15 working days prior notification. Reservation against movie voucher can be done on 7 working days prior notification.</div>' +
          '</td>' +
          '<td style="width: 50%; vertical-align: top; padding-left: 15px; font-size: 9px; color: #475569; line-height: 1.5; font-family: Arial, sans-serif; box-sizing: border-box;">' +
            '<div style="margin-bottom: 8px;"><strong style="color: #0f0f0f;">6. UTILITY CHARGES:</strong> Utility charges are applicable for accommodation of 2 nights (off-peak). Once the accommodation request is confirmed, the utility charges are non-refundable. If any government tax are there in a respective country, the same has to be borne by the recipient of this voucher.</div>' +
            '<div style="margin-bottom: 8px;"><strong style="color: #0f0f0f;">7. GENERAL CONDITIONS:</strong> All accommodations are subject to availability. This Voucher is to be produced to confirm the accommodation and guests are expected to produce the confirmation voucher and a photo identification issued by Govt./State while checking into the resorts. The Management reserves the right to offer alternative accommodation from the one stipulated on the confirmation letter. This voucher is not transferable, cannot be exchanged for cash and if not availed within the stipulated period will lapse.</div>' +
            '<div style="margin-bottom: 8px;"><strong style="color: #0f0f0f;">8. INTRODUCTORY DISCOUNT (SAVINGS COUPON):</strong> An exclusive introductory discount shall be applicable on the first One Time Holiday Package booked through Fairmont Club International (Rs. 10,000 discount on first International One Time Holiday Package, Rs. 5,000 discount on first Domestic One Time Holiday Package). Valid only on first package booking, cannot be clubbed with other offers.</div>' +
            '<div style="margin-bottom: 8px;"><strong style="color: #0f0f0f;">9. REDEMPTION:</strong> To redeem this voucher, please visit fairmontclub.com/vouchers or email us at sales@fairmontclub.com.</div>' +
            '<div style="border-top: 1px solid #e2e8f0; padding-top: 6px; margin-top: 6px; font-weight: bold; color: #0f0f0f;">Note: To redeem these vouchers, active membership with Fairmont Club International is a prerequisite as per our terms and conditions.</div>' +
          '</td>' +
        '</tr>' +
      '</table>';

    var combinedPageHtml = pageHtml + termsPageHtml;
    await addHtmlToPdfPage(combinedPageHtml, true);

    return pdf;
  }

  // ═══════════════════════════════════════
  //  STEP 2: Generate PDF & Send Email
  // ═══════════════════════════════════════
  window.handleSendFinalVoucher = async function () {
    var selectedEls = document.querySelectorAll('input[name="selectedVoucher"]:checked');
    if (!selectedEls.length || !currentVoucherData) return;

    var btnText = document.getElementById('sendVoucherBtnText');
    var spinner = document.getElementById('sendVoucherSpin');
    var btn = document.getElementById('btnSendFinalVoucher');

    btn.disabled = true;
    btnText.style.display = 'none';
    spinner.style.display = 'block';

    var typeLabels = { movie: 'Movie Voucher', holiday: 'Holiday Gift Voucher', savings: 'Holiday Savings Coupon' };

    try {
      // Collect selected voucher types
      var selectedTypes = [];
      selectedEls.forEach(function(el) { selectedTypes.push(el.value); });

      var selectedLabels = selectedTypes.map(function(t) { return typeLabels[t]; });
      var selectedCodes = selectedTypes.map(function(t) { return currentVoucherData.codes[t]; });

      showSendMsg('Generating PDF with ' + selectedTypes.length + ' voucher(s)... Please wait.', 'info');

      var pdf = await generateCombinedPDF();
      if (!pdf) throw new Error('Failed to generate PDF');

      // Convert PDF to base64
      var pdfBase64 = pdf.output('datauristring');
      var pdfRawBase64 = pdfBase64.split(',')[1];

      showSendMsg('Sending PDF to ' + currentVoucherData.email + '...', 'info');

      // Build email subject
      var subjectLine = 'Your Fairmont Club International Voucher' + (selectedTypes.length > 1 ? 's' : '') + ' — ' + selectedLabels.join(' + ');

      // Prepare email payload with PDF
      var payload = {
        to: currentVoucherData.email,
        subject: subjectLine,
        html: buildEmailBodyHTML(currentVoucherData, selectedLabels, selectedCodes),
        pdf_base64: pdfRawBase64,
        pdf_filename: 'Fairmont_Holiday_Voucher_' + currentVoucherData.name.replace(/\s+/g, '_') + '.pdf'
      };

      // Resolve mail endpoint: use global helper if available, else absolute production URL
      var mailUrl = (typeof getMailEndpoint === 'function') ? getMailEndpoint() : '/api/crm/send-mail';

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 90000); // 90s timeout for PDF payload & SMTP

      var resData;
      var response;
      try {
        response = await fetch(mailUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal
        });
        clearTimeout(timeoutId);

        // Guard: check Content-Type before parsing JSON
        var contentType = (response.headers.get('content-type') || '').toLowerCase();
        if (!response.ok) {
          var errBody = '';
          try { errBody = await response.text(); } catch(e) {}
          console.error('Mail server HTTP ' + response.status + ':', errBody.substring(0, 300));
          throw new Error('Mail server error (HTTP ' + response.status + '). Please try again.');
        }
        if (contentType.indexOf('application/json') === -1) {
          var rawBody = '';
          try { rawBody = await response.text(); } catch(e) {}
          console.error('Mail server returned non-JSON response:', rawBody.substring(0, 300));
          throw new Error('Mail server returned unexpected response. Please try again or use "Download PDF Locally".');
        }
        resData = await response.json();
      } catch (netErr) {
        clearTimeout(timeoutId);
        if (netErr.name === 'AbortError' || (netErr.message && netErr.message.includes('aborted'))) {
          throw new Error('Email sending timed out. Please check your internet connection and try again.');
        }
        throw netErr;
      }

      if (response && response.ok && resData && resData.status === 'success') {
        await saveIssuedVoucherToFirestore(selectedTypes, 'email_and_pdf');
        showSendMsg('✅ ' + selectedTypes.length + ' voucher(s) PDF sent to ' + currentVoucherData.email + ' & saved to registry!', 'success');

        if (typeof window.loadIssuedVouchers === 'function') {
          window.loadIssuedVouchers();
        }

        setTimeout(function() {
          document.getElementById('generateCouponForm').reset();
          document.getElementById('sendVoucherMsg').style.display = 'none';
          if (typeof goBackToCoupons === 'function') {
            goBackToCoupons();
          }
        }, 3000);
      } else {
        throw new Error((resData && resData.message) || 'Unknown error from mail server');
      }

    } catch (error) {
      console.error(error);
      showSendMsg('❌ Failed to send: ' + error.message, 'error');
    } finally {
      btn.disabled = false;
      btnText.style.display = 'inline';
      spinner.style.display = 'none';
    }
  };

  // ═══════════════════════════════════════
  //  STEP 3: Generate PDF & Download Locally
  // ═══════════════════════════════════════
  window.handleDownloadVoucherLocal = async function () {
    var selectedEls = document.querySelectorAll('input[name="selectedVoucher"]:checked');
    if (!selectedEls.length || !currentVoucherData) return;

    var btnText = document.getElementById('downloadVoucherBtnText');
    var spinner = document.getElementById('downloadVoucherSpin');
    var btn = document.getElementById('btnDownloadVoucherLocal');

    btn.disabled = true;
    btnText.style.display = 'none';
    spinner.style.display = 'block';

    try {
      showSendMsg('Generating PDF for download... Please wait.', 'info');

      var pdf = await generateCombinedPDF();
      if (!pdf) throw new Error('Failed to generate PDF');

      var filename = 'Fairmont_Holiday_Voucher_' + currentVoucherData.name.replace(/\s+/g, '_') + '.pdf';
      pdf.save(filename);

      var selectedTypesDl = [];
      selectedEls.forEach(function(el) { selectedTypesDl.push(el.value); });
      await saveIssuedVoucherToFirestore(selectedTypesDl, 'local_pdf');
      if (typeof window.loadIssuedVouchers === 'function') {
        window.loadIssuedVouchers();
      }

      showSendMsg('✅ PDF downloaded & voucher saved for phone/code lookup!', 'success');
      setTimeout(function() {
        document.getElementById('sendVoucherMsg').style.display = 'none';
      }, 3000);

    } catch (error) {
      console.error(error);
      showSendMsg('❌ Failed to download PDF: ' + error.message, 'error');
    } finally {
      btn.disabled = false;
      btnText.style.display = 'inline';
      spinner.style.display = 'none';
    }
  };

  // ═══════════════════════════════════════
  //  Build the email body HTML (text only, PDF is attached separately)
  // ═══════════════════════════════════════
  function buildEmailBodyHTML(data, labels, codes) {
    var codeRows = '';
    for (var i = 0; i < labels.length; i++) {
      codeRows += '<tr><td style="padding:10px 16px; font-size:14px; color:#334155; border-bottom:1px solid #e6dfd3;">' + labels[i] + '</td><td style="padding:10px 16px; font-size:16px; font-weight:700; color:#0f6b5e; letter-spacing:2px; border-bottom:1px solid #e6dfd3;">' + codes[i] + '</td></tr>';
    }

    return '<div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; color: #141b2d; background: #ffffff; border: 1px solid #e6dfd3; border-radius: 12px; overflow: hidden;">' +
      '<div style="background: linear-gradient(135deg, #141b2d, #1e2942); padding: 30px 24px; text-align: center; border-bottom: 2px solid #b08d57;">' +
        '<h1 style="color: #ffffff; margin: 0 0 8px 0; font-size: 22px; letter-spacing: 1.5px; text-transform: uppercase;">Fairmont Club International</h1>' +
        '<p style="color: #d6b884; margin: 0; font-size: 13px; letter-spacing: 1px;">Your Luxury Privilege Voucher' + (labels.length > 1 ? 's' : '') + '</p>' +
      '</div>' +
      '<div style="padding: 28px 24px;">' +
        '<h2 style="color: #141b2d; margin: 0 0 16px 0; font-size: 18px;">Dear ' + data.name + ',</h2>' +
        '<p style="line-height: 1.6; font-size: 14px; color: #475569;">We are delighted to present you with your exclusive <strong>Fairmont Club International</strong> voucher' + (labels.length > 1 ? 's' : '') + '. Please find your digital voucher PDF attached to this email.</p>' +
        '<div style="background: #faf8f4; border: 1px solid #e6dfd3; border-radius: 8px; margin: 20px 0; overflow: hidden;">' +
          '<table style="width: 100%; border-collapse: collapse;">' +
            '<tr style="background: #141b2d;"><th style="padding:10px 16px; color:#f0dfc2; font-size:12px; text-align:left; text-transform:uppercase; letter-spacing:1px;">Voucher Type</th><th style="padding:10px 16px; color:#f0dfc2; font-size:12px; text-align:left; text-transform:uppercase; letter-spacing:1px;">Code</th></tr>' +
            codeRows +
          '</table>' +
        '</div>' +
        '<p style="font-size: 13px; color: #475569; line-height: 1.6;">📎 <strong>Please download the attached PDF</strong> to view and save your voucher' + (labels.length > 1 ? 's' : '') + '.</p>' +
        '<p style="font-size: 12px; color: #64748b; line-height: 1.6; margin-top: 16px;">To verify or redeem online, visit <a href="https://fairmontclub.com/vouchers" style="color: #0f6b5e; font-weight: 600;">fairmontclub.com/vouchers</a> or email us at <a href="mailto:sales@fairmontclub.com" style="color: #0f6b5e; font-weight: 600;">sales@fairmontclub.com</a>.</p>' +
        '<p style="font-size: 11px; color: #94a3b8; margin-top: 20px; line-height: 1.5;">Terms and conditions apply. To redeem these vouchers, active membership with Fairmont Club International is a prerequisite as per our terms and conditions.</p>' +
      '</div>' +
      '<div style="background: #faf8f4; padding: 16px 24px; text-align: center; border-top: 1px solid #e6dfd3;">' +
        '<p style="font-size: 12px; color: #64748b; margin: 0;">Thanks &amp; Regards,<br><strong style="color:#141b2d;">Fairmont Club International</strong><br>(A Unit of Accor Club and Fivestar Alliance Private Limited)<br>LG01, Lower Ground Floor, Triangles Business Park, Plot No. D-233, Sector-63, Noida, Gautam Buddh Nagar, UP-201301<br>sales@fairmontclub.com</p>' +
      '</div>' +
    '</div>';
  }

  // ═══════════════════════════════════════
  //  Helpers
  // ═══════════════════════════════════════
  function showCouponMsg(text, type) {
    var msgEl = document.getElementById('couponMsg');
    if (!msgEl) return;
    msgEl.style.display = 'block';
    msgEl.textContent = text;
    if (type === 'error') {
      msgEl.style.backgroundColor = '#fef2f2';
      msgEl.style.color = '#991b1b';
      msgEl.style.border = '1px solid #fecaca';
    } else if (type === 'success') {
      msgEl.style.backgroundColor = '#f0fdf4';
      msgEl.style.color = '#166534';
      msgEl.style.border = '1px solid #bbf7d0';
    } else {
      msgEl.style.backgroundColor = '#eff6ff';
      msgEl.style.color = '#1e40af';
      msgEl.style.border = '1px solid #bfdbfe';
    }
  }

  function showSendMsg(text, type) {
    var msgEl = document.getElementById('sendVoucherMsg');
    if (!msgEl) return;
    msgEl.style.display = 'block';
    msgEl.textContent = text;
    if (type === 'error') {
      msgEl.style.backgroundColor = '#fef2f2';
      msgEl.style.color = '#991b1b';
      msgEl.style.border = '1px solid #fecaca';
    } else if (type === 'success') {
      msgEl.style.backgroundColor = '#f0fdf4';
      msgEl.style.color = '#166534';
      msgEl.style.border = '1px solid #bbf7d0';
    } else {
      msgEl.style.backgroundColor = '#eff6ff';
      msgEl.style.color = '#1e40af';
      msgEl.style.border = '1px solid #bfdbfe';
    }
  }

  function normalizePhone10(rawPhone) {
    var digits = String(rawPhone || '').replace(/\D/g, '');
    return digits.length >= 10 ? digits.slice(-10) : digits;
  }

  function generateVoucherRecordId() {
    var now = new Date();
    var y = now.getFullYear();
    var m = String(now.getMonth() + 1).padStart(2, '0');
    var d = String(now.getDate()).padStart(2, '0');
    var rand = Math.random().toString(36).substring(2, 8).toUpperCase();
    return 'VCH-' + y + m + d + '-' + rand;
  }

  async function saveIssuedVoucherToFirestore(selectedTypes, actionType) {
    try {
      if (!currentVoucherData || currentVoucherData.savedToDb) return true;
      if (typeof firebase === 'undefined' || !firebase.apps || !firebase.apps.length) return false;
      var db = firebase.firestore();
      var selectedCodesMap = {};
      var codeList = [];
      selectedTypes.forEach(function (t) {
        if (currentVoucherData.codes && currentVoucherData.codes[t]) {
          selectedCodesMap[t] = currentVoucherData.codes[t];
          codeList.push(currentVoucherData.codes[t]);
        }
      });
      if (!codeList.length) return false;

      var staffEmpId = (window.currentAdminEmpId || sessionStorage.getItem('fci_admin_empId') || '').toString().slice(0, 80);
      var staffName = (window.currentAdminName || sessionStorage.getItem('fci_admin_name') || '').toString().slice(0, 120);

      var payload = {
        voucherId: currentVoucherData.voucherId,
        name: currentVoucherData.name.slice(0, 150),
        email: currentVoucherData.email.toLowerCase(),
        phone: currentVoucherData.phone.slice(0, 30),
        phoneNormalized: currentVoucherData.phoneNormalized || normalizePhone10(currentVoucherData.phone),
        customerType: currentVoucherData.customerType === 'Member' ? 'Member' : 'Non-Member',
        selectedTypes: selectedTypes,
        codes: selectedCodesMap,
        codeList: codeList,
        issueDate: currentVoucherData.issueDate,
        expiryDate: currentVoucherData.expiryDate,
        status: 'active',
        actionType: actionType || 'email_and_pdf',
        createdBy: staffEmpId,
        createdByName: staffName,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      };

      await db.collection('vouchers').doc(currentVoucherData.voucherId).set(payload);
      currentVoucherData.savedToDb = true;
      return true;
    } catch (saveErr) {
      console.warn('Could not persist voucher to Firestore:', saveErr);
      return false;
    }
  }

  var allIssuedVouchersCache = [];

  window.filterIssuedVouchersTable = function () {
    renderIssuedVouchersRows(allIssuedVouchersCache);
  };

  function renderIssuedVouchersRows(list) {
    var tbody = document.getElementById('issuedVouchersTableBody');
    if (!tbody) return;
    var q = (document.getElementById('voucherRegistrySearch')?.value || '').trim().toLowerCase();
    var filtered = list.filter(function (v) {
      if (!q) return true;
      var hay = [
        v.voucherId, v.name, v.phone, v.phoneNormalized, v.email, v.customerType,
        Array.isArray(v.codeList) ? v.codeList.join(' ') : ''
      ].join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    if (!filtered.length) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:28px; color:#64748b;">No matching issued vouchers found yet.</td></tr>';
      return;
    }

    var escHtml = function (s) {
      return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };

    tbody.innerHTML = filtered.map(function (v) {
      var badgeBg = v.customerType === 'Member' ? 'background:#fef3c7;color:#92400e;border:1px solid #fde68a;' : 'background:#e2e8f0;color:#334155;border:1px solid #cbd5e1;';
      var codesHtml = (v.codeList || []).map(function (c) {
        return '<span style="display:inline-block;background:#f1f5f9;border:1px solid #cbd5e1;border-radius:4px;padding:2px 6px;font-family:monospace;font-size:0.74rem;font-weight:700;margin:2px 4px 2px 0;">' + escHtml(c) + '</span>';
      }).join('');
      var statusCls = v.status === 'active' ? 'active' : 'pending';
      return '<tr>' +
        '<td><strong>' + escHtml(v.name) + '</strong><br><span style="display:inline-block;font-size:0.65rem;font-weight:700;padding:2px 6px;border-radius:4px;margin-top:3px;' + badgeBg + '">' + escHtml(v.customerType) + '</span></td>' +
        '<td><div>' + escHtml(v.phone) + '</div><div style="font-size:0.75rem;color:#64748b;">' + escHtml(v.email) + '</div></td>' +
        '<td>' + codesHtml + '</td>' +
        '<td style="font-size:0.78rem;color:#475569;"><div>Issued: ' + escHtml(v.issueDate) + '</div><div>Valid: ' + escHtml(v.expiryDate) + '</div></td>' +
        '<td><span class="status-pill ' + statusCls + '">' + escHtml((v.status || 'active').toUpperCase()) + '</span></td>' +
        '<td style="font-size:0.76rem;color:#64748b;">' + escHtml(v.voucherId) + '</td>' +
      '</tr>';
    }).join('');
  }

  window.loadIssuedVouchers = async function () {
    var tbody = document.getElementById('issuedVouchersTableBody');
    if (!tbody) return;
    if (typeof firebase === 'undefined' || !firebase.apps || !firebase.apps.length) return;
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:24px; color:#64748b;">Loading issued vouchers...</td></tr>';
    try {
      var snap = await firebase.firestore().collection('vouchers').orderBy('createdAt', 'desc').limit(100).get();
      allIssuedVouchersCache = snap.docs.map(function (d) { return Object.assign({ voucherId: d.id }, d.data()); });
      renderIssuedVouchersRows(allIssuedVouchersCache);
    } catch (err) {
      console.warn('Could not load issued vouchers:', err);
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:24px; color:#991b1b;">Unable to load vouchers registry (' + (err.message || 'error') + ').</td></tr>';
    }
  };

  function generateVoucherCode(prefix) {
    var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    var result = '';
    for (var i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return 'FCI-' + prefix + '-' + result;
  }

  // ═══════════════════════════════════════════════════
  //  Generate Premium HTML strings for the 3 vouchers
  // ═══════════════════════════════════════════════════
  function generatePremiumVoucherHTML(data) {

    // ─────────── MOVIE VOUCHER ───────────
    var movieHtml = '<div style="box-sizing: border-box; border: 2px solid #b91c1c; border-radius: 16px; overflow: hidden; background: #fff; font-family: Arial, Helvetica, sans-serif;">' +
      '<div style="box-sizing: border-box; background-color: #7f1d1d; background: linear-gradient(135deg, #7f1d1d, #991b1b); padding: 16px 24px; display: flex; justify-content: space-between; align-items: center; min-height: 64px;">' +
        '<div>' +
          '<div style="color: #fecaca; font-size: 10px; text-transform: uppercase; letter-spacing: 2px;">Fairmont Club International</div>' +
          '<div style="color: #fff; font-size: 22px; font-weight: 800; margin-top: 4px; letter-spacing: 1px;">🎬 MOVIE VOUCHER</div>' +
        '</div>' +
        '<div style="text-align: right;">' +
          '<div style="color: #fecaca; font-size: 10px;">Member Category</div>' +
          '<div style="color: #fde68a; font-size: 14px; font-weight: 700;">' + data.customerType + '</div>' +
        '</div>' +
      '</div>' +
      '<div style="box-sizing: border-box; display: flex; gap: 20px; padding: 20px 24px; min-height: 180px;">' +
        '<div style="box-sizing: border-box; flex: 0 0 calc(58% - 10px); min-width: 0; border-right: 2px dashed #fecaca; padding-right: 20px;">' +
          '<div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 10px; padding: 14px; margin-bottom: 16px;">' +
            '<div style="font-size: 10px; color: #991b1b; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px;">Promo Code Max Limit</div>' +
            '<div style="font-size: 18px; font-weight: 800; color: #7f1d1d;">Rs. 500 <span style="font-size: 11px; font-weight: 400; color: #991b1b;">valid only for movie tickets</span></div>' +
          '</div>' +
          '<div style="font-size: 11px; color: #64748b; line-height: 1.5; margin-bottom: 12px;">Movie tickets available <strong>Monday to Thursday only</strong>. Not available Friday to Sunday and gazetted holidays. Reservation against movie voucher requires <strong>7 working days</strong> prior notification.</div>' +
          '<div style="background: #1e293b; color: #fff; display: inline-block; padding: 8px 16px; border-radius: 8px; font-weight: 700; letter-spacing: 2px; font-size: 13px;">' + data.codes.movie + '</div>' +
        '</div>' +
        '<div style="box-sizing: border-box; flex: 0 0 calc(42% - 10px); min-width: 0; display: flex; flex-direction: column; justify-content: center; gap: 12px;">' +
          '<div><div style="font-size: 9px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px;">Name</div><div style="font-size: 15px; font-weight: 700; color: #1e293b; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px;">' + data.name + '</div></div>' +
          '<div><div style="font-size: 9px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px;">Email</div><div style="font-size: 13px; color: #334155; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px;">' + data.email + '</div></div>' +
          '<div><div style="font-size: 9px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px;">Phone No.</div><div style="font-size: 13px; color: #334155; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px;">' + data.phone + '</div></div>' +
          '<div><div style="font-size: 9px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px;">Voucher Code</div><div style="font-size: 13px; font-weight: 600; color: #b91c1c; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px;">' + data.codes.movie + '</div></div>' +
        '</div>' +
      '</div>' +
      '<div style="background: #fef2f2; padding: 10px 24px; font-size: 10px; color: #991b1b; text-align: center; border-top: 1px solid #fecaca;">Valid for 1 year from date of issuance (' + data.issueDate + '). Expires: ' + data.expiryDate + ' • Fairmont Club International</div>' +
    '</div>';

    // ─────────── HOLIDAY GIFT VOUCHER ───────────
    var holidayHtml = '<div style="box-sizing: border-box; border: 2px solid #1e40af; border-radius: 16px; overflow: hidden; background: #fff; font-family: Arial, Helvetica, sans-serif;">' +
      '<div style="box-sizing: border-box; background-color: #1e3a8a; background: linear-gradient(135deg, #1e3a8a, #1e40af); padding: 16px 24px; display: flex; justify-content: space-between; align-items: center; min-height: 64px;">' +
        '<div>' +
          '<div style="color: #bfdbfe; font-size: 10px; text-transform: uppercase; letter-spacing: 2px;">Fairmont Club International</div>' +
          '<div style="color: #fff; font-size: 22px; font-weight: 800; margin-top: 4px; letter-spacing: 1px;">🌴 HOLIDAY GIFT VOUCHER</div>' +
        '</div>' +
        '<div style="text-align: right;">' +
          '<div style="color: #bfdbfe; font-size: 10px;">Member Category</div>' +
          '<div style="color: #fde68a; font-size: 14px; font-weight: 700;">' + data.customerType + '</div>' +
        '</div>' +
      '</div>' +
      '<div style="box-sizing: border-box; display: flex; gap: 20px; padding: 20px 24px; min-height: 180px;">' +
        '<div style="box-sizing: border-box; flex: 0 0 calc(58% - 10px); min-width: 0; border-right: 2px dashed #bfdbfe; padding-right: 20px;">' +
          '<div style="margin-bottom: 14px;"><div style="font-size: 10px; color: #1e40af; text-transform: uppercase; letter-spacing: 1px; font-weight: 700; margin-bottom: 6px;">🌍 International Holiday Destinations</div><div style="font-size: 11px; color: #475569; line-height: 1.6;">Budapest • United Kingdom • Tokyo • Scotland • Vienna • London • Barcelona</div></div>' +
          '<div style="margin-bottom: 14px;"><div style="font-size: 10px; color: #1e40af; text-transform: uppercase; letter-spacing: 1px; font-weight: 700; margin-bottom: 6px;">🇮🇳 Domestic Holiday Destinations</div><div style="font-size: 11px; color: #475569; line-height: 1.6;">Shimla • Cochin • Jim Corbett • Jaipur • Agra • Goa • Nainital • Manesar</div></div>' +
          '<div style="font-size: 10px; color: #64748b; line-height: 1.5; margin-bottom: 12px;">Studio unit for 2 adults + 2 kids below 8 yrs. 2 Nights accommodation (off-peak). Booking: 15 working days prior. Food & travel at recipient\'s expense. 1 Year validity.</div>' +
          '<div style="background: #1e3a8a; color: #fff; display: inline-block; padding: 8px 16px; border-radius: 8px; font-weight: 700; letter-spacing: 2px; font-size: 13px;">' + data.codes.holiday + '</div>' +
        '</div>' +
        '<div style="box-sizing: border-box; flex: 0 0 calc(42% - 10px); min-width: 0; display: flex; flex-direction: column; justify-content: center; gap: 12px;">' +
          '<div><div style="font-size: 9px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px;">Name</div><div style="font-size: 15px; font-weight: 700; color: #1e293b; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px;">' + data.name + '</div></div>' +
          '<div><div style="font-size: 9px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px;">Email</div><div style="font-size: 13px; color: #334155; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px;">' + data.email + '</div></div>' +
          '<div><div style="font-size: 9px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px;">Phone No.</div><div style="font-size: 13px; color: #334155; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px;">' + data.phone + '</div></div>' +
          '<div><div style="font-size: 9px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px;">Voucher Code</div><div style="font-size: 13px; font-weight: 600; color: #1e40af; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px;">' + data.codes.holiday + '</div></div>' +
        '</div>' +
      '</div>' +
      '<div style="background: #eff6ff; padding: 10px 24px; font-size: 10px; color: #1e40af; text-align: center; border-top: 1px solid #bfdbfe;">Valid for 1 year from date of issuance (' + data.issueDate + '). Expires: ' + data.expiryDate + ' • Fairmont Club International</div>' +
    '</div>';

    // ─────────── HOLIDAY SAVINGS COUPON ───────────
    var savingsHtml = '<div style="box-sizing: border-box; border: 2px solid #047857; border-radius: 16px; overflow: hidden; background: #fff; font-family: Arial, Helvetica, sans-serif;">' +
      '<div style="box-sizing: border-box; background-color: #064e3b; background: linear-gradient(135deg, #064e3b, #047857); padding: 16px 24px; display: flex; justify-content: space-between; align-items: center; min-height: 64px;">' +
        '<div>' +
          '<div style="color: #a7f3d0; font-size: 10px; text-transform: uppercase; letter-spacing: 2px;">Fairmont Club International</div>' +
          '<div style="color: #fff; font-size: 22px; font-weight: 800; margin-top: 4px; letter-spacing: 1px;">✈️ HOLIDAY SAVINGS COUPON</div>' +
        '</div>' +
        '<div style="text-align: right;">' +
          '<div style="color: #a7f3d0; font-size: 10px;">Member Category</div>' +
          '<div style="color: #fde68a; font-size: 14px; font-weight: 700;">' + data.customerType + '</div>' +
        '</div>' +
      '</div>' +
      '<div style="box-sizing: border-box; display: flex; gap: 20px; padding: 20px 24px; min-height: 180px;">' +
        '<div style="box-sizing: border-box; flex: 0 0 calc(58% - 10px); min-width: 0; border-right: 2px dashed #a7f3d0; padding-right: 20px;">' +
          '<div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 10px; padding: 14px; margin-bottom: 14px;">' +
            '<div style="font-size: 10px; color: #047857; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 6px;">Exclusive Introductory Discount</div>' +
            '<div style="font-size: 16px; font-weight: 800; color: #064e3b; margin-bottom: 4px;">₹10,000 OFF <span style="font-size: 11px; font-weight: 400;">on first International One Time Holiday Package</span></div>' +
            '<div style="font-size: 14px; font-weight: 700; color: #064e3b;">₹5,000 OFF <span style="font-size: 11px; font-weight: 400;">on first Domestic One Time Holiday Package</span></div>' +
          '</div>' +
          '<div style="font-size: 10px; color: #64748b; line-height: 1.5; margin-bottom: 12px;">Valid only on the first package booking. Cannot be clubbed with any other ongoing offers, promotions, or discounts. Subject to applicable company terms and policies.</div>' +
          '<div style="background: #064e3b; color: #fff; display: inline-block; padding: 8px 16px; border-radius: 8px; font-weight: 700; letter-spacing: 2px; font-size: 13px;">' + data.codes.savings + '</div>' +
        '</div>' +
        '<div style="box-sizing: border-box; flex: 0 0 calc(42% - 10px); min-width: 0; display: flex; flex-direction: column; justify-content: center; gap: 12px;">' +
          '<div><div style="font-size: 9px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px;">Name</div><div style="font-size: 15px; font-weight: 700; color: #1e293b; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px;">' + data.name + '</div></div>' +
          '<div><div style="font-size: 9px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px;">Email</div><div style="font-size: 13px; color: #334155; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px;">' + data.email + '</div></div>' +
          '<div><div style="font-size: 9px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px;">Phone No.</div><div style="font-size: 13px; color: #334155; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px;">' + data.phone + '</div></div>' +
          '<div><div style="font-size: 9px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px;">Valid Until</div><div style="font-size: 13px; font-weight: 600; color: #047857; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px;">' + data.expiryDate + '</div></div>' +
          '<div><div style="font-size: 9px; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px;">Voucher Code</div><div style="font-size: 13px; font-weight: 600; color: #047857; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px;">' + data.codes.savings + '</div></div>' +
        '</div>' +
      '</div>' +
      '<div style="background: #f0fdf4; padding: 10px 24px; font-size: 10px; color: #047857; text-align: center; border-top: 1px solid #bbf7d0;">Valid for 1 year from date of issuance (' + data.issueDate + '). Expires: ' + data.expiryDate + ' • Fairmont Club International</div>' +
    '</div>';

    return { movie: movieHtml, holiday: holidayHtml, savings: savingsHtml };
  }

})();
