// Generate the absolute maximum-load JSON for debug-max (kamadeva), en/hi/mr.
import { writeFileSync } from 'node:fs';

const names: Record<string, string> = {
  en: 'Ananya Prakash Kulkarni-Agarwal-Singhania Deshmukh-Patil-Rao',
  hi: 'अनन्या प्रकाश कुलकर्णी-अग्रवाल-सिंघानिया देशमुख-पाटील-राव',
  mr: 'अनन्या प्रकाश कुलकर्णी-अग्रवाल-सिंघानिया देशमुख-पाटील-राव'
};
const about: Record<string, string> = {
  en: 'Calm, curious and close to family. Enjoys classical music, weekend treks, reading, cooking, gardening, painting, photography, travelling and learning new languages with friends.',
  hi: 'शांत, जिज्ञासु और परिवार से जुड़ी हुई। शास्त्रीय संगीत, सप्ताहांत की ट्रेकिंग, पढ़ना, खाना बनाना, बागवानी, चित्रकला, फोटोग्राफी, यात्रा और नई भाषाएँ सीखना पसंद है।',
  mr: 'शांत, जिज्ञासू आणि कुटुंबाच्या जवळची. शास्त्रीय संगीत, सप्ताहांतातील ट्रेकिंग, वाचन, स्वयंपाक, बागकाम, चित्रकला, छायाचित्रण, प्रवास आणि नवीन भाषा शिकणे आवडते.'
};
const expectations: Record<string, string> = {
  en: 'A kind, well-educated and family-oriented partner who values mutual respect, shared goals and a balanced life together in Pune or Mumbai.',
  hi: 'एक दयालु, सुशिक्षित और परिवार-उन्मुख जीवनसाथी जो आपसी सम्मान, साझा लक्ष्यों और पुणे या मुंबई में संतुलित जीवन को महत्व दे।',
  mr: 'एक दयाळू, सुशिक्षित आणि कुटुंबाभिमुख जोडीदार जो परस्पर आदर, सामायिक ध्येये आणि पुणे किंवा मुंबईत संतुलित जीवनाला महत्त्व देतो.'
};

for (const loc of ['en', 'hi', 'mr']) {
  const data = {
    templateSlug: 'kamadeva',
    docLocale: loc,
    fullName: names[loc],
    profileType: 'bride',
    dob: '1997-03-14',
    tob: '06:40',
    pob: loc === 'en' ? 'Pune' : loc === 'hi' ? 'प्रयागराज' : 'पुणे',
    heightCm: 163,
    religion: 'Hindu',
    caste: loc === 'en' ? 'Maratha' : 'मराठा',
    motherTongue: loc === 'en' ? 'Marathi' : 'मराठी',
    nativePlace: loc === 'en' ? 'Satara, Maharashtra' : 'सातारा, महाराष्ट्र',
    diet: 'vegetarian',
    complexion: loc === 'en' ? 'Wheatish' : 'गेहुँआ',
    education: [
      { qualification: loc === 'en' ? 'M.Sc. Data Science' : 'एम.एस्सी. (डेटा सायन्स)', institution: loc === 'en' ? 'Pune University' : 'सावित्रीबाई फुले पुणे विद्यापीठ', year: '2020' },
      { qualification: loc === 'en' ? 'B.Sc. Statistics' : 'बी.एस्सी. (सांख्यिकी)', institution: loc === 'en' ? 'Fergusson College' : 'फर्ग्युसन महाविद्यालय', year: '2018' },
      { qualification: 'HSC', institution: loc === 'en' ? 'Abasaheb Garware College' : 'अबासाहेब गरवारे महाविद्यालय', year: '2016' }
    ],
    occupation: loc === 'en' ? 'Senior Data Analyst and Machine Learning Engineer' : 'वरिष्ठ डेटा विश्लेषक आणि मशीन लर्निंग अभियंता',
    employer: loc === 'en' ? 'Healthcare technology and AI startup' : 'आरोग्य तंत्रज्ञान आणि एआय स्टार्टअप',
    workLocation: 'Pune',
    income: loc === 'en' ? '₹25,00,000 per annum' : '₹२५,००,००० प्रति वर्ष',
    showFamily: true,
    fatherName: 'Prakash Kulkarni',
    fatherOccupation: loc === 'en' ? 'Retired bank manager and financial consultant' : 'निवृत्त बँक व्यवस्थापक',
    motherName: 'Smita Kulkarni',
    motherOccupation: loc === 'en' ? 'School teacher and principal' : 'शिक्षिका',
    siblings: [
      { relation: 'brother', name: 'Rohan Kulkarni', note: loc === 'en' ? 'younger, B.Tech final year' : 'धाकटा, बी.टेक. अंतिम वर्ष' },
      { relation: 'sister', name: 'Isha Kulkarni', note: loc === 'en' ? 'elder, MBA graduate' : 'मोठी, एमबीए' },
      { relation: 'brother', name: 'Siddharth Kulkarni', note: loc === 'en' ? 'youngest, medical student' : 'छोटा, वैद्यकीय विद्यार्थी' },
      { relation: 'sister', name: 'Meera Kulkarni', note: loc === 'en' ? 'elder, software engineer' : 'मोठी, सॉफ्टवेअर अभियंता' }
    ],
    familyType: 'nuclear',
    familyNativePlace: 'Satara, Maharashtra',
    showHoroscope: true,
    rashi: 'Mesh',
    nakshatra: 'Ashwini',
    gotra: 'Kashyap',
    gan: 'Deva',
    nadi: 'Madhya',
    charan: '2',
    manglik: 'no',
    about: about[loc],
    expectations: expectations[loc],
    contactName: 'Prakash Kulkarni',
    phone: '+91 98000 00010',
    altPhone: '+91 96000 00034',
    email: 'ananya.kulkarni@example.com',
    address: 'Kothrud, Pune, Maharashtra 411029, India'
  };
  writeFileSync(`reference/kamadeva-max-${loc}.json`, JSON.stringify(data));
  console.log(loc, 'written', Buffer.byteLength(JSON.stringify(data)));
}
