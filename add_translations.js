const fs = require('fs');
const path = require('path');

const enPath = path.join(__dirname, 'locales', 'en.json');
const hiPath = path.join(__dirname, 'locales', 'hi.json');

const en = require(enPath);
const hi = require(hiPath);

Object.assign(en, {
  "citizenFallback": "Citizen",
  "communityProgressReport": "Community Progress Report",
  "tipClearPhotosTitle": "Clear Photos",
  "tipClearPhotosDesc": "Take well-lit photos showing the full context of the issue.",
  "tipAccurateLocationTitle": "Accurate Location",
  "tipAccurateLocationDesc": "Use GPS for exact coordinates or place the pin precisely on the map.",
  "tipBriefDescriptionTitle": "Brief Description",
  "tipBriefDescriptionDesc": "Provide concise but detailed context to help authorities resolve it faster.",
  "tipAvoidDuplicatesTitle": "Avoid Duplicates",
  "tipAvoidDuplicatesDesc": "Check the nearby issues map before submitting to prevent redundant reports.",
  "profActiveCitizen": "Active Citizen",
  "profPersonalInfo": "Personal Information",
  "profEmailAddr": "Email Address",
  "profCancel": "Cancel",
  "profAccountSec": "Account Security",
  "profSignOut": "Sign Out",
  "profEndSession": "End your current session safely",
  "profLogoutBtn": "Logout",
  "profAccountSec": "Account Security"
});

Object.assign(hi, {
  "citizenFallback": "नागरिक",
  "communityProgressReport": "सामुदायिक प्रगति रिपोर्ट",
  "tipClearPhotosTitle": "स्पष्ट तस्वीरें",
  "tipClearPhotosDesc": "समस्या का पूरा संदर्भ दिखाने वाली अच्छी रोशनी वाली तस्वीरें लें।",
  "tipAccurateLocationTitle": "सटीक स्थान",
  "tipAccurateLocationDesc": "सटीक निर्देशांक के लिए GPS का उपयोग करें या मानचित्र पर पिन को ठीक से रखें।",
  "tipBriefDescriptionTitle": "संक्षिप्त विवरण",
  "tipBriefDescriptionDesc": "अधिकारियों को इसे तेजी से हल करने में मदद करने के लिए संक्षिप्त लेकिन विस्तृत संदर्भ दें।",
  "tipAvoidDuplicatesTitle": "डुप्लिकेट से बचें",
  "tipAvoidDuplicatesDesc": "अनावश्यक रिपोर्टों को रोकने के लिए सबमिट करने से पहले आस-पास की समस्याओं के मानचित्र की जांच करें।",
  "profActiveCitizen": "सक्रिय नागरिक",
  "profPersonalInfo": "व्यक्तिगत जानकारी",
  "profEmailAddr": "ईमेल पता",
  "profCancel": "रद्द करें",
  "profAccountSec": "खाता सुरक्षा",
  "profSignOut": "साइन आउट",
  "profEndSession": "अपना वर्तमान सत्र सुरक्षित रूप से समाप्त करें",
  "profLogoutBtn": "लॉग आउट",
  "profAccountSec": "खाता सुरक्षा"
});

fs.writeFileSync(enPath, JSON.stringify(en, null, 2));
fs.writeFileSync(hiPath, JSON.stringify(hi, null, 2));

console.log('Translations updated successfully');
