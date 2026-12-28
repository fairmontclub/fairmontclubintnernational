/* ═══════════════════════════════════════════════════════════════
   FAIRMONT CLUB INTERNATIONAL — PDF Generator Service
   ═══════════════════════════════════════════════════════════════ */

window.PDFGenerator = (() => {
  
  // Helper to load image from URL / path and return a Promise
  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'Anonymous';
      
      const timeoutId = setTimeout(() => {
        reject(new Error("Image load timeout"));
      }, 5000);
      
      img.onload = () => {
        clearTimeout(timeoutId);
        resolve(img);
      };
      img.onerror = (e) => {
        clearTimeout(timeoutId);
        reject(e);
      };
      img.src = src;
    });
  }

  /**
   * Generates a professional PDF agreement and triggers download
   * @param {Object} data - Agreement details
   */
  /**
   * Generates a professional PDF agreement
   * @param {Object} data - Agreement details
   * @param {Boolean} triggerDownload - Whether to trigger browser download
   */
  async function generatePDF(data, triggerDownload = false) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    // A4 width: 210, height: 297
    const margin = 15;
    const contentWidth = 180;
    
    // Load logo
    const logoImg = await loadImage('/crm/logo-dark.png').catch(() => null);

    // ==========================================
    // PAGE 1: AGREEMENT DETAILS
    // ==========================================

    // --- Header ---
    if (logoImg) {
      doc.addImage(logoImg, 'PNG', margin, 12, 48, 12);
    }
    
    // Company Title & Address
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.setTextColor(15, 15, 15); // Navy #0f0f0f
    doc.text('FAIRMONT CLUB INTERNATIONAL', margin + 54, 16.5);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text('(A Unit of Accor Club and Fivestar Alliance Private Limited)', margin + 54, 21);
    doc.setFontSize(8);
    doc.text('Email: sales@fairmontclub.com | Website: www.fairmontclub.com', margin + 54, 25);
    doc.setFontSize(7);
    doc.text('Regd. Office: LG01, Lower Ground Floor, Triangles Business Park, Plot No. D-233, Sector-63, Noida, Gautam Buddh Nagar, UP-201301', margin + 54, 29.5);

    // Document Title (Right Aligned)
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(142, 121, 94); // Gold #8e795e
    doc.text('MEMBERSHIP AGREEMENT', 210 - margin, 17, { align: 'right' });
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(`Agreement ID: ${data.agreementId || '—'}`, 210 - margin, 21, { align: 'right' });
    doc.text(`Date: ${data.createdDateStr || '—'}`, 210 - margin, 25, { align: 'right' });

    // Gold separator line
    doc.setDrawColor(142, 121, 94); // Gold #8e795e
    doc.setLineWidth(0.8);
    doc.line(margin, 34.5, 210 - margin, 34.5);

    // Reusable field drawing helper
    function drawField(label, value, x, y, width) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139); // Slate 500
      doc.text(label.toUpperCase(), x, y);
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42); // Slate 900
      const valText = value || '—';
      const wrapped = doc.splitTextToSize(valText, width);
      doc.text(wrapped, x, y + 4);
    }

    // Section title helper
    function drawSectionHeader(title, y) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(15, 15, 15);
      doc.text(title, margin, y);
      
      doc.setDrawColor(226, 232, 240); // Slate 200
      doc.setLineWidth(0.4);
      doc.line(margin, y + 2, 210 - margin, y + 2);
    }

    // --- Section 1: Member Personal Details ---
    let yPos = 41.5;
    drawSectionHeader('1. MEMBER PERSONAL DETAILS', yPos);
    
    yPos += 8;
    drawField('Full Name', data.fullName, margin, yPos, 85);
    drawField('Father / Husband Name', data.fatherHusbandName, margin + 90, yPos, 90);

    yPos += 12;
    drawField('Member ID', data.memberId, margin, yPos, 40);
    drawField('Date of Birth', data.dob, margin + 45, yPos, 40);
    drawField('Gender', data.gender, margin + 90, yPos, 40);
    drawField('Occupation', data.occupation, margin + 135, yPos, 45);

    yPos += 12;
    drawField('Mobile Number', data.mobileNumber, margin, yPos, 40);
    drawField('Alternate Number', data.alternateNumber, margin + 45, yPos, 40);
    drawField('Email Address', data.email, margin + 90, yPos, 90);

    yPos += 12;
    drawField('Aadhaar Number', data.aadhaarNumber, margin, yPos, 40);
    drawField('PAN Number', data.panNumber, margin + 45, yPos, 40);
    drawField('City / State', `${data.city || '—'} / ${data.state || '—'}`, margin + 90, yPos, 50);
    drawField('Pincode', data.pincode, margin + 145, yPos, 35);

    yPos += 12;
    drawField('Permanent Address', data.fullAddress, margin, yPos, 180);

    // --- Section 2: Nominee Details ---
    yPos += 18;
    drawSectionHeader('2. NOMINEE DETAILS', yPos);
    
    yPos += 8;
    drawField('Nominee Name', data.nomineeName, margin, yPos, 60);
    drawField('Relation', data.nomineeRelation, margin + 65, yPos, 50);
    drawField('Nominee Mobile', data.nomineeMobileNumber, margin + 120, yPos, 60);

    yPos += 12;
    drawField('Nominee Address', data.nomineeAddress, margin, yPos, 180);

    // --- Section 3: Package Details ---
    yPos += 18;
    drawSectionHeader('3. MEMBERSHIP & PACKAGE DETAILS', yPos);

    yPos += 8;
    drawField('Membership Type', data.membershipType, margin, yPos, 180);

    yPos += 12;
    drawField('Duration', data.duration, margin, yPos, 60);
    drawField('Destinations', data.destination, margin + 65, yPos, 115);

    yPos += 12;
    drawField('Total Cost (INR)', data.totalCost ? `INR ${data.totalCost}` : '—', margin, yPos, 40);
    drawField('Initial Payment', data.initialPayment ? `INR ${data.initialPayment}` : '—', margin + 45, yPos, 40);
    drawField('Remaining Balance', data.remainingBalance ? `INR ${data.remainingBalance}` : '—', margin + 90, yPos, 40);
    drawField('EMI Details', data.emiDetails, margin + 135, yPos, 45);

    yPos += 12;
    drawField('Payment Method', data.paymentMethod, margin, yPos, 60);
    drawField('Payment Status', data.paymentStatus, margin + 65, yPos, 50);

    // --- Section 4: Photo & Signatures ---
    // Draw Border Box for Selfie on bottom right
    const photoX = 160;
    const photoY = yPos + 18;
    const photoW = 35;
    const photoH = 42;

    doc.setDrawColor(203, 213, 225); // Slate 300
    doc.setLineWidth(0.3);
    doc.rect(photoX, photoY, photoW, photoH);
    
    if (data.selfieUrl) {
      doc.addImage(data.selfieUrl, 'PNG', photoX + 1.5, photoY + 1.5, photoW - 3, photoH - 3);
    } else {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184);
      doc.text('Customer Photo', photoX + 7, photoY + 20);
      doc.text('(Not Captured)', photoX + 8, photoY + 24);
    }

    // Customer & Nominee Signatures
    const sigY = yPos + 26;
    
    // Customer Sig Area
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    doc.text('CUSTOMER SIGNATURE', margin, sigY - 2);
    doc.line(margin, sigY, margin + 60, sigY);
    if (data.customerSignatureUrl) {
      doc.addImage(data.customerSignatureUrl, 'PNG', margin + 5, sigY + 1, 50, 16);
    }

    // Nominee Sig Area
    doc.text('NOMINEE SIGNATURE', margin + 75, sigY - 2);
    doc.line(margin + 75, sigY, margin + 135, sigY);
    if (data.nomineeSignatureUrl) {
      doc.addImage(data.nomineeSignatureUrl, 'PNG', margin + 80, sigY + 1, 50, 16);
    }

    // Date & IP footer at bottom of page 1
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(`Digital Agreement ID: ${data.agreementId} | Created By: Admin | IP Verified`, margin, 281);
    doc.text('Regd. Office: LG01, Lower Ground Floor, Triangles Business Park, Plot No. D-233, Sector-63, Noida, Gautam Buddh Nagar, UP-201301', margin, 285.5);

    // ==========================================
    // PAGE 2: TERMS AND CONDITIONS
    // ==========================================
    doc.addPage();

    // Small logo and header on Page 2
    if (logoImg) {
      doc.addImage(logoImg, 'JPEG', margin, 12, 10, 10);
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 15, 15);
    doc.text('FAIRMONT CLUB INTERNATIONAL', margin + 13, 16);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text('(A Unit of Accor Club and Fivestar Alliance Private Limited)', margin + 13, 20.5);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(`Agreement ID: ${data.agreementId}`, 210 - margin, 18, { align: 'right' });

    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.4);
    doc.line(margin, 24, 210 - margin, 24);

    // Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(15, 15, 15);
    doc.text('MEMBERSHIP TERMS & CONDITIONS', 105, 36, { align: 'center' });

    let termsY = 46;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85); // Slate 700
    doc.setLineHeightFactor(1.4);

    const clauses = [
      {
            "title": "CANCELLATION POLICY",
            "text": ""
      },
      {
            "title": "",
            "text": "1. If the Second Party gives written intimation within 7 days from the date of purchase of the said Agreement than the full consideration as paid by the Second Party to First Party shall be transferred to the Second Party."
      },
      {
            "title": "",
            "text": "2. If the Second Party gives written intimation between 8 to 10 days from the date of purchase of the said Agreement then only the administration charges and the governmental charges will be deduct and rest amount will be transferred to the Second Party."
      },
      {
            "title": "",
            "text": "3. If the Second Party gives written intimation between 10 to 15 days from the date of purchase of the said Agreement then straight deduction of 30% of the Total cost and government taxes will be deduct by the First Party and rest amount will be transferred to the Second Party"
      },
      {
            "title": "",
            "text": "4. If the Second Party gives written intimation between 15 to 30 days from the date of purchase of the said Agreement then straight deduction of 40% of the Total cost and government taxes will be deduct by the First Party and rest amount will be transferred to the Second Party"
      },
      {
            "title": "",
            "text": "5. If the Second Party gives written intimation between 30 to 60 days from the date of purchase of the said Agreement then straight deduction of 60% of the Total cost and government taxes will be deduct by the First Party and rest amount will be transferred to the Second Party"
      },
      {
            "title": "",
            "text": "6. If the Second Party gives written intimation between 60 to 90 days from the date of purchase of the said Agreement then straight deduction of 75% of the Total cost and government taxes will be deduct by the First Party and rest amount will be transferred to the Second Party."
      },
      {
            "title": "",
            "text": "7. If the Second Party gives written intimation after the expiry of 90 days from the date of purchase of the said Agreement then the amount will be non-refundable under any circumstances."
      },
      {
            "title": "REFUND POLICY",
            "text": "Kindly note that in case of any valid point of dissatisfaction, the member can cancel their ownership within 7 days of availing their 1st holiday by writing to us at sales@fairmontclub.com, refund will be processed after deducting administration charges, ASF & GST."
      },
      {
            "title": "COOLING-OFF PERIOD",
            "text": ""
      },
      {
            "title": "",
            "text": "1. Cooling-Off: Within ten (10) days from the earlier of: i. Signup Date ii. Realization of Down Payment. The Client may request withdrawal by a signed written notice received at the registered office (LG01, Lower Ground Floor, Triangles Business Park, Plot No. D-233, Sector-63, Noida, Gautam Buddh Nagar, UP-201301). Administrative charges of 30% of Package Tariff, banking/ processing charges (e.g.,2%), and Taxes are deductible."
      },
      {
            "title": "",
            "text": "2. Post-Cooling-Off: After ten (10) days, withdrawal attracts: 50% administrative deduction of Package Tariff, deduction for consumed/availed offers or benefits, additional deduction of 15% per year beyond one year. Confirmed bookings are non-refundable and deemed consumed on no-show."
      },
      {
            "title": "",
            "text": "3. Termination for Cause: The Company may suspend/terminate for non-payment, breach of rules, abuse/ misconduct, or violation of law. Upon termination, amounts paid may be forfeited to the extent permissible by law. All refunds (if any based upon above policy) shall be processed within ninety (90) days without interest."
      },
      {
            "title": "",
            "text": "Note: The remaining amount after the aforesaid deductions will be credited to the Second Party in 90 working days directly."
      },
      {
            "title": "TERMS & CONDITIONS",
            "text": ""
      },
      {
            "title": "",
            "text": "1. The First Party, Fairmont Club International (A Unit of Accor Club and Fivestar Alliance Private Limited), agrees to give the vacation package of its Company to the Second Party on the request of Second Party, subject to the terms and conditions of this Agreement."
      },
      {
            "title": "",
            "text": "2. The Vacation Purchase Agreement is designed and offered to Individual only and is not valid for Corporate / Group Vacation. The application for this vacation needs to be submitted along with a copy of acceptable proof of identity and proof of address. The vacation charges mentioned should be paid via Cheque/ Cash/ Credit Card/ Debit Card/any Digital Mode favoring \"FAIRMONT CLUB INTERNATIONAL\" payable locally and should be submitted along with this Agreement. The First Party strongly recommends that Second Party checks the status of their payments made online with the username and password provided on their online receipt."
      },
      {
            "title": "",
            "text": "3. The Second Party hereby voluntarily confirms with free consent that sufficient time was given to him/her by the First Party to read and accept this Vacation Purchase Agreement."
      },
      {
            "title": "",
            "text": "4. The Second Party hereby voluntarily confirms with free consent that the contents of oral and written representations made by the representatives of the First Party are concurrent with the terms and conditions as mentioned in this Agreement."
      },
      {
            "title": "",
            "text": "5. It is understood by the Second Party that in order to maintain the properties, the Annual Subscription Fee/ Annual Maintainence Fee (\"ASF/ AMC\") is Rs. 12,000/- (Rupees Twelve Thousand Only) for T1 and Rs. 18,000/- (Rupees Eighteen Thousand Only) for T2. The mentioned amount is inclusive of taxation if any and such tax shall be borne by the Second Party"
      },
      {
            "title": "",
            "text": "6. In the interest of both the Parties, the ASF/AMC may be modified from time to time without prior notice to the Second Party. The Annual Subscription Fees/ Annual Maintainance Fee is payable online for every unit of 6N/7D before usage"
      },
      {
            "title": "",
            "text": "7. The ASF/AMC shall be payable every year from the date of the signing of this Agreement and if the Second Party fails to honor the payment of ASF/AMC for two Calendar years then the amount paid by the Second Party shall be forfeited and the Vacation Agreement would be canceled. The ASF/AMC is mandatorily payable irrespective of usage of the vacations/facilities/amenities by the Second Party"
      },
      {
            "title": "",
            "text": "8. The First Party under no circumstances shall have any liability to pay the interests or charges incurred in the purchase of the vacation charges by Credit Card / Debit Card /any mode of online / bank transaction"
      },
      {
            "title": "",
            "text": "9. Members are required to make full payment within 24 months from the date of purchase failing which the deposited amount shall be forfeited and no services in this regard can be availed."
      },
      {
            "title": "",
            "text": "10. The Second Party understands that the failure to clear any dues by the Second Party shall be considered as default and vacations cannot be utilized until all dues are cleared and failure to clear dues will result in forfeiture of all paid amounts."
      },
      {
            "title": "",
            "text": "11. The aforementioned termination and cancellation of package policy is not applicable when the Second Party has already availed any services including free complimentary vouchers from the First Party pursuant to this Agreement"
      },
      {
            "title": "",
            "text": "12. The written intimation of cancellation of the package will be entertained only at sales@fairmontclub.com with a valid justifiable reason or excuse."
      },
      {
            "title": "",
            "text": "13. The request for an international holidays, domestic holidays for 6 nights and 7 Days, and other incidental services will be entertained after the payment of full consideration by the Second Party and if the Second Party requests the First Party for the same without paying the whole consideration, then such action will be considered as Invalid and the Second Party the same may be allowed on the case-to-case basis at the discretion of the First Party."
      },
      {
            "title": "",
            "text": "14. Renting vacations can be done through your personal contacts, Fairmont Club International does not engage in renting any vacations."
      },
      {
            "title": "",
            "text": "15. As per the availability with Fairmont Club International, Food/pickup/drop/sightseeing can only be arranged on request at additional charges to be paid by the Second Party."
      },
      {
            "title": "",
            "text": "16. It is understood by the Second Party that only after submission of all the necessary documents and satisfactory verification of the same by Fairmont Club International, vacation vouchers will be issued to the Primary applicant at the address provided in this Agreement on confirmation of vacation with Fairmont Club International."
      },
      {
            "title": "",
            "text": "17. The Fairmont Club International vacationer consents to be regularly communicated via phone/mail/SMS, updates on new schemes & other Fairmont Club International vacationer value addition."
      },
      {
            "title": "",
            "text": "18. The Second Party understands that he/she shall only be entitled to claim a confirmed booking of vacation as per the Agreement after successful payment made in favor of Fairmont Club International. The company shall not be liable for any inconvenience, or hardship caused to the Second Party due to failed / incomplete vacations / AMC payments."
      },
      {
            "title": "",
            "text": "19. The Second Party affirms that the First Party has not given any authority to the representatives of the First Party to give any commitments/averments over and above the terms that are mentioned in this Agreement and the First Party will not be responsible for such act of representative being the agent as per the Indian Contract Act, 1872."
      },
      {
            "title": "",
            "text": "20. The Second Party understands that the Rules & Regulations of Fairmont Club International bind him/her. The decision of the management of Fairmont Club International would be final in all matters. Apart from these Terms & Conditions as mentioned above, all other statutes as applicable shall be binding on the Second Party. Any amendment or enactment of legislation resulting in additional obligations on the First Party or changing the nature of any activity undertaken by the First Party to the detriment of the First Party, then the provisions in this Agreement to the extent the additional obligations are imposed on the First Party and the provisions in this Agreement to the extent the law applicable is changing the nature of the activity undertaken by the First Party would be considered as extinguished before the amendment or enactment of the legislation coming into force and the company would not be held responsible for consequences of such changes."
      },
      {
            "title": "",
            "text": "21. The Second Party understands that he/she should furnish their change of address; telephone numbers etc.to Fairmont Club International Customer Care Department's official email sales@fairmontclub.com to keep the Second Party's record up to date."
      },
      {
            "title": "",
            "text": "22. The Second Party agrees and confirms that a claim or request can only be made by the Second Party for the property forming part at the time of making a property request and not otherwise."
      },
      {
            "title": "",
            "text": "23. That the benefits pursuant to this package shall be temporarily with held if the Second Party raises any dispute before any authority and the same shall be removed at appropriate time only pursuant to adjudication by Honorable Authorities."
      },
      {
            "title": "",
            "text": "24. Fairmont Club International reserves the right to alter, amend, change or modify the tour package and itineraries before or during the tour in the event that such changes may be necessitated due to unforeseen circumstances or factors beyond our control and Force Majeure events such as strikes, fairs, festivals, sports events, weather conditions, traffic problems, overbooking of hotels cancellation, closure of /restricted entry at a place, fire, flood, storm, earthquake, Lockdown, epidemic, pandemic, tempest, embargoes and/or any circumstances beyond the control of any Parties, viz., war (whether declared or undeclared), blockade, revolution, riots, insurrection, mobilization, civil commotion, strike, lockout, public enemies. In the event of such aforementioned circumstances, the Company shall promptly notify the Second Party same as soon as practicable and endeavor to provide you with available alternative options but under no circumstances refund or partial refund will be processed."
      },
      {
            "title": "",
            "text": "25. The Second Party acknowledges that he/she/they has/have been treated pleasantly and courteously and the Second Party entered into this Agreement at his/her/their free will, choice & accord and there is no compulsion or pressure, force or undue influence, misrepresentation exercised by Fairmont Club International and /or its agents/representatives."
      },
      {
            "title": "",
            "text": "26. The Second Party understands that he/she will have to pay taxes and other levies as levied by the Government i.e., Luxury Tax/other Taxes and additional taxes as may be applicable from time to time."
      },
      {
            "title": "",
            "text": "27. The Second Party agrees and confirms that the property shown at the time of execution of the Agreement is subject to modification."
      },
      {
            "title": "",
            "text": "28. The Second Party hereby confirms that only the INDIAN COUNTRY shall be given on the purchase of a 3-year vacation plan which shall be subject to availability."
      },
      {
            "title": "",
            "text": "29. The Second Party agrees and understands that if pursuant to the request made by the Second party to the First Party for reservation and thereafter the First Party proceeds further for the booking and gets consent from the Second Party then, no request for modification, cancellation etc shall be entertained and the request made shall be presumed as availed services."
      },
      {
            "title": "",
            "text": "30. www.fairmontclub.com is the official website of Fairmont Club International and subject to the availability, the Second Party has the right to use only those properties which are listed on the above-mentioned website. For any property other than those listed on the above-mentioned website, exchange fees will be applicable subject to availability with Fairmont Club International."
      },
      {
            "title": "",
            "text": "31. The Second Party acknowledges and voluntarily agrees that a minimum of 15 (fifteen) days prior intimation has to be provided for domestic holidays and 30 (Thirty) days prior intimation has to be provided for international holidays. The booking of room's shall be made as per the Vacation Plan opted by the member. The booking would be subject to availability at that time and tie-up with the concerned property. Any additional request for rooms made by a member of the Fairmont Club International Reservation Team shall be subject to availability and payment should be made in full. The Second Party understands and consents that he/she shall make the payment to avail of the additional services as per the actual prevailing tariff of the hotel at the confirmation of booking."
      },
      {
            "title": "",
            "text": "32. All the bookings can only be through a mobile application namely \"FAIRMONT CLUB INTERNATIONAL\" for hassle-free bookings."
      },
      {
            "title": "",
            "text": "33. The Second Party understands that if he/she takes 2 rooms for 2 Nights at one point of time pursuant to the vacations then the entire booking of 6 Nights/7 Days will be treated as completed under a 'STEP UP POLICY'."
      },
      {
            "title": "",
            "text": "34. The Second Party understands that any confirmed bookings are non-cancellable. If any cancellation request is raised in unforeseen circumstances, the same shall only be governed as per the cancellation policy of the Hotel."
      },
      {
            "title": "",
            "text": "35. The Second Party understands and undertakes that if he/she intends to gift any vacation to his/her relative/friends at any point in time; the same shall be compulsorily intimated to Fairmont Club International in writing followed by furnishing KYC of the receiver within 15 days. It is understood by the Second Party that no intimation/reminder shall be sent from Fairmont Club International in this respect and no vacation can be claimed if the same is not intimated in writing to Fairmont Club International."
      },
      {
            "title": "",
            "text": "36. That the Second Party understands and confirms that he/she can transfer part of his or her rights towards the vacations however the Second Party and such person to whom the right was transferred are not allowed to avail of the service of the First Party simultaneously and the right of the Second Party will be temporarily suspended."
      },
      {
            "title": "",
            "text": "37. The Second Party understands and consents to make advance payments to the Fairmont Club International reservation team in full to confirm the booking of the hotel where the tie-up hotel provides Meals/Gala dinner for its guests as per the mandated Hotel policy."
      },
      {
            "title": "",
            "text": "38. The services with respect to this Agreement shall be unavailable from the 24th day of December to the 5th day of January for every Calendar year and such period will be considered as Blackout Dates wherein no request to avail service will be entertained."
      },
      {
            "title": "",
            "text": "39. The Second Party understands and accepts the Grievance policy of the First Party."
      },
      {
            "title": "",
            "text": "40. In any event of grievances, any disputes, claims or differences arising under this Vacation Purchase Agreement the Parties herein shall follow three steps to resolve the same. Firstly; the issue shall be referred to Fairmont Club International Customer Care Team at support@fairmontclub.com. In the event where no resolution is reached secondly; it shall be referred to the Fairmont Club International Legal Officer at info@fairmontclub.com thereafter; if still the Parties fail to reach any resolution of the dispute, then the proceedings can be commenced in accordance with the provisions of Arbitration and Conciliation Act, 1996 only."
      },
      {
            "title": "",
            "text": "41. The terms and stipulations of this Agreement are final and no overwriting on this Agreement by any Parties to this Agreement shall be considered valid."
      },
      {
            "title": "",
            "text": "42. The Second Party understands the benefits available under the vacation schemes which are more particularly listed in this Agreement."
      },
      {
            "title": "",
            "text": "43. The Second Party further understands that no benefits other than those in this Agreement will be available to the Second Party."
      },
      {
            "title": "",
            "text": "44. The Second Party understands that this Agreement (in the printed form ONLY) supersedes any communication whether written or oral or any variation or handwritten remarks rewriting the printed agreement made by the Agents and/or Representatives of Fairmont Club International or Second Party to this Agreement and/or any other written communication issued by Fairmont Club International representatives (including on Company Agreement). Further, the Second Party understands that the benefits and terms of the vacations as set out in this Agreement are final and binding on Fairmont Club International and the Second Party."
      },
      {
            "title": "",
            "text": "45. That the Second Party understands and confirms the authenticity of the transaction and hence gives his free consent to not dispute the amount pursuant to this transaction either by way of Chargeback or by way of any other dispute mechanism."
      },
      {
            "title": "",
            "text": "46. The Second Party hereby declares that the particulars given above are true and correct. If any transaction is delayed or not affected at all for the reason of incomplete or incorrect information, the Second Party shall not hold Fairmont Club International responsible for any loss/damages/inconvenience caused due to the same."
      },
      {
            "title": "",
            "text": "47. The Second Party acknowledges and confirms that all the terms and conditions of Fairmont Club International shall be fully and completely binding on the Second Party after the signing of this Agreement by the Second Party and that any amendments to the same shall also be binding on Second Party."
      },
      {
            "title": "",
            "text": "48. The Second Party confirms that the Second Party shall not use the vouchers and/or offers if any, or the facilities offered pursuant to the offer, if any, for any improper or illegal or unlawful purposes/ activities or adopt or alter the same for any improper or illegal or unlawful gain."
      },
      {
            "title": "",
            "text": "49. The Second Party acknowledges that they have considered their present and future financial liabilities and the purchase of this vacation creates no undue financial burden on them."
      },
      {
            "title": "",
            "text": "50. The Second Party confirms after understanding that all bookings are subject to availability."
      },
      {
            "title": "",
            "text": "51. The Second Party hereby confirms that he/she have thoroughly read the aforesaid terms, conditions, and benefits/obligations as stated above. Second-Party understands and accepts the same willfully without any undue influence, misrepresentation and other elements which would render the Agreement void."
      }
];

    clauses.forEach(clause => {
      doc.setFont('helvetica', 'normal');
      const lines = doc.splitTextToSize(clause.text, contentWidth);
      const titleHeight = clause.title ? 6 : 0;
      const textHeight = clause.text ? lines.length * 3.5 : 0;
      const requiredHeight = titleHeight + textHeight + 4;
      
      if (termsY + requiredHeight > 280) {
        // Footer before adding page
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(148, 163, 184);
        doc.text(`Agreement ID: ${data.agreementId} | Fairmont Club International (A Unit of Accor Club and Fivestar Alliance Private Limited) — Digital Member Copy`, margin, 283);
        doc.text('Regd. Office: LG01, Lower Ground Floor, Triangles Business Park, Plot No. D-233, Sector-63, Noida, Gautam Buddh Nagar, UP-201301', margin, 287.5);
        
        doc.addPage();
        termsY = 20;
      }
      
      if (clause.title) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(15, 15, 15);
        doc.text(clause.title, margin, termsY);
        termsY += 5;
      }
      
      if (clause.text) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(51, 65, 85);
        doc.text(lines, margin, termsY);
        termsY += textHeight + 2;
      }
    });

    if (termsY + 40 > 280) {
      doc.addPage();
      termsY = 20;
    }

    // Signature Confirmation Box at bottom of Page 2
    doc.setDrawColor(142, 121, 94);
    doc.setLineWidth(0.5);
    doc.setFillColor(254, 252, 243); // Warm cream fill
    doc.rect(margin, 240, contentWidth, 32, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(142, 121, 94);
    doc.text('ELECTRONIC SIGNATURE RECORD & CERTIFICATION', margin + 5, 246);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    
    const certificationText = `This document was compiled and digitally signed by the customer (${data.fullName || '—'}) and nominee (${data.nomineeName || '—'}) in the presence of Fairmont Club International (A Unit of Accor Club and Fivestar Alliance Private Limited) admin officials. Both signatures were drawn securely on the web application. Time of submission: ${data.createdTimestampStr || '—'}. Unique Hash identifier: ${data.agreementId}-${Date.now().toString().slice(-6)}`;
    const certLines = doc.splitTextToSize(certificationText, contentWidth - 10);
    doc.text(certLines, margin + 5, 251);

    // Footer Page 2
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text('Fairmont Club International (A Unit of Accor Club and Fivestar Alliance Private Limited) — Digital Member Copy', margin, 281);
    doc.text('Regd. Office: LG01, Lower Ground Floor, Triangles Business Park, Plot No. D-233, Sector-63, Noida, Gautam Buddh Nagar, UP-201301', margin, 285.5);

    // --- Save & Download ---
    const filename = `Fairmont_Agreement_${data.memberId || 'Form'}_${data.agreementId}.pdf`;
    
    // Save to triggers a download dialog in user browser if requested
    if (triggerDownload) {
      doc.save(filename);
    }

    // Also return PDF as base64 dataURI so it can be uploaded to Firebase Storage
    const pdfBlob = doc.output('blob');
    return {
      blob: pdfBlob,
      filename: filename
    };
  }

  return {
    generatePDF
  };
})();
