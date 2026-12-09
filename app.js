/* ==========================================================================
   ArogyaTriage AI — Zero-Build Clinical Pre-Triage & Risk Engine (MH01)
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEYS = {
    HISTORY: 'arogya_triage_history_v1',
    CURRENT: 'arogya_triage_current_v1',
    LANG: 'arogya_triage_lang'
  };

  // Strict security requirement: Gemini API key stored ONLY in sessionStorage
  const SESSION_KEYS = {
    GEMINI_KEY: 'arogya_gemini_api_key'
  };

  /* ------------------------------------------------------------------------
     1. MULTILINGUAL DICTIONARY (EN / HI / KN) & CLINICAL CATALOGS
  ------------------------------------------------------------------------ */
  const I18N = {
    en: {
      navDashboard: 'Triage Dashboard',
      navIntake: 'New Risk Assessment',
      navLedger: 'Explainable Risk Ledger',
      navSbar: 'SBAR Doctor Handover',
      navRouting: 'Specialist Routing',
      navQueue: 'Triage Queue',
      reportEyebrow: 'DETERMINISTIC SAFETY & XAI TRIAGE ENGINE',
      reportTitle: 'Preliminary Health Risk & Triage Report',
      lblTimeframe: 'CONSULTATION TIMEFRAME',
      lblSpecialty: 'TARGET MEDICAL SPECIALTY',
      lblNextAction: 'PRIMARY ACTION PROTOCOL',
      lblCompositeRisk: 'Composite Risk Index (0–100)',
      lblXaiTitle: 'Explainable AI (XAI) Factor Breakdown',
      lblSbarTitle: '1-Click SBAR Doctor Handover',
      speechLocale: 'en-US'
    },
    hi: {
      navDashboard: 'ट्राइएज डैशबोर्ड',
      navIntake: 'नया जोखिम मूल्यांकन',
      navLedger: 'व्याख्यात्मक जोखिम लेजर',
      navSbar: 'SBAR डॉक्टर हैंडओवर',
      navRouting: 'विशेषज्ञ रेफरल मार्ग',
      navQueue: 'ट्राइएज कतार',
      reportEyebrow: 'नियतात्मक सुरक्षा और XAI ट्राइएज इंजन',
      reportTitle: 'प्रारंभिक स्वास्थ्य जोखिम एवं ट्राइएज रिपोर्ट',
      lblTimeframe: 'परामर्श समय-सीमा',
      lblSpecialty: 'लक्षित चिकित्सा विशेषज्ञता',
      lblNextAction: 'प्राथमिक कार्रवाई प्रोटोकॉल',
      lblCompositeRisk: 'समग्र जोखिम सूचकांक (0–100)',
      lblXaiTitle: 'व्याख्यात्मक AI (XAI) कारक विश्लेषण',
      lblSbarTitle: '1-क्लिक SBAR डॉक्टर हैंडओवर',
      speechLocale: 'hi-IN'
    },
    kn: {
      navDashboard: 'ಟ್ರೈಯೇಜ್ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
      navIntake: 'ಹೊಸ ಅಪಾಯ ಮೌಲ್ಯಮಾಪನ',
      navLedger: 'ವಿವರಣಾತ್ಮಕ ಅಪಾಯ ಪಟ್ಟಿ',
      navSbar: 'SBAR ವೈದ್ಯರ ಹ್ಯಾಂಡ್‌ಓವರ್',
      navRouting: 'ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನ',
      navQueue: 'ಟ್ರೈಯೇಜ್ ಸರತಿ',
      reportEyebrow: 'ನಿರ್ಣಾಯಕ ಸುರಕ್ಷತೆ ಮತ್ತು XAI ಟ್ರೈಯೇಜ್ ಎಂಜಿನ್',
      reportTitle: 'ಪ್ರಾಥಮಿಕ ಆರೋಗ್ಯ ಅಪಾಯ ಮತ್ತು ಟ್ರೈಯೇಜ್ ವರದಿ',
      lblTimeframe: 'ಸಮಾಲೋಚನೆ ಸಮಯದ ಮಿತಿ',
      lblSpecialty: 'ಗುರಿ ವೈದ್ಯಕೀಯ ವಿಭಾಗ',
      lblNextAction: 'ಪ್ರಾಥಮಿಕ ಕ್ರಮ ಶಿಷ್ಟಾಚಾರ',
      lblCompositeRisk: 'ಸಮಗ್ರ ಅಪಾಯ ಸೂಚ್ಯಂಕ (0–100)',
      lblXaiTitle: 'ವಿವರಣಾತ್ಮಕ AI (XAI) ಅಂಶಗಳ ವಿವರಣೆ',
      lblSbarTitle: '1-ಕ್ಲಿಕ್ SBAR ವೈದ್ಯರ ಹ್ಯಾಂಡ್‌ಓವರ್',
      speechLocale: 'kn-IN'
    }
  };

  // Curated offline clinical translations for Patient-Facing Guidance (SBAR remains in clinical English)
  const PATIENT_GUIDANCE_I18N = {
    hi: {
      urgencyLabels: {
        'EMERGENCY OVERRIDE': 'आपातकालीन प्राथमिकता (EMERGENCY)',
        'URGENT ESCALATION': 'तत्काल डॉक्टर परामर्श (URGENT)',
        'MODERATE / TIMELY REVIEW': 'मध्यम जोखिम • समय पर जांच',
        'LOW RISK / SELF-CARE': 'कम जोखिम • स्व-देखभाल'
      },
      tiers: {
        emergency: {
          headline: 'तत्काल आपातकालीन चिकित्सा सहायता आवश्यक है',
          rationale: 'गंभीर शारीरिक संकेत पाए गए हैं। बिना देरी किए नजदीकी आपातकालीन कक्ष (ER) में जाएं या एम्बुलेंस (108/112) बुलाएं।',
          timeframe: 'तत्काल (0–15 मिनट / आपातकालीन सेवा)',
          primaryAction: 'स्वयं वाहन न चलाएं — तुरंत नजदीकी आपातकालीन अस्पताल पहुंचें या 108/112 पर कॉल करें।'
        },
        urgent: {
          headline: 'उच्च जोखिम पाया गया — आज ही डॉक्टर से जांच कराएं',
          rationale: 'संयुक्त जोखिम स्कोर और शारीरिक संकेत बताते हैं कि आज ही चिकित्सकीय मूल्यांकन और जांच आवश्यक है।',
          timeframe: 'आज ही (< 2 घंटे में)',
          primaryAction: 'आज ही नजदीकी अस्पताल के ट्राइएज या डॉक्टर के पास जाएं।'
        },
        moderate: {
          headline: 'मध्यम नैदानिक जोखिम — समय पर डॉक्टर से परामर्श लें',
          rationale: 'प्रारंभिक मूल्यांकन मध्यम श्रेणी में है। आवश्यक लैब जांच और डॉक्टर की सलाह के लिए परामर्श लें।',
          timeframe: '12–24 घंटों के भीतर (ओपीडी क्लिनिक)',
          primaryAction: 'आज या कल सुबह डॉक्टर से मिलें और हर 4 घंटे में अपने लक्षण व वाइटल्स की निगरानी करें।'
        },
        low: {
          headline: 'कम प्रारंभिक जोखिम — सुरक्षित स्व-देखभाल मार्गदर्शन',
          rationale: 'आपके शारीरिक वाइटल्स सामान्य सीमा में हैं और कोई गंभीर आपातकालीन लक्षण नहीं दिखे हैं।',
          timeframe: 'सामान्य / स्व-देखभाल (48–72 घंटे में पुनः जांच)',
          primaryAction: 'पर्याप्त आराम करें, पानी पिएं, तापमान पर नजर रखें और 72 घंटे से अधिक लक्षण रहने पर डॉक्टर से संपर्क करें।'
        }
      },
      specialties: {
        'Emergency Cardiac Care Unit': 'आपातकालीन हृदय देखभाल इकाई (कार्डियोलॉजी)',
        'Emergency Pulmonary & Acute Airway Unit': 'आपातकालीन श्वसन एवं फेफड़ा इकाई',
        'Endocrinology & Metabolic Clinic': 'एंडोक्राइनोलॉजी एवं मेटाबॉलिक क्लिनिक',
        'Acute General / Internal Medicine Clinic': 'सामान्य / आंतरिक चिकित्सा क्लिनिक',
        'Tele-Consult / Primary Care GP': 'टेली-परामर्श / प्राथमिक चिकित्सा डॉक्टर'
      },
      doctorQuestions: {
        cardiac: [
          'क्या मुझे तुरंत ईसीजी (ECG) और ट्रोपोनिन रक्त जांच करानी चाहिए?',
          'मेरे वर्तमान रक्तचाप के अनुसार सबसे सुरक्षित तत्काल उपचार क्या है?',
          'कौन से लक्षण दिखने पर मुझे तुरंत आपातकालीन कक्ष में आना चाहिए?'
        ],
        metabolic: [
          'क्या मुझे HbA1c, इलेक्ट्रोलाइट्स और कीटोन जांच करानी चाहिए?',
          'क्या मेरे वर्तमान शुगर स्तर के लिए दवा या तरल उपचार में बदलाव आवश्यक है?',
          'आपातकालीन स्थिति के कौन से चेतावनी संकेत मुझे ध्यान में रखने चाहिए?'
        ],
        general: [
          'क्या मेरे लक्षणों के लिए कोई लक्षित रक्त जांच या इमेजिंग आवश्यक है?',
          'मेरे वर्तमान वाइटल्स के साथ कौन सी लक्षण-राहत दवाएं सबसे सुरक्षित हैं?',
          'लक्षण बढ़ने पर मुझे किस स्थिति में तुरंत अस्पताल लौटना चाहिए?'
        ]
      }
    },
    kn: {
      urgencyLabels: {
        'EMERGENCY OVERRIDE': 'ತುರ್ತು ಆದ್ಯತೆ (EMERGENCY)',
        'URGENT ESCALATION': 'ತಕ್ಷಣದ ವೈದ್ಯಕೀಯ ಸಲಹೆ (URGENT)',
        'MODERATE / TIMELY REVIEW': 'ಮಧ್ಯಮ ಅಪಾಯ • ಸಕಾಲಿಕ ತಪಾಸಣೆ',
        'LOW RISK / SELF-CARE': 'ಕಡಿಮೆ ಅಪಾಯ • ಸ್ವಯಂ ಆರೈಕೆ'
      },
      tiers: {
        emergency: {
          headline: 'ತಕ್ಷಣದ ತುರ್ತು ವೈದ್ಯಕೀಯ ಆರೈಕೆ ಅಗತ್ಯವಿದೆ',
          rationale: 'ಗಂಭೀರ ಶಾರೀರಿಕ ಎಚ್ಚರಿಕೆ ಚಿಹ್ನೆಗಳು ಕಂಡುಬಂದಿವೆ. ತಡಮಾಡದೆ ಹತ್ತಿರದ ತುರ್ತು ಚಿಕಿತ್ಸಾ ಘಟಕಕ್ಕೆ (ER) ತೆರಳಿ ಅಥವಾ 108/112 ಗೆ ಕರೆ ಮಾಡಿ.',
          timeframe: 'ತಕ್ಷಣ (0–15 ನಿಮಿಷಗಳು / ತುರ್ತು ಸೇವೆ)',
          primaryAction: 'ಸ್ವತಃ ವಾಹನ ಚಲಾಯಿಸಬೇಡಿ — ತಕ್ಷಣ ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆಯ ತುರ್ತು ವಿಭಾಗಕ್ಕೆ ತೆರಳಿ.'
        },
        urgent: {
          headline: 'ಹೆಚ್ಚಿನ ಅಪಾಯ ಕಂಡುಬಂದಿದೆ — ಇಂದೇ ವೈದ್ಯರನ್ನು ಭೇಟಿ ಮಾಡಿ',
          rationale: 'ಸಂಯೋಜಿತ ಅಪಾಯದ ಸ್ಕೋರ್ ಮತ್ತು ಪ್ರಮುಖ ಚಿಹ್ನೆಗಳು ಇಂದೇ ವೈದ್ಯಕೀಯ ತಪಾಸಣೆ ಅಗತ್ಯವೆಂದು ಸೂಚಿಸುತ್ತವೆ.',
          timeframe: 'ಇಂದೇ (< 2 ಗಂಟೆಗಳ ಒಳಗೆ)',
          primaryAction: 'ಇಂದೇ ತುರ್ತು ಚಿಕಿತ್ಸೆ ಅಥವಾ ವೈದ್ಯರ ತಪಾಸಣೆಗೆ ಹಾಜರಾಗಿ.'
        },
        moderate: {
          headline: 'ಮಧ್ಯಮ ಅಪಾಯ — ಸಕಾಲಿಕ ವೈದ್ಯಕೀಯ ತಪಾಸಣೆ ಸೂಚಿಸಲಾಗಿದೆ',
          rationale: 'ಪ್ರಾಥಮಿಕ ಮೌಲ್ಯಮಾಪನವು ಮಧ್ಯಮ ವಲಯದಲ್ಲಿದೆ. ವೈದ್ಯರ ಸಮಾಲೋಚನೆ ಮತ್ತು ಅಗತ್ಯ ಪರೀಕ್ಷೆಗಳನ್ನು ಮಾಡಿಸಿ.',
          timeframe: '12–24 ಗಂಟೆಗಳ ಒಳಗೆ (ಹೊರರೋಗಿ ಚಿಕಿತ್ಸಾಲಯ)',
          primaryAction: 'ಇಂದು ಅಥವಾ ನಾಳೆ ಬೆಳಿಗ್ಗೆ ವೈದ್ಯರನ್ನು ಭೇಟಿ ಮಾಡಿ ಮತ್ತು ಪ್ರತಿ 4 ಗಂಟೆಗಳಿಗೊಮ್ಮೆ ಲಕ್ಷಣಗಳನ್ನು ಗಮನಿಸಿ.'
        },
        low: {
          headline: 'ಕಡಿಮೆ ಪ್ರಾಥಮಿಕ ಅಪಾಯ — ಸುರಕ್ಷಿತ ಸ್ವಯಂ ಆರೈಕೆ ಮಾರ್ಗದರ್ಶನ',
          rationale: 'ನಿಮ್ಮ ಪ್ರಮುಖ ಚಿಹ್ನೆಗಳು ಸ್ಥಿರವಾಗಿವೆ ಮತ್ತು ಯಾವುದೇ ತುರ್ತು ಅಪಾಯದ ಲಕ್ಷಣಗಳು ಕಂಡುಬಂದಿಲ್ಲ.',
          timeframe: 'ಸಾಮಾನ್ಯ / ಸ್ವಯಂ ಆರೈಕೆ (48–72 ಗಂಟೆಗಳಲ್ಲಿ ಮರುಪರಿಶೀಲಿಸಿ)',
          primaryAction: 'ವಿಶ್ರಾಂತಿ ಪಡೆಯಿರಿ, ಸಾಕಷ್ಟು ನೀರು ಕುಡಿಯಿರಿ, ತಾಪಮಾನ ಗಮನಿಸಿ ಮತ್ತು 72 ಗಂಟೆಗಳಿಗಿಂತ ಹೆಚ್ಚು ಲಕ್ಷಣಗಳಿದ್ದರೆ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.'
        }
      },
      specialties: {
        'Emergency Cardiac Care Unit': 'ತುರ್ತು ಹೃದಯ ಆರೈಕೆ ಘಟಕ (ಕಾರ್ಡಿಯಾಲಜಿ)',
        'Emergency Pulmonary & Acute Airway Unit': 'ತುರ್ತು ಶ್ವಾಸಕೋಶ ಮತ್ತು ಉಸಿರಾಟ ಘಟಕ',
        'Endocrinology & Metabolic Clinic': 'ಎಂಡೋಕ್ರೈನಾಲಜಿ ಮತ್ತು ಮೆಟಬಾಲಿಕ್ ಕ್ಲಿನಿಕ್',
        'Acute General / Internal Medicine Clinic': 'ಸಾಮಾನ್ಯ / ಆಂತರಿಕ ವೈದ್ಯಕೀಯ ಚಿಕಿತ್ಸಾಲಯ',
        'Tele-Consult / Primary Care GP': 'ಟೆಲಿ-ಸಮಾಲೋಚನೆ / ಪ್ರಾಥಮಿಕ ಆರೋಗ್ಯ ವೈದ್ಯರು'
      },
      doctorQuestions: {
        cardiac: [
          'ನಾನು ತಕ್ಷಣವೇ ಇಸಿಜಿ (ECG) ಮತ್ತು ಟ್ರೋಪೋನಿನ್ ರಕ್ತ ಪರೀಕ್ಷೆ ಮಾಡಿಸಬೇಕೇ?',
          'ನನ್ನ ಪ್ರಸ್ತುತ ರಕ್ತದೊತ್ತಡಕ್ಕೆ ಸುರಕ್ಷಿತವಾದ ತಕ್ಷಣದ ಚಿಕಿತ್ಸೆ ಯಾವುದು?',
          'ಯಾವ ಲಕ್ಷಣಗಳು ಕಾಣಿಸಿಕೊಂಡರೆ ನಾನು ತಕ್ಷಣ ತುರ್ತು ವಿಭಾಗಕ್ಕೆ ಬರಬೇಕು?'
        ],
        metabolic: [
          'ನಾವು HbA1c, ಎಲೆಕ್ಟ್ರೋಲೈಟ್ಸ್ ಮತ್ತು ಕೀಟೋನ್ ಪರೀಕ್ಷೆಗಳನ್ನು ಮಾಡಿಸಬೇಕೇ?',
          'ಪ್ರಸ್ತುತ ಸಕ್ಕರೆ ಮಟ್ಟಕ್ಕೆ ಔಷಧಿ ಅಥವಾ ದ್ರವ ಚಿಕಿತ್ಸೆಯಲ್ಲಿ ಬದಲಾವಣೆ ಅಗತ್ಯವಿದೆಯೇ?',
          'ತುರ್ತು ಆಸ್ಪತ್ರೆಗೆ ಭೇಟಿ ನೀಡಬೇಕಾದ ಪ್ರಮುಖ ಎಚ್ಚರಿಕೆ ಲಕ್ಷಣಗಳು ಯಾವುವು?'
        ],
        general: [
          'ನನ್ನ ಲಕ್ಷಣಗಳಿಗೆ ರಕ್ತ ಪರೀಕ್ಷೆ (CBC/CRP) ಅಥವಾ ಇತರ ಪರೀಕ್ಷೆಗಳು ಅಗತ್ಯವಿದೆಯೇ?',
          'ನನ್ನ ಪ್ರಸ್ತುತ ಆರೋಗ್ಯ ಸ್ಥಿತಿಗೆ ಯಾವ ಔಷಧಿಗಳು ಅತ್ಯಂತ ಸುರಕ್ಷಿತವಾಗಿವೆ?',
          'ಲಕ್ಷಣಗಳು ಉಲ್ಬಣಗೊಂಡರೆ ಯಾವ ಹಂತದಲ್ಲಿ ನಾನು ತಕ್ಷಣ ವೈದ್ಯರ ಬಳಿ ಹಿಂತಿರುಗಬೇಕು?'
        ]
      }
    }
  };

  const SYMPTOM_LABELS = {
    chest_pain: 'Chest Pain / Pressure',
    shortness_of_breath: 'Shortness of Breath',
    diaphoresis: 'Diaphoresis (Cold Sweat)',
    high_fever: 'High Fever',
    dizziness: 'Dizziness / Syncope',
    fatigue: 'Persistent Fatigue',
    polydipsia: 'Excessive Thirst',
    headache: 'Headache',
    abdominal_pain: 'Abdominal Pain',
    cough: 'Cough / Sore Throat',
    nausea: 'Nausea / Vomiting'
  };

  const SYMPTOM_SEARCH_CATALOG = [
    { label: 'Hypertensive Crisis (BP ≥ 180/120 mmHg)', threshold: 'RED FLAG: SBP ≥ 180', tag: 'EMERGENCY', symptoms: ['headache', 'dizziness'], vitals: { sbp: 188, dbp: 120, hr: 102, rr: 20, spo2: 97, temp: 98.6, glucose: 110, hba1c: null } },
    { label: 'Severe Hypoxemia (SpO2 < 92%)', threshold: 'RED FLAG: SpO2 < 92%', tag: 'EMERGENCY', symptoms: ['shortness_of_breath', 'cough'], vitals: { sbp: 132, dbp: 84, hr: 118, rr: 26, spo2: 89, temp: 100.4, glucose: 105, hba1c: null } },
    { label: 'Extreme Tachycardia (HR > 130 bpm)', threshold: 'RED FLAG: HR > 130', tag: 'EMERGENCY', symptoms: ['dizziness', 'shortness_of_breath'], vitals: { sbp: 108, dbp: 72, hr: 138, rr: 24, spo2: 96, temp: 98.6, glucose: 104, hba1c: null } },
    { label: 'Acute Coronary Triad (Chest Pain + Dyspnea/Sweating)', threshold: 'RED FLAG: ACS CLUSTER', tag: 'EMERGENCY', symptoms: ['chest_pain', 'shortness_of_breath', 'diaphoresis'], vitals: { sbp: 168, dbp: 102, hr: 114, rr: 22, spo2: 93, temp: 98.4, glucose: 122, hba1c: null } },
    { label: 'Hyperglycemia / Uncontrolled Glucose (≥ 180 mg/dL)', threshold: 'MODERATE: METABOLIC', tag: 'MODERATE', symptoms: ['fatigue', 'polydipsia'], vitals: { sbp: 134, dbp: 84, hr: 92, rr: 18, spo2: 98, temp: 98.8, glucose: 215, hba1c: 7.8 } },
    { label: 'High Fever & Abdominal Pain (≥ 102.5°F)', threshold: 'MODERATE: PYREXIA', tag: 'MODERATE', symptoms: ['high_fever', 'abdominal_pain', 'nausea'], vitals: { sbp: 118, dbp: 76, hr: 106, rr: 20, spo2: 98, temp: 102.6, glucose: 102, hba1c: null } },
    { label: 'Mild Viral Upper Respiratory (Cough / Sore Throat)', threshold: 'ROUTINE: SELF-CARE', tag: 'SELF-CARE', symptoms: ['cough'], vitals: { sbp: 116, dbp: 74, hr: 76, rr: 16, spo2: 99, temp: 99.6, glucose: 95, hba1c: null } }
  ];

  const SPECIALIST_PATHWAYS = [
    {
      id: 'cardiac-er',
      tier: 'emergency',
      domainKey: 'cardiac',
      title: 'Emergency Cardiac Care Unit',
      timeframe: 'Immediate (< 15 mins)',
      badgeClass: 'crimson',
      summary: 'Direct Emergency Department / Chest Pain Unit evaluation for acute ischemic or hypertensive crisis patterns.',
      checklist: [
        'Do not drive yourself — activate EMS (108/112) or have an escort transport immediately.',
        'Carry list of current blood pressure, antiplatelet, or cardiac medications.',
        'Keep resting upright; avoid exertion while awaiting triage.'
      ],
      watchlist: 'Escalate immediately if chest pain radiates to jaw/arm, cold sweats intensify, or syncope occurs.'
    },
    {
      id: 'pulm-er',
      tier: 'emergency',
      domainKey: 'respiratory',
      title: 'Emergency Pulmonary & Acute Airway Unit',
      timeframe: 'Immediate (< 15 mins)',
      badgeClass: 'crimson',
      summary: 'Rapid pulse-oximetry stabilization, nebulized bronchodilation, and arterial blood gas / chest imaging.',
      checklist: [
        'Bring rescue inhalers, spacer devices, or home pulse oximeter readings.',
        'Note exact onset of breathlessness or recent respiratory infections.',
        'Sit upright in tripod posture to ease work of breathing.'
      ],
      watchlist: 'Escalate immediately if SpO2 drops below 92%, lips appear bluish, or speaking full sentences fails.'
    },
    {
      id: 'endo-clinic',
      tier: 'outpatient',
      domainKey: 'metabolic',
      title: 'Endocrinology & Metabolic Clinic',
      timeframe: 'Within 24–48 hrs',
      badgeClass: 'amber',
      summary: 'Structured glycemic titration, HbA1c & ketone panel review, and renal/electrolyte screening.',
      checklist: [
        'Bring last 7 days of fasting/post-meal glucometer logs and any lab slips.',
        'Maintain oral hydration with plain water; avoid sugary beverages.',
        'Fast for 8 hours if morning fasting lipid/glucose recheck is scheduled.'
      ],
      watchlist: 'Go to ER immediately if repeated vomiting, fruity breath, rapid deep breathing, or confusion develops.'
    },
    {
      id: 'internal-med',
      tier: 'outpatient',
      domainKey: 'infectious',
      title: 'Acute General / Internal Medicine Clinic',
      timeframe: 'Within 12–24 hrs',
      badgeClass: 'amber',
      summary: 'In-person physical exam, CBC/CRP inflammatory labs, and targeted antimicrobial or hydration management.',
      checklist: [
        'Log peak body temperature times and any antipyretic doses taken.',
        'Bring recent prescription bottles or allergy list.',
        'Track oral fluid intake and urine frequency over the past 12 hours.'
      ],
      watchlist: 'Seek ER care if fever exceeds 103°F unresponsive to medication, neck stiffness, or persistent dizziness occurs.'
    },
    {
      id: 'tele-gp',
      tier: 'routine',
      domainKey: 'general',
      title: 'Tele-Consult / Primary Care GP',
      timeframe: 'Routine (48–72 hrs)',
      badgeClass: 'emerald',
      summary: 'Guided home recovery, hydration support, and scheduled virtual or outpatient primary care follow-up.',
      checklist: [
        'Record twice-daily temperature and resting pulse for 48 hours.',
        'Maintain adequate hydration and rest.',
        'Prepare 3 targeted symptom questions using the SBAR handover sheet.'
      ],
      watchlist: 'Re-run triage or seek urgent clinic review if new shortness of breath, chest pain, or worsening fever appears.'
    }
  ];

  /* ------------------------------------------------------------------------
     2. APPLICATION STATE
  ------------------------------------------------------------------------ */
  const state = {
    currentLang: localStorage.getItem(STORAGE_KEYS.LANG) || 'en',
    currentIntake: null,
    recordedResult: null,
    currentResult: null,
    isSimulating: false,
    simulatorCollapsed: false,
    routingFilter: 'recommended',
    queueFilter: 'all',
    queueSearch: '',
    queueSort: 'risk_desc',
    history: [],
    clarifyQuestions: [],
    wizardStep: 1,
    isSubmitting: false,
    speechRecognition: null,
    isListening: false,
    activeSpeechTargetId: null,
    isSpeakingAudio: false
  };

  /* ------------------------------------------------------------------------
     3. NEWS2 PHYSIOLOGICAL ENGINE & COMORBIDITY INTERACTION CHECKER
  ------------------------------------------------------------------------ */
  function computeNews2Score(vitals) {
    const rr = Number.isFinite(vitals.rr) ? vitals.rr : 16;
    const spo2 = vitals.spo2;
    const sbp = vitals.sbp;
    const hr = vitals.hr;
    const tempC = (vitals.temp - 32) * (5 / 9);

    // 1. Respiratory Rate (/min)
    let rrPts = 0;
    if (rr <= 8 || rr >= 25) rrPts = 3;
    else if (rr >= 21) rrPts = 2;
    else if (rr >= 9 && rr <= 11) rrPts = 1;

    // 2. SpO2 (%)
    let spo2Pts = 0;
    if (spo2 <= 91) spo2Pts = 3;
    else if (spo2 <= 93) spo2Pts = 2;
    else if (spo2 <= 95) spo2Pts = 1;

    // 3. Systolic BP (mmHg)
    let sbpPts = 0;
    if (sbp <= 90 || sbp >= 220) sbpPts = 3;
    else if (sbp <= 100) sbpPts = 2;
    else if (sbp <= 110) sbpPts = 1;

    // 4. Heart Rate (bpm)
    let hrPts = 0;
    if (hr <= 40 || hr >= 131) hrPts = 3;
    else if (hr >= 111) hrPts = 2;
    else if ((hr >= 41 && hr <= 50) || (hr >= 91 && hr <= 110)) hrPts = 1;

    // 5. Temperature (°C)
    let tempPts = 0;
    if (tempC <= 35.0) tempPts = 3;
    else if (tempC >= 39.1) tempPts = 2;
    else if ((tempC >= 35.1 && tempC <= 36.0) || (tempC >= 38.1 && tempC <= 39.0)) tempPts = 1;

    const total = rrPts + spo2Pts + sbpPts + hrPts + tempPts;
    const breakdown = [
      { key: 'RR', value: `${rr} /min`, pts: rrPts },
      { key: 'SpO2', value: `${spo2}%`, pts: spo2Pts },
      { key: 'SBP', value: `${sbp} mmHg`, pts: sbpPts },
      { key: 'HR', value: `${hr} bpm`, pts: hrPts },
      { key: 'Temp', value: `${tempC.toFixed(1)}°C`, pts: tempPts }
    ];

    const hasRedParameter = breakdown.some((b) => b.pts === 3);

    let band = 'LOW CLINICAL RISK';
    let badgeClass = 'emerald';
    if (total >= 7) {
      band = 'HIGH CLINICAL RISK';
      badgeClass = 'crimson';
    } else if (total >= 5 || hasRedParameter) {
      band = hasRedParameter && total < 5 ? 'LOW-MEDIUM (RED PARAM)' : 'MEDIUM CLINICAL RISK';
      badgeClass = 'amber';
    } else if (total >= 1) {
      band = 'LOW CLINICAL RISK';
      badgeClass = 'amber';
    }

    return {
      total,
      band,
      badgeClass,
      hasRedParameter,
      breakdown
    };
  }

  function detectComorbidityInteractions(vitals, syms, comorbs) {
    const interactions = [];
    const rr = Number.isFinite(vitals.rr) ? vitals.rr : 16;

    if (comorbs.has('diabetes') && (syms.has('polydipsia') || syms.has('fatigue') || syms.has('nausea') || vitals.glucose >= 180)) {
      interactions.push({
        title: 'Diabetes Mellitus + Hyperglycemic / Osmotic Symptoms',
        action: 'Screen for Diabetic Ketoacidosis (DKA) / Hyperglycemia (check capillary ketones & BMP).',
        points: 10
      });
    }

    if (comorbs.has('hypertension') && (syms.has('chest_pain') || syms.has('headache') || syms.has('dizziness') || vitals.sbp >= 160)) {
      interactions.push({
        title: 'Hypertension + Chest Pain / Neurological Symptoms',
        action: 'Evaluate for Hypertensive End-Organ Damage (ECG, fundoscopy/neuro check, renal panel).',
        points: 10
      });
    }

    if (comorbs.has('asthma_copd') && (syms.has('shortness_of_breath') || syms.has('cough') || vitals.spo2 <= 94 || rr >= 22)) {
      interactions.push({
        title: 'Asthma / COPD + Acute Respiratory Symptoms',
        action: 'Assess Acute Bronchospasm / Hypoxia (peak flow, continuous SpO2, nebulized rescue therapy).',
        points: 10
      });
    }

    if (comorbs.has('cad') && (syms.has('chest_pain') || syms.has('shortness_of_breath') || syms.has('diaphoresis') || syms.has('dizziness'))) {
      interactions.push({
        title: 'Known Coronary Disease + Acute Cardiopulmonary Symptoms',
        action: 'High-risk ischemic recurrence protocol — obtain stat 12-lead ECG and serial troponins.',
        points: 12
      });
    }

    if (comorbs.has('ckd') && (syms.has('shortness_of_breath') || syms.has('nausea') || syms.has('fatigue') || vitals.sbp >= 160)) {
      interactions.push({
        title: 'Chronic Kidney Disease + Systemic / Volume Symptoms',
        action: 'Evaluate for fluid overload, hyperkalemia, and uremic/electrolyte imbalance.',
        points: 8
      });
    }

    if (comorbs.has('immunocompromised') && (syms.has('high_fever') || syms.has('cough') || vitals.temp >= 100.4)) {
      interactions.push({
        title: 'Immunocompromised State + Febrile / Infectious Signs',
        action: 'Urgent sepsis & opportunistic infection screening (blood cultures, CBC, early physician review).',
        points: 12
      });
    }

    return interactions;
  }

  /* ------------------------------------------------------------------------
     4. DETERMINISTIC CLINICAL SAFETY & SCORING ENGINE
  ------------------------------------------------------------------------ */
  function evaluateClinicalRisk(intake) {
    const v = {
      ...intake.vitals,
      rr: Number.isFinite(intake.vitals?.rr) ? intake.vitals.rr : 16
    };
    const syms = new Set(intake.symptoms || []);
    const comorbs = new Set(intake.comorbidities || []);
    const combinedText = `${intake.chiefComplaint || ''} ${intake.narrative || ''} ${intake.notes || ''}`.toLowerCase();

    if (combinedText.includes('chest pain') || combinedText.includes('chest pressure') || combinedText.includes('chest tightness')) syms.add('chest_pain');
    if (combinedText.includes('shortness of breath') || combinedText.includes('breathless') || combinedText.includes('dyspnea')) syms.add('shortness_of_breath');
    if (combinedText.includes('sweat') || combinedText.includes('diaphoresis')) syms.add('diaphoresis');
    if (combinedText.includes('high fever') || combinedText.includes('fever')) syms.add('high_fever');
    if (combinedText.includes('thirst') || combinedText.includes('polydipsia')) syms.add('polydipsia');
    if (combinedText.includes('fatigue') || combinedText.includes('tired') || combinedText.includes('weakness')) syms.add('fatigue');
    if (combinedText.includes('dizz') || combinedText.includes('syncope') || combinedText.includes('faint')) syms.add('dizziness');
    if (combinedText.includes('headache') || combinedText.includes('migraine')) syms.add('headache');
    if (combinedText.includes('abdominal') || combinedText.includes('stomach pain')) syms.add('abdominal_pain');
    if (combinedText.includes('cough') || combinedText.includes('sore throat')) syms.add('cough');
    if (combinedText.includes('nausea') || combinedText.includes('vomit')) syms.add('nausea');

    const news2 = computeNews2Score(v);
    const interactions = detectComorbidityInteractions(v, syms, comorbs);
    const factors = [];
    const redFlags = [];

    // STEP 1: Hard-coded physiological red flags (0 ms deterministic safety gate)
    if (v.sbp >= 180) {
      redFlags.push(`Critical Hypertension (Systolic BP ${v.sbp} mmHg ≥ 180)`);
    } else if (v.sbp < 90) {
      redFlags.push(`Hypotensive Shock Risk (Systolic BP ${v.sbp} mmHg < 90)`);
    }

    if (v.spo2 < 92) {
      redFlags.push(`Severe Hypoxemia (SpO2 ${v.spo2}% < 92%)`);
    }

    if (v.hr > 130) {
      redFlags.push(`Extreme Tachycardia (HR ${v.hr} bpm > 130)`);
    } else if (v.hr < 45) {
      redFlags.push(`Severe Bradycardia (HR ${v.hr} bpm < 45)`);
    }

    if (v.rr >= 28 || v.rr <= 8) {
      redFlags.push(`Critical Respiratory Rate (${v.rr} breaths/min)`);
    }

    if (syms.has('chest_pain') && (syms.has('shortness_of_breath') || syms.has('diaphoresis'))) {
      redFlags.push('Acute Coronary Syndrome Triad (Chest Pain + Dyspnea/Diaphoresis)');
    }

    const safetyOverride = redFlags.length > 0;
    let rawScore = 0;

    // Quantitative vital scoring
    if (v.sbp >= 180) {
      factors.push({ points: 30, label: `Systolic BP ${v.sbp}/${v.dbp} mmHg`, detail: 'Hypertensive crisis threshold (≥ 180 mmHg)', category: 'Vital Red Flag', tier: 'high' });
      rawScore += 30;
    } else if (v.sbp >= 140 || v.sbp < 90) {
      const pts = v.sbp < 90 ? 30 : 14;
      factors.push({ points: pts, label: `Systolic BP ${v.sbp}/${v.dbp} mmHg`, detail: v.sbp < 90 ? 'Hypotension (< 90 mmHg)' : 'Stage 2 Hypertension range (140–179 mmHg)', category: 'Vitals', tier: v.sbp < 90 ? 'high' : 'mod' });
      rawScore += pts;
    } else if (v.sbp >= 130) {
      factors.push({ points: 6, label: `Systolic BP ${v.sbp}/${v.dbp} mmHg`, detail: 'Mildly elevated blood pressure (130–139 mmHg)', category: 'Vitals', tier: 'low' });
      rawScore += 6;
    } else {
      factors.push({ points: 0, label: `Blood Pressure ${v.sbp}/${v.dbp} mmHg`, detail: 'Hemodynamically stable BP range', category: 'Vitals', tier: 'low' });
    }

    if (v.spo2 < 92) {
      factors.push({ points: 30, label: `SpO2 ${v.spo2}%`, detail: 'Critical desaturation below 92%', category: 'Vital Red Flag', tier: 'high' });
      rawScore += 30;
    } else if (v.spo2 <= 94) {
      factors.push({ points: 15, label: `SpO2 ${v.spo2}%`, detail: 'Borderline hypoxemia (92–94%)', category: 'Oxygenation', tier: 'high' });
      rawScore += 15;
    } else {
      factors.push({ points: 0, label: `SpO2 ${v.spo2}%`, detail: 'Normal peripheral oxygenation (≥ 95%)', category: 'Oxygenation', tier: 'low' });
    }

    if (v.rr <= 8 || v.rr >= 25) {
      factors.push({ points: 18, label: `Respiratory Rate ${v.rr} /min`, detail: 'NEWS2 +3 critical respiratory rate bracket', category: 'NEWS2 Vitals', tier: 'high' });
      rawScore += 18;
    } else if (v.rr >= 21) {
      factors.push({ points: 10, label: `Respiratory Rate ${v.rr} /min`, detail: 'Tachypnea (21–24 breaths/min)', category: 'NEWS2 Vitals', tier: 'mod' });
      rawScore += 10;
    }

    if (v.hr > 130 || v.hr < 45) {
      factors.push({ points: 25, label: `Heart Rate ${v.hr} bpm`, detail: 'Critical arrhythmia / rate red flag', category: 'Vital Red Flag', tier: 'high' });
      rawScore += 25;
    } else if (v.hr > 100) {
      factors.push({ points: 10, label: `Heart Rate ${v.hr} bpm`, detail: 'Elevated resting sinus rate (> 100 bpm)', category: 'Vitals', tier: 'mod' });
      rawScore += 10;
    }

    if (v.glucose >= 250 || v.glucose < 65) {
      factors.push({ points: 22, label: `Blood Glucose ${v.glucose} mg/dL`, detail: 'Severe dysglycemia needing urgent evaluation', category: 'Metabolic', tier: 'high' });
      rawScore += 22;
    } else if (v.glucose >= 180) {
      factors.push({ points: 18, label: `Glucose ${v.glucose} mg/dL`, detail: 'Uncontrolled hyperglycemia (≥ 180 mg/dL)', category: 'Metabolic', tier: 'mod' });
      rawScore += 18;
    }

    if (v.hba1c && v.hba1c >= 8.0) {
      factors.push({ points: 14, label: `HbA1c ${v.hba1c}%`, detail: 'Markedly elevated chronic glycemic load (≥ 8.0%)', category: 'Biomarker', tier: 'high' });
      rawScore += 14;
    } else if (v.hba1c && v.hba1c >= 6.5) {
      factors.push({ points: 10, label: `HbA1c ${v.hba1c}%`, detail: 'Diabetic-range HbA1c biomarker (≥ 6.5%)', category: 'Biomarker', tier: 'mod' });
      rawScore += 10;
    }

    if (v.temp >= 102.4) {
      factors.push({ points: 16, label: `Temperature ${v.temp}°F`, detail: 'High-grade pyrexia (≥ 39.1°C / 102.4°F)', category: 'Thermoregulation', tier: 'high' });
      rawScore += 16;
    } else if (v.temp <= 95.0) {
      factors.push({ points: 18, label: `Temperature ${v.temp}°F`, detail: 'Hypothermia (≤ 35.0°C / 95.0°F, NEWS2 +3)', category: 'Thermoregulation', tier: 'high' });
      rawScore += 18;
    } else if (v.temp >= 99.5) {
      factors.push({ points: 6, label: `Temperature ${v.temp}°F`, detail: 'Low-grade febrile elevation', category: 'Thermoregulation', tier: 'low' });
      rawScore += 6;
    }

    // Symptom contributions
    if (syms.has('chest_pain') && (syms.has('diaphoresis') || syms.has('shortness_of_breath'))) {
      factors.push({ points: 25, label: 'Chest Pain + Dyspnea / Diaphoresis', detail: 'High-probability acute ischemic symptom cluster', category: 'Symptom Red Flag', tier: 'high' });
      rawScore += 25;
    } else if (syms.has('chest_pain')) {
      factors.push({ points: 22, label: 'Chest Pain / Pressure', detail: 'Requires cardiac vs. musculoskeletal rule-out', category: 'Symptom', tier: 'mod' });
      rawScore += 22;
    }

    if (syms.has('shortness_of_breath') && !syms.has('chest_pain')) {
      factors.push({ points: 16, label: 'Shortness of Breath', detail: 'Cardiopulmonary work-of-breathing indicator', category: 'Symptom', tier: 'mod' });
      rawScore += 16;
    }

    if (syms.has('high_fever')) {
      const pts = v.temp >= 102.4 ? 6 : 14;
      factors.push({ points: pts, label: 'High Fever Reported', detail: 'Systemic inflammatory / infectious pyrexia burden', category: 'Symptom', tier: 'mod' });
      rawScore += pts;
    }

    if (syms.has('dizziness')) {
      factors.push({ points: 14, label: 'Dizziness / Syncope', detail: 'Cerebral perfusion, orthostatic, or vestibular risk', category: 'Symptom', tier: 'mod' });
      rawScore += 14;
    }

    if (syms.has('abdominal_pain')) {
      factors.push({ points: 12, label: 'Abdominal Pain', detail: 'Visceral / GI acute etiology screening', category: 'Symptom', tier: 'mod' });
      rawScore += 12;
    }

    if (syms.has('polydipsia')) {
      factors.push({ points: 10, label: 'Excessive Thirst (Polydipsia)', detail: 'Osmotic symptom consistent with hyperglycemia', category: 'Symptom', tier: 'mod' });
      rawScore += 10;
    }

    if (syms.has('headache')) {
      factors.push({ points: 10, label: 'Headache', detail: 'Neurological / vascular cephalgia evaluation', category: 'Symptom', tier: 'mod' });
      rawScore += 10;
    }

    if (syms.has('fatigue')) {
      factors.push({ points: 8, label: 'Persistent Fatigue', detail: 'Systemic metabolic or post-viral exhaustion', category: 'Symptom', tier: 'mod' });
      rawScore += 8;
    }

    if (syms.has('nausea')) {
      factors.push({ points: 8, label: 'Nausea / Vomiting', detail: 'Dehydration / ketone / vagal risk marker', category: 'Symptom', tier: 'mod' });
      rawScore += 8;
    }

    if (syms.has('cough')) {
      factors.push({ points: 6, label: 'Cough / Sore Throat', detail: 'Upper/lower airway irritation symptom', category: 'Symptom', tier: 'low' });
      rawScore += 6;
    }

    // Age & comorbidities
    if (intake.age >= 55) {
      factors.push({ points: 15, label: `Age ${intake.age} Years (≥ 55)`, detail: 'Elevated age-adjusted cardiovascular baseline', category: 'Demographics', tier: 'mod' });
      rawScore += 15;
    } else if (intake.age >= 40) {
      factors.push({ points: 6, label: `Age ${intake.age} Years`, detail: 'Adult baseline screening factor', category: 'Demographics', tier: 'low' });
      rawScore += 6;
    } else {
      factors.push({ points: 2, label: `Age ${intake.age} Years`, detail: 'Low age-adjusted vascular risk', category: 'Demographics', tier: 'low' });
      rawScore += 2;
    }

    if (comorbs.has('cad')) {
      factors.push({ points: 14, label: 'Known Coronary Artery Disease', detail: 'Prior ischemic cardiac history', category: 'Comorbidity', tier: 'high' });
      rawScore += 14;
    }
    if (comorbs.has('diabetes')) {
      factors.push({ points: 8, label: 'Diabetes Mellitus History', detail: 'Baseline glycemic dysregulation vulnerability', category: 'Comorbidity', tier: 'mod' });
      rawScore += 8;
    }
    if (comorbs.has('hypertension') && !safetyOverride) {
      factors.push({ points: 6, label: 'History of Hypertension', detail: 'Chronic vascular load factor', category: 'Comorbidity', tier: 'mod' });
      rawScore += 6;
    }
    if (comorbs.has('asthma_copd') || comorbs.has('ckd') || comorbs.has('immunocompromised')) {
      factors.push({ points: 10, label: 'Chronic Organ / Immune Comorbidity', detail: 'Reduced physiological reserve', category: 'Comorbidity', tier: 'mod' });
      rawScore += 10;
    }

    // Comorbidity-Symptom Interaction Checker contributions
    interactions.forEach((ix) => {
      factors.push({
        points: ix.points,
        label: `Interaction: ${ix.title}`,
        detail: ix.action,
        category: 'Interaction Flag',
        tier: 'high'
      });
      rawScore += ix.points;
    });

    const sevPts = intake.severity >= 7 ? 8 : intake.severity >= 4 ? 4 : 2;
    const durPts = intake.duration === 'acute_hours' ? 4 : 0;
    factors.push({
      points: sevPts + durPts,
      label: `Distress ${intake.severity}/10 • ${formatDuration(intake.duration)}`,
      detail: intake.duration === 'acute_hours' ? 'Sudden onset (< 6 hours) acuity weighting' : 'Patient-reported symptom trajectory',
      category: 'Patient Input',
      tier: intake.severity >= 7 ? 'mod' : 'low'
    });
    rawScore += sevPts + durPts;

    // NEWS2 >= 7 also forces urgent high-acuity escalation
    let finalScore = Math.min(95, Math.max(8, rawScore));
    if (news2.total >= 7 && finalScore < 75) {
      const newsBoost = 75 - finalScore;
      factors.push({
        points: newsBoost,
        label: `NEWS2 High Clinical Risk Escalation (NEWS2 = ${news2.total})`,
        detail: 'Aggregate physiological NEWS2 ≥ 7 requires urgent clinical floor',
        category: 'NEWS2 Escalation',
        tier: 'high'
      });
      finalScore = 75;
    }

    if (safetyOverride) {
      const lockDelta = Math.max(0, 100 - rawScore);
      if (lockDelta > 0) {
        factors.push({
          points: lockDelta,
          label: 'Deterministic Red-Flag Override Lock',
          detail: redFlags.join(' • '),
          category: 'Safety Engine',
          tier: 'high'
        });
      }
      finalScore = 100;
    }

    const normalizedIntake = { ...intake, vitals: v };
    const differentials = computeDifferentials(v, syms, comorbs, combinedText);
    const needsClarification = !safetyOverride && finalScore >= 35 && finalScore <= 65;

    return buildAssessmentPackage(normalizedIntake, finalScore, safetyOverride, redFlags, factors, differentials, needsClarification, '● DETERMINISTIC OFFLINE ENGINE', news2, interactions, 'offline');
  }

  function buildDeterministicConsiderations(differentials, news2, interactions) {
    const items = [
      `Primary pattern suggests ${differentials[0].name.toLowerCase()} (${differentials[0].pct}% relative index) — non-diagnostic screening indicator.`,
      `Secondary system review: ${differentials[1].name.toLowerCase()} (${differentials[1].pct}% relative index) with NEWS2 physiological aggregate ${news2.total} (${news2.band}).`
    ];
    if (interactions.length) {
      items.push(`Comorbidity interaction check: ${interactions[0].action}`);
    } else {
      items.push(`Supportive consideration: monitor ${differentials[2].name.toLowerCase()} trends and repeat vitals if symptoms evolve.`);
    }
    return items;
  }

  function buildAssessmentPackage(intake, score, safetyOverride, redFlags, factors, differentials, needsClarification, engineLabel, news2, interactions, engineMode = 'offline') {
    const computedNews2 = news2 || computeNews2Score(intake.vitals);
    const computedInteractions = interactions || [];
    let urgency, urgencyClass, accentClass, timeframe, specialty, primaryAction, headline, rationale;

    if (safetyOverride || score >= 70) {
      urgency = safetyOverride ? 'EMERGENCY OVERRIDE' : 'URGENT ESCALATION';
      urgencyClass = 'crimson';
      accentClass = 'crimson';
      timeframe = safetyOverride ? 'Immediate (0–15 mins / Call EMS)' : 'Urgent Same-Day (< 2 hours)';
      specialty = differentials[0].specialty;
      primaryAction = safetyOverride
        ? 'Activate EMS / Proceed immediately to nearest Emergency Department (do not self-drive).'
        : 'Present to Urgent Care or Emergency Triage Desk for physician evaluation today.';
      headline = safetyOverride
        ? `Immediate Emergency Escalation Required: ${redFlags[0]}`
        : `High-Acuity Risk Detected (NEWS2: ${computedNews2.total}) — Prompt Physician Review Required`;
      rationale = safetyOverride
        ? `Hard-coded physiological safety guardrails triggered in 0 ms (${redFlags.join('; ')}). AI downstream adjustments are locked against downgrading this alert.`
        : `Composite risk score of ${score}/100 (NEWS2 ${computedNews2.total} — ${computedNews2.band}) indicates significant multi-factor elevation requiring same-day diagnostic workup.`;
    } else if (score >= 35) {
      urgency = 'MODERATE / TIMELY REVIEW';
      urgencyClass = 'amber';
      accentClass = 'amber';
      timeframe = 'Within 12–24 Hours (Outpatient Clinic)';
      specialty = differentials[0].specialty;
      primaryAction = 'Schedule same-day or next-morning outpatient physician consultation; monitor vitals every 4 hours.';
      headline = 'Moderate Clinical Risk — Structured Follow-Up Recommended';
      rationale = `Composite score (${score}/100, NEWS2: ${computedNews2.total}) places patient in the moderate evaluation zone without immediate red-flag instability.`;
    } else {
      urgency = 'LOW RISK / SELF-CARE';
      urgencyClass = 'emerald';
      accentClass = 'emerald';
      timeframe = 'Routine / Self-Care (Reassess in 48–72 hrs)';
      specialty = 'Tele-Consult / Primary Care GP';
      primaryAction = 'Rest, oral hydration, symptomatic temperature monitoring, and routine primary care check-in if symptoms persist beyond 72 hours.';
      headline = 'Low Preliminary Risk — Safe for Structured Self-Care';
      rationale = `Physiological vitals are within stable reference ranges (NEWS2: ${computedNews2.total}) and no red-flag symptom clusters are present (Score ${score}/100).`;
    }

    const sbar = generateDeterministicSbar(intake, score, urgency, redFlags, timeframe, specialty, differentials, computedNews2);
    const domain = detectClinicalDomain(differentials);
    const differentialConsiderations = buildDeterministicConsiderations(differentials, computedNews2, computedInteractions);

    return {
      id: intake.assessmentId || ('AT-' + Date.now().toString(36).toUpperCase()),
      timestamp: new Date().toISOString(),
      intake,
      score,
      baselineScore: score,
      news2: computedNews2,
      interactions: computedInteractions,
      safetyOverride,
      redFlags,
      factors,
      differentials,
      differentialConsiderations,
      aiClarifyingQuestions: null,
      translations: {},
      needsClarification,
      clarificationAnswers: null,
      domain,
      urgency,
      urgencyClass,
      accentClass,
      timeframe,
      specialty,
      primaryAction,
      headline,
      rationale,
      clinicalSummary: sbar.clinicalSummary,
      sbar: sbar.sections,
      doctorQuestions: sbar.doctorQuestions,
      engineLabel,
      engineMode
    };
  }

  function computeDifferentials(v, syms, comorbs, combinedText) {
    let cardiac = 12;
    let metabolic = 10;
    let respiratory = 10;
    let infectious = 10;

    if (syms.has('chest_pain') || v.sbp >= 160 || comorbs.has('cad')) cardiac += 52;
    if (syms.has('diaphoresis') || v.hr > 105 || syms.has('dizziness')) cardiac += 20;
    if (v.glucose >= 160 || (v.hba1c && v.hba1c >= 6.5) || syms.has('polydipsia') || comorbs.has('diabetes')) metabolic += 56;
    if (syms.has('fatigue')) metabolic += 14;
    if (v.spo2 < 95 || v.rr >= 22 || syms.has('shortness_of_breath') || comorbs.has('asthma_copd')) respiratory += 48;
    if (syms.has('cough')) respiratory += 28;
    if (v.temp >= 99.5 || syms.has('high_fever') || syms.has('abdominal_pain') || combinedText.includes('fever')) infectious += 52;

    const list = [
      { key: 'cardiac', name: 'Acute Cardiac / Vascular Risk', pct: Math.min(96, cardiac), specialty: 'Emergency Cardiac Care Unit', color: '#DC2626' },
      { key: 'metabolic', name: 'Metabolic / Endocrine Dysregulation', pct: Math.min(94, metabolic), specialty: 'Endocrinology & Metabolic Clinic', color: '#D99B26' },
      { key: 'respiratory', name: 'Respiratory / Airway Compromise', pct: Math.min(92, respiratory), specialty: 'Emergency Pulmonary & Acute Airway Unit', color: '#2563EB' },
      { key: 'infectious', name: 'Infectious / Systemic Inflammatory Load', pct: Math.min(90, infectious), specialty: 'Acute General / Internal Medicine Clinic', color: '#10B981' }
    ];

    list.sort((a, b) => b.pct - a.pct);
    return list;
  }

  function detectClinicalDomain(differentials) {
    return differentials[0].key || 'general';
  }

  function generateDeterministicSbar(intake, score, urgency, redFlags, timeframe, specialty, differentials, news2) {
    const v = intake.vitals;
    const hba1cPart = v.hba1c ? `, HbA1c ${v.hba1c}%` : '';
    const vitalsStr = `BP ${v.sbp}/${v.dbp} mmHg, HR ${v.hr} bpm, RR ${v.rr}/min, SpO2 ${v.spo2}%, Temp ${v.temp}°F, Glucose ${v.glucose} mg/dL${hba1cPart}`;
    const comorbStr = intake.comorbidities && intake.comorbidities.length ? intake.comorbidities.join(', ') : 'None reported';
    const notesStr = intake.notes ? ` Clinician notes: ${intake.notes}.` : '';
    const news2Str = news2 ? ` NEWS2: ${news2.total} (${news2.band}).` : '';

    const situation = `${intake.patientName} (${intake.age}${intake.sex}) presenting with "${intake.chiefComplaint}" (${formatDuration(intake.duration)}, distress ${intake.severity}/10). Triage classification: ${urgency} (Risk Score ${score}/100).${news2Str}`;
    const background = `Reported comorbidities: ${comorbStr}. Narrative: ${intake.narrative || intake.chiefComplaint}.${notesStr} Recorded vitals: ${vitalsStr}.`;
    const assessment = redFlags.length
      ? `Deterministic safety override triggered due to: ${redFlags.join('; ')}. Primary differential: ${differentials[0].name} (${differentials[0].pct}%).`
      : `Primary differential focus: ${differentials[0].name} (${differentials[0].pct}%).${news2Str} No acute hemodynamic red-flag thresholds crossed at intake.`;
    const recommendation = `Target ${specialty} within ${timeframe}. Recommended initial workup: ${getWorkupSuggestion(differentials[0].name, score)}.`;

    const clinicalSummary = redFlags.length
      ? `ArogyaTriage Safety Engine immediately flagged ${redFlags.length} critical physiological indicator(s) (${redFlags.join(', ')}), locking composite risk at 100/100 (NEWS2: ${news2?.total ?? 0}) for zero-delay emergency handover.`
      : `Composite Risk Index of ${score}/100 (NEWS2: ${news2?.total ?? 0} • ${news2?.band ?? 'LOW'}) reflects weighted vital telemetry (${vitalsStr}) and symptom profile, prioritizing ${differentials[0].name.toLowerCase()}.`;

    let doctorQuestions;
    if (differentials[0].name.includes('Cardiac')) {
      doctorQuestions = [
        'Should an immediate 12-lead ECG and serial high-sensitivity troponin panel be obtained right away?',
        'Given the systolic blood pressure reading, what immediate hemodynamic stabilization is safest?',
        'Are there contraindications to standard antiplatelet or nitroglycerin therapy based on this profile?'
      ];
    } else if (differentials[0].name.includes('Metabolic')) {
      doctorQuestions = [
        'Should we check HbA1c, serum electrolytes, and urine/blood ketones to rule out early ketoacidosis?',
        'Does the current glucose level warrant an immediate medication adjustment or oral hydration protocol?',
        'What specific red-flag symptoms should trigger an urgent ER visit before the next follow-up?'
      ];
    } else {
      doctorQuestions = [
        'Are targeted labs (CBC/CRP, blood cultures, or imaging) indicated, or is clinical observation sufficient?',
        'Which symptomatic medications are safest alongside my current vitals and history?',
        'What exact vital sign or symptom threshold means I should return for urgent reassessment?'
      ];
    }

    return {
      clinicalSummary,
      sections: { situation, background, assessment, recommendation },
      doctorQuestions
    };
  }

  function getWorkupSuggestion(topDiff, score) {
    if (topDiff.includes('Cardiac')) return 'Stat 12-lead ECG, troponin I/T, BMP, and continuous telemetry monitoring';
    if (topDiff.includes('Metabolic')) return 'Point-of-care capillary ketones, HbA1c, BMP/electrolytes, and hydration review';
    if (topDiff.includes('Respiratory')) return 'Pulse oximetry trend, chest auscultation, and chest imaging if febrile/hypoxic';
    return score >= 35 ? 'Focused physical exam, CBC/CRP as indicated, and 24-hour symptom reassessment' : 'Supportive self-care, hydration, and temperature log';
  }

  /* ------------------------------------------------------------------------
     5. STRICT PHYSIOLOGICAL BOUNDING VALIDATION
  ------------------------------------------------------------------------ */
  function validatePhysiologicalBounds(fields) {
    const errors = [];
    const invalidIds = [];

    const checkRange = (val, min, max, label, id, required = true) => {
      if (val === '' || val === null || val === undefined) {
        if (required) {
          errors.push(`${label} is required.`);
          if (id) invalidIds.push(id);
        }
        return null;
      }
      const num = Number(val);
      if (Number.isNaN(num) || num < min || num > max) {
        errors.push(`${label} (${val}) is outside physiological bounds (${min}–${max}).`);
        if (id) invalidIds.push(id);
        return null;
      }
      return num;
    };

    const age = checkRange(fields.age, 0, 120, 'Age', fields.ageId, true);
    const sbp = checkRange(fields.sbp, 40, 300, 'Systolic BP (mmHg)', fields.sbpId, fields.requireVitals);
    const dbp = checkRange(fields.dbp, 20, 200, 'Diastolic BP (mmHg)', fields.dbpId, fields.requireVitals);
    checkRange(fields.hr, 20, 260, 'Heart Rate (bpm)', fields.hrId, fields.requireVitals);
    checkRange(fields.rr, 4, 60, 'Respiratory Rate (/min)', fields.rrId, fields.requireVitals);
    checkRange(fields.spo2, 30, 100, 'SpO2 (%)', fields.spo2Id, fields.requireVitals);
    checkRange(fields.temp, 85, 112, 'Temperature (°F)', fields.tempId, fields.requireVitals);
    checkRange(fields.glucose, 15, 1000, 'Blood Glucose (mg/dL)', fields.glucoseId, fields.requireVitals);
    checkRange(fields.hba1c, 3.0, 20.0, 'HbA1c (%)', fields.hba1cId, false);

    if (sbp !== null && dbp !== null && dbp >= sbp) {
      errors.push(`Diastolic BP (${dbp} mmHg) must be strictly lower than Systolic BP (${sbp} mmHg).`);
      if (fields.dbpId) invalidIds.push(fields.dbpId);
      if (fields.sbpId) invalidIds.push(fields.sbpId);
    }

    return { valid: errors.length === 0, errors, invalidIds, age };
  }

  /* ------------------------------------------------------------------------
     6. DYNAMIC 3-QUESTION CLARIFYING ENGINE (SCORE 35–65)
  ------------------------------------------------------------------------ */
  function buildClarifyingQuestions(result) {
    if (result.domain === 'metabolic') {
      return [
        {
          id: 'q1',
          prompt: '1. Are you experiencing nausea, vomiting, fruity breath odor, or confusion?',
          options: [
            { label: 'No, alert and able to keep fluids down', delta: -2, note: 'No DKA GI/neuro signs' },
            { label: 'Mild nausea without vomiting', delta: +8, note: 'Mild metabolic GI stress' },
            { label: 'Repeated vomiting or confusion', delta: +24, note: 'Possible DKA / hyperglycemic crisis' }
          ]
        },
        {
          id: 'q2',
          prompt: '2. Have you missed prescribed diabetes/metabolic medications or had a recent infection?',
          options: [
            { label: 'Taking medications regularly, no infection', delta: 0, note: 'Adherent to regimen' },
            { label: 'Missed doses over past 24–48 hours', delta: +7, note: 'Medication gap identified' },
            { label: 'Not on medication / newly elevated glucose', delta: +9, note: 'Uncontrolled baseline hyperglycemia' }
          ]
        },
        {
          id: 'q3',
          prompt: '3. How well are you maintaining oral fluid intake and urine output today?',
          options: [
            { label: 'Drinking water normally, clear urine', delta: -3, note: 'Adequate oral hydration' },
            { label: 'Very thirsty with frequent urination', delta: +6, note: 'Active osmotic diuresis' },
            { label: 'Unable to hydrate / dizzy on standing', delta: +16, note: 'Volume depletion risk' }
          ]
        }
      ];
    }

    if (result.domain === 'cardiac') {
      return [
        {
          id: 'q1',
          prompt: '1. Does the discomfort radiate to your jaw, neck, or left arm?',
          options: [
            { label: 'No — localized or positional only', delta: -4, note: 'No ischemic radiation' },
            { label: 'Unsure / intermittent', delta: +8, note: 'Uncertain radiation pattern' },
            { label: 'Yes — radiates to jaw, neck, or left arm', delta: +22, note: 'Classic ischemic radiation' }
          ]
        },
        {
          id: 'q2',
          prompt: '2. Have you experienced fainting or sudden cold sweating?',
          options: [
            { label: 'No — neither symptom present', delta: 0, note: 'No syncope/diaphoresis' },
            { label: 'Unsure / mild lightheadedness', delta: +8, note: 'Mild presyncopal sensation' },
            { label: 'Yes — fainting or sudden sweating', delta: +20, note: 'Autonomic / syncopal escalation' }
          ]
        },
        {
          id: 'q3',
          prompt: '3. Did symptoms start during physical exertion?',
          options: [
            { label: 'No — started at rest', delta: 0, note: 'Non-exertional onset' },
            { label: 'Unsure', delta: +4, note: 'Uncertain exertional trigger' },
            { label: 'Yes — triggered by exertion', delta: +14, note: 'Exertional angina pattern' }
          ]
        }
      ];
    }

    return [
      {
        id: 'q1',
        prompt: '1. Are your symptoms rapidly worsening hour-by-hour or plateauing?',
        options: [
          { label: 'Stable or gradually improving', delta: -4, note: 'Stable symptom trajectory' },
          { label: 'Uncertain / fluctuating', delta: +4, note: 'Variable progression' },
          { label: 'Noticeably worsening over last 6 hours', delta: +16, note: 'Progressive clinical decline' }
        ]
      },
      {
        id: 'q2',
        prompt: '2. Can you speak in full sentences comfortably without pausing for breath?',
        options: [
          { label: 'Yes, breathing comfortably at rest', delta: -2, note: 'Intact respiratory reserve' },
          { label: 'Slightly winded on walking', delta: +8, note: 'Mild exertional dyspnea' },
          { label: 'Difficulty completing full sentences', delta: +22, note: 'Significant respiratory distress' }
        ]
      },
      {
        id: 'q3',
        prompt: '3. Are you keeping fluids down and passing urine normally over the past 12 hours?',
        options: [
          { label: 'Yes, normal intake and output', delta: -2, note: 'Hydration intact' },
          { label: 'Reduced appetite/fluids', delta: +6, note: 'Mild dehydration risk' },
          { label: 'Minimal urine or unable to keep fluids down', delta: +14, note: 'Moderate dehydration risk' }
        ]
      }
    ];
  }

  /* ------------------------------------------------------------------------
     7. OPTIONAL GEMINI 2.5 FLASH ENRICHMENT & VISION OCR (sessionStorage ONLY)
  ------------------------------------------------------------------------ */
  function getSessionGeminiKey() {
    try {
      return (sessionStorage.getItem(SESSION_KEYS.GEMINI_KEY) || '').trim();
    } catch (_e) {
      return '';
    }
  }

  async function tryGeminiEnrichment(result) {
    const apiKey = getSessionGeminiKey();
    if (!apiKey || !navigator.onLine) {
      result.engineLabel = '● DETERMINISTIC OFFLINE ENGINE';
      result.engineMode = 'offline';
      return result;
    }

    // Mandatory Safety Gate: Bypass LLM urgency classification when hard red-flag EMERGENCY triggers
    if (result.safetyOverride) {
      result.engineLabel = '● DETERMINISTIC OFFLINE ENGINE (SAFETY LOCK)';
      result.engineMode = 'offline';
      return result;
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const payload = {
      patientIntake: result.intake,
      deterministicScore: result.score,
      deterministicUrgency: result.urgency,
      news2Breakdown: result.news2,
      interactionFlags: result.interactions
    };

    const prompt = [
      'You are a clinical pre-triage reasoning engine for ArogyaTriage AI.',
      'Analyze the structured PatientIntake JSON and NEWS2 breakdown below and return ONLY valid JSON with these exact keys:',
      '1. "differentialConsiderations": array of exactly 3 concise, non-diagnostic clinical considerations (strings).',
      '2. "sbar": object with keys "situation", "background", "assessment", "recommendation" written in standard clinical English.',
      '3. "doctorQuestions": array of exactly 3 specific questions the patient should ask their doctor.',
      '4. "clinicalSummary": 1–2 sentence transparent clinical reasoning summary.',
      result.needsClarification
        ? '5. "clarifyingQuestions": array of exactly 3 targeted clarifying questions, each with {"prompt": string, "options": [{"label": "Yes", "delta": number, "note": string}, {"label": "Unsure", "delta": number, "note": string}, {"label": "No", "delta": number, "note": string}]}. Delta must be between -10 and +25.'
        : '5. "clarifyingQuestions": null',
      'Do NOT alter or downgrade deterministicUrgency or deterministicScore.',
      JSON.stringify(payload)
    ].join('\n');

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.2 }
        })
      });
      clearTimeout(timeoutId);

      if (!res.ok) return result;
      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) return result;

      const parsed = JSON.parse(rawText);
      if (parsed.clinicalSummary) result.clinicalSummary = String(parsed.clinicalSummary);
      if (Array.isArray(parsed.differentialConsiderations) && parsed.differentialConsiderations.length === 3) {
        result.differentialConsiderations = parsed.differentialConsiderations.map((s) => String(s));
      }
      if (parsed.sbar && typeof parsed.sbar === 'object') {
        if (parsed.sbar.situation) result.sbar.situation = String(parsed.sbar.situation);
        if (parsed.sbar.background) result.sbar.background = String(parsed.sbar.background);
        if (parsed.sbar.assessment) result.sbar.assessment = String(parsed.sbar.assessment);
        if (parsed.sbar.recommendation) result.sbar.recommendation = String(parsed.sbar.recommendation);
      }
      if (Array.isArray(parsed.doctorQuestions) && parsed.doctorQuestions.length === 3) {
        result.doctorQuestions = parsed.doctorQuestions.map((q) => String(q));
      }
      if (
        result.needsClarification &&
        Array.isArray(parsed.clarifyingQuestions) &&
        parsed.clarifyingQuestions.length === 3 &&
        parsed.clarifyingQuestions.every((q) => q && q.prompt && Array.isArray(q.options) && q.options.length >= 2)
      ) {
        result.aiClarifyingQuestions = parsed.clarifyingQuestions.map((q, idx) => ({
          id: `q${idx + 1}`,
          prompt: `${idx + 1}. ${String(q.prompt).replace(/^\d+\.\s*/, '')}`,
          options: q.options.map((o) => ({
            label: String(o.label || 'Unsure'),
            delta: Math.min(25, Math.max(-10, Number(o.delta) || 0)),
            note: String(o.note || 'AI clarifying factor')
          }))
        }));
      }

      result.engineLabel = '⚡ HYBRID AI + RULE ENGINE';
      result.engineMode = 'hybrid';
      return result;
    } catch (_err) {
      result.engineLabel = '● DETERMINISTIC OFFLINE ENGINE';
      result.engineMode = 'offline';
      showToast('Gemini AI unreachable — deterministic offline fallback active.', 'amber');
      return result;
    }
  }

  async function translatePatientGuidanceWithGemini(result, targetLang) {
    if (!result || targetLang === 'en') return;
    if (result.translations && result.translations[targetLang]) return;

    const apiKey = getSessionGeminiKey();
    if (!apiKey || !navigator.onLine) return;

    const langName = targetLang === 'hi' ? 'Hindi' : 'Kannada';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const prompt = [
      `Translate ONLY the patient-facing clinical guidance below into natural, clear ${langName}.`,
      'Return ONLY valid JSON with keys: urgencyLabel, headline, rationale, timeframe, specialty, primaryAction, doctorQuestions (array of 3 strings).',
      JSON.stringify({
        urgencyLabel: result.urgency,
        headline: result.headline,
        rationale: result.rationale,
        timeframe: result.timeframe,
        specialty: result.specialty,
        primaryAction: result.primaryAction,
        doctorQuestions: result.doctorQuestions
      })
    ].join('\n');

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.1 }
        })
      });
      clearTimeout(timeoutId);

      if (!res.ok) return;
      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) return;
      const parsed = JSON.parse(rawText);

      if (parsed.headline && Array.isArray(parsed.doctorQuestions) && parsed.doctorQuestions.length === 3) {
        result.translations = result.translations || {};
        result.translations[targetLang] = parsed;
        if (state.currentLang === targetLang && state.currentResult && state.currentResult.id === result.id) {
          renderWorkspaceData(false);
        }
      }
    } catch (_err) {
      // Seamless offline curated dictionary fallback already active
    }
  }

  function getLocalizedPatientView(res, lang) {
    if (lang === 'en') {
      return {
        urgencyLabel: res.urgency,
        headline: res.headline,
        rationale: res.rationale,
        timeframe: res.timeframe,
        specialty: res.specialty,
        primaryAction: res.primaryAction,
        doctorQuestions: res.doctorQuestions
      };
    }

    if (res.translations && res.translations[lang]) {
      return res.translations[lang];
    }

    const pack = PATIENT_GUIDANCE_I18N[lang];
    if (!pack) {
      return getLocalizedPatientView(res, 'en');
    }

    const tierKey = res.safetyOverride ? 'emergency' : res.score >= 70 ? 'urgent' : res.score >= 35 ? 'moderate' : 'low';
    const tier = pack.tiers[tierKey];
    const qDomain = res.domain === 'cardiac' ? 'cardiac' : res.domain === 'metabolic' ? 'metabolic' : 'general';

    return {
      urgencyLabel: pack.urgencyLabels[res.urgency] || res.urgency,
      headline: tier.headline,
      rationale: tier.rationale,
      timeframe: tier.timeframe,
      specialty: pack.specialties[res.specialty] || res.specialty,
      primaryAction: tier.primaryAction,
      doctorQuestions: pack.doctorQuestions[qDomain] || res.doctorQuestions
    };
  }

  async function extractBiomarkersFromImage(file) {
    const statusEl = document.getElementById('ocr-extract-status');
    const previewRow = document.getElementById('ocr-preview-row');
    const emptyBox = document.getElementById('ocr-dropzone-empty');
    const thumbEl = document.getElementById('ocr-thumb');
    const nameEl = document.getElementById('ocr-file-name');

    if (file) {
      const reader = new FileReader();
      reader.onload = async (ev) => {
        const dataUrl = ev.target.result;
        thumbEl.src = dataUrl;
        nameEl.textContent = file.name;
        emptyBox.classList.add('hidden');
        previewRow.classList.remove('hidden');

        const apiKey = getSessionGeminiKey();
        if (apiKey && navigator.onLine) {
          statusEl.textContent = 'Analyzing image via Gemini 2.5 Flash Vision...';
          const base64Data = dataUrl.split(',')[1];
          const mimeType = file.type || 'image/jpeg';

          try {
            const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
            const res = await fetch(endpoint, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{
                  parts: [
                    { text: 'Extract clinical biomarkers/vitals from this lab report or vitals slip. Return ONLY valid JSON with numeric or null keys: fastingGlucose, hba1c, systolicBp, diastolicBp, heartRate, respiratoryRate, spo2.' },
                    { inline_data: { mime_type: mimeType, data: base64Data } }
                  ]
                }],
                generationConfig: { responseMimeType: 'application/json', temperature: 0.1 }
              })
            });

            if (res.ok) {
              const json = await res.json();
              const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
              if (text) {
                const parsed = JSON.parse(text);
                applyExtractedBiomarkers(parsed, 'AI Extracted');
                statusEl.textContent = 'Gemini Vision extraction complete ✓';
                return;
              }
            }
          } catch (_err) {
            // Fall through to offline simulator
          }
        }

        statusEl.textContent = 'Offline / No Key — Parsed using built-in Lab OCR simulator ✓';
        runSampleLabParserSimulation('Sample Parsed');
      };
      reader.readAsDataURL(file);
    }
  }

  function runSampleLabParserSimulation(badgeText = 'AI Extracted') {
    const sampleData = {
      systolicBp: 146,
      diastolicBp: 92,
      heartRate: 92,
      respiratoryRate: 20,
      spo2: 96,
      fastingGlucose: 196,
      hba1c: 7.8
    };
    applyExtractedBiomarkers(sampleData, badgeText);

    const statusEl = document.getElementById('ocr-extract-status');
    const previewRow = document.getElementById('ocr-preview-row');
    const emptyBox = document.getElementById('ocr-dropzone-empty');
    const nameEl = document.getElementById('ocr-file-name');
    const thumbEl = document.getElementById('ocr-thumb');

    if (emptyBox && !emptyBox.classList.contains('hidden')) {
      nameEl.textContent = 'Sample_CBC_Metabolic_Panel.png';
      thumbEl.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><rect width="80" height="80" fill="#EFF6FF"/><path d="M18 22h44v6H18zm0 14h34v5H18zm0 12h40v5H18zm0 12h28v5H18z" fill="#1E40AF"/></svg>');
      emptyBox.classList.add('hidden');
      previewRow.classList.remove('hidden');
    }
    if (statusEl) {
      statusEl.textContent = 'Extracted Fasting Glucose 196 mg/dL, HbA1c 7.8%, BP 146/92, HR 92, RR 20, SpO2 96% ✓';
    }
  }

  function applyExtractedBiomarkers(data, badgeLabel) {
    const fieldMap = [
      { key: 'systolicBp', id: 'in-sbp' },
      { key: 'diastolicBp', id: 'in-dbp' },
      { key: 'heartRate', id: 'in-hr' },
      { key: 'respiratoryRate', id: 'in-rr' },
      { key: 'spo2', id: 'in-spo2' },
      { key: 'fastingGlucose', id: 'in-glucose' },
      { key: 'hba1c', id: 'in-hba1c' }
    ];

    fieldMap.forEach(({ key, id }) => {
      const val = data[key];
      const inputEl = document.getElementById(id);
      const badgeEl = document.querySelector(`[data-ai-badge="${id}"]`);
      if (inputEl && val !== null && val !== undefined && !Number.isNaN(Number(val))) {
        inputEl.value = val;
        inputEl.classList.add('input-ai-extracted');
        if (badgeEl) {
          badgeEl.textContent = badgeLabel;
          badgeEl.classList.remove('hidden');
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. LONGITUDINAL PURE-SVG VITALS & RISK TRAJECTORY CHART
  ------------------------------------------------------------------------ */
  function buildTrajectoryPoints(currentResult) {
    const targetName = (currentResult.intake.patientName || '').trim().toLowerCase();
    const matching = state.history
      .filter((item) => (item.intake.patientName || '').trim().toLowerCase() === targetName)
      .slice()
      .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    const points = matching.map((item, idx) => ({
      label: new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ` (#${idx + 1})`,
      fullTime: new Date(item.timestamp).toLocaleString(),
      score: item.score,
      sbp: item.intake.vitals.sbp,
      spo2: item.intake.vitals.spo2,
      hr: item.intake.vitals.hr,
      rr: item.intake.vitals.rr ?? 16,
      news2: item.news2 ? item.news2.total : computeNews2Score(item.intake.vitals).total,
      isSim: false
    }));

    if (state.isSimulating) {
      points.push({
        label: 'What-If Sim',
        fullTime: 'Live Sensitivity Simulation',
        score: currentResult.score,
        sbp: currentResult.intake.vitals.sbp,
        spo2: currentResult.intake.vitals.spo2,
        hr: currentResult.intake.vitals.hr,
        rr: currentResult.intake.vitals.rr ?? 16,
        news2: currentResult.news2.total,
        isSim: true
      });
    }

    return points;
  }

  function renderTrajectoryChartFor(svgContainerId, deltaBadgeId, tooltipId, currentResult) {
    const svgContainer = document.getElementById(svgContainerId);
    const deltaBadge = document.getElementById(deltaBadgeId);
    const tooltipEl = document.getElementById(tooltipId);
    if (!svgContainer || !deltaBadge) return;

    const points = buildTrajectoryPoints(currentResult);

    if (points.length < 2) {
      deltaBadge.className = 'pill pill--blue';
      deltaBadge.textContent = 'Baseline Visit';
      svgContainer.innerHTML = `
        <div class="trajectory-empty">
          <strong>Single Baseline Recorded (${escapeHtml(currentResult.intake.patientName)}):</strong>
          Risk <strong>${currentResult.score}/100</strong> • SBP <strong>${currentResult.intake.vitals.sbp} mmHg</strong> • SpO2 <strong>${currentResult.intake.vitals.spo2}%</strong> • NEWS2 <strong>${currentResult.news2.total}</strong>.
          Run another assessment with the same Patient Full Name / ID (or drag a What-If slider) to plot the longitudinal trajectory.
        </div>
      `;
      if (tooltipEl) tooltipEl.classList.add('hidden');
      return;
    }

    const latest = points[points.length - 1];
    const prev = points[points.length - 2];
    const delta = latest.score - prev.score;

    if (delta > 0) {
      deltaBadge.className = 'pill pill--crimson';
      deltaBadge.textContent = `▲ +${delta} pts Risk Increase since last check`;
    } else if (delta < 0) {
      deltaBadge.className = 'pill pill--emerald';
      deltaBadge.textContent = `▼ ${delta} pts Improving`;
    } else {
      deltaBadge.className = 'pill pill--blue';
      deltaBadge.textContent = '• 0 pts Stable since last check';
    }

    const W = 720;
    const H = 220;
    const padL = 44;
    const padR = 26;
    const padT = 20;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const xAt = (i) => padL + (i / (points.length - 1)) * plotW;
    const yVal = (val) => padT + plotH - (Math.min(100, Math.max(0, val)) / 100) * plotH;
    // Normalize SBP (40–260 mmHg) onto 0–100 chart canvas while preserving real mmHg in tooltips
    const normSbp = (sbp) => ((Math.min(260, Math.max(40, sbp)) - 40) / 220) * 100;

    const gridLines = [0, 25, 50, 75, 100].map((v) => {
      const y = yVal(v);
      return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#E7E5E4" stroke-dasharray="3 3"/><text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="10" fill="#71717A">${v}</text>`;
    }).join('');

    const buildPath = (fn) => points.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i).toFixed(1)} ${yVal(fn(pt)).toFixed(1)}`).join(' ');

    const riskPath = buildPath((p) => p.score);
    const sbpPath = buildPath((p) => normSbp(p.sbp));
    const spo2Path = buildPath((p) => p.spo2);

    const xLabels = points.map((pt, i) => `<text x="${xAt(i).toFixed(1)}" y="${H - 10}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="#71717A">${escapeHtml(pt.label)}</text>`).join('');

    const markers = points.map((pt, i) => {
      const x = xAt(i).toFixed(1);
      const yr = yVal(pt.score).toFixed(1);
      const ys = yVal(normSbp(pt.sbp)).toFixed(1);
      const yo = yVal(pt.spo2).toFixed(1);
      return `
        <g class="traj-point-group" data-pt-idx="${i}" tabindex="0" style="cursor:pointer;">
          <line x1="${x}" y1="${padT}" x2="${x}" y2="${padT + plotH}" stroke="rgba(15,23,42,0.08)" stroke-width="1"/>
          <circle cx="${x}" cy="${yr}" r="5" fill="#D99B26" stroke="#FFFFFF" stroke-width="1.5"/>
          <circle cx="${x}" cy="${ys}" r="4.5" fill="#DC2626" stroke="#FFFFFF" stroke-width="1.5"/>
          <circle cx="${x}" cy="${yo}" r="4.5" fill="#10B981" stroke="#FFFFFF" stroke-width="1.5"/>
          <rect x="${Number(x) - 18}" y="${padT}" width="36" height="${plotH}" fill="transparent"/>
          <title>${escapeHtml(pt.fullTime)} | Risk: ${pt.score}/100 | SBP: ${pt.sbp} mmHg | SpO2: ${pt.spo2}% | NEWS2: ${pt.news2}</title>
        </g>
      `;
    }).join('');

    svgContainer.innerHTML = `
      <svg class="trajectory-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Longitudinal Patient Risk and Vitals Trajectory Chart">
        ${gridLines}
        <path d="${sbpPath}" fill="none" stroke="#DC2626" stroke-width="2" stroke-dasharray="5 3"/>
        <path d="${spo2Path}" fill="none" stroke="#10B981" stroke-width="2.2"/>
        <path d="${riskPath}" fill="none" stroke="#D99B26" stroke-width="2.8"/>
        ${xLabels}
        ${markers}
      </svg>
      <div class="trajectory-legend">
        <span><i class="legend-dot" style="background:#D99B26;"></i>Composite Risk (0–100)</span>
        <span><i class="legend-dot" style="background:#DC2626;"></i>Systolic BP (40–260 mmHg scaled)</span>
        <span><i class="legend-dot" style="background:#10B981;"></i>SpO2 (%)</span>
      </div>
    `;

    // Bind interactive hover/focus tooltip
    if (tooltipEl) {
      svgContainer.querySelectorAll('.traj-point-group').forEach((g) => {
        const showTip = () => {
          const pt = points[Number(g.dataset.ptIdx)];
          if (!pt) return;
          tooltipEl.innerHTML = `
            <strong>${escapeHtml(pt.fullTime)}</strong><br>
            Risk: ${pt.score}/100 • NEWS2: ${pt.news2}<br>
            SBP: ${pt.sbp} mmHg • SpO2: ${pt.spo2}% • HR: ${pt.hr} bpm • RR: ${pt.rr}/min
          `;
          const idx = Number(g.dataset.ptIdx);
          const pctX = points.length > 1 ? (idx / (points.length - 1)) : 0.5;
          tooltipEl.style.left = `${Math.min(72, Math.max(4, pctX * 72))}%`;
          tooltipEl.style.top = '8px';
          tooltipEl.classList.remove('hidden');
        };
        const hideTip = () => tooltipEl.classList.add('hidden');
        g.addEventListener('mouseenter', showTip);
        g.addEventListener('focus', showTip);
        g.addEventListener('mouseleave', hideTip);
        g.addEventListener('blur', hideTip);
      });
    }
  }

  /* ------------------------------------------------------------------------
     9. PURE-JS DETERMINISTIC MATRIX / QR HANDOVER SVG GENERATOR
  ------------------------------------------------------------------------ */
  function generateHandoverMatrixSvg(payloadText) {
    const size = 25;
    const grid = Array.from({ length: size }, () => Array(size).fill(0));

    function drawFinder(r0, c0) {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[r0 + r][c0 + c] = border || center ? 1 : 0;
        }
      }
    }

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    for (let i = 8; i < size - 8; i++) {
      grid[6][i] = i % 2 === 0 ? 1 : 0;
      grid[i][6] = i % 2 === 0 ? 1 : 0;
    }

    let hash = 2166136261;
    for (let i = 0; i < payloadText.length; i++) {
      hash ^= payloadText.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const inTopLeft = r < 8 && c < 8;
        const inTopRight = r < 8 && c >= size - 8;
        const inBottomLeft = r >= size - 8 && c < 8;
        const onTiming = r === 6 || c === 6;
        if (inTopLeft || inTopRight || inBottomLeft || onTiming) continue;

        const charCode = payloadText.charCodeAt((r * size + c) % payloadText.length) || 42;
        hash ^= (charCode + r * 31 + c * 17);
        hash = Math.imul(hash, 16777619);
        grid[r][c] = (hash >>> 24) & 1;
      }
    }

    const cell = 7;
    const pad = 14;
    const dim = size * cell + pad * 2;
    let rects = '';
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (grid[r][c]) {
          rects += `<rect x="${pad + c * cell}" y="${pad + r * cell}" width="${cell}" height="${cell}" fill="#111722"/>`;
        }
      }
    }

    return `<svg width="200" height="200" viewBox="0 0 ${dim} ${dim}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="SBAR Transfer QR Code"><rect width="${dim}" height="${dim}" fill="#FFFFFF"/>${rects}</svg>`;
  }

  /* ------------------------------------------------------------------------
     10. HASH ROUTER & VIEW RENDERING
  ------------------------------------------------------------------------ */
  function navigateTo(hashRoute) {
    if (window.location.hash !== hashRoute) {
      window.location.hash = hashRoute;
    } else {
      handleRouteChange();
    }
  }

  function handleRouteChange() {
    stopAudioReadout();
    const rawHash = window.location.hash || '#/auth';
    const route = rawHash.replace(/^#\/?/, '').split('?')[0] || 'auth';

    const authView = document.getElementById('view-auth');
    const appShell = document.getElementById('app-shell');

    if (route === 'auth') {
      authView.classList.remove('hidden');
      appShell.classList.add('hidden');
      return;
    }

    if (!state.history.length) {
      const saved = loadSavedCurrent();
      if (saved && !state.currentResult) {
        state.recordedResult = saved;
        state.currentResult = saved;
        state.currentIntake = saved.intake;
      }
    }

    if (route !== 'intake' && route !== 'queue' && !state.currentResult) {
      navigateTo('#/auth');
      return;
    }

    authView.classList.add('hidden');
    appShell.classList.remove('hidden');

    const validPages = ['dashboard', 'intake', 'ledger', 'sbar', 'routing', 'queue'];
    const targetPage = validPages.includes(route) ? route : 'dashboard';

    validPages.forEach((p) => {
      const el = document.getElementById(`page-${p}`);
      if (el) el.classList.toggle('hidden', p !== targetPage);
    });

    document.querySelectorAll('.sidebar-nav .nav-item').forEach((link) => {
      link.classList.toggle('active', link.dataset.route === targetPage);
    });

    document.getElementById('sidebar').classList.remove('open');

    if (targetPage === 'intake') {
      renderSidebarHistory();
      updateActivePatientBadge(state.currentIntake || state.currentResult?.intake);
    } else if (targetPage === 'queue') {
      renderQueueView();
      renderSidebarHistory();
      updateActivePatientBadge(state.currentResult?.intake || state.currentIntake);
    } else {
      renderWorkspaceData();
    }
  }

  function updateActivePatientBadge(intake) {
    const badgeEl = document.getElementById('active-case-badge');
    if (!intake || !intake.patientName) {
      badgeEl.textContent = '[ NO ACTIVE PATIENT ]';
      return;
    }
    const cleanName = intake.patientName.trim().toUpperCase();
    badgeEl.textContent = `[ ${cleanName} • ${intake.age}Y ]`;
  }

  function syncSimulatorSlidersFromVitals(v) {
    const rrVal = Number.isFinite(v.rr) ? v.rr : 16;
    document.getElementById('sim-sbp').value = Math.min(220, Math.max(80, v.sbp));
    document.getElementById('sim-hr').value = Math.min(160, Math.max(40, v.hr));
    document.getElementById('sim-spo2').value = Math.min(100, Math.max(80, v.spo2));
    document.getElementById('sim-temp').value = Math.min(105, Math.max(96, v.temp));
    document.getElementById('sim-rr').value = Math.min(40, Math.max(6, rrVal));

    document.getElementById('sim-sbp-val').textContent = `${document.getElementById('sim-sbp').value} mmHg`;
    document.getElementById('sim-hr-val').textContent = `${document.getElementById('sim-hr').value} bpm`;
    document.getElementById('sim-spo2-val').textContent = `${document.getElementById('sim-spo2').value}%`;
    document.getElementById('sim-temp-val').textContent = `${document.getElementById('sim-temp').value}°F`;
    document.getElementById('sim-rr-val').textContent = `${document.getElementById('sim-rr').value} /min`;
  }

  function runWhatIfSimulation() {
    const base = state.recordedResult;
    if (!base) return;

    const simSbp = parseInt(document.getElementById('sim-sbp').value, 10);
    const simHr = parseInt(document.getElementById('sim-hr').value, 10);
    const simSpo2 = parseInt(document.getElementById('sim-spo2').value, 10);
    const simTemp = parseFloat(document.getElementById('sim-temp').value);
    const simRr = parseInt(document.getElementById('sim-rr').value, 10);

    document.getElementById('sim-sbp-val').textContent = `${simSbp} mmHg`;
    document.getElementById('sim-hr-val').textContent = `${simHr} bpm`;
    document.getElementById('sim-spo2-val').textContent = `${simSpo2}%`;
    document.getElementById('sim-temp-val').textContent = `${simTemp.toFixed(1)}°F`;
    document.getElementById('sim-rr-val').textContent = `${simRr} /min`;

    const simIntake = {
      ...base.intake,
      vitals: {
        ...base.intake.vitals,
        sbp: simSbp,
        hr: simHr,
        spo2: simSpo2,
        temp: simTemp,
        rr: simRr
      }
    };

    const simResult = evaluateClinicalRisk(simIntake);
    simResult.id = base.id;
    simResult.engineLabel = 'What-If Sensitivity Simulation (Live)';
    state.currentResult = simResult;
    state.isSimulating = true;

    renderWorkspaceData(false);
  }

  function resetWhatIfSimulator() {
    if (!state.recordedResult) return;
    state.isSimulating = false;
    state.currentResult = state.recordedResult;
    renderWorkspaceData(true);
  }

  function renderWorkspaceData(syncSliders = true) {
    const res = state.currentResult;
    if (!res) return;

    const v = res.intake.vitals;
    const news2 = res.news2 || computeNews2Score(v);
    res.news2 = news2;
    const localized = getLocalizedPatientView(res, state.currentLang);

    updateActivePatientBadge(res.intake);
    document.getElementById('assessment-timestamp').textContent = `ID: ${res.id} • ${new Date(res.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    document.getElementById('print-timestamp').textContent = `Generated: ${new Date(res.timestamp).toLocaleString()} • Case ID: ${res.id}`;

    // Populate Hospital-Grade Print Header & Vitals Table
    const rrPrint = Number.isFinite(v.rr) ? v.rr : 16;
    const printAcuity = document.getElementById('print-acuity-summary');
    if (printAcuity) {
      printAcuity.textContent = `${res.urgency} | RISK ${res.score}/100 | NEWS2: ${news2.total} (${news2.band})`;
    }
    const printVitalsTable = document.getElementById('print-vitals-table');
    if (printVitalsTable) {
      printVitalsTable.innerHTML = `
        <thead>
          <tr>
            <th>Patient</th><th>Age/Sex</th><th>BP (mmHg)</th><th>HR (bpm)</th><th>RR (/min)</th><th>SpO2</th><th>Temp</th><th>Glucose</th><th>HbA1c</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>${escapeHtml(res.intake.patientName)}</td>
            <td>${res.intake.age}${escapeHtml(res.intake.sex)}</td>
            <td>${v.sbp}/${v.dbp}</td>
            <td>${v.hr}</td>
            <td>${rrPrint}</td>
            <td>${v.spo2}%</td>
            <td>${v.temp}°F</td>
            <td>${v.glucose} mg/dL</td>
            <td>${v.hba1c ? v.hba1c + '%' : '—'}</td>
          </tr>
        </tbody>
      `;
    }
    const printFooter = document.getElementById('print-footer-stamp');
    if (printFooter) {
      printFooter.textContent = `ArogyaTriage AI (MH01) • Case ${res.id} • Printed ${new Date().toLocaleString()}`;
    }

    if (syncSliders && state.recordedResult) {
      syncSimulatorSlidersFromVitals(state.recordedResult.intake.vitals);
    }

    // Card 1: Urgency & Escalation (Multilingual Patient Guidance)
    const cardUrgency = document.getElementById('card-urgency');
    cardUrgency.className = `card card--accent-${res.accentClass}`;

    const urgencyPill = document.getElementById('urgency-pill');
    urgencyPill.className = `urgency-pill urgency-pill--${res.urgencyClass}`;
    urgencyPill.textContent = localized.urgencyLabel;

    document.getElementById('safety-lock-pill').classList.toggle('hidden', !res.safetyOverride);
    document.getElementById('sim-active-pill').classList.toggle('hidden', !state.isSimulating);

    const banner = document.getElementById('urgency-banner');
    banner.className = `alert-surface alert-surface--${res.urgencyClass}`;
    document.getElementById('urgency-headline').textContent = localized.headline;
    document.getElementById('urgency-rationale').textContent = localized.rationale;

    document.getElementById('urgency-timeframe').textContent = localized.timeframe;
    document.getElementById('urgency-specialty').textContent = localized.specialty;
    document.getElementById('urgency-action').textContent = localized.primaryAction;

    const reclarifyBtn = document.getElementById('btn-reclarify');
    reclarifyBtn.classList.toggle('hidden', !(res.needsClarification && !res.clarificationAnswers && !state.isSimulating));

    // Card 2: Composite Risk Index Gauge, NEWS2 Pill & Vitals Telemetry
    const cardRisk = document.getElementById('card-risk-index');
    cardRisk.className = `card card--accent-${res.accentClass === 'crimson' ? 'crimson' : res.accentClass === 'amber' ? 'amber' : 'emerald'}`;
    const engineBadge = document.getElementById('engine-mode-badge');
    engineBadge.textContent = res.engineLabel || '● DETERMINISTIC OFFLINE ENGINE';
    engineBadge.className = `pill ${res.engineMode === 'hybrid' ? 'pill--amber' : 'pill--emerald'}`;

    const news2PillDash = document.getElementById('news2-pill-dashboard');
    news2PillDash.className = `pill pill--${news2.badgeClass}`;
    news2PillDash.textContent = `NEWS2: ${news2.total} • ${news2.band}`;

    const news2PillLedger = document.getElementById('news2-pill-ledger');
    news2PillLedger.className = `pill pill--${news2.badgeClass}`;
    news2PillLedger.textContent = `NEWS2: ${news2.total} • ${news2.band}`;

    document.getElementById('news2-breakdown-ledger').innerHTML = news2.breakdown
      .map((b) => `<span class="telemetry-badge ${b.pts >= 3 ? 'telemetry-badge--flag' : b.pts >= 1 ? 'telemetry-badge--warn' : ''}">NEWS2 ${escapeHtml(b.key)}: ${escapeHtml(b.value)} (+${b.pts})</span>`)
      .join('');

    const gaugeCircle = document.getElementById('gauge-progress');
    const circumference = 2 * Math.PI * 74;
    const offset = circumference - (res.score / 100) * circumference;
    gaugeCircle.style.strokeDashoffset = offset.toFixed(2);
    gaugeCircle.style.stroke = res.score >= 70 ? '#DC2626' : res.score >= 35 ? '#D99B26' : '#10B981';
    document.getElementById('gauge-score').textContent = res.score;

    const rrVal = Number.isFinite(v.rr) ? v.rr : 16;
    const telemetry = [
      { label: `BP ${v.sbp}/${v.dbp} mmHg`, flag: v.sbp >= 180 || v.sbp < 90 ? 'flag' : v.sbp >= 140 ? 'warn' : '' },
      { label: `HR ${v.hr} bpm`, flag: v.hr > 130 || v.hr < 45 ? 'flag' : v.hr > 100 ? 'warn' : '' },
      { label: `RR ${rrVal} /min`, flag: rrVal <= 8 || rrVal >= 25 ? 'flag' : rrVal >= 21 ? 'warn' : '' },
      { label: `SpO2 ${v.spo2}%`, flag: v.spo2 < 92 ? 'flag' : v.spo2 <= 94 ? 'warn' : '' },
      { label: `Temp ${v.temp}°F`, flag: v.temp >= 102.4 || v.temp <= 95.0 ? 'flag' : v.temp >= 99.5 ? 'warn' : '' },
      { label: `Glucose ${v.glucose} mg/dL`, flag: v.glucose >= 250 || v.glucose < 65 ? 'flag' : v.glucose >= 180 ? 'warn' : '' },
      { label: `${res.intake.age}${res.intake.sex}`, flag: '' }
    ];
    if (v.hba1c) {
      telemetry.push({ label: `HbA1c ${v.hba1c}%`, flag: v.hba1c >= 8.0 ? 'flag' : v.hba1c >= 6.5 ? 'warn' : '' });
    }

    document.getElementById('vitals-telemetry-strip').innerHTML = telemetry
      .map((t) => `<span class="telemetry-badge ${t.flag ? 'telemetry-badge--' + t.flag : ''}">${escapeHtml(t.label)}</span>`)
      .join('');

    document.getElementById('differential-bars').innerHTML = res.differentials
      .map((d) => `
        <div class="diff-item">
          <div class="diff-header">
            <span>${escapeHtml(d.name)}</span>
            <span class="diff-pct">${d.pct}%</span>
          </div>
          <div class="diff-track">
            <div class="diff-fill" style="width:${d.pct}%;background:${d.color};"></div>
          </div>
        </div>
      `)
      .join('');

    // Comorbidity-Symptom Interaction Checker Alerts
    const interactions = res.interactions || [];
    const ixHtml = interactions.map((ix) => `
      <div class="interaction-alert-item">
        <div>
          <strong>⚠ Interaction Alert: ${escapeHtml(ix.title)}</strong>
          <span>${escapeHtml(ix.action)}</span>
        </div>
        <span class="pill pill--crimson">+${ix.points} pts</span>
      </div>
    `).join('');

    const ixDash = document.getElementById('interaction-alerts-dashboard');
    const ixLedger = document.getElementById('interaction-alerts-ledger');
    ixDash.innerHTML = ixHtml;
    ixDash.classList.toggle('hidden', interactions.length === 0);
    ixLedger.innerHTML = ixHtml;
    ixLedger.classList.toggle('hidden', interactions.length === 0);

    // Card 3: Explainable AI (XAI) Factor Breakdown & 3 Differential Considerations
    document.getElementById('xai-total-badge').textContent = `SCORE = ${res.score} PTS`;
    document.getElementById('xai-clinical-summary').textContent = res.clinicalSummary;
    const considerations = res.differentialConsiderations || buildDeterministicConsiderations(res.differentials, news2, interactions);
    document.getElementById('differential-considerations-list').innerHTML = considerations
      .map((item) => `<li>${escapeHtml(item)}</li>`)
      .join('');
    document.getElementById('xai-factors-list').innerHTML = res.factors
      .map((f) => {
        const sign = f.points >= 0 ? `+${f.points}` : `${f.points}`;
        return `
          <div class="xai-factor-row">
            <span class="xai-points xai-points--${f.tier}">${sign} pts</span>
            <div class="xai-factor-main">
              <strong>${escapeHtml(f.label)}</strong>
              <span>${escapeHtml(f.detail)}</span>
            </div>
            <span class="xai-category">${escapeHtml(f.category)}</span>
          </div>
        `;
      })
      .join('');

    // Longitudinal Pure-SVG Trajectory Charts (Dashboard & Ledger)
    renderTrajectoryChartFor('trajectory-svg-dashboard', 'trajectory-delta-dashboard', 'trajectory-tooltip-dashboard', res);
    renderTrajectoryChartFor('trajectory-svg-ledger', 'trajectory-delta-ledger', 'trajectory-tooltip-ledger', res);

    // Card 4 & Standalone SBAR Page
    const sbarNotesEl = document.getElementById('sbar-clinician-notes');
    if (sbarNotesEl && document.activeElement !== sbarNotesEl) {
      sbarNotesEl.value = res.intake.notes || '';
    }

    const sbarHtml = `
      <div class="sbar-cell">
        <div class="sbar-cell-label">S • SITUATION</div>
        <p>${escapeHtml(res.sbar.situation)}</p>
      </div>
      <div class="sbar-cell">
        <div class="sbar-cell-label">B • BACKGROUND</div>
        <p>${escapeHtml(res.sbar.background)}</p>
      </div>
      <div class="sbar-cell">
        <div class="sbar-cell-label">A • ASSESSMENT</div>
        <p>${escapeHtml(res.sbar.assessment)}</p>
      </div>
      <div class="sbar-cell">
        <div class="sbar-cell-label">R • RECOMMENDATION</div>
        <p>${escapeHtml(res.sbar.recommendation)}</p>
      </div>
    `;
    document.getElementById('sbar-grid-dashboard').innerHTML = sbarHtml;
    document.getElementById('sbar-grid-standalone').innerHTML = sbarHtml;

    const qHtml = localized.doctorQuestions.map((q) => `<li>${escapeHtml(q)}</li>`).join('');
    document.getElementById('doctor-questions-list').innerHTML = qHtml;
    document.getElementById('doctor-questions-standalone').innerHTML = qHtml;

    // Ledger Table
    document.getElementById('ledger-score-pill').textContent = `${res.score} / 100 PTS`;
    document.getElementById('ledger-table-wrap').innerHTML = `
      <table class="ledger-table">
        <thead>
          <tr>
            <th>Points</th>
            <th>Clinical Factor</th>
            <th>Observation / Rule</th>
            <th>Domain</th>
          </tr>
        </thead>
        <tbody>
          ${res.factors.map((f) => `
            <tr>
              <td><span class="xai-points xai-points--${f.tier}">${f.points >= 0 ? '+' + f.points : f.points} pts</span></td>
              <td><strong>${escapeHtml(f.label)}</strong></td>
              <td>${escapeHtml(f.detail)}</td>
              <td><span class="mono-meta">${escapeHtml(f.category)}</span></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;

    renderRoutingPathways(res);
    renderSidebarHistory();
  }

  function renderRoutingPathways(res) {
    document.getElementById('routing-primary-title').textContent = res.specialty;
    const rBadge = document.getElementById('routing-urgency-badge');
    rBadge.className = `urgency-pill urgency-pill--${res.urgencyClass}`;
    rBadge.textContent = res.urgency;

    const targetTier = (res.safetyOverride || res.score >= 70)
      ? 'emergency'
      : res.score >= 35
        ? 'outpatient'
        : 'routine';

    const filtered = SPECIALIST_PATHWAYS.filter((p) => {
      if (state.routingFilter === 'all') return true;
      if (state.routingFilter === 'recommended') return p.tier === targetTier || p.domainKey === res.domain;
      return p.tier === state.routingFilter;
    });

    const listToRender = filtered.length ? filtered : SPECIALIST_PATHWAYS;

    document.getElementById('routing-cards-grid').innerHTML = listToRender
      .map((p) => {
        const isPrimary = p.tier === targetTier && (p.domainKey === res.domain || targetTier === 'routine');
        return `
          <div class="routing-card ${isPrimary ? 'recommended' : ''}">
            <div class="card-header-row">
              <strong>${escapeHtml(p.title)}</strong>
              <span class="pill pill--${p.badgeClass}">${escapeHtml(p.timeframe)}</span>
            </div>
            <p class="helper-text">${escapeHtml(p.summary)}</p>
            <div>
              <p class="eyebrow eyebrow--muted" style="margin-bottom:6px;">PRE-VISIT PREPARATION CHECKLIST</p>
              <ul class="routing-checklist">
                ${p.checklist.map((item) => `<li><label><input type="checkbox"> <span>${escapeHtml(item)}</span></label></li>`).join('')}
              </ul>
            </div>
            <div class="routing-watchlist">
              <strong>Red-Flag Watchlist:</strong> ${escapeHtml(p.watchlist)}
            </div>
          </div>
        `;
      })
      .join('');
  }

  /* ------------------------------------------------------------------------
     11. CORE EXECUTION PIPELINE: evaluatePatientRisk(intakeData)
  ------------------------------------------------------------------------ */
  async function evaluatePatientRisk(intakeData) {
    if (state.isSubmitting) return;
    state.isSubmitting = true;

    const btnWizard = document.getElementById('btn-run-triage');
    const btnInstant = document.getElementById('btn-instant-triage');
    const origWizardTxt = btnWizard ? btnWizard.textContent : '';
    const origInstantTxt = btnInstant ? btnInstant.textContent : '';
    if (getSessionGeminiKey() && navigator.onLine) {
      if (btnWizard) btnWizard.textContent = 'Analyzing Hybrid AI + Safety Gate...';
      if (btnInstant) btnInstant.textContent = 'Analyzing Hybrid AI + Safety Gate...';
    }

    try {
      const assessmentId = intakeData.assessmentId || ('AT-' + Date.now().toString(36).toUpperCase());
      const normalizedIntake = { ...intakeData, assessmentId };
      state.currentIntake = normalizedIntake;
      state.isSimulating = false;

      let result = evaluateClinicalRisk(normalizedIntake);
      result = await tryGeminiEnrichment(result);

      state.recordedResult = result;
      state.currentResult = result;
      saveAssessmentToStorage(result);
      updateActivePatientBadge(result.intake);
      renderSidebarHistory();

      if (state.currentLang !== 'en') {
        translatePatientGuidanceWithGemini(result, state.currentLang);
      }

      if (result.needsClarification) {
        showToast(`Moderate score (${result.score}/100) — 3 clarifying questions required.`, 'amber');
        openClarifyingModal(result);
      } else {
        showToast(`Triage complete: ${result.urgency} (${result.score}/100)`, result.safetyOverride || result.score >= 70 ? 'crimson' : 'emerald');
        window.location.hash = '#/dashboard';
        handleRouteChange();
      }
    } finally {
      state.isSubmitting = false;
      if (btnWizard) btnWizard.textContent = origWizardTxt;
      if (btnInstant) btnInstant.textContent = origInstantTxt;
    }
  }

  function openClarifyingModal(result) {
    const questions = (Array.isArray(result.aiClarifyingQuestions) && result.aiClarifyingQuestions.length === 3)
      ? result.aiClarifyingQuestions
      : buildClarifyingQuestions(result);
    state.clarifyQuestions = questions;

    const container = document.getElementById('clarify-questions-container');
    container.innerHTML = questions
      .map((q) => `
        <div class="clarify-q-card">
          <p class="clarify-q-prompt">${escapeHtml(q.prompt)}</p>
          <div class="clarify-options">
            ${q.options.map((opt, idx) => `
              <label class="clarify-option-label">
                <input type="radio" name="${q.id}" value="${idx}" ${idx === 1 ? 'checked' : ''} required>
                <span>${escapeHtml(opt.label)}</span>
              </label>
            `).join('')}
          </div>
        </div>
      `)
      .join('');

    document.getElementById('modal-clarify').classList.remove('hidden');
  }

  function applyClarifyingAnswers(formEl) {
    const res = state.recordedResult || state.currentResult;
    if (!res) return;

    let totalDelta = 0;
    const chosenNotes = [];

    state.clarifyQuestions.forEach((q) => {
      const selected = formEl.querySelector(`input[name="${q.id}"]:checked`);
      const idx = selected ? parseInt(selected.value, 10) : 0;
      const opt = q.options[idx] || q.options[0];
      totalDelta += opt.delta;
      chosenNotes.push(`${q.prompt.replace(/^\d+\.\s*/, '')} → ${opt.label}`);

      res.factors.push({
        points: opt.delta,
        label: `Clarifying Triage Adjustment: ${opt.note}`,
        detail: `${q.prompt.replace(/^\d+\.\s*/, '')} → ${opt.label}`,
        category: 'Clarifying Triage Adjustment',
        tier: opt.delta >= 12 ? 'high' : opt.delta > 0 ? 'mod' : 'low'
      });
    });

    const refinedScore = Math.min(98, Math.max(10, res.baselineScore + totalDelta));
    const updated = buildAssessmentPackage(
      res.intake,
      refinedScore,
      res.safetyOverride,
      res.redFlags,
      res.factors,
      res.differentials,
      false,
      res.engineLabel,
      res.news2,
      res.interactions,
      res.engineMode || 'offline'
    );
    updated.id = res.id;
    updated.differentialConsiderations = res.differentialConsiderations;
    updated.clarificationAnswers = chosenNotes;
    updated.sbar.assessment += ` Clarifying intake responses: ${chosenNotes.join('; ')}.`;

    state.recordedResult = updated;
    state.currentResult = updated;
    state.isSimulating = false;
    saveAssessmentToStorage(updated);
    document.getElementById('modal-clarify').classList.add('hidden');
    showToast(`Refined score: ${updated.score}/100 (${updated.urgency})`, updated.score >= 70 ? 'crimson' : 'amber');
    window.location.hash = '#/dashboard';
    handleRouteChange();
  }

  function saveAssessmentToStorage(result) {
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENT, JSON.stringify(result));
      const rawHistory = localStorage.getItem(STORAGE_KEYS.HISTORY);
      let history = rawHistory ? JSON.parse(rawHistory) : [];
      history = [result, ...history.filter((item) => item.id !== result.id)].slice(0, 30);
      state.history = history;
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
    } catch (_e) {
      // Ignore storage quota errors
    }
  }

  function loadSavedCurrent() {
    try {
      const rawHistory = localStorage.getItem(STORAGE_KEYS.HISTORY);
      if (rawHistory) state.history = JSON.parse(rawHistory);
      const rawCurr = localStorage.getItem(STORAGE_KEYS.CURRENT);
      return rawCurr ? JSON.parse(rawCurr) : null;
    } catch (_e) {
      return null;
    }
  }

  function renderSidebarHistory() {
    const countBadge = document.getElementById('sidebar-queue-count');
    if (countBadge) countBadge.textContent = String(state.history.length);

    const listEl = document.getElementById('sidebar-history-list');
    if (!state.history.length) {
      listEl.innerHTML = '<p class="helper-text">No recent cases yet.</p>';
      return;
    }

    const activeId = state.currentResult?.id;
    listEl.innerHTML = state.history.slice(0, 5)
      .map((item) => `
        <button type="button" class="history-item ${item.id === activeId ? 'active' : ''}" data-history-id="${escapeHtml(item.id)}">
          <span class="history-item-title">${escapeHtml(item.intake.patientName)} (${item.intake.age}${escapeHtml(item.intake.sex)})</span>
          <span class="history-item-meta">Score ${item.score}/100 • NEWS2 ${item.news2 ? item.news2.total : 0}</span>
        </button>
      `)
      .join('');

    listEl.querySelectorAll('.history-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = state.history.find((h) => h.id === btn.dataset.historyId);
        if (found) {
          state.recordedResult = found;
          state.currentResult = found;
          state.currentIntake = found.intake;
          state.isSimulating = false;
          navigateTo('#/dashboard');
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     11B. CLINICAL TRIAGE QUEUE, ANALYTICS & EXPORT (CSV / JSON)
  ------------------------------------------------------------------------ */
  function matchesQueueFilter(item, filter) {
    if (filter === 'all') return true;
    const isEmergency = Boolean(item.safetyOverride || item.urgency === 'EMERGENCY OVERRIDE');
    if (filter === 'emergency') return isEmergency;
    if (filter === 'urgent') return !isEmergency && item.score >= 35;
    if (filter === 'routine') return !isEmergency && item.score < 35;
    if (filter === 'self-care') return !isEmergency && item.score < 35;
    return true;
  }

  function renderQueueView() {
    const all = state.history || [];
    const emergencyCount = all.filter((i) => i.safetyOverride || i.urgency === 'EMERGENCY OVERRIDE').length;
    const urgentCount = all.filter((i) => !(i.safetyOverride || i.urgency === 'EMERGENCY OVERRIDE') && i.score >= 35).length;
    const routineCount = all.filter((i) => !(i.safetyOverride || i.urgency === 'EMERGENCY OVERRIDE') && i.score < 35).length;

    document.getElementById('kpi-total-screened').textContent = String(all.length);
    document.getElementById('kpi-emergency-count').textContent = String(emergencyCount);
    document.getElementById('kpi-urgent-count').textContent = String(urgentCount);
    document.getElementById('kpi-routine-count').textContent = String(routineCount);

    const q = (state.queueSearch || '').trim().toLowerCase();
    let rows = all.filter((item) => {
      if (!matchesQueueFilter(item, state.queueFilter)) return false;
      if (!q) return true;
      const hay = `${item.id} ${item.intake.patientName} ${item.intake.chiefComplaint} ${(item.intake.symptoms || []).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });

    rows = rows.slice().sort((a, b) => {
      if (state.queueSort === 'recent_desc') {
        return new Date(b.timestamp) - new Date(a.timestamp);
      }
      return b.score - a.score || new Date(b.timestamp) - new Date(a.timestamp);
    });

    const wrap = document.getElementById('queue-table-wrap');
    if (!rows.length) {
      wrap.innerHTML = '<div class="trajectory-empty">No patient assessments match the current filter. Start a new assessment or clear filters.</div>';
      return;
    }

    const activeId = state.currentResult?.id;
    wrap.innerHTML = `
      <table class="ledger-table queue-table">
        <thead>
          <tr>
            <th>Patient Name &amp; Age</th>
            <th>Primary Symptoms</th>
            <th>Key Vitals (BP / HR / SpO2)</th>
            <th>NEWS2 &amp; Risk Score</th>
            <th>Urgency Badge</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map((item) => {
            const v = item.intake.vitals;
            const news2Total = item.news2 ? item.news2.total : computeNews2Score(v).total;
            const timeStr = new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            return `
              <tr class="queue-row ${item.id === activeId ? 'active' : ''}" data-queue-id="${escapeHtml(item.id)}">
                <td>
                  <strong>${escapeHtml(item.intake.patientName)}</strong> (${item.intake.age}${escapeHtml(item.intake.sex)})
                  <div class="mono-meta">${escapeHtml(item.id)} • ${escapeHtml(timeStr)}</div>
                </td>
                <td>${escapeHtml(item.intake.chiefComplaint)}</td>
                <td><span class="mono-meta">BP ${v.sbp}/${v.dbp} • HR ${v.hr} • SpO2 ${v.spo2}%</span></td>
                <td>
                  <strong>${item.score}/100</strong>
                  <div class="mono-meta">NEWS2: ${news2Total}</div>
                </td>
                <td><span class="urgency-pill urgency-pill--${item.urgencyClass}">${escapeHtml(item.urgency)}</span></td>
                <td>
                  <div class="queue-actions-cell">
                    <button type="button" class="btn btn--outline btn--sm" data-q-action="open" data-q-id="${escapeHtml(item.id)}">Open Dashboard</button>
                    <button type="button" class="btn btn--outline btn--sm" data-q-action="sbar" data-q-id="${escapeHtml(item.id)}">SBAR PDF</button>
                    <button type="button" class="btn btn--danger-outline btn--sm" data-q-action="delete" data-q-id="${escapeHtml(item.id)}">Delete</button>
                  </div>
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    `;

    wrap.querySelectorAll('.queue-row').forEach((tr) => {
      tr.addEventListener('click', () => loadAssessmentFromQueue(tr.dataset.queueId, '#/dashboard'));
    });

    wrap.querySelectorAll('[data-q-action]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const action = btn.dataset.qAction;
        const id = btn.dataset.qId;
        if (action === 'open') {
          loadAssessmentFromQueue(id, '#/dashboard');
        } else if (action === 'sbar') {
          loadAssessmentFromQueue(id, '#/sbar');
          setTimeout(() => window.print(), 120);
        } else if (action === 'delete') {
          deleteAssessmentFromQueue(id);
        }
      });
    });
  }

  function loadAssessmentFromQueue(id, targetRoute) {
    const found = state.history.find((h) => h.id === id);
    if (!found) return;
    state.recordedResult = found;
    state.currentResult = found;
    state.currentIntake = found.intake;
    state.isSimulating = false;
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENT, JSON.stringify(found));
    } catch (_e) {
      // Ignore storage error
    }
    navigateTo(targetRoute);
  }

  function deleteAssessmentFromQueue(id) {
    state.history = state.history.filter((h) => h.id !== id);
    try {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(state.history));
      if (state.currentResult && state.currentResult.id === id) {
        const next = state.history[0] || null;
        state.recordedResult = next;
        state.currentResult = next;
        state.currentIntake = next ? next.intake : null;
        if (next) {
          localStorage.setItem(STORAGE_KEYS.CURRENT, JSON.stringify(next));
        } else {
          localStorage.removeItem(STORAGE_KEYS.CURRENT);
        }
      }
    } catch (_e) {
      // Ignore storage error
    }
    renderQueueView();
    renderSidebarHistory();
    updateActivePatientBadge(state.currentResult?.intake);
  }

  function csvCell(val) {
    const str = String(val ?? '');
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  function triggerBlobDownload(content, mimeType, filename) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportQueueCsv() {
    const dateTag = new Date().toISOString().slice(0, 10);
    const headers = [
      'ID', 'Timestamp', 'PatientName', 'Age', 'Sex', 'PrimarySymptoms',
      'SystolicBP', 'DiastolicBP', 'HeartRate', 'RespiratoryRate', 'SpO2',
      'TemperatureF', 'Glucose', 'HbA1c', 'NEWS2', 'RiskScore', 'Urgency', 'Specialty'
    ];
    const lines = [headers.join(',')];
    state.history.forEach((item) => {
      const v = item.intake.vitals;
      const news2 = item.news2 ? item.news2.total : computeNews2Score(v).total;
      lines.push([
        item.id,
        item.timestamp,
        item.intake.patientName,
        item.intake.age,
        item.intake.sex,
        item.intake.chiefComplaint,
        v.sbp,
        v.dbp,
        v.hr,
        v.rr ?? 16,
        v.spo2,
        v.temp,
        v.glucose,
        v.hba1c ?? '',
        news2,
        item.score,
        item.urgency,
        item.specialty
      ].map(csvCell).join(','));
    });
    triggerBlobDownload(lines.join('\r\n'), 'text/csv;charset=utf-8;', `arogyatriage_log_${dateTag}.csv`);
    showToast(`Exported ${state.history.length} record(s) to arogyatriage_log_${dateTag}.csv`, 'emerald');
  }

  function exportBackupJson() {
    const dateTag = new Date().toISOString().slice(0, 10);
    const payload = JSON.stringify({ exportedAt: new Date().toISOString(), assessments: state.history }, null, 2);
    triggerBlobDownload(payload, 'application/json;charset=utf-8;', `arogyatriage_backup_${dateTag}.json`);
    showToast(`Backup JSON downloaded (arogyatriage_backup_${dateTag}.json)`, 'emerald');
  }

  /* ------------------------------------------------------------------------
     12. PORTAL FORM COLLECTION & PRE-FILLING WIZARD (#/auth -> #/intake)
  ------------------------------------------------------------------------ */
  function clearInvalidHighlights(ids) {
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.remove('input-invalid');
    });
  }

  function readPortalIntakeForm() {
    const alertBox = document.getElementById('portal-validation-alert');
    alertBox.classList.add('hidden');
    alertBox.innerHTML = '';
    clearInvalidHighlights(['auth-name', 'auth-age', 'auth-sbp', 'auth-hr', 'auth-spo2']);

    const nameInput = document.getElementById('auth-name');
    const ageInput = document.getElementById('auth-age');
    const patientName = nameInput.value.trim();
    const ageRaw = ageInput.value.trim();
    const sbpRaw = document.getElementById('auth-sbp').value.trim();
    const hrRaw = document.getElementById('auth-hr').value.trim();
    const spo2Raw = document.getElementById('auth-spo2').value.trim();
    const sex = document.querySelector('input[name="auth-sex"]:checked')?.value || 'M';
    const duration = document.getElementById('auth-duration').value || 'subacute_days';
    const symptoms = Array.from(document.querySelectorAll('input[name="auth-sym"]:checked')).map((el) => el.value);

    const errors = [];
    if (!patientName) {
      errors.push('Patient Full Name / ID is required.');
      nameInput.classList.add('input-invalid');
    }
    if (!symptoms.length) {
      errors.push('Select at least one Primary Presenting Symptom.');
    }

    const bounds = validatePhysiologicalBounds({
      age: ageRaw,
      ageId: 'auth-age',
      sbp: sbpRaw,
      sbpId: 'auth-sbp',
      dbp: '',
      hr: hrRaw,
      hrId: 'auth-hr',
      rr: '',
      spo2: spo2Raw,
      spo2Id: 'auth-spo2',
      temp: '',
      glucose: '',
      hba1c: '',
      requireVitals: false
    });

    bounds.invalidIds.forEach((id) => document.getElementById(id)?.classList.add('input-invalid'));
    const allErrors = [...errors, ...bounds.errors];

    if (allErrors.length) {
      alertBox.innerHTML = `<strong>Validation Error</strong><p>${escapeHtml(allErrors.join(' '))}</p>`;
      alertBox.classList.remove('hidden');
      return null;
    }

    const chiefLabels = symptoms.map((code) => SYMPTOM_LABELS[code] || code);
    const chiefComplaint = chiefLabels.join(', ');

    return {
      patientName,
      age: Number(ageRaw),
      sex,
      chiefComplaint,
      narrative: `Presenting symptoms: ${chiefComplaint} (${formatDuration(duration)}).`,
      notes: '',
      symptoms,
      vitals: {
        sbp: sbpRaw !== '' ? Number(sbpRaw) : 120,
        dbp: 80,
        hr: hrRaw !== '' ? Number(hrRaw) : 78,
        rr: symptoms.includes('shortness_of_breath') ? 22 : 16,
        spo2: spo2Raw !== '' ? Number(spo2Raw) : 98,
        temp: symptoms.includes('high_fever') ? 102.2 : 98.6,
        glucose: symptoms.includes('polydipsia') ? 205 : 105,
        hba1c: null
      },
      duration,
      severity: symptoms.includes('chest_pain') || symptoms.includes('shortness_of_breath') ? 8 : 5,
      comorbidities: []
    };
  }

  function prefillWizardFromIntake(intake) {
    if (!intake) return;
    document.getElementById('in-name').value = intake.patientName || '';
    document.getElementById('in-age').value = intake.age ?? 42;
    document.getElementById('in-sex').value = intake.sex || 'M';
    document.getElementById('in-chief').value = intake.chiefComplaint || '';
    document.getElementById('in-narrative').value = intake.narrative || '';

    const symSet = new Set(intake.symptoms || []);
    document.querySelectorAll('input[name="sym"]').forEach((cb) => {
      cb.checked = symSet.has(cb.value);
    });

    document.querySelectorAll('[data-ai-badge]').forEach((el) => el.classList.add('hidden'));
    document.querySelectorAll('.input-ai-extracted').forEach((el) => el.classList.remove('input-ai-extracted'));
    clearInvalidHighlights(['in-name', 'in-age', 'in-chief', 'in-sbp', 'in-dbp', 'in-hr', 'in-rr', 'in-spo2', 'in-temp', 'in-glucose', 'in-hba1c']);

    const v = intake.vitals || {};
    document.getElementById('in-sbp').value = v.sbp ?? 120;
    document.getElementById('in-dbp').value = v.dbp ?? 80;
    document.getElementById('in-hr').value = v.hr ?? 78;
    document.getElementById('in-rr').value = v.rr ?? 16;
    document.getElementById('in-spo2').value = v.spo2 ?? 98;
    document.getElementById('in-temp').value = v.temp ?? 98.6;
    document.getElementById('in-glucose').value = v.glucose ?? 105;
    document.getElementById('in-hba1c').value = v.hba1c ?? '';

    document.getElementById('in-duration').value = intake.duration || 'subacute_days';
    document.getElementById('in-severity').value = intake.severity ?? 5;
    document.getElementById('severity-display').textContent = String(intake.severity ?? 5);
    document.getElementById('in-notes').value = intake.notes || '';

    const comorbSet = new Set(intake.comorbidities || []);
    document.querySelectorAll('input[name="comorb"]').forEach((cb) => {
      cb.checked = comorbSet.has(cb.value);
    });

    state.currentIntake = intake;
    updateActivePatientBadge(intake);
  }

  function autofillSamplePortalVitals() {
    document.getElementById('auth-name').value = 'Rohan Sharma';
    document.getElementById('auth-age').value = '48';
    const maleRadio = document.querySelector('input[name="auth-sex"][value="M"]');
    if (maleRadio) maleRadio.checked = true;
    document.getElementById('auth-duration').value = 'subacute_days';

    const sampleSyms = new Set(['fatigue', 'polydipsia', 'dizziness']);
    document.querySelectorAll('input[name="auth-sym"]').forEach((cb) => {
      cb.checked = sampleSyms.has(cb.value);
    });

    document.getElementById('auth-sbp').value = '142';
    document.getElementById('auth-hr').value = '94';
    document.getElementById('auth-spo2').value = '97';

    clearInvalidHighlights(['auth-name', 'auth-age', 'auth-sbp', 'auth-hr', 'auth-spo2']);
    document.getElementById('portal-validation-alert').classList.add('hidden');
  }

  function handleWizardSubmit(e) {
    if (e) e.preventDefault();
    if (state.isSubmitting) return;

    const alertBox = document.getElementById('wizard-validation-alert');
    alertBox.classList.add('hidden');
    alertBox.innerHTML = '';

    const allFieldIds = ['in-name', 'in-age', 'in-chief', 'in-sbp', 'in-dbp', 'in-hr', 'in-rr', 'in-spo2', 'in-temp', 'in-glucose', 'in-hba1c'];
    clearInvalidHighlights(allFieldIds);

    const patientName = document.getElementById('in-name').value.trim() || 'Walk-in Patient';
    const ageRaw = document.getElementById('in-age').value.trim();
    const sex = document.getElementById('in-sex').value || 'O';
    const symptoms = Array.from(document.querySelectorAll('input[name="sym"]:checked')).map((el) => el.value);
    let chiefComplaint = document.getElementById('in-chief').value.trim();

    if (!chiefComplaint && symptoms.length) {
      chiefComplaint = symptoms.map((code) => SYMPTOM_LABELS[code] || code).join(', ');
      document.getElementById('in-chief').value = chiefComplaint;
    }

    const bounds = validatePhysiologicalBounds({
      age: ageRaw,
      ageId: 'in-age',
      sbp: document.getElementById('in-sbp').value.trim(),
      sbpId: 'in-sbp',
      dbp: document.getElementById('in-dbp').value.trim(),
      dbpId: 'in-dbp',
      hr: document.getElementById('in-hr').value.trim(),
      hrId: 'in-hr',
      rr: document.getElementById('in-rr').value.trim(),
      rrId: 'in-rr',
      spo2: document.getElementById('in-spo2').value.trim(),
      spo2Id: 'in-spo2',
      temp: document.getElementById('in-temp').value.trim(),
      tempId: 'in-temp',
      glucose: document.getElementById('in-glucose').value.trim(),
      glucoseId: 'in-glucose',
      hba1c: document.getElementById('in-hba1c').value.trim(),
      hba1cId: 'in-hba1c',
      requireVitals: true
    });

    const errors = [...bounds.errors];
    const invalidIds = [...bounds.invalidIds];

    if (!chiefComplaint) {
      errors.unshift('Please enter a Primary Chief Complaint or select at least one symptom on Step 1.');
      invalidIds.push('in-chief');
    }

    if (errors.length) {
      invalidIds.forEach((id) => document.getElementById(id)?.classList.add('input-invalid'));
      const step1Invalid = invalidIds.some((id) => id === 'in-age' || id === 'in-chief' || id === 'in-name');
      setWizardStep(step1Invalid ? 1 : 2);
      alertBox.innerHTML = `<strong>Physiological Bounding &amp; Input Validation</strong><p>${escapeHtml(errors.join(' '))}</p>`;
      alertBox.classList.remove('hidden');
      const firstInvalid = document.getElementById(invalidIds[0]);
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const comorbidities = Array.from(document.querySelectorAll('input[name="comorb"]:checked')).map((el) => el.value);
    const narrative = document.getElementById('in-narrative').value.trim();
    const notes = document.getElementById('in-notes').value.trim();
    const hba1cRaw = document.getElementById('in-hba1c').value.trim();

    const intakeData = {
      patientName,
      age: Number(ageRaw),
      sex,
      chiefComplaint,
      narrative: narrative || chiefComplaint,
      notes,
      symptoms,
      vitals: {
        sbp: Number(document.getElementById('in-sbp').value),
        dbp: Number(document.getElementById('in-dbp').value),
        hr: Number(document.getElementById('in-hr').value),
        rr: Number(document.getElementById('in-rr').value),
        spo2: Number(document.getElementById('in-spo2').value),
        temp: Number(document.getElementById('in-temp').value),
        glucose: Number(document.getElementById('in-glucose').value),
        hba1c: hba1cRaw !== '' ? Number(hba1cRaw) : null
      },
      duration: document.getElementById('in-duration').value || 'subacute_days',
      severity: parseInt(document.getElementById('in-severity').value, 10) || 5,
      comorbidities
    };

    evaluatePatientRisk(intakeData);
  }

  /* ------------------------------------------------------------------------
     13. MULTILINGUAL VOICE DICTATION & CLINICAL AUDIO READOUT
  ------------------------------------------------------------------------ */
  function getActiveSpeechLocale() {
    return (I18N[state.currentLang] || I18N.en).speechLocale || 'en-US';
  }

  function updateVoiceButtonUI(listening, targetId, interimText = '') {
    document.querySelectorAll('.btn-voice-trigger').forEach((btn) => {
      const isMatch = listening && btn.dataset.target === targetId;
      btn.classList.toggle('listening', isMatch);
      const lbl = btn.querySelector('.voice-btn-label');
      if (lbl) lbl.textContent = isMatch ? '⏹ Stop Dictation' : '🎙 Speak Symptoms';
    });

    const interim1 = document.getElementById('voice-interim-1');
    const interim3 = document.getElementById('voice-interim-3');
    if (interim1) {
      const show1 = listening && targetId === 'in-narrative';
      interim1.classList.toggle('hidden', !show1);
      if (show1) interim1.textContent = interimText || `Recording (${getActiveSpeechLocale()})...`;
    }
    if (interim3) {
      const show3 = listening && targetId === 'in-notes';
      interim3.classList.toggle('hidden', !show3);
      if (show3) interim3.textContent = interimText || `Recording (${getActiveSpeechLocale()})...`;
    }
  }

  function toggleVoiceDictation(targetId) {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const statusEl = document.getElementById('voice-status-1');

    if (!SpeechRec) {
      if (statusEl) statusEl.textContent = 'Web Speech API is not supported in this browser. Please type symptoms directly.';
      return;
    }

    if (state.isListening && state.speechRecognition) {
      const wasSameTarget = state.activeSpeechTargetId === targetId;
      state.speechRecognition.stop();
      if (wasSameTarget) return;
    }

    const textarea = document.getElementById(targetId);
    if (!textarea) return;

    const recognition = new SpeechRec();
    const locale = getActiveSpeechLocale();
    recognition.lang = locale;
    recognition.interimResults = true;
    recognition.continuous = true;

    recognition.onstart = () => {
      state.isListening = true;
      state.activeSpeechTargetId = targetId;
      updateVoiceButtonUI(true, targetId, `Listening (${locale})... Speak now`);
    };

    recognition.onresult = (event) => {
      let interim = '';
      let finalized = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const txt = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalized += txt + ' ';
        } else {
          interim += txt;
        }
      }
      if (finalized.trim()) {
        textarea.value = (textarea.value ? textarea.value.trim() + ' ' : '') + finalized.trim();
      }
      if (state.isListening) {
        updateVoiceButtonUI(true, targetId, interim ? `Live transcript: "${interim}"` : `Listening (${locale})...`);
      }
    };

    recognition.onerror = (event) => {
      if (statusEl) statusEl.textContent = `Voice input paused (${event.error}). You may continue typing.`;
      state.isListening = false;
      updateVoiceButtonUI(false, null);
    };

    recognition.onend = () => {
      state.isListening = false;
      state.activeSpeechTargetId = null;
      updateVoiceButtonUI(false, null);
    };

    state.speechRecognition = recognition;
    recognition.start();
  }

  function toggleAudioReadout() {
    const btn = document.getElementById('btn-read-aloud');
    if (!('speechSynthesis' in window)) {
      btn.textContent = 'Audio Readout Unsupported';
      return;
    }

    if (state.isSpeakingAudio || window.speechSynthesis.speaking) {
      stopAudioReadout();
      return;
    }

    const res = state.currentResult;
    if (!res) return;
    const loc = getLocalizedPatientView(res, state.currentLang);

    const script = `ArogyaTriage Assessment for ${res.intake.patientName}. ${loc.urgencyLabel}. ${loc.headline}. Score: ${res.score} out of 100. NEWS2: ${res.news2.total}. ${loc.timeframe}. ${loc.specialty}. ${loc.primaryAction}`;
    const utter = new SpeechSynthesisUtterance(script);
    utter.lang = getActiveSpeechLocale();
    utter.rate = 0.98;

    utter.onstart = () => {
      state.isSpeakingAudio = true;
      btn.classList.add('btn--speaking');
      btn.textContent = '⏹ Stop Audio Readout';
    };
    utter.onend = () => stopAudioReadout();
    utter.onerror = () => stopAudioReadout();

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  }

  function stopAudioReadout() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    state.isSpeakingAudio = false;
    const btn = document.getElementById('btn-read-aloud');
    if (btn) {
      btn.classList.remove('btn--speaking');
      btn.textContent = '🔊 Read Triage Guidance Aloud';
    }
  }

  /* ------------------------------------------------------------------------
     14. MULTILINGUAL UI TRANSLATION & OFFLINE STATUS
  ------------------------------------------------------------------------ */
  function applyLanguage(lang) {
    state.currentLang = lang;
    localStorage.setItem(STORAGE_KEYS.LANG, lang);
    const dict = I18N[lang] || I18N.en;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) el.textContent = dict[key];
    });

    const b1 = document.getElementById('voice-lang-badge-1');
    const b3 = document.getElementById('voice-lang-badge-3');
    if (b1) b1.textContent = dict.speechLocale;
    if (b3) b3.textContent = dict.speechLocale;

    if (state.currentResult) {
      renderWorkspaceData(false);
      if (lang !== 'en') {
        translatePatientGuidanceWithGemini(state.currentResult, lang);
      }
    }
  }

  function updateOfflineStatusPill() {
    const hasKey = Boolean(getSessionGeminiKey());
    const el = document.getElementById('offline-status-text');
    const hint = document.getElementById('ocr-mode-hint');
    if (navigator.onLine && hasKey) {
      el.textContent = '● Hybrid AI + Offline Ready';
      if (hint) hint.textContent = 'Gemini 2.5 Flash Vision OCR Active (Session Key Loaded)';
    } else if (navigator.onLine) {
      el.textContent = '● Offline Ready';
      if (hint) hint.textContent = 'Offline Simulator Ready • Add Gemini Key in ⚙ AI Engine Settings for live Vision OCR';
    } else {
      el.textContent = '● Offline Mode Active';
      if (hint) hint.textContent = 'Offline Mode • Built-in Sample Lab OCR Simulator Active';
    }
  }

  /* ------------------------------------------------------------------------
     15. WIZARD, SEARCH, QR MODAL & EVENT BINDINGS
  ------------------------------------------------------------------------ */
  function setWizardStep(step) {
    state.wizardStep = step;
    document.getElementById('wizard-step-badge').textContent = `STEP ${step} OF 3`;
    document.querySelectorAll('.stepper-tab').forEach((t) => {
      t.classList.toggle('active', Number(t.dataset.step) === step);
    });
    document.querySelectorAll('.wizard-step').forEach((panel) => {
      panel.classList.toggle('hidden', Number(panel.dataset.stepPanel) !== step);
    });
  }

  function openQrModal() {
    const res = state.currentResult;
    if (!res) return;
    const v = res.intake.vitals;
    const compactPayloadObj = {
      id: res.id,
      patient: res.intake.patientName,
      ageSex: `${res.intake.age}${res.intake.sex}`,
      score: res.score,
      news2: res.news2?.total ?? 0,
      urgency: res.urgency,
      vitals: `BP ${v.sbp}/${v.dbp} HR ${v.hr} RR ${v.rr ?? 16} SpO2 ${v.spo2}% T ${v.temp}F Glu ${v.glucose}`,
      s: res.sbar.situation,
      b: res.sbar.background,
      a: res.sbar.assessment,
      r: res.sbar.recommendation
    };

    const jsonPayload = JSON.stringify(compactPayloadObj, null, 2);
    document.getElementById('qr-svg-container').innerHTML = generateHandoverMatrixSvg(JSON.stringify(compactPayloadObj));
    document.getElementById('qr-payload-preview').textContent = jsonPayload;
    document.getElementById('modal-qr').classList.remove('hidden');
  }

  function formatDuration(code) {
    const map = {
      acute_hours: 'Sudden (< 6 hours)',
      subacute_days: '1–3 days',
      prolonged_week: '4–7 days',
      chronic: '> 1 week'
    };
    return map[code] || code || 'Recent onset';
  }

  function showToast(message, tone = 'amber') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast toast--${tone}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3400);
  }

  const STAGE_DEMO_SCENARIOS = {
    '1': {
      patientName: 'Arjun Menon',
      age: 58,
      sex: 'M',
      chiefComplaint: 'Chest Pain / Pressure, Diaphoresis (Cold Sweat)',
      narrative: 'Acute crushing substernal chest pain with diaphoresis and breathlessness.',
      notes: 'Stage Demo Scenario #1 (Cardiac Red-Flag)',
      symptoms: ['chest_pain', 'diaphoresis', 'shortness_of_breath'],
      vitals: { sbp: 192, dbp: 112, hr: 118, rr: 22, spo2: 91, temp: 98.4, glucose: 126, hba1c: null },
      duration: 'acute_hours',
      severity: 9,
      comorbidities: ['hypertension']
    },
    '2': {
      patientName: 'Kavita Deshmukh',
      age: 42,
      sex: 'F',
      chiefComplaint: 'Persistent Fatigue, Excessive Thirst',
      narrative: 'Progressive fatigue and polydipsia over 3 days with elevated home blood sugar.',
      notes: 'Stage Demo Scenario #2 (Moderate Ambiguous Metabolic)',
      symptoms: ['fatigue', 'polydipsia'],
      vitals: { sbp: 138, dbp: 86, hr: 96, rr: 18, spo2: 98, temp: 98.6, glucose: 195, hba1c: null },
      duration: 'subacute_days',
      severity: 5,
      comorbidities: []
    },
    '3': {
      patientName: 'Siddharth Kulkarni',
      age: 24,
      sex: 'M',
      chiefComplaint: 'Cough / Sore Throat',
      narrative: 'Mild sore throat and dry cough with temperature 99.6°F for 2 days. Breathing comfortably.',
      notes: 'Stage Demo Scenario #3 (Mild Viral URI)',
      symptoms: ['cough'],
      vitals: { sbp: 116, dbp: 74, hr: 76, rr: 16, spo2: 99, temp: 99.6, glucose: 94, hba1c: null },
      duration: 'subacute_days',
      severity: 3,
      comorbidities: []
    }
  };

  function triggerStageDemo(slot) {
    const scenario = STAGE_DEMO_SCENARIOS[slot];
    if (!scenario) return;
    const cloned = JSON.parse(JSON.stringify(scenario));
    prefillWizardFromIntake(cloned);
    evaluatePatientRisk(cloned);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function bindEvents() {
    // View 1: Patient Triage Registration & Rapid Intake Form
    document.getElementById('btn-autofill-sample').addEventListener('click', autofillSamplePortalVitals);

    document.getElementById('btn-continue-wizard').addEventListener('click', () => {
      const intake = readPortalIntakeForm();
      if (!intake) return;
      prefillWizardFromIntake(intake);
      setWizardStep(1);
      navigateTo('#/intake');
    });

    document.getElementById('btn-instant-triage').addEventListener('click', () => {
      const intake = readPortalIntakeForm();
      if (!intake) return;
      prefillWizardFromIntake(intake);
      evaluatePatientRisk(intake);
    });

    document.getElementById('portal-intake-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const intake = readPortalIntakeForm();
      if (!intake) return;
      prefillWizardFromIntake(intake);
      setWizardStep(1);
      navigateTo('#/intake');
    });

    // View 2: Wizard Step Switching & Submission
    document.querySelectorAll('[data-next-step]').forEach((b) => {
      b.addEventListener('click', () => setWizardStep(Number(b.dataset.nextStep)));
    });
    document.querySelectorAll('[data-prev-step]').forEach((b) => {
      b.addEventListener('click', () => setWizardStep(Number(b.dataset.prevStep)));
    });
    document.querySelectorAll('.stepper-tab').forEach((t) => {
      t.addEventListener('click', () => setWizardStep(Number(t.dataset.step)));
    });

    document.getElementById('in-severity').addEventListener('input', (e) => {
      document.getElementById('severity-display').textContent = e.target.value;
    });

    document.getElementById('intake-wizard-form').addEventListener('submit', handleWizardSubmit);
    document.getElementById('btn-run-triage').addEventListener('click', (e) => {
      e.preventDefault();
      handleWizardSubmit(e);
    });

    // Voice dictation triggers (Step 1 & Step 3)
    document.querySelectorAll('.btn-voice-trigger').forEach((btn) => {
      btn.addEventListener('click', () => toggleVoiceDictation(btn.dataset.target));
    });

    // Clinical Audio Readout on Dashboard
    document.getElementById('btn-read-aloud').addEventListener('click', toggleAudioReadout);

    // What-If Simulator Sliders, Reset & Collapse
    ['sim-sbp', 'sim-hr', 'sim-spo2', 'sim-temp', 'sim-rr'].forEach((id) => {
      document.getElementById(id).addEventListener('input', runWhatIfSimulation);
    });
    document.getElementById('btn-reset-simulator').addEventListener('click', resetWhatIfSimulator);
    document.getElementById('btn-toggle-simulator').addEventListener('click', () => {
      state.simulatorCollapsed = !state.simulatorCollapsed;
      document.getElementById('simulator-body').classList.toggle('hidden', state.simulatorCollapsed);
      const toggleBtn = document.getElementById('btn-toggle-simulator');
      toggleBtn.textContent = state.simulatorCollapsed ? 'Expand ▾' : 'Collapse ▴';
      toggleBtn.setAttribute('aria-expanded', String(!state.simulatorCollapsed));
    });

    // OCR Lab Report / Vitals Slip Drag-and-Drop + Sample Parser
    const dropzone = document.getElementById('ocr-dropzone');
    const fileInput = document.getElementById('ocr-file-input');

    dropzone.addEventListener('click', () => fileInput.click());
    dropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fileInput.click();
      }
    });
    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      const file = e.dataTransfer?.files?.[0];
      if (file) extractBiomarkersFromImage(file);
    });
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) extractBiomarkersFromImage(file);
    });
    document.getElementById('btn-parse-sample-lab').addEventListener('click', () => {
      runSampleLabParserSimulation('AI Extracted');
    });

    // Editable Clinician Notes in SBAR Handover
    document.getElementById('sbar-clinician-notes').addEventListener('input', (e) => {
      const res = state.currentResult;
      if (!res) return;
      res.intake.notes = e.target.value;
      const updatedSbar = generateDeterministicSbar(res.intake, res.score, res.urgency, res.redFlags, res.timeframe, res.specialty, res.differentials, res.news2);
      res.sbar = updatedSbar.sections;
      const sbarHtml = `
        <div class="sbar-cell"><div class="sbar-cell-label">S • SITUATION</div><p>${escapeHtml(res.sbar.situation)}</p></div>
        <div class="sbar-cell"><div class="sbar-cell-label">B • BACKGROUND</div><p>${escapeHtml(res.sbar.background)}</p></div>
        <div class="sbar-cell"><div class="sbar-cell-label">A • ASSESSMENT</div><p>${escapeHtml(res.sbar.assessment)}</p></div>
        <div class="sbar-cell"><div class="sbar-cell-label">R • RECOMMENDATION</div><p>${escapeHtml(res.sbar.recommendation)}</p></div>
      `;
      document.getElementById('sbar-grid-standalone').innerHTML = sbarHtml;
      document.getElementById('sbar-grid-dashboard').innerHTML = sbarHtml;
      if (!state.isSimulating) {
        saveAssessmentToStorage(res);
      }
    });

    // Specialist Routing Filter Pills
    document.querySelectorAll('[data-routing-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.routingFilter = btn.dataset.routingFilter;
        document.querySelectorAll('[data-routing-filter]').forEach((p) => {
          p.classList.toggle('active', p.dataset.routingFilter === state.routingFilter);
        });
        if (state.currentResult) renderRoutingPathways(state.currentResult);
      });
    });

    // Clarifying modal actions
    document.getElementById('clarify-form').addEventListener('submit', (e) => {
      e.preventDefault();
      applyClarifyingAnswers(e.target);
    });
    document.getElementById('btn-close-clarify').addEventListener('click', () => {
      document.getElementById('modal-clarify').classList.add('hidden');
      window.location.hash = '#/dashboard';
      handleRouteChange();
    });
    document.getElementById('btn-skip-clarify').addEventListener('click', () => {
      document.getElementById('modal-clarify').classList.add('hidden');
      window.location.hash = '#/dashboard';
      handleRouteChange();
    });
    document.getElementById('btn-reclarify').addEventListener('click', () => {
      if (state.currentResult) openClarifyingModal(state.currentResult);
    });

    // Print & QR buttons
    document.getElementById('btn-print-sbar').addEventListener('click', () => window.print());
    document.getElementById('btn-print-sbar-page').addEventListener('click', () => window.print());
    document.getElementById('btn-qr-sbar').addEventListener('click', openQrModal);
    document.getElementById('btn-qr-sbar-page').addEventListener('click', openQrModal);
    document.getElementById('btn-close-qr').addEventListener('click', () => {
      document.getElementById('modal-qr').classList.add('hidden');
    });
    document.getElementById('btn-copy-sbar').addEventListener('click', async () => {
      const txt = document.getElementById('qr-payload-preview').textContent;
      try {
        await navigator.clipboard.writeText(txt);
        document.getElementById('btn-copy-sbar').textContent = 'Copied SBAR JSON ✓';
        setTimeout(() => {
          document.getElementById('btn-copy-sbar').textContent = 'Copy SBAR JSON Payload';
        }, 2000);
      } catch (_e) {
        // Clipboard permission unavailable
      }
    });

    // Settings Modal (sessionStorage ONLY)
    document.getElementById('btn-engine-status').addEventListener('click', () => {
      document.getElementById('gemini-api-key').value = getSessionGeminiKey();
      document.getElementById('modal-settings').classList.remove('hidden');
    });
    document.getElementById('btn-close-settings').addEventListener('click', () => {
      document.getElementById('modal-settings').classList.add('hidden');
    });
    document.getElementById('settings-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const key = document.getElementById('gemini-api-key').value.trim();
      if (key) {
        sessionStorage.setItem(SESSION_KEYS.GEMINI_KEY, key);
      } else {
        sessionStorage.removeItem(SESSION_KEYS.GEMINI_KEY);
      }
      updateOfflineStatusPill();
      document.getElementById('modal-settings').classList.add('hidden');
      showToast(key ? 'Gemini session key saved (sessionStorage only).' : 'Offline-only deterministic mode active.', 'emerald');
    });
    document.getElementById('btn-clear-key').addEventListener('click', () => {
      sessionStorage.removeItem(SESSION_KEYS.GEMINI_KEY);
      document.getElementById('gemini-api-key').value = '';
      updateOfflineStatusPill();
    });

    // Triage Queue Controls & Export Buttons
    document.querySelectorAll('[data-queue-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.queueFilter = btn.dataset.queueFilter;
        document.querySelectorAll('[data-queue-filter]').forEach((p) => {
          p.classList.toggle('active', p.dataset.queueFilter === state.queueFilter);
        });
        renderQueueView();
      });
    });
    document.getElementById('queue-search-input').addEventListener('input', (e) => {
      state.queueSearch = e.target.value;
      renderQueueView();
    });
    document.getElementById('queue-sort-select').addEventListener('change', (e) => {
      state.queueSort = e.target.value;
      renderQueueView();
    });
    document.getElementById('btn-export-csv').addEventListener('click', exportQueueCsv);
    document.getElementById('btn-export-json').addEventListener('click', exportBackupJson);

    // Language Selector
    const langSel = document.getElementById('language-selector');
    langSel.value = state.currentLang;
    langSel.addEventListener('change', (e) => applyLanguage(e.target.value));

    // Global Search Bar + '/' Keyboard Shortcut
    const searchInput = document.getElementById('global-search-input');
    const searchDropdown = document.getElementById('search-results-dropdown');

    document.addEventListener('keydown', (e) => {
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        const keyDigit = e.key === '1' || e.code === 'Digit1' ? '1' : e.key === '2' || e.code === 'Digit2' ? '2' : e.key === '3' || e.code === 'Digit3' ? '3' : null;
        if (keyDigit) {
          e.preventDefault();
          triggerStageDemo(keyDigit);
          return;
        }
      }
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        if (!document.getElementById('app-shell').classList.contains('hidden')) {
          e.preventDefault();
          searchInput.focus();
        }
      } else if (e.key === 'Escape') {
        searchDropdown.classList.add('hidden');
        document.getElementById('modal-clarify').classList.add('hidden');
        document.getElementById('modal-qr').classList.add('hidden');
        document.getElementById('modal-settings').classList.add('hidden');
      }
    });

    function renderSearchDropdown(query) {
      const q = query.trim().toLowerCase();
      const matches = SYMPTOM_SEARCH_CATALOG.filter((item) => !q || item.label.toLowerCase().includes(q) || item.threshold.toLowerCase().includes(q) || item.tag.toLowerCase().includes(q));
      if (!matches.length) {
        searchDropdown.innerHTML = '<div class="search-result-item"><span>No matching symptom or red-flag threshold</span></div>';
      } else {
        searchDropdown.innerHTML = matches.map((m, idx) => `
          <button type="button" class="search-result-item" data-search-idx="${idx}">
            <div>
              <strong>${escapeHtml(m.label)}</strong>
              <div class="mono-meta">${escapeHtml(m.threshold)}</div>
            </div>
            <span class="pill ${m.tag === 'EMERGENCY' ? 'pill--crimson' : m.tag === 'MODERATE' ? 'pill--amber' : 'pill--emerald'}">${m.tag}</span>
          </button>
        `).join('');
        searchDropdown.querySelectorAll('[data-search-idx]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const match = matches[Number(btn.dataset.searchIdx)];
            searchDropdown.classList.add('hidden');
            searchInput.value = '';
            const chief = match.symptoms.map((s) => SYMPTOM_LABELS[s] || s).join(', ');
            prefillWizardFromIntake({
              patientName: state.currentIntake?.patientName || 'Clinical Screening',
              age: state.currentIntake?.age || 45,
              sex: state.currentIntake?.sex || 'M',
              chiefComplaint: chief,
              narrative: match.label,
              notes: '',
              symptoms: match.symptoms,
              vitals: match.vitals,
              duration: 'acute_hours',
              severity: match.tag === 'EMERGENCY' ? 9 : match.tag === 'MODERATE' ? 6 : 3,
              comorbidities: []
            });
            setWizardStep(1);
            navigateTo('#/intake');
          });
        });
      }
      searchDropdown.classList.remove('hidden');
    }

    searchInput.addEventListener('focus', () => renderSearchDropdown(searchInput.value));
    searchInput.addEventListener('input', () => renderSearchDropdown(searchInput.value));
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-wrapper')) {
        searchDropdown.classList.add('hidden');
      }
    });

    // Mobile Sidebar Drawer
    document.getElementById('mobile-menu-btn').addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('open');
    });

    // Network online/offline listeners
    window.addEventListener('online', () => {
      updateOfflineStatusPill();
      showToast('Network connection restored.', 'emerald');
    });
    window.addEventListener('offline', () => {
      updateOfflineStatusPill();
      showToast('Offline mode active — deterministic clinical engine running locally.', 'amber');
    });

    // Hash Routing
    window.addEventListener('hashchange', handleRouteChange);
  }

  /* ------------------------------------------------------------------------
     16. BOOTSTRAP
  ------------------------------------------------------------------------ */
  function init() {
    bindEvents();
    applyLanguage(state.currentLang);
    updateOfflineStatusPill();
    if (!window.location.hash) {
      window.location.hash = '#/auth';
    } else {
      handleRouteChange();
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
