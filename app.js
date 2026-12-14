/**
 * TOURISM ENTERPRISE & ATTRACTION INVENTORY - all application code in one file.
 * (React + JSX, compiled in the browser by Babel; see index.html.)
 *
 * The file is made of 22 sections, in this order. Each section starts with a banner.
 * Order matters: settings first, logic next, screens after, MAIN APP last.
 *
 *    1. js/config.js
 *    2. js/react-setup.js
 *    3. js/lists.js
 *    4. js/helpers.js
 *    5. js/accreditation-logic.js
 *    6. js/excel-io.js
 *    7. js/calendar-seed.js
 *    8. js/calendar-logic.js
 *    9. js/cloud.js
 *   10. js/ui-components.jsx
 *   11. js/print-builders.jsx
 *   12. js/establishments.jsx
 *   13. js/attractions.jsx
 *   14. js/cbto.jsx
 *   15. js/directory.jsx
 *   16. js/calendar.jsx
 *   17. js/accreditation.jsx
 *   18. js/records-print.jsx
 *   19. js/backup.jsx
 *   20. js/login.jsx
 *   21. js/analytics.jsx
 *   22. js/app.jsx
 */


// ======================================================================
// SECTION 1 of 22: js/config.js
// ======================================================================
/**
 * SETTINGS: admin email, logo files, Firebase project keys and startup.
 * Loaded first. Change the admin email, logos or Firebase project here.
 */

// Only these emails can edit. Everyone else who signs in is view-only.
const ADMIN_EMAILS = ["rhyant13th@gmail.com"];

// Logo picture files (replace the PNG in assets/, keep the same file name)
// ---------- ANALYTICS REPORTS (new tab) ----------
const PGO_LOGO_URI = "assets/seal-report.png";          // LEFT logo of the print heading (replace this file to change it)
const PRINT_LOGO_RIGHT_URI = "assets/logo-right.png";    // RIGHT logo of the print heading (add this file; hidden if missing)
let PRINT_LOGOS = {left:"", right:""};   // set from the saved "Print Logos" (see App)
function PrintLogoLeft(){ return <img src={PRINT_LOGOS.left || PGO_LOGO_URI} alt="Left logo" onError={(e)=>{ e.target.style.display="none"; }} />; }
function PrintLogoRight(){ return <img className="prh-right" src={PRINT_LOGOS.right || PRINT_LOGO_RIGHT_URI} alt="Right logo" onError={(e)=>{ e.target.style.display="none"; }} />; }
function readLogoFile(file, cb){
  const r = new FileReader();
  r.onload = () => { const img = new Image(); img.onload = () => {
    const k = Math.min(1, 240/Math.max(img.width, img.height)), c = document.createElement("canvas");
    c.width = Math.round(img.width*k); c.height = Math.round(img.height*k);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); cb(c.toDataURL("image/png")); };
    img.src = r.result; };
  r.readAsDataURL(file);
}
function PrintLogosDialog({logos, onChange, onClose}){
  const pick = (side) => (e) => { const f = e.target.files && e.target.files[0]; if(f) readLogoFile(f, d => onChange({...logos, [side]: d})); e.target.value = ""; };
  const box = (side, label, fallback) => (<div style={{flex:"1 1 200px", textAlign:"center"}}>
    <div style={{fontWeight:700, fontSize:13, marginBottom:6}}>{label}</div>
    <div style={{height:110, display:"flex", alignItems:"center", justifyContent:"center", border:"1px dashed #9AA8A4", borderRadius:8, marginBottom:8}}>
      <img src={logos[side] || fallback} alt="" style={{maxHeight:100, maxWidth:"90%"}} onError={(e)=>{ e.target.style.display="none"; }} />
    </div>
    <label className="btn btn-outline-teal btn-sm" style={{cursor:"pointer"}}>Choose picture<input type="file" accept="image/*" style={{display:"none"}} onChange={pick(side)} /></label>
    {logos[side] && <button className="btn btn-sm" style={{marginLeft:6}} onClick={()=>onChange({...logos, [side]:""})}>Remove</button>}
  </div>);
  return (<Modal title="Print Logos (heading of all print forms)" onClose={onClose}>
    <div style={{display:"flex", gap:16, flexWrap:"wrap"}}>{box("left","Left logo",PGO_LOGO_URI)}{box("right","Right logo",PRINT_LOGO_RIGHT_URI)}</div>
    <p className="cell-sub" style={{marginTop:12}}>The logos appear on the left and right of the heading of every print form. Press <b>Save</b> on the main toolbar afterwards to keep them.</p>
    <div className="form-actions"><button className="btn btn-primary" onClick={onClose}>Done</button></div>
  </Modal>);
}
const PGO_LOGO_HEADER_URI = "assets/seal-header.png";
const PGO_LOGO_LOGIN_URI = "assets/seal-login.png";

// Firebase project keys + startup (Firebase web keys are public by design;
// real protection comes from your Firestore security rules)
const firebaseConfig = {
  apiKey: "AIzaSyAhfpg6aVJlazzuyelcPILDzEVtqdlBrKw",
  authDomain: "tourism-inventory-e44d0.firebaseapp.com",
  projectId: "tourism-inventory-e44d0",
  storageBucket: "tourism-inventory-e44d0.firebasestorage.app",
  messagingSenderId: "269769924283",
  appId: "1:269769924283:web:39be26bb7ef751fabb539e"
};

firebase.initializeApp(firebaseConfig);
window.db = firebase.firestore();
window.auth = firebase.auth();


// ======================================================================
// SECTION 2 of 22: js/react-setup.js
// ======================================================================
/**
 * REACT SETUP: pulls the React hooks (useState, useEffect ...) into every file.
 */

const { useState, useMemo, useRef, useEffect } = React;


// ======================================================================
// SECTION 3 of 22: js/lists.js
// ======================================================================
/**
 * DROPDOWN LISTS & LABELS: municipalities, enterprise types, classifications, accreditation levels,
 * attraction categories, statuses, and the Excel column headings. Edit here to add or rename choices.
 */

const PRIMARY_TYPES = [
  "Hotel","Resort","Apartment Hotel","Mabuhay Accommodation","Homestay",
  "Travel and Tour Agency","Travel Agency","Tour Operator","Online Travel Agency",
  "Land Transport Operator","Air Transport Operator","Water Transport Operator",
  "Motorized Boats","MICE Venue/Facility","MICE Organizer","Tour Guides",
];

const SECONDARY_TYPES = [
  "Farm Tourism Camp","Restaurant","Target Shooting Range",
  "Tourist Shop (Department Store / Souvenir Shop / Specialty Shop)",
  "Dive Shop","Tourism Recreation Center","Tourism Trainer","Rest Area","Spa",
  "Adventure and Ecotour Facility","Gallery/Museum","Tourism Entertainment Complex","Tourism Training Center","Zoo",
  "Ambulatory Clinic","Medical Concierge","Tertiary Hospital","Campsite",
];

const CLASSIFICATIONS = ["Primary Enterprises","Secondary Enterprises"];
const MUNICIPALITIES = ["Abra de Ilog","Calintaan","Looc","Lubang","Magsaysay","Mamburao","Paluan","Rizal","Sablayan","San Jose","Sta. Cruz"]
  .sort((a,b)=>a.localeCompare(b, undefined, {sensitivity:"base"}));

// LGU ORDER RULE (used by every list, dropdown, filter and table that shows LGUs):
// the Province itself is always on top, then the municipalities in A-Z order.
const PROVINCE_NAME = "Occidental Mindoro";
function isProvinceLGU(v){
  const s = String(v||"").trim().toLowerCase();
  return s==="province-wide" || s==="province" || s==="occidental mindoro" || s.startsWith("province of") || s.startsWith("provincial");
}
function compareLGU(a, b){
  const pa = isProvinceLGU(a) ? 0 : 1, pb = isProvinceLGU(b) ? 0 : 1;
  if(pa !== pb) return pa - pb;
  return String(a||"").localeCompare(String(b||""), undefined, {sensitivity:"base"});
}
const ACCRED_STATUSES = ["Accredited","Not Accredited"];

// "Level of Accreditation": Primary Enterprises get Regular/Basic; Secondary Enterprises
// have no PAS level at all, so they use "N/A-No PAS Level" instead (validity is 1 year,
// same as Basic, and the covered/counted years follow the same validity-based rule).
const PRIMARY_ACCRED_LEVELS = ["Regular","Basic"];

const SECONDARY_ACCRED_LEVELS = ["N/A-No PAS Level"];
const ACCRED_LEVELS = [...PRIMARY_ACCRED_LEVELS, ...SECONDARY_ACCRED_LEVELS];
const ESTAB_STATUSES = ["Operational","Not Operational","Others"];
// Older records / Excel files used "Active" and "Not Active": they are read as Operational / Not Operational.
function normalizeEstabStatus(v){
  const t = String(v||"").trim().toLowerCase();
  if(t==="active" || t==="operational") return "Operational";
  if(t==="not active" || t==="inactive" || t==="not operational") return "Not Operational";
  return v;
}
// "As of Year" choices: this year back to 1950 (the saved value is plain text, so any year already on file is kept)
const CURRENT_YEAR_TEXT = String(new Date().getFullYear());
function asOfYearOptions(current){
  const y = new Date().getFullYear(), out = [];
  for(let i=y+1;i>=1950;i--) out.push(String(i));
  if(current && !out.includes(String(current))) out.unshift(String(current));
  return out;
}
// "Not Verified" is the default for the attraction dropdowns until the office has checked the site.
const NOT_VERIFIED = "Not Verified";
const ATTRACTION_SELECTIONS = ["Existing","Potential","Emerging", NOT_VERIFIED];
const TOURLISTA_OPTIONS = ["Yes","No"];
const OPERATIONAL_OPTIONS = ["Operational","Not Operational","Under Maintenance"];
// Attractions only: every choice list also offers "Not Applicable" (for sites where the field does not apply)
const NOT_APPLICABLE = "Not Applicable";
const ATTR_TOURLISTA_OPTIONS = [...TOURLISTA_OPTIONS, NOT_APPLICABLE, NOT_VERIFIED];
const ESTAB_TOURLISTA_OPTIONS = ATTR_TOURLISTA_OPTIONS;   // Enterprises also offer "Not Applicable"
const ATTR_OPERATIONAL_OPTIONS = [...OPERATIONAL_OPTIONS, NOT_APPLICABLE, NOT_VERIFIED];
const PET_FRIENDLY_OPTIONS = ["Yes","No","Not Verified"];
// Facilities (physical places / structures) an establishment has on its premises (tick all that apply; anything else goes in "Other facilities").
const FACILITY_OPTIONS = [
  "Swimming pool", "Kiddie pool", "Jacuzzi / Hot tub", "Restaurant", "Cafe / Coffee shop", "Bar / Lounge",
  "Dining hall / Banquet area", "Function hall", "Conference / Meeting room", "Open-air pavilion / Gazebo",
  "Cottages / Picnic huts", "Outdoor kitchen / Grilling area", "Shared kitchen / Kitchenette", "Beachfront / Beach access", "Parking lot", "Garden / Park area",
  "Playground / Kids area", "Basketball / Sports court", "Gym / Fitness room", "Spa / Massage room",
  "Camping ground", "Dock / Jetty / Boat landing", "Viewing deck / Lookout", "Chapel / Prayer room",
  "Public restrooms / Comfort rooms", "Changing rooms / Lockers", "Clinic / First-aid room", "Souvenir shop / Store",
];
// Amenities = comforts, services and features offered to guests (Facilities, below, are the physical places on the premises).
const AMENITY_OPTIONS = [
  "Air-conditioned rooms", "Electric fan", "Free Wi-Fi", "Hot and cold shower", "TV / Cable",
  "Refrigerator / Mini-fridge", "Towels & toiletries", "Daily housekeeping", "Laundry service", "Room service",
  "Complimentary breakfast", "Free drinking water", "24-hour reception / front desk", "Backup generator",
  "Videoke / Entertainment", "Airport / Port transfer", "Tour / Activity desk", "Boat / Water sports rental",
  "PWD-accessible (ramp / facilities)", "CCTV / Security",
];
// Items that used to be in the Amenities list but are really Facilities -> where they now live.
const AMENITY_TO_FACILITY = {
  "Swimming pool": "Swimming pool", "Restaurant / Cafe": "Restaurant", "Bar / Lounge": "Bar / Lounge",
  "Function / Conference hall": "Function hall", "Parking area": "Parking lot",
  "Beachfront / Beach access": "Beachfront / Beach access", "Shared kitchen / Kitchenette": "Shared kitchen / Kitchenette",
  "Cottages / Picnic huts": "Cottages / Picnic huts", "Playground / Kids area": "Playground / Kids area",
  "Gym / Fitness area": "Gym / Fitness room", "Spa / Massage": "Spa / Massage room",
  "Camping area": "Camping ground", "Souvenir shop": "Souvenir shop / Store",
};
// Pet Friendly: records never reviewed since "Not Verified" became the default: a plain "No" (or blank) becomes "Not Verified".
function migratePetFriendly(d){
  if(d && !d.petFriendlyChecked && (!d.petFriendly || d.petFriendly === "No")) return {...d, petFriendly: "Not Verified"};
  return d;
}
function migrateAmenityFacilities(d){
  const am = Array.isArray(d && d.amenities) ? d.amenities : [];
  const moved = [];
  const keep = am.filter(x => { if(AMENITY_TO_FACILITY[x]){ moved.push(AMENITY_TO_FACILITY[x]); return false; } return true; });
  if(!moved.length) return d;
  const fac = Array.isArray(d.facilities) ? d.facilities.slice() : [];
  moved.forEach(x => { if(!fac.includes(x)) fac.push(x); });
  return {...d, amenities: keep, facilities: fac};
}
// Excel cells: "A; B; C" -> {chosen list items, leftover text, and (amenities only) old items that now belong to Facilities}
function parseChoiceCell(text, options, legacyMap){
  const chosen = [], extra = [], legacy = [];
  String(text||"").split(";").map(x=>x.trim()).filter(Boolean).forEach(t=>{
    const hit = options.find(o => o.toLowerCase() === t.toLowerCase());
    if(hit){ if(!chosen.includes(hit)) chosen.push(hit); return; }
    const lk = legacyMap ? Object.keys(legacyMap).find(k => k.toLowerCase() === t.toLowerCase()) : null;
    if(lk){ legacy.push(legacyMap[lk]); return; }
    extra.push(t);
  });
  return { chosen, extra, legacy };
}
const PHYSICAL_CONDITIONS = ["Lost/Destroyed","Critical","Poor","Fair","Good","Excellent"];
const DECLARATION_STATUSES = ["Nationally Declared","Locally Declared","Registered","Unregistered/For Validation"];
const ATTR_PHYSICAL_OPTIONS = [...PHYSICAL_CONDITIONS, NOT_APPLICABLE, NOT_VERIFIED];
const ATTR_DECLARATION_OPTIONS = [...DECLARATION_STATUSES, NOT_APPLICABLE, NOT_VERIFIED];

const ESTAB_FIELD_LABELS = {
  name: "Name of Enterprise",
  proprietor: "Proprietor / Owner",
  municipality: "Municipality",
  classification: "Classification",
  type: "Type",
  address: "Address",
  contact: "Contact Number",
  email: "Email Address",
  rooms: "Number of Rooms",
  bedCapacityNormal: "Bed Capacity (Normal)",
  bedCapacityAdjusted: "Bed Capacity (Adjusted)",
  petFriendly: "Pet Friendly",
  amenities: "Amenities",
  amenitiesOthers: "Other Amenities",
  facilities: "Facilities",
  facilitiesOthers: "Other Facilities",
  functionHalls: "Function Hall / Conference Hall Capacity",
  maleEmployees: "Male Employees",
  femaleEmployees: "Female Employees",
  remarks: "Remarks",
  year: "Year Established / Registered",
  accredHistory: "Accreditation History",
  status: "Status of Enterprise",
  statusOthers: "Status Details (Others)",
  tourlista: "Registered on TourLISTA",
  registrationType: "Type of Registration",
  guideType: "Type of Guide",
  isAttraction: "Also an Attraction",
  attrSelection: "Attraction Status",
  attrPhysicalCondition: "Attraction Physical Condition",
  attrDeclarationStatus: "Attraction Declaration Status",
  attrOperational: "Attraction Operational Status",
  attrOperationalYear: "Attraction Operational As of Year",
  attrCodes: "Attraction Category and Code",
  attrLatitude: "Attraction Latitude",
  attrLongitude: "Attraction Longitude",
  attrRemarks: "Attraction Remarks / Description",
};

const ATTRACTION_CATEGORIES = {
  "Nature":[
    {code:"101",label:"Mountains/hills/highlands"},
    {code:"102",label:"Falls"},
    {code:"103",label:"Lakes and Pond"},
    {code:"104",label:"River and Landscape (includes subterranean rivers)"},
    {code:"105",label:"Coastal Landscape and Seascape (e.g. dive sites, reefs)"},
    {code:"106",label:"Marine Park (e.g. aquarium, open parks)"},
    {code:"107",label:"Caves (inland)"},
    {code:"108",label:"Unique Natural Landscape / Seascape"},
    {code:"109",label:"Volcanoes"},
    {code:"199",label:"Other Natural Attractions (e.g. century old trees/forest, endemic species)"},
  ],
  "History and Culture":[
    {code:"201",label:"Fort"},
    {code:"202",label:"Church, Mosque or Temples"},
    {code:"203",label:"Historical Road/Trails"},
    {code:"204",label:"Historic Monuments"},
    {code:"205",label:"Museum"},
    {code:"206",label:"Structures and Buildings"},
    {code:"207",label:"Unique Cultural Heritage"},
    {code:"208",label:"Archaeological/Historic Sites"},
    {code:"299",label:"Other Historical or cultural attractions"},
  ],
  "Industrial Tourism":[
    {code:"301",label:"Agro-Forestry"},
    {code:"302",label:"Farm and Ranch"},
    {code:"303",label:"Fishery"},
    {code:"304",label:"Arts and Craft"},
    {code:"305",label:"Industrial Facilities for Visitors"},
  ],
  "Sports and Recreational Facilities":[
    {code:"401",label:"Golf"},
    {code:"402",label:"Tennis"},
    {code:"403",label:"Cycling Road and Area"},
    {code:"404",label:"Zoo and Botanical Garden"},
    {code:"405",label:"Sports Complex"},
    {code:"406",label:"Camping Ground"},
    {code:"407",label:"Nature Trail and Path"},
    {code:"408",label:"Beach for Sea Bathing"},
    {code:"409",label:"Pools and Springs"},
    {code:"410",label:"Marina and Harbor"},
    {code:"411",label:"Parks"},
    {code:"412",label:"Leisure-land, Theme Park"},
    {code:"413",label:"Resort Complex"},
    {code:"414",label:"Other Sports and Recreational Activities"},
    {code:"415",label:"Casino"},
    {code:"416",label:"Water Sports (Excludes Diving, see Nature Category)"},
  ],
  "Shopping":[
    {code:"501",label:"Malls, Department Stores"},
    {code:"502",label:"Open Air Market, Traditional Market Area"},
    {code:"503",label:"Souvenirs And Delicacies"},
  ],
  "Customs and Tradition":[
    {code:"601",label:"Local Specialty Restaurant"},
    {code:"602",label:"Festivals"},
    {code:"603",label:"Performing Arts (e.g. Folk Music and Dance)"},
    {code:"604",label:"Local Culture and Traditions (includes social practices and rituals)"},
  ],
  "Special Event":[
    {code:"701",label:"Exposition"},
    {code:"702",label:"Convention"},
    {code:"703",label:"Sports Event"},
    {code:"799",label:"Other Events"},
  ],
  "Health and Wellness":[
    {code:"801",label:"Hot Spring"},
    {code:"802",label:"Cold Spring"},
    {code:"803",label:"Spa"},
    {code:"804",label:"Hospital/Clinics/Medical Tourism Facilities"},
  ],
  "Others":[{code:"901",label:"Others (Please specify)"}],
};

const PIE_COLORS = ["#1C6B6E","#C08A2E","#0E3B3C","#2B7A57","#A8442D","#8A9B97"];
const ATTRACTION_CODE_INDEX = {};

Object.entries(ATTRACTION_CATEGORIES).forEach(([cat, items]) => {
  items.forEach(it => { ATTRACTION_CODE_INDEX[it.code] = { category: cat, label: it.label }; });
});

// ---- Attraction codes: one attraction can have SEVERAL codes -------------------------------
// Stored as d.codes = [{category, code, other}]. d.category / d.code always mirror the FIRST entry,
// so older records, Analytics and older code keep working. Old records without d.codes are read as one code.
// "Other" codes (199, 299, 414, 799, 901) ask "what is this attraction?" and keep the answer in `other`.
function isOtherCode(code){
  const it = ATTRACTION_CODE_INDEX[code];
  return !!it && /^others?\b/i.test(it.label);
}
function getAttrCodes(d){
  if(d && Array.isArray(d.codes) && d.codes.length){
    return d.codes.filter(c => c && (c.code || c.category)).map(c => ({category:c.category||"", code:c.code||"", other:c.other||""}));
  }
  return (d && (d.code || d.category)) ? [{category:d.category||"", code:d.code||"", other:d.codeOther||""}] : [];
}
function attrCodeLabel(c){
  const it = ATTRACTION_CODE_INDEX[c.code];
  return it ? it.label : "";
}
// "901 — Others (Please specify): Bamboo Organ"
function attrCodeText(c){
  return c.code + (attrCodeLabel(c) ? " — " + attrCodeLabel(c) : "") + (isOtherCode(c.code) && c.other ? ": " + c.other : "");
}
function attrCategories(d){
  return getAttrCodes(d).map(c=>c.category).filter((x,i,a)=>x && a.indexOf(x)===i);
}
const ATTRACTION_CODE_OPTIONS = Object.values(ATTRACTION_CATEGORIES).flat().map(it => it.code + " — " + it.label);

// ---- Enterprises that are ALSO attractions -------------------------------------------------
// One record only: an enterprise ticked "Also an Attraction" keeps its attraction details in its own
// attr* fields (attrSelection, attrPhysicalCondition, attrDeclarationStatus, attrOperational,
// attrOperationalYear, attrCodes, attrLatitude, attrLongitude, attrRemarks). Name, municipality,
// year, TourLISTA and Date Updated are shared with the enterprise. The Attractions screen builds its
// rows from the standalone attractions PLUS these enterprises (nothing is copied or duplicated).
function attrCodesText(list){ return getAttrCodes({codes:list}).map(attrCodeText).join("; "); }
// enterprise fields that an attraction record carries as well (accreditation is NOT included)
const ESTAB_COPY_KEYS = ["proprietor","classification","type","address","contact","email","rooms","bedCapacityNormal","bedCapacityAdjusted","petFriendly","amenities","amenitiesOthers","facilities","facilitiesOthers","functionHalls","maleEmployees","femaleEmployees","status","statusOthers","statusYear","registrationType","guideType"];
function attractionFromEstablishment(e){
  const codes = getAttrCodes({codes: e.attrCodes});
  const ent = {};
  ESTAB_COPY_KEYS.forEach(k => { ent[k] = e[k]; });
  return {
    ...ent, estabRemarks: e.remarks || "", petFriendly: e.petFriendly || NOT_VERIFIED,
    id: e.id, fromEnterprise: true,
    name: e.name, municipality: e.municipality, yearEstablished: e.year || "",
    selection: e.attrSelection || NOT_VERIFIED,
    physicalCondition: e.attrPhysicalCondition || NOT_VERIFIED,
    declarationStatus: e.attrDeclarationStatus || NOT_VERIFIED,
    operational: e.attrOperational || NOT_VERIFIED,
    operationalYear: e.attrOperationalYear || "",
    codes, category: codes.length ? codes[0].category : "", code: codes.length ? codes[0].code : "",
    latitude: e.attrLatitude || "", longitude: e.attrLongitude || "", remarks: e.attrRemarks || "",
    tourlista: e.tourlista || NOT_VERIFIED, dateUpdated: e.dateUpdated || "",
  };
}
// writes the attraction form values back into the enterprise record (name / municipality / year / TourLISTA stay with the enterprise)
function applyAttractionToEstablishment(e, f){
  const out = {...e,
    name: f.name || e.name, municipality: f.municipality || e.municipality,
    year: f.yearEstablished !== undefined ? f.yearEstablished : e.year,
    tourlista: f.tourlista || e.tourlista,
    remarks: f.estabRemarks !== undefined ? f.estabRemarks : e.remarks,
    attrSelection: f.selection || NOT_VERIFIED,
    attrPhysicalCondition: f.physicalCondition || NOT_VERIFIED,
    attrDeclarationStatus: f.declarationStatus || NOT_VERIFIED,
    attrOperational: f.operational || NOT_VERIFIED,
    attrOperationalYear: f.operationalYear || "",
    attrCodes: getAttrCodes({codes: f.codes}),
    attrLatitude: f.latitude || "", attrLongitude: f.longitude || "", attrRemarks: f.remarks || "",
    dateUpdated: f.dateUpdated || e.dateUpdated || "",
  };
  ESTAB_COPY_KEYS.forEach(k => { if(f[k] !== undefined) out[k] = f[k]; });
  return applyTourGuideAutoFields(out);
}
// blank attraction dropdowns are shown as "Not Verified"
function withAttrDefaults(d){
  return {...d,
    selection: d.selection || NOT_VERIFIED, physicalCondition: d.physicalCondition || NOT_VERIFIED,
    declarationStatus: d.declarationStatus || NOT_VERIFIED, operational: d.operational || NOT_VERIFIED,
    tourlista: d.tourlista || NOT_VERIFIED,
  };
}
// checks and cleans the attraction part of the enterprise form; returns {error} or {fields}
function cleanEnterpriseAttraction(f){
  const rows = (Array.isArray(f.attrCodes) ? f.attrCodes : []).filter(c => c && (c.category || c.code));
  if(rows.some(c => !c.category || !c.code)) return {error:"Please choose both a category and a code for every attraction code row (or remove the empty row)."};
  if(rows.some((c,i) => rows.findIndex(x=>x.code===c.code)!==i)) return {error:"The same attraction code is listed twice. Please remove the duplicate."};
  if(rows.some(c => isOtherCode(c.code) && !String(c.other||"").trim())) return {error:'Please specify what the attraction is for every "Other" code.'};
  return {fields:{
    attrSelection: f.attrSelection || NOT_VERIFIED, attrPhysicalCondition: f.attrPhysicalCondition || NOT_VERIFIED,
    attrDeclarationStatus: f.attrDeclarationStatus || NOT_VERIFIED, attrOperational: f.attrOperational || NOT_VERIFIED,
    attrCodes: rows.map(c => ({category:c.category, code:c.code, other: isOtherCode(c.code) ? String(c.other).trim() : ""})),
  }};
}

const ESTAB_HEADERS = [
  "No.","Name of Enterprise","Proprietor / Owner","Municipality","Classification","Type",
  "Address","Contact Number","Email Address","Number of Rooms","Bed Capacity (Normal)","Bed Capacity (Adjusted)","Pet Friendly","Function Hall / Conference Hall Capacity (Name: Capacity; ...)","Male Employees","Female Employees",
  "Total Employees","Remarks","Year Established / Registered","Status of Accreditation",
  "Accreditation Status (Computed)","Level of Accreditation","Accreditation Number","Accreditation Validity",
  "Accreditation History (Type|Number|AccredDate|Validity; ...)","Accredited Years (Computed)",
  "Registered on TourLISTA","Status of Enterprise","Status As of Year","Date Updated","Amenities (separated by ;)","Other Amenities","Facilities (separated by ;)","Other Facilities","Type of Registration","Type of Guide","Also an Attraction",
];

const ATTR_HEADERS = [
  "No.","Municipality","Name of Attraction","Year Established","Status","Physical Condition",
  "Declaration Status","Attraction Category","Attraction Code","Code Description","Other Attraction (Specify)",
  "Remarks/Description","Latitude","Longitude","Registered on TourLISTA","Operational Status","Operational As of Year","Date Updated",
  // enterprise fields (no accreditation)
  "Proprietor / Owner","Classification","Type","Address","Contact Number","Email Address","Number of Rooms","Bed Capacity (Normal)","Bed Capacity (Adjusted)","Pet Friendly",
  "Function Hall / Conference Hall Capacity (Name: Capacity; ...)","Male Employees","Female Employees","Total Employees","Enterprise Remarks","Status of Enterprise","Enterprise Status As of Year",
  "Amenities (separated by ;)","Other Amenities","Facilities (separated by ;)","Other Facilities","Type of Registration","Type of Guide",
];

const CBTO_HEADERS = [
  "No.","Municipality","Name and Address of CBTO","Contact Person and Number",
  "Number of Male Members","Number of Female Members","Total Members",
  "Nature of Activity in the Destination","Purpose/Objective",
];

// ---- Directory (formerly "Tourism Officers Directory") ----
// General directory of tourism-related personnel: elected officials, PTC members,
// department heads, tourism officers, and others — organized by year.
const DIRECTORY_CATEGORIES = ["Elected Official","PTC Member","Department Head","Tourism Officer","Others"];

const DIRECTORY_STATUSES = ["Active","Inactive"];

const DIRECTORY_HEADERS = [
  "No.","Province/City","Municipality","Name","Position/Designation","Office/Agency",
  "Contact Number","Email Address","Category","Year","Term Start","Term End","Status",
];

// ---- Calendar of Activities ----
// Months, places, categories and statuses used by the Calendar screen and its Excel file.
const CALENDAR_MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
// A calendar event can belong to one municipality, the whole province, or several municipalities
// (for several, pick "Multiple Municipalities" and name them in "Other Location Details").
const CALENDAR_LOCATIONS = [...MUNICIPALITIES, "Province-wide", "Multiple Municipalities"].sort(compareLGU);
const CALENDAR_CATEGORIES = ["Festival","Founding Anniversary","Feast / Fiesta","Parade / Procession","Trade Fair / Market","Observance / Awareness","Christmas / Holiday","Commemoration","Other"];
const CALENDAR_STATUSES = ["Scheduled","Tentative","Postponed","Cancelled","Completed"];
// The three calendars shown as tabs on the Calendar screen.
//  tourism    = Tourism Office Calendar of Activities (has a year: different activities each year)
//  provincial = Provincial and Municipal Calendar of Activities (no year: annual celebrations)
//  arawatan   = Arawatan Calendar of Activities (has a year and one theme per year)
const CALENDAR_TYPES = [
  {key:"tourism",    label:"Tourism Office Calendar of Activities"},
  {key:"provincial", label:"Provincial and Municipal Calendar of Activities"},
  {key:"arawatan",   label:"Arawatan Calendar of Activities"},
];
const CALENDAR_TYPE_LABEL = Object.fromEntries(CALENDAR_TYPES.map(t=>[t.key, t.label]));
const CALENDAR_HEADERS = [
  "No.","Calendar Type","Year","Month","Date","Activity / Event","Municipality / Venue","Other Location Details",
  "Category","Status","Description","Remarks",
];


// ======================================================================
// SECTION 4 of 22: js/helpers.js
// ======================================================================
/**
 * SMALL HELPERS: dates, totals, comparing enterprise changes, finding possible duplicate names.
 */

function pad(n){ return String(n).padStart(2,"0"); }

// Filter dropdowns are multiple select: a filter value is a list of chosen items (empty = All).
// A plain text value (older code, search boxes) is treated as a one-item list.
function filterSel(v){ return Array.isArray(v) ? v : (v ? [v] : []); }
function matchSel(v, val){ const a = filterSel(v); return a.length===0 || a.includes(val); }

function timestamp(){
  const d = new Date();
  return d.getFullYear()+""+pad(d.getMonth()+1)+pad(d.getDate())+"-"+pad(d.getHours())+pad(d.getMinutes());
}

function todayISO(){ return new Date().toISOString().slice(0,10); }

function totalEmployees(d){
  return (Number(d.maleEmployees)||0) + (Number(d.femaleEmployees)||0);
}

// Function / Conference halls: a list of {name, capacity}. Stored as text in Excel as "Name: Capacity; Name: Capacity".
function getHalls(d){ return Array.isArray(d && d.functionHalls) ? d.functionHalls : []; }
function nextHallName(list){ return "Function Hall " + ((list||[]).length + 1); }
function normalizeHalls(list){
  return (Array.isArray(list) ? list : [])
    .map(h => ({ name: String(h && h.name || "").trim(), capacity: String(h && h.capacity || "").trim() }))
    .filter(h => h.capacity !== "")
    .map((h,i) => ({ name: h.name || ("Function Hall " + (i+1)), capacity: h.capacity }));
}
function hallsToText(list){
  return (Array.isArray(list) ? list : []).filter(h => h && (h.name || h.capacity)).map(h => (h.name||"") + ": " + (h.capacity||"")).join("; ");
}
function parseHallsText(text){
  return String(text||"").split(";").map(p => p.trim()).filter(Boolean).map((p,i) => {
    const idx = p.lastIndexOf(":");
    const name = idx > -1 ? p.slice(0, idx).trim() : "";
    const capacity = (idx > -1 ? p.slice(idx+1) : p).trim();
    return { name: name || ("Function Hall " + (i+1)), capacity };
  }).filter(h => h.capacity !== "");
}

function yearOfISO(iso){
  const m = String(iso||"").match(/^(\d{4})/);
  return m ? parseInt(m[1],10) : null;
}

function formatEstabFieldValue(key, val){
  if(key==="accredHistory"){
    const list = normalizeAccredHistory(val);
    if(list.length===0) return "None";
    return list.map(h=>accredEntryLabel(h)).join("; ");
  }
  if(key==="isAttraction") return val ? "Yes" : "No";
  if(key==="attrCodes") return attrCodesText(val) || "None";
  if(key==="functionHalls") return hallsToText(val) || "None";
  if(key==="amenities") return (Array.isArray(val) && val.length) ? val.join(", ") : "None";
  if(key==="facilities") return (Array.isArray(val) && val.length) ? val.join(", ") : "None";
  if(key==="accredValidity") return val ? formatDateDisplay(val) : "—";
  if(val===undefined || val===null || val==="") return "—";
  return String(val);
}

function diffEstablishment(before, after){
  const b = before || {};
  const a = after || {};
  const changes = [];
  Object.keys(ESTAB_FIELD_LABELS).forEach(k=>{
    const bv = k==="isAttraction" ? (b[k] ? "Yes" : "No") : k==="attrCodes" ? attrCodesText(b[k]) : k==="accredHistory" ? accredHistoryToText(b[k]) : k==="functionHalls" ? hallsToText(b[k]) : (k==="amenities" || k==="facilities") ? (Array.isArray(b[k]) ? b[k].join("; ") : "") : String(b[k]==null?"":b[k]);
    const av = k==="isAttraction" ? (a[k] ? "Yes" : "No") : k==="attrCodes" ? attrCodesText(a[k]) : k==="accredHistory" ? accredHistoryToText(a[k]) : k==="functionHalls" ? hallsToText(a[k]) : (k==="amenities" || k==="facilities") ? (Array.isArray(a[k]) ? a[k].join("; ") : "") : String(a[k]==null?"":a[k]);
    if(bv !== av){
      changes.push({ key:k, label: ESTAB_FIELD_LABELS[k], from: formatEstabFieldValue(k, b[k]), to: formatEstabFieldValue(k, a[k]) });
    }
  });
  return changes;
}

function normalizeForCompare(s){
  return String(s||"").toLowerCase().trim().replace(/\s+/g," ").replace(/[^\w\s]/g,"");
}

function levenshteinDistance(a,b){
  const m = a.length, n = b.length;
  if(m===0) return n;
  if(n===0) return m;
  const dp = Array.from({length:m+1},()=>new Array(n+1).fill(0));
  for(let i=0;i<=m;i++) dp[i][0]=i;
  for(let j=0;j<=n;j++) dp[0][j]=j;
  for(let i=1;i<=m;i++){
    for(let j=1;j<=n;j++){
      dp[i][j] = a[i-1]===b[j-1] ? dp[i-1][j-1] : 1 + Math.min(dp[i-1][j-1], dp[i-1][j], dp[i][j-1]);
    }
  }
  return dp[m][n];
}

function isSimilarName(a,b){
  const na = normalizeForCompare(a), nb = normalizeForCompare(b);
  if(!na || !nb) return false;
  if(na===nb) return true;
  const dist = levenshteinDistance(na, nb);
  const maxLen = Math.max(na.length, nb.length);
  if(maxLen===0) return false;
  return (1 - dist/maxLen) >= 0.85;
}

function findPossibleDuplicates(name, list, excludeId){
  return (list||[]).filter(d => d.id!==excludeId && isSimilarName(d.name, name));
}

function conditionTone(condition){
  if(condition==="Lost/Destroyed" || condition==="Critical") return "danger";
  if(condition==="Poor") return "gold";
  if(condition==="Good" || condition==="Excellent") return "teal";
  return "grey";
}

function declarationTone(status){
  if(status==="Nationally Declared" || status==="Locally Declared") return "teal";
  if(status==="Registered") return "grey";
  if(status==="Unregistered/For Validation") return "gold";
  return "grey";
}

function pad2(n){ return String(n).padStart(2,"0"); }
function dateToISO(d){ return d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate()); }

function excelValueToISODate(v){
  if(v instanceof Date && !isNaN(v)) return dateToISO(v);
  if(typeof v === "number" && isFinite(v)){
    const parsed = XLSX.SSF ? XLSX.SSF.parse_date_code(v) : null;
    if(parsed) return parsed.y+"-"+pad2(parsed.m)+"-"+pad2(parsed.d);
  }
  const s = String(v||"").trim();
  if(!s) return "";
  if(/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const parsed = new Date(s);
  if(!isNaN(parsed)) return dateToISO(parsed);
  return s;
}

function formatDateDisplay(iso){
  if(!iso) return "";
  const d = new Date(iso+"T00:00:00");
  if(isNaN(d)) return iso;
  return d.toLocaleDateString(undefined, { year:"numeric", month:"short", day:"numeric" });
}

function isoToDateObj(iso){
  if(!iso) return "";
  const d = new Date(iso+"T00:00:00");
  return isNaN(d) ? "" : d;
}

function cbtoTotalMembers(d){
  return (Number(d.maleMembers)||0) + (Number(d.femaleMembers)||0);
}

// Duplicate check per spec: same Name + Municipality + Year + Category (name compared
// fuzzily so near-identical spellings are still flagged).
// Term of office (optional), stored as "YYYY-MM" text, e.g. termStart "2022-07", termEnd "2025-07".
const TERM_MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const TERM_DEFAULT_MONTH = 7;   // terms start and end in July
function parseTermMonth(v){
  if(v==null || v==="") return "";
  if(v instanceof Date && !isNaN(v)) return v.getFullYear()+"-"+String(v.getMonth()+1).padStart(2,"0");
  const t = String(v).trim();
  let m = t.match(/^(\d{4})-(\d{1,2})/);
  if(m && Number(m[2])>=1 && Number(m[2])<=12) return m[1]+"-"+String(Number(m[2])).padStart(2,"0");
  m = t.match(/([A-Za-z]{3,9})\.?\s+(?:\d{1,2},?\s+)?(\d{4})/);
  if(m){
    const i = TERM_MONTHS.findIndex(n=>n.toLowerCase().startsWith(m[1].toLowerCase().slice(0,3)));
    if(i>=0) return m[2]+"-"+String(i+1).padStart(2,"0");
  }
  return "";
}
function termMonthLabel(v){
  const m = String(v||"").match(/^(\d{4})-(\d{2})$/);
  return m ? TERM_MONTHS[Number(m[2])-1].slice(0,3)+" "+m[1] : "";
}
function formatDirectoryTerm(d){
  const a = termMonthLabel(d && d.termStart), b = termMonthLabel(d && d.termEnd);
  if(a && b) return a+" – "+b;
  if(a) return "From "+a;
  if(b) return "Until "+b;
  return "";
}

// A directory record can cover several years (e.g. an elected official with a 3-year term:
// 2022, 2023, 2024). Accepts an array, "2022, 2023, 2024", or a range like "2022-2024"
// and always returns a sorted array of year strings.
function parseDirectoryYears(v){
  const out = new Set();
  const parts = Array.isArray(v) ? v : String(v==null ? "" : v).split(/[,;\/&]|\band\b/i);
  parts.forEach(part=>{
    const t = String(part).trim();
    if(!t) return;
    const m = t.match(/^(\d{4})\s*(?:-|–|—|to)\s*(\d{4})$/i);
    if(m){
      const a = Number(m[1]), b = Number(m[2]);
      if(b>=a && b-a<=15){ for(let y=a; y<=b; y++) out.add(String(y)); }
      else { out.add(m[1]); out.add(m[2]); }
    } else out.add(t);
  });
  return [...out].sort();
}

// Every year a record covers = the ticked years PLUS every year inside its term of office
// (e.g. July 2025 to July 2028 covers 2025, 2026, 2027 and 2028). Used by the Year filter.
function directoryCoveredYears(d){
  const out = new Set((d && d.years) || []);
  const a = String((d && d.termStart) || "").match(/^(\d{4})/), b = String((d && d.termEnd) || "").match(/^(\d{4})/);
  if(a || b){
    const lo = Number((a||b)[1]), hi = Number((b||a)[1]);
    if(hi>=lo && hi-lo<=30){ for(let y=lo; y<=hi; y++) out.add(String(y)); }
    else { if(a) out.add(a[1]); if(b) out.add(b[1]); }
  }
  return [...out].sort();
}

// Duplicate check per spec: same Name + Municipality + Category, and the years overlap
// (name compared fuzzily so near-identical spellings are still flagged).
function findPossibleDirectoryDuplicates(f, list, excludeId){
  const fy = directoryCoveredYears({...f, years: parseDirectoryYears(f.years && f.years.length ? f.years : f.year)});
  return (list||[]).filter(d =>
    d.id!==excludeId &&
    String(d.municipality||"").toLowerCase()===String(f.municipality||"").toLowerCase() &&
    directoryCoveredYears({...d, years: parseDirectoryYears(d.years && d.years.length ? d.years : d.year)}).some(y=>fy.includes(y)) &&
    String(d.category||"")===String(f.category||"") &&
    isSimilarName(d.name, f.name)
  );
}


// ======================================================================
// SECTION 5 of 22: js/accreditation-logic.js
// ======================================================================
/**
 * ACCREDITATION RULES: accreditation history, current status, coverage years (no screens, only logic).
 */

function accredLevelsForClassification(classification){
  return classification==="Secondary Enterprises" ? SECONDARY_ACCRED_LEVELS : PRIMARY_ACCRED_LEVELS;
}

// "DOT List As Of" input of one accreditation period + an "Add As Of" button for more than one As Of date.
function AsOfDatesField({h, idx, update}){
  const expiredOn = (x) => !!(x && h.validity && x >= "1900-01-01" && h.validity >= "1900-01-01" && x > h.validity);   // As Of is later than Valid Until
  // dates stay where they are while typing; when you leave this box they are sorted latest to oldest
  const vals = [h.dotAsOf||""].concat(Array.isArray(h.dotAsOfMore) ? h.dotAsOfMore.map(x => x||"") : []);
  const commit = (arr) => { update(idx, "dotAsOf", arr[0] || ""); update(idx, "dotAsOfMore", arr.slice(1)); };
  const noFocusSteal = (e) => e.preventDefault();   // keeps buttons from moving rows before the click lands
  return (
    <div style={{flex:"1 1 170px"}} onBlur={(e)=>{ if(e.relatedTarget && e.currentTarget.contains(e.relatedTarget)) return; commit(accredSortAsOfValues(vals)); }}>
      <div style={{fontSize:11, fontWeight:700, color:"var(--subtext)", marginBottom:4}}>DOT List As Of</div>
      {vals.map((v,i)=>(
        <div key={i} style={{display:"flex", gap:4, alignItems:"center", flexWrap:"wrap", marginTop: i ? 6 : 0}}>
          <input type="date" value={v} style={expiredOn(v) ? {borderColor:"#A8442D", background:"#FBEDEA"} : undefined} onChange={(e)=>{ const a = vals.slice(); a[i] = e.target.value; commit(a); }} />
          {expiredOn(v) && <span style={{fontSize:11, color:"#A8442D", fontWeight:600}}>⚠ Expired on this date (Valid Until {formatDateDisplay(h.validity)}) — not accepted</span>}
          {vals.length > 1 && (
            <button type="button" className="btn-ghost" title="Remove this As Of date" onMouseDown={noFocusSteal} onClick={()=>{ const a = vals.slice(); a.splice(i,1); commit(a); }}>
              <Icon d={ICONS.trash} size={13} color="#A8442D" />
            </button>
          )}
        </div>
      ))}
      <button type="button" className="btn btn-outline-teal btn-sm" style={{marginTop:6}} onMouseDown={noFocusSteal} onClick={()=>commit([""].concat(vals))}>
        <Icon d={ICONS.plus} size={12} color="#1C6B6E" /> Add As Of
      </button>
    </div>
  );
}

function normalizeAccredHistory(list){
  const seen = new Set();
  const cleaned = [];
  (list||[]).forEach(h=>{
    const type = String((h && h.type) || "").trim();
    const number = String((h && h.number) || "").trim();
    const accredDate = String((h && h.accredDate) || "").trim();
    const validity = String((h && h.validity) || "").trim();
    // all "As Of" dates (main + the ones added with "Add As Of"): newest in dotAsOf, the rest newest-to-oldest in dotAsOfMore
    const allAsOf = Array.from(new Set([(h && h.dotAsOf)].concat(Array.isArray(h && h.dotAsOfMore) ? h.dotAsOfMore : [])
      .map(x => String(x||"").trim()).filter(Boolean))).sort().reverse();
    const dotAsOf = allAsOf[0] || "";
    const dotAsOfMore = allAsOf.slice(1);
    if(!type && !number && !accredDate && !validity && !dotAsOf && !dotAsOfMore.length) return;
    const key = type + "|" + number + "|" + accredDate + "|" + validity + "|" + dotAsOf + "|" + dotAsOfMore.join("~");
    if(seen.has(key)) return;
    seen.add(key);
    cleaned.push({ type, number, accredDate, validity, dotAsOf, dotAsOfMore });
  });
  return cleaned.sort((a,b)=> (a.validity||"").localeCompare(b.validity||""));
}

// Every "As Of" date of one accreditation period (the main DOT List As Of + the extra ones), oldest first.
function accredAllAsOf(h){
  const s = new Set();
  if(h && h.dotAsOf) s.add(h.dotAsOf);
  (Array.isArray(h && h.dotAsOfMore) ? h.dotAsOfMore : []).forEach(x => { if(x) s.add(x); });
  return Array.from(s).sort();
}
function accredLatestAsOf(h){ const a = accredAllAsOf(h); return a.length ? a[a.length-1] : ""; }
// One row per accreditation, latest first: "Valid until November 30, 2026 (as of September 10, 2026, January 5, 2026, January 2, 2025)".
function accredEnterpriseAsOfText(d){
  const lines = [];
  sortAccredHistoryDesc(getAccredHistory(d)).forEach(h => {
    const dates = accredAllAsOf(h).slice().reverse().map(formatDateDisplay);   // latest to oldest
    if(!dates.length) return;
    lines.push((h.validity ? "Valid until " + formatDateDisplay(h.validity) : "No Valid Until date") + " (as of " + dates.join(", ") + ")");
  });
  return lines.join("\n");
}
function accredAsOfText(h){ return accredAllAsOf(h).slice().reverse().map(formatDateDisplay).join("\n"); }   // latest to oldest, one date per row

// First day an accreditation is counted from: its Date Accredited, else the date of the
// DOT list it came with, else (when neither is on file) the start of the current year (if still valid) or of its validity year.
function accredEntryStartISO(h){
  // the earliest of Date Accredited and every As Of date (so an As Of in 2022 counts the enterprise in 2022)
  const starts = [h && h.accredDate].concat(accredAllAsOf(h)).filter(Boolean).sort();
  if(starts.length) return starts[0];
  if(!h || !h.validity) return "";
  const today = todayISO();
  return (h.validity >= today ? today.slice(0,4) : h.validity.slice(0,4)) + "-01-01";
}

// An accreditation counts in EVERY year (and month) from its start up to its Valid Until
// month, e.g. valid until 2028 and started in 2026 -> counted in 2026, 2027 and 2028.
function accredEntryCoverageYears(entry){
  const endY = yearOfISO(entry && entry.validity);
  if(endY===null){
    // no Valid Until on file: counted only in the year of its Date Accredited / DOT list
    const y0 = yearOfISO(accredEntryStartISO(entry));
    const ys = new Set(y0===null ? [] : [String(y0)]);
    accredAllAsOf(entry).forEach(x => ys.add(String(yearOfISO(x))));
    return Array.from(ys).sort();
  }
  const startY = yearOfISO(accredEntryStartISO(entry));
  const lo = Math.min(startY, endY), hi = Math.max(startY, endY);
  const ys = new Set();
  for(let y=lo; y<=hi; y++) ys.add(String(y));
  accredAllAsOf(entry).forEach(x => ys.add(String(yearOfISO(x))));   // every As Of year also counts
  return Array.from(ys).sort();
}

function accredEntryCoversMonth(h, year, month){
  const st = isoYM(accredEntryStartISO(h)), en = isoYM(h && h.validity);
  if(!st) return false;
  if(accredAllAsOf(h).some(x => { const a = isoYM(x); return a && String(a.y)===String(year) && Number(a.m)===Number(month); })) return true;   // an As Of in that month
  if(!en) return String(year)===st.y && Number(month) >= st.m;   // no validity: from its start month to December of that year
  const a = Number(st.y)*12 + st.m, b = Number(en.y)*12 + en.m;
  const t = Number(year)*12 + Number(month);
  return t >= Math.min(a,b) && t <= Math.max(a,b);
}

// UPDATED: Automatically fallback to top-level accreditation fields if accredHistory is empty
function getAccredHistory(d){
  if(Array.isArray(d && d.accredHistory) && d.accredHistory.length > 0){
    return normalizeAccredHistory(d.accredHistory);
  }
  if(Array.isArray(d && d.accredYears) && d.accredYears.length > 0){
    return normalizeAccredHistory(d.accredYears.map(y => ({
      type: "", number: "", accredDate: "",
      validity: /^\d{4}$/.test(String(y)) ? String(y) + "-01-01" : String(y),
    })));
  }
  if(d && d.accredStatus === "Accredited" && d.accredValidity){
    return normalizeAccredHistory([{
      type: d.accredType || "Regular",
      number: d.accredNumber || "",
      accredDate: "",
      validity: d.accredValidity
    }]);
  }
  return [];
}

// The accreditation entry currently "in force" — the one with the latest validity date
// on file. This is the reference used to determine current status, and to display
// type/number/validity wherever the old top-level fields used to be shown.
function latestAccredEntry(d){
  const list = getAccredHistory(d);
  if(list.length===0) return null;
  const dated = list.filter(h=>h.validity);
  return (dated.length ? dated : list).slice()
    .sort((a,b)=> (a.validity||"").localeCompare(b.validity||"")).pop();
}

// Accreditation status is now entirely derived from the Accreditation History entries —
// there is no separate manual "Status of Accreditation" field on the establishment.
// No periods on file -> Not Accredited. Latest period's validity in the future -> Accredited.
// Latest period's validity already passed -> Expired.
function getAccredState(d){
  const latest = latestAccredEntry(d);
  if(!latest) return "Not Accredited";
  if(!latest.validity) return "Accredited";
  return latest.validity < todayISO() ? "Expired" : "Accredited";
}

// For an establishment counted as accredited in `year`, returns the accreditation entry
// "in force" for that year — the one whose coverage includes it, picking the latest by
// validity if there's more than one (e.g. a renewal within the same year).
function accredEntryForYear(d, year){
  const entries = getAccredHistory(d).filter(h => accredEntryCoverageYears(h).includes(year));
  if(entries.length===0) return null;
  const dated = entries.filter(h=>h.validity);
  return (dated.length ? dated : entries).slice()
    .sort((a,b)=> (a.validity||"").localeCompare(b.validity||"")).pop();
}

// For an establishment counted as accredited in `year` (per the calendar-year coverage
// rule), tells whether that accreditation is still currently valid as of today or has
// already lapsed. Picks the accreditation entry whose coverage includes `year` with the
// latest validity date (the one "in force" for that year), then compares it to today.
function establishmentYearRealtimeStatus(d, year){
  const latest = accredEntryForYear(d, year);
  if(!latest) return null;
  if(!latest.validity) return "Accredited";
  return latest.validity < todayISO() ? "Expired" : "Accredited";
}

function establishmentAccreditedYears(d){
  const years = new Set();
  getAccredHistory(d).forEach(h => accredEntryCoverageYears(h).forEach(y => years.add(y)));
  return Array.from(years).sort();
}

// ---------------------------------------------------------------------
// ACCREDITATION MONITORING (per year / per month)
// ---------------------------------------------------------------------
function isoYM(iso){
  const m = String(iso||"").match(/^(\d{4})-(\d{2})/);
  return m ? { y: m[1], m: parseInt(m[2],10) } : null;
}

// true when the date falls in `year` (and in `month`, 1-12, when a month is given)
function isoInPeriod(iso, year, month){
  const p = isoYM(iso);
  if(!p || p.y !== String(year)) return false;
  if(Array.isArray(month)) return month.length===0 || month.map(Number).includes(p.m);   // several months chosen
  return !month || p.m === Number(month);
}

function accredPeriodExpired(h){
  return !!(h && h.validity) && h.validity < todayISO();
}

// Status of ONE accreditation period:
//   Expired    = Valid Until has already passed
//   To Expire  = still valid today, but expires within the selected year
//   Valid      = still valid and does not expire in the selected year
function accredPeriodStatus(h, year){
  if(!h) return "Not Accredited";
  if(!h.validity) return "No Validity";
  if(accredPeriodExpired(h)) return "Expired";
  if(year && h.validity && isoInPeriod(h.validity, year, "")) return "To Expire";
  return "Valid";
}

function accredStatusTone(st){
  return st==="Valid" ? "teal" : st==="To Expire" ? "gold" : st==="Expired" ? "danger" : "grey";
}

function accredEntryKey(h){
  return [h.type||"", h.number||"", h.accredDate||"", h.validity||"", h.dotAsOf||"", (h.dotAsOfMore||[]).join("~")].join("|");
}

// Checks the accreditation periods typed in a form. Periods that were already on file
// (baseline) are not re-checked, so old records with missing dates never block a save.
function validateAccredEntries(list, baselineList){
  const known = new Set(normalizeAccredHistory(baselineList).map(accredEntryKey));
  const cleaned = normalizeAccredHistory(list);
  for(const h of cleaned){
    if(known.has(accredEntryKey(h))) continue;
    if(!h.type) return "Please select the Level of Accreditation for each accreditation period.";
    if(!h.accredDate && !accredAllAsOf(h).length && !h.validity) return "Please enter at least one date for each accreditation period (Date Accredited, DOT List As Of or Valid Until) so it can be counted in the right year.";
    if(h.accredDate && h.validity && h.validity < h.accredDate) return "Valid Until cannot be earlier than the Date Accredited.";
    // an As Of date cannot be later than the Valid Until date (the accreditation was already expired on that date)
    const lateAsOf = h.validity ? accredAllAsOf(h).filter(x => x > h.validity) : [];
    if(lateAsOf.length) return "DOT List As Of (" + lateAsOf.map(formatDateDisplay).join(", ") + ") cannot be later than the Valid Until date (" + formatDateDisplay(h.validity) + "): the accreditation was already expired on that date. Please correct the As Of or the Valid Until date.";
  }
  return "";
}

// Is this period relevant to the selected year / month?
// - accredited (Date Accredited) or expiring (Valid Until) inside the year / month, or
// - (year only) the period is still running during that year.
function accredPeriodInScope(h, year, month){
  const ms = Array.isArray(month) ? month : (month ? [month] : []);
  return ms.length ? ms.some(m => accredEntryCoversMonth(h, year, m))
                   : accredEntryCoverageYears(h).includes(String(year));
}

// Latest-ending accreditation among a list of entries (an entry with no Valid Until counts as never ending).
function accredLatestEnding(entries){
  let best = null;
  entries.forEach(h=>{
    if(!best) { best = h; return; }
    const bv = best.validity || "9999-12-31", hv = h.validity || "9999-12-31";
    if(hv > bv) best = h;
  });
  return best;
}

// Dashboard numbers for one year (each enterprise is counted once per card).
// An enterprise is judged by its LATEST accreditation in that year: if it expired and then renewed, it is Valid, not Expired.
function accredYearStats(list, year){
  const accredited = new Set(), valid = new Set(), renewed = new Set();
  const toExpire = new Set(), expired = new Set(), lapsed = new Set();
  const yearEnd = String(year) + "-12-31";
  list.forEach(d=>{
    const hist = getAccredHistory(d);
    const covering = hist.filter(h => accredEntryCoverageYears(h).includes(String(year)));
    if(covering.length){
      accredited.add(d.id);
      const latestCov = accredLatestEnding(covering);
      if(!latestCov.validity || latestCov.validity >= yearEnd) valid.add(d.id);
      if(latestCov.validity && isoInPeriod(latestCov.validity, year, "")){
        if(accredPeriodExpired(latestCov)) expired.add(d.id); else toExpire.add(d.id);
      }
    }
    hist.forEach(h=>{ if(isoInPeriod(h.accredDate, year, "")) renewed.add(d.id); });
    const latest = latestAccredEntry(d);
    if(latest && accredPeriodExpired(latest) && isoInPeriod(latest.validity, year, "")) lapsed.add(d.id);
  });
  return { accredited, valid, renewed, toExpire, expired, lapsed };
}

// Month-by-month table for one year (same rule: judged by the latest accreditation covering that month).
function accredMonthlyStats(list, year){
  return CALENDAR_MONTHS.map((name, i)=>{
    const m = i + 1;
    const acc = new Set(), toE = new Set(), exp = new Set();
    list.forEach(d=>{
      const covering = getAccredHistory(d).filter(h => accredEntryCoversMonth(h, year, m));
      if(!covering.length) return;
      acc.add(d.id);
      const latestCov = accredLatestEnding(covering);
      if(latestCov.validity && isoInPeriod(latestCov.validity, year, m)){
        if(accredPeriodExpired(latestCov)) exp.add(d.id); else toE.add(d.id);
      }
    });
    return { month: name, num: m, accredited: acc.size, toExpire: toE.size, expired: exp.size };
  });
}

// Enterprises whose CURRENT (latest) accreditation ends within the next `days` days.
function accredExpiringSoon(list, days){
  const today = todayISO();
  const lim = new Date(today + "T00:00:00");
  lim.setDate(lim.getDate() + days);
  const limit = dateToISO(lim);
  const out = [];
  list.forEach(d=>{
    const latest = latestAccredEntry(d);
    if(latest && latest.validity && latest.validity >= today && latest.validity <= limit){
      const left = Math.round((new Date(latest.validity + "T00:00:00") - new Date(today + "T00:00:00")) / 86400000);
      out.push({ d, h: latest, daysLeft: left });
    }
  });
  return out.sort((a,b)=> a.daysLeft - b.daysLeft);
}

// Rows of the Accreditation records list / print report: one row per accreditation period
// in the selected year / month. Status "Not Accredited" lists enterprises with no period at all.
function accredRecordRows(list, year, month, statusFilter, dotFilter){
  const dotSel = Array.isArray(dotFilter) ? dotFilter : (dotFilter ? [dotFilter] : []);
  const sel = Array.isArray(statusFilter) ? statusFilter : (statusFilter ? [statusFilter] : []);
  const wantNone = sel.includes("Not Accredited");
  const periodSel = sel.filter(x => x !== "Not Accredited");
  const allYears = String(year) === "ALL";                       // "All Years": every enterprise that has an accreditation
  const statusYear = allYears ? String(new Date().getFullYear()) : year;
  const rows = [];
  if(!(wantNone && periodSel.length===0)){
    list.forEach(d=>{
      const hist = getAccredHistory(d);
      hist.forEach(h=>{
        // Choosing a DOT list lists everything that came with that file (year / month do not limit it)
        if(dotSel.length){ if(!accredAllAsOf(h).some(x => dotSel.includes(x))) return; }
        else if(!allYears && !accredPeriodInScope(h, year, month)) return;
        const status = accredPeriodStatus(h, statusYear);
        if(periodSel.length && !periodSel.includes(status)) return;
        rows.push({
          d, h, status, renewed: false,
          accredIn: isoInPeriod(h.accredDate, year, month),
          expiryIn: isoInPeriod(h.validity, year, month),
        });
      });
    });
  }
  // ONE ROW PER ENTERPRISE PER YEAR: an enterprise with several accreditation periods / DOT lists in
  // the same year (e.g. DOT as of Jul 12, Sep 6 and Oct 5, 2022) is shown once for that year, using the
  // accreditation in force = the one with the latest Valid Until (ties: later DOT date, then later Date Accredited).
  const better = (a, b) =>
    ((a.h.validity||"").localeCompare(b.h.validity||"")) ||
    (accredLatestAsOf(a.h).localeCompare(accredLatestAsOf(b.h))) ||
    ((a.h.accredDate||"").localeCompare(b.h.accredDate||""));
  const best = new Map();
  rows.forEach(r=>{
    const yr = dotSel.length ? String(yearOfISO(accredAllAsOf(r.h).filter(x => dotSel.includes(x))[0])) : String(year);   // with a DOT filter, group by the DOT list's year
    const key = r.d.id + "|" + yr;
    const cur = best.get(key);
    if(!cur || better(r, cur) > 0) best.set(key, r);
  });
  rows.length = 0;
  best.forEach(r=>rows.push(r));

  if(wantNone && !dotSel.length){
    // Same rule as Analytics: Not Accredited = no accreditation covering the selected year (or month),
    // which includes enterprises that were accredited only in earlier years.
    const mths = Array.isArray(month) ? month : (month ? [month] : []);
    const covered = d => allYears ? getAccredHistory(d).length > 0 : getAccredHistory(d).some(h => mths.length ? mths.some(m => accredEntryCoversMonth(h, year, m)) : accredEntryCoverageYears(h).includes(String(year)));
    list.filter(d=>!covered(d)).forEach(d=>{
      rows.push({ d, h:null, status:"Not Accredited", renewed:false, accredIn:false, expiryIn:false });
    });
  }
  return rows.sort((a,b)=>
    (a.d.municipality + a.d.name).localeCompare(b.d.municipality + b.d.name) ||
    ((a.h && a.h.validity)||"").localeCompare((b.h && b.h.validity)||""));
}

function accredEntrySortKey(entry){
  const k = (entry && (entry.accredDate || accredLatestAsOf(entry) || entry.validity)) || "";
  return k + "|" + ((entry && entry.validity) || "");   // latest first; same start -> later Valid Until first
}

// Sort As Of dates inside one period: latest to oldest, empty boxes last.
function accredSortAsOfValues(vals){
  const filled = Array.from(new Set(vals.filter(Boolean))).sort().reverse();
  const blanks = vals.filter(x => !x).length;
  return filled.concat(blanks ? [""] : []);
}
// Run after the user has finished typing (focus left the accreditation area): As Of dates and periods latest to oldest.
function accredSortAfterTyping(list){
  const arr = (list||[]).map(h => {
    const v = accredSortAsOfValues([h.dotAsOf||""].concat(Array.isArray(h.dotAsOfMore) ? h.dotAsOfMore.map(x => x||"") : []));
    return {...h, dotAsOf: v[0] || "", dotAsOfMore: v.slice(1)};
  });
  return sortedAccredHistoryForForm(arr).map(x => x.h);
}

// Accreditation periods for an encoding form: latest to oldest, As Of dates latest to oldest (sorted once when the form opens, not while typing)
function accredHistoryForForm(d){
  return sortAccredHistoryDesc(getAccredHistory(d));
}

function sortAccredHistoryDesc(list){
  return normalizeAccredHistory(list).slice().sort((a,b)=> accredEntrySortKey(b).localeCompare(accredEntrySortKey(a)));
}

function sortedAccredHistoryForForm(list){
  const key = (h) => { const k = accredEntrySortKey(h); return k === "|" ? "\uffff" : k; };   // a new empty row stays on top
  return (list||[]).map((h,idx)=>({h,idx})).sort((a,b)=> key(b.h).localeCompare(key(a.h)));
}

function accredEntryLabel(h){
  const years = accredEntryCoverageYears(h);
  const typeLabel = h.type || "Accreditation";
  if(years.length===0) return typeLabel;
  const range = years.length>1 ? (years[0] + "–" + years[years.length-1]) : years[0];
  return typeLabel + " – " + range;
}

function accredHistoryToText(list){
  return normalizeAccredHistory(list)
    .map(h => [h.type||"", h.number||"", h.accredDate||"", h.validity||"", h.dotAsOf||"", (h.dotAsOfMore||[]).join("~")].join("|"))
    .join("; ");
}

function parseAccredHistoryText(v){
  const s = String(v||"").trim();
  if(!s) return [];
  return normalizeAccredHistory(s.split(";").map(chunk=>{
    const parts = chunk.split("|");
    return {
      type: matchFromList((parts[0]||"").trim(), ACCRED_LEVELS) || (parts[0]||"").trim(),
      number: (parts[1]||"").trim(),
      accredDate: excelValueToISODate((parts[2]||"").trim()),
      validity: excelValueToISODate((parts[3]||"").trim()),
      dotAsOf: excelValueToISODate((parts[4]||"").trim()),
      dotAsOfMore: (parts[5]||"").split("~").map(x => excelValueToISODate(x.trim())).filter(Boolean),
    };
  }));
}


// ======================================================================
// SECTION 6 of 22: js/excel-io.js
// ======================================================================
/**
 * EXCEL IMPORT / EXPORT: builds the backup workbook and reads an uploaded workbook back in.
 */

function buildCbtoRows(list){
  return list.map((d,i)=>[
    i+1, d.municipality||"", d.nameAddress||"", d.contactPersonNumber||"",
    d.maleMembers||"", d.femaleMembers||"", cbtoTotalMembers(d),
    d.natureOfActivity||"", d.purpose||"",
  ]);
}

function parseCbtoRow(row){
  const municipality = matchFromList(row["Municipality"], MUNICIPALITIES);
  const nameAddress = String(row["Name and Address of CBTO"]||"").trim();
  if(!nameAddress || !municipality) return null;
  return {
    municipality, nameAddress,
    contactPersonNumber: String(row["Contact Person and Number"]||"").trim(),
    maleMembers: String(row["Number of Male Members"]||"").trim(),
    femaleMembers: String(row["Number of Female Members"]||"").trim(),
    natureOfActivity: String(row["Nature of Activity in the Destination"]||"").trim(),
    purpose: String(row["Purpose/Objective"]||"").trim(),
  };
}

// Legacy officer records (year, level, lguName, officerName, lceName, lceEmail, ...) are
// migrated into the new field names here, non-destructively — original fields are kept on
// the record (via spread) in case they're still needed, and existing officer entries are
// classified as "Tourism Officer" per the migration requirement.
function normalizeDirectoryRecord(d){
  const base = d || {};
  const name = base.name !== undefined && base.name !== "" ? base.name : (base.officerName || "");
  const municipality = base.municipality !== undefined && base.municipality !== "" ? base.municipality : (base.lguName || "");
  // Categories can now be added/renamed by the user, so any non-empty text is kept.
  const category = String(base.category || "").trim() || "Tourism Officer";
  const status = DIRECTORY_STATUSES.includes(base.status) ? base.status : "Active";
  // "years" (array) is the real value; "year" is kept as the text "2022, 2023, 2024" so the
  // list, Excel export and older code keep working.
  const years = parseDirectoryYears(base.years && base.years.length ? base.years : base.year);
  return {
    ...base,
    provinceCity: base.provinceCity || "",
    municipality,
    name,
    position: base.position || "",
    officeAgency: base.officeAgency || "",
    contact: base.contact || "",
    email: base.email || "",
    category,
    years,
    year: years.join(", "),
    termStart: parseTermMonth(base.termStart),
    termEnd: parseTermMonth(base.termEnd),
    status,
  };
}

function buildDirectoryRows(list){
  return list.map((d,i)=>[
    i+1, d.provinceCity||"", d.municipality||"", d.name||"", d.position||"", d.officeAgency||"",
    d.contact||"", d.email||"", d.category||"", d.year||"", termMonthLabel(d.termStart), termMonthLabel(d.termEnd), d.status||"",
  ]);
}

function parseDirectoryRow(row){
  const name = String(row["Name"]||"").trim();
  const years = parseDirectoryYears(String(row["Year"]||"").trim());
  const year = years.join(", ");
  const termStart = parseTermMonth(row["Term Start"]), termEnd = parseTermMonth(row["Term End"]);
  if(!name || (!year && !termStart && !termEnd)) return null;
  const categoryText = String(row["Category"]||"").trim();
  const category = matchFromList(categoryText, DIRECTORY_CATEGORIES) || categoryText || "Others";
  const status = matchFromList(row["Status"], DIRECTORY_STATUSES);
  return {
    provinceCity: String(row["Province/City"]||"").trim(),
    municipality: matchFromList(row["Municipality"], MUNICIPALITIES) || String(row["Municipality"]||"").trim(),
    name,
    position: String(row["Position/Designation"]||"").trim(),
    officeAgency: String(row["Office/Agency"]||"").trim(),
    contact: String(row["Contact Number"]||"").trim(),
    email: String(row["Email Address"]||"").trim(),
    category,
    years,
    year,
    termStart,
    termEnd,
    status: DIRECTORY_STATUSES.includes(status) ? status : "Active",
  };
}

function buildEstabRows(list){
  return list.map((d,i)=>{
    const latest = latestAccredEntry(d);
    return [
      i+1, d.name||"", d.proprietor||"", d.municipality||"", d.classification||"", d.type||"",
      d.address||"", d.contact||"", d.email||"", d.rooms||"", d.bedCapacityNormal||"", d.bedCapacityAdjusted||"", d.petFriendly||"Not Verified", hallsToText(getHalls(d)), d.maleEmployees||"", d.femaleEmployees||"",
      totalEmployees(d), d.remarks||"", d.year||"", getAccredState(d), getAccredState(d),
      (latest && latest.type)||"", (latest && latest.number)||"", isoToDateObj(latest && latest.validity), accredHistoryToText(getAccredHistory(d)),
      establishmentAccreditedYears(d).join(", "),
      d.tourlista||"No",
      (d.status==="Others" && d.statusOthers) ? d.statusOthers : (d.status||""),
      d.statusYear||"",
      isoToDateObj(d.dateUpdated),
      (Array.isArray(d.amenities) ? d.amenities.join("; ") : ""), d.amenitiesOthers||"",
      (Array.isArray(d.facilities) ? d.facilities.join("; ") : ""), d.facilitiesOthers||"",
      d.registrationType||"", d.guideType||"",
      d.isAttraction ? "Yes" : "No",
    ];
  });
}

function buildAttrRows(list){
  return list.map((d,i)=>[
    i+1, d.municipality||"", d.name||"", d.yearEstablished||"", d.selection||"", d.physicalCondition||"",
    d.declarationStatus||"",
    attrCategories(d).join("; "),
    getAttrCodes(d).map(c=>c.code).join("; "),
    getAttrCodes(d).map(c=>attrCodeLabel(c)).join("; "),
    getAttrCodes(d).filter(c=>isOtherCode(c.code) && c.other).map(c=>c.other).join("; "),
    d.remarks||"", d.latitude||"", d.longitude||"", d.tourlista||"No", d.operational||"", d.operationalYear||"",
    isoToDateObj(d.dateUpdated),
    d.proprietor||"", d.classification||"", d.type||"", d.address||"", d.contact||"", d.email||"", d.rooms||"", d.bedCapacityNormal||"", d.bedCapacityAdjusted||"", d.petFriendly||NOT_VERIFIED,
    hallsToText(getHalls(d)), d.maleEmployees||"", d.femaleEmployees||"", ((d.maleEmployees||d.femaleEmployees) ? totalEmployees(d) : ""), d.estabRemarks||"",
    (d.status==="Others" && d.statusOthers) ? d.statusOthers : (d.status||""), d.statusYear||"",
    (Array.isArray(d.amenities) ? d.amenities.join("; ") : ""), d.amenitiesOthers||"",
    (Array.isArray(d.facilities) ? d.facilities.join("; ") : ""), d.facilitiesOthers||"",
    d.registrationType||"", d.guideType||"",
  ]);
}

function exportInventoryWorkbook(establishments, attractions, protectedAreas){
  const wb = XLSX.utils.book_new();

  const infoRows = [
    ["PROVINCIAL TOURISM OFFICE"],
    ["Tourism Inventory and Calendar of Activities — Submission File"],
    ["Generated: " + new Date().toLocaleString()],
    [""],
    ["Instructions"],
    ["1. Do not rename, reorder, or delete the column headers on the 'Enterprises', 'Attractions' and 'Protected Areas' sheets."],
    ["2. To add or correct records offline, edit the rows or add new rows below the existing data on each sheet."],
    ["3. Save this file, then use the 'Upload Encoded Excel' button in the app to bulk-import the rows."],
    ["4. This same file, once complete, can be submitted directly to the national agency."],
  ];
  const wsInfo = XLSX.utils.aoa_to_sheet(infoRows);
  wsInfo['!cols'] = [{ wch: 95 }];
  XLSX.utils.book_append_sheet(wb, wsInfo, "Read Me");

  const wsEstab = XLSX.utils.aoa_to_sheet([ESTAB_HEADERS, ...buildEstabRows(establishments)]);
  wsEstab['!cols'] = ESTAB_HEADERS.map(h => ({ wch: Math.max(14, h.length + 2) }));
  const validityColIdx = ESTAB_HEADERS.indexOf("Accreditation Validity");
  if(validityColIdx > -1 && wsEstab['!ref']){
    const range = XLSX.utils.decode_range(wsEstab['!ref']);
    for(let r = range.s.r + 1; r <= range.e.r; r++){
      const cell = wsEstab[XLSX.utils.encode_cell({ r, c: validityColIdx })];
      if(cell && cell.t === 'd') cell.z = 'yyyy-mm-dd';
    }
  }
  XLSX.utils.book_append_sheet(wb, wsEstab, "Enterprises");

  const wsAttr = XLSX.utils.aoa_to_sheet([ATTR_HEADERS, ...buildAttrRows(attractions)]);
  wsAttr['!cols'] = ATTR_HEADERS.map(h => ({ wch: Math.max(14, h.length + 2) }));
  XLSX.utils.book_append_sheet(wb, wsAttr, "Attractions");

  const wsPa = XLSX.utils.aoa_to_sheet([PA_HEADERS, ...buildPaRows(protectedAreas || [])]);
  wsPa['!cols'] = PA_HEADERS.map(h => ({ wch: Math.max(16, Math.min(40, h.length + 2)) }));
  XLSX.utils.book_append_sheet(wb, wsPa, "Protected Areas");

  XLSX.writeFile(wb, "Tourism-Inventory-Backup-" + timestamp() + ".xlsx");
}

function normalizeKey(s){ return String(s||"").trim().toLowerCase(); }
function stripListPrefix(s){ return String(s||"").replace(/^\s*\d+[\.\)]\s*/, "").trim(); }

function matchFromList(value, list){
  const cleaned = stripListPrefix(value);
  if(!cleaned) return "";
  const key = normalizeKey(cleaned);
  let found = list.find(item => normalizeKey(item) === key);
  if(!found){
    found = list.find(item => {
      const ik = normalizeKey(item);
      return ik.startsWith(key) || key.startsWith(ik);
    });
  }
  return found || cleaned;
}

function sheetToRows(wb, sheetName, canonicalHeaders){
  const ws = wb.Sheets[sheetName];
  if(!ws) return [];
  const aoa = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "", blankrows: false });
  if(aoa.length < 2) return [];
  const canonMap = {};
  (canonicalHeaders||[]).forEach(h => { canonMap[normalizeKey(h)] = h; });
  const headers = aoa[0].map(h => canonMap[normalizeKey(h)] || String(h||"").trim());
  return aoa.slice(1).map(row => {
    const obj = {};
    headers.forEach((h, idx) => { obj[h] = row[idx] !== undefined ? row[idx] : ""; });
    return obj;
  });
}

// Tries each sheet name in order — lets us read older backups that still use the
// pre-rename "Establishments" tab, as well as current "Enterprises" backups.
function sheetToRowsAny(wb, sheetNames, canonicalHeaders){
  for(const name of sheetNames){
    if(wb.Sheets[name]) return sheetToRows(wb, name, canonicalHeaders);
  }
  return [];
}

function parseImportedWorkbook(wb){
  const estabRows = sheetToRowsAny(wb, ["Enterprises","Establishments"], ESTAB_HEADERS);
  const attrRows = sheetToRows(wb, "Attractions", ATTR_HEADERS);
  const paRows = sheetToRows(wb, "Protected Areas", PA_HEADERS);

  const establishments = [];
  let estabSkipped = 0;
  estabRows.forEach(row => {
    const name = String(row["Name of Enterprise"]||"").trim();
    const municipality = matchFromList(row["Municipality"], MUNICIPALITIES);
    const classification = matchFromList(row["Classification"], CLASSIFICATIONS);
    const typeList = classification==="Primary Enterprises" ? PRIMARY_TYPES
      : classification==="Secondary Enterprises" ? SECONDARY_TYPES
      : [...PRIMARY_TYPES, ...SECONDARY_TYPES];
    const type = matchFromList(row["Type"], typeList);
    if(!name || !municipality || !classification || !type){ estabSkipped++; return; }
    const rawStatus = matchFromList(normalizeEstabStatus(stripListPrefix(row["Status of Enterprise"])), ESTAB_STATUSES) || "Operational";
    const status = ESTAB_STATUSES.includes(rawStatus) ? rawStatus : "Others";
    const rawAccred = matchFromList(row["Status of Accreditation"], ACCRED_STATUSES);
    
    let accredHistory = parseAccredHistoryText(row["Accreditation History (Type|Number|AccredDate|Validity; ...)"]);
    const accredValidity = excelValueToISODate(row["Accreditation Validity"]);
    const accredType = matchFromList(row["Level of Accreditation"], ACCRED_LEVELS);
    const accredNumber = String(row["Accreditation Number"]||"").trim();

    // Automatically populate history if text column was blank but current validity exists
    if(accredHistory.length === 0 && rawAccred === "Accredited" && accredValidity){
      const defaultLevel = classification==="Secondary Enterprises" ? "N/A-No PAS Level" : "Regular";
      accredHistory = [{ type: accredType || defaultLevel, number: accredNumber, accredDate: "", validity: accredValidity }];
    }

    const amParsed = parseChoiceCell(row["Amenities (separated by ;)"], AMENITY_OPTIONS, AMENITY_TO_FACILITY);
    const facParsed = parseChoiceCell(row["Facilities (separated by ;)"], FACILITY_OPTIONS, null);
    establishments.push({
      name, proprietor: String(row["Proprietor / Owner"]||"").trim(),
      email: String(row["Email Address"]||"").trim(), municipality, classification, type,
      address: String(row["Address"]||"").trim(), contact: String(row["Contact Number"]||"").trim(),
      rooms: String(row["Number of Rooms"]||"").trim(),
      bedCapacityNormal: String(row["Bed Capacity (Normal)"]||"").trim(),
      bedCapacityAdjusted: String(row["Bed Capacity (Adjusted)"]||"").trim(),
      petFriendly: (()=>{ const m = matchFromList(row["Pet Friendly"], PET_FRIENDLY_OPTIONS); return PET_FRIENDLY_OPTIONS.includes(m) ? m : "Not Verified"; })(),
      petFriendlyChecked: true,
      functionHalls: parseHallsText(row["Function Hall / Conference Hall Capacity (Name: Capacity; ...)"]),
      maleEmployees: String(row["Male Employees"]||"").trim(),
      femaleEmployees: String(row["Female Employees"]||"").trim(), remarks: String(row["Remarks"]||"").trim(),
      accredStatus: ACCRED_STATUSES.includes(rawAccred) ? rawAccred : "Not Accredited",
      accredType,
      accredNumber,
      accredValidity,
      accredHistory,
      status, statusOthers: status==="Others" ? stripListPrefix(row["Status of Enterprise"]) : "",
      statusYear: String(row["Status As of Year"]||"").trim(),
      year: String(row["Year Established / Registered"]||"").trim(),
      tourlista: (()=>{ const m = matchFromList(row["Registered on TourLISTA"], ESTAB_TOURLISTA_OPTIONS); return ESTAB_TOURLISTA_OPTIONS.includes(m) ? m : NOT_VERIFIED; })(),
      dateUpdated: excelValueToISODate(row["Date Updated"]) || "",
      amenities: amParsed.chosen,
      amenitiesOthers: [String(row["Other Amenities"]||"").trim(), ...amParsed.extra].filter(Boolean).join("; "),
      facilities: [...facParsed.chosen, ...amParsed.legacy.filter(x => !facParsed.chosen.includes(x))].filter((x,i,arr)=>arr.indexOf(x)===i),
      facilitiesOthers: [String(row["Other Facilities"]||"").trim(), ...facParsed.extra].filter(Boolean).join("; "),
      registrationType: (()=>{ const m = matchFromList(row["Type of Registration"], TOUR_GUIDE_REG_TYPES); return TOUR_GUIDE_REG_TYPES.includes(m) ? m : ""; })(),
      guideType: String(row["Type of Guide"]||"").trim(),
      isAttraction: /^y/i.test(String(row["Also an Attraction"]||"").trim()),
      attrSelection: NOT_VERIFIED, attrPhysicalCondition: NOT_VERIFIED, attrDeclarationStatus: NOT_VERIFIED, attrOperational: NOT_VERIFIED,
      attrOperationalYear: "", attrCodes: [], attrLatitude: "", attrLongitude: "", attrRemarks: "",
    });
  });

  const attractions = [];
  let attrSkipped = 0;
  attrRows.forEach(row => {
    const name = String(row["Name of Attraction"]||"").trim();
    const municipality = matchFromList(row["Municipality"], MUNICIPALITIES);
    // Several codes may be in one cell, separated by ; or , (e.g. "101; 408; 901"). Each code's category is looked up from the code.
    const otherTexts = String(row["Other Attraction (Specify)"]||"").split(";").map(x=>x.trim()).filter(Boolean);
    const codes = [];
    String(row["Attraction Code"]||"").split(/[;,\n]/).map(x=>String(x).trim().replace(/^(\d{3}).*$/, "$1")).forEach(cd => {
      if(!ATTRACTION_CODE_INDEX[cd] || codes.some(c=>c.code===cd)) return;
      codes.push({ category: ATTRACTION_CODE_INDEX[cd].category, code: cd, other: isOtherCode(cd) ? (otherTexts.shift()||"") : "" });
    });
    const category = codes.length ? codes[0].category : "";
    const code = codes.length ? codes[0].code : "";
    if(!name || !municipality || !category || !code){ attrSkipped++; return; }
    const rawSelection = matchFromList(row["Status"], ATTRACTION_SELECTIONS);
    const rawPhysicalCondition = matchFromList(row["Physical Condition"], ATTR_PHYSICAL_OPTIONS);
    const rawDeclarationStatus = matchFromList(row["Declaration Status"], ATTR_DECLARATION_OPTIONS);
    attractions.push({
      municipality, name,
      yearEstablished: String(row["Year Established"]||"").trim(),
      selection: ATTRACTION_SELECTIONS.includes(rawSelection) ? rawSelection : NOT_VERIFIED,
      category, code, codes,
      physicalCondition: ATTR_PHYSICAL_OPTIONS.includes(rawPhysicalCondition) ? rawPhysicalCondition : NOT_VERIFIED,
      declarationStatus: ATTR_DECLARATION_OPTIONS.includes(rawDeclarationStatus) ? rawDeclarationStatus : NOT_VERIFIED,
      remarks: String(row["Remarks/Description"]||"").trim(),
      latitude: String(row["Latitude"]||"").trim(),
      longitude: String(row["Longitude"]||"").trim(),
      tourlista: (()=>{ const m = matchFromList(row["Registered on TourLISTA"], ATTR_TOURLISTA_OPTIONS); return ATTR_TOURLISTA_OPTIONS.includes(m) ? m : NOT_VERIFIED; })(),
      operational: matchFromList(row["Operational Status"], ATTR_OPERATIONAL_OPTIONS) || NOT_VERIFIED,
      operationalYear: String(row["Operational As of Year"]||"").trim(),
      dateUpdated: excelValueToISODate(row["Date Updated"]) || "",
      ...(()=>{
        const cls = matchFromList(row["Classification"], CLASSIFICATIONS);
        const tl = cls==="Primary Enterprises" ? PRIMARY_TYPES : cls==="Secondary Enterprises" ? SECONDARY_TYPES : [...PRIMARY_TYPES, ...SECONDARY_TYPES];
        const am = parseChoiceCell(row["Amenities (separated by ;)"], AMENITY_OPTIONS, AMENITY_TO_FACILITY);
        const fc = parseChoiceCell(row["Facilities (separated by ;)"], FACILITY_OPTIONS, null);
        const st = matchFromList(normalizeEstabStatus(stripListPrefix(row["Status of Enterprise"])), ESTAB_STATUSES);
        const pf = matchFromList(row["Pet Friendly"], PET_FRIENDLY_OPTIONS);
        const rt = matchFromList(row["Type of Registration"], TOUR_GUIDE_REG_TYPES);
        return {
          proprietor: String(row["Proprietor / Owner"]||"").trim(), classification: cls||"", type: matchFromList(row["Type"], tl)||"",
          address: String(row["Address"]||"").trim(), contact: String(row["Contact Number"]||"").trim(), email: String(row["Email Address"]||"").trim(),
          rooms: String(row["Number of Rooms"]||"").trim(), bedCapacityNormal: String(row["Bed Capacity (Normal)"]||"").trim(), bedCapacityAdjusted: String(row["Bed Capacity (Adjusted)"]||"").trim(),
          petFriendly: PET_FRIENDLY_OPTIONS.includes(pf) ? pf : NOT_VERIFIED,
          functionHalls: parseHallsText(row["Function Hall / Conference Hall Capacity (Name: Capacity; ...)"]),
          maleEmployees: String(row["Male Employees"]||"").trim(), femaleEmployees: String(row["Female Employees"]||"").trim(),
          estabRemarks: String(row["Enterprise Remarks"]||"").trim(),
          status: st ? (ESTAB_STATUSES.includes(st) ? st : "Others") : "", statusOthers: (st && !ESTAB_STATUSES.includes(st)) ? stripListPrefix(row["Status of Enterprise"]) : "",
          statusYear: String(row["Enterprise Status As of Year"]||"").trim(),
          amenities: am.chosen, amenitiesOthers: [String(row["Other Amenities"]||"").trim(), ...am.extra].filter(Boolean).join("; "),
          facilities: [...fc.chosen, ...am.legacy.filter(x => !fc.chosen.includes(x))].filter((x,i,arr)=>arr.indexOf(x)===i),
          facilitiesOthers: [String(row["Other Facilities"]||"").trim(), ...fc.extra].filter(Boolean).join("; "),
          registrationType: TOUR_GUIDE_REG_TYPES.includes(rt) ? rt : "", guideType: String(row["Type of Guide"]||"").trim(),
        };
      })(),
    });
  });

  // Protected Areas and Conservation Sites (new categories / statuses typed in the sheet are kept as they are)
  const protectedAreas = [];
  let paSkipped = 0;
  paRows.forEach(row => {
    const name = String(row[PA_HEADERS[1]]||"").trim();
    const municipality = matchFromList(row["Municipality"], MUNICIPALITIES);
    const category = matchFromList(row["Category"], PA_DEFAULT_OPTIONS.category);
    if(!name || !municipality || !category){ paSkipped++; return; }
    protectedAreas.push({
      name, municipality, category,
      declarationStatus: matchFromList(row["Declaration Status"], PA_DEFAULT_OPTIONS.declaration) || "",
      declarationDetail: String(row[PA_HEADERS[5]]||"").trim(),
      remarks: String(row["Remarks"]||"").trim(),
      description: String(row["Description"]||"").trim(),
      latitude: String(row["Latitude"]||"").trim(),
      longitude: String(row["Longitude"]||"").trim(),
      dateUpdated: excelValueToISODate(row["Date Updated"]) || "",
    });
  });

  // An attraction row that matches an imported enterprise marked "Also an Attraction" is merged into that enterprise (one record)
  const linkedByKey = {};
  establishments.forEach(e => { if(e.isAttraction) linkedByKey[(e.name+"|"+e.municipality).toLowerCase()] = e; });
  const attractionsStandalone = [];
  attractions.forEach(a => {
    const e = linkedByKey[(a.name+"|"+a.municipality).toLowerCase()];
    if(!e){ attractionsStandalone.push(a); return; }
    e.attrSelection = a.selection; e.attrPhysicalCondition = a.physicalCondition; e.attrDeclarationStatus = a.declarationStatus;
    e.attrOperational = a.operational; e.attrOperationalYear = a.operationalYear; e.attrCodes = a.codes;
    e.attrLatitude = a.latitude; e.attrLongitude = a.longitude; e.attrRemarks = a.remarks;
    if(!e.year && a.yearEstablished) e.year = a.yearEstablished;
  });
  return { establishments, estabSkipped, attractions: attractionsStandalone, attrSkipped, protectedAreas, paSkipped };
}


// ======================================================================
// SECTION 7 of 22: js/calendar-seed.js
// ======================================================================
/**
 * CALENDAR 2025 STARTER DATA: the activities from the Provincial Tourism Office
 * "Calendar of Events | Province of Occidental Mindoro" (2025).
 * Used only by the "Load 2025 Calendar" button on the Calendar screen when the list is empty.
 * February and July had no listed events in the source file.
 * After loading, edit/add/delete records on the screen, then press Save to cloud.
 */

const CALENDAR_2025_SEED = [
  { month: "January", dateText: "18-20", title: "Founding Anniversary and Feast of San Sebastian", municipality: "Sablayan", locationNote: "",
    category: "Founding Anniversary", status: "Scheduled",
    description: "A celebration of Sablayan’s history, culture, and faith, featuring religious activities, cultural performances, and community gatherings." },
  { month: "January", dateText: "27", title: "Dugoy Festival", municipality: "Sablayan", locationNote: "",
    category: "Festival", status: "Scheduled",
    description: "A vibrant festival showcasing Mangyan heritage through street dancing, exhibits, and performances, promoting unity and cultural pride." },
  { month: "March", dateText: "19", title: "Town Fiesta", municipality: "Paluan", locationNote: "",
    category: "Feast / Fiesta", status: "Scheduled",
    description: "Honoring St. Joseph, the Husband of Mary, with religious and cultural festivities, including a fluvial parade and Karakol street dancing." },
  { month: "March", dateText: "27", title: "Mamburao Founding Anniversary", municipality: "Mamburao", locationNote: "",
    category: "Founding Anniversary", status: "Scheduled",
    description: "Celebrating Mamburao’s establishment with a Medical and Dental Mission, cultural performances, and the Tuna Festival, featuring tuna-themed floats and a cook fest." },
  { month: "March", dateText: "30-31 (until April 1)", title: "Talabasi Festival and 76th Founding Anniversary", municipality: "Sta. Cruz", locationNote: "",
    category: "Festival", status: "Scheduled",
    description: "A cultural and tourism event promoting Santa Cruz’s heritage through performances, culinary experiences, and artisan exhibits." },
  { month: "April", dateText: "1-3", title: "Rizal Founding Anniversary", municipality: "Rizal", locationNote: "",
    category: "Founding Anniversary", status: "Scheduled",
    description: "Three-day festivities featuring Mangyan Day, pageants, a talent competition, and sports activities, fostering unity and cultural pride." },
  { month: "April", dateText: "2", title: "Tambulan Festival", municipality: "Rizal", locationNote: "",
    category: "Festival", status: "Scheduled",
    description: "A musical showcase of drum and lyre performances by students, promoting creativity and school pride." },
  { month: "April", dateText: "3", title: "Hinugyaw Festival", municipality: "Rizal", locationNote: "",
    category: "Festival", status: "Scheduled",
    description: "A thanksgiving festival with street dancing competitions among barangays, celebrating harvests and prosperity." },
  { month: "April", dateText: "5", title: "Magsaysay Founding Anniversary", municipality: "Magsaysay", locationNote: "",
    category: "Founding Anniversary", status: "Scheduled",
    description: "Commemorating Magsaysay’s history and progress through cultural performances and community events." },
  { month: "April", dateText: "16", title: "Abra de Ilog Founding Anniversary", municipality: "Abra de Ilog", locationNote: "",
    category: "Founding Anniversary", status: "Scheduled",
    description: "A celebration of the town’s establishment with parades, cultural performances, and community programs." },
  { month: "April", dateText: "Tentative", title: "One Oksi Trade and Tourism Fair", municipality: "San Jose", locationNote: "",
    category: "Trade Fair / Market", status: "Tentative",
    description: "A provincial event featuring local products, services, and tourism highlights, promoting sustainable economic growth." },
  { month: "April", dateText: "27", title: "Pamag-uhan sa Pandurucan (Harvest Festival)", municipality: "San Jose", locationNote: "",
    category: "Festival", status: "Scheduled",
    description: "Celebrating local agriculture with booth competitions, cooking contests, and community feasts." },
  { month: "April", dateText: "29", title: "Indak Pandurucan Festival", municipality: "San Jose", locationNote: "",
    category: "Festival", status: "Scheduled",
    description: "An inter-barangay street dance competition showcasing Mangyan and Tamaraw-inspired performances." },
  { month: "May", dateText: "1", title: "Founding Anniversary", municipality: "Looc", locationNote: "",
    category: "Founding Anniversary", status: "Scheduled",
    description: "Marking Looc’s history and achievements through parades, cultural performances, and community gatherings." },
  { month: "May", dateText: "1", title: "Pahago Festival", municipality: "Paluan", locationNote: "",
    category: "Festival", status: "Scheduled",
    description: "A grand celebration of Paluan’s tourism, culture, and products, with performances and exhibits." },
  { month: "May", dateText: "1", title: "Ginoo at Binibining San Jose", municipality: "San Jose", locationNote: "",
    category: "Other", status: "Scheduled",
    description: "A prestigious pageant highlighting local beauty, talent, and cultural heritage." },
  { month: "May", dateText: "1", title: "Founding Anniversary & Feast of St. Joseph the Worker", municipality: "San Jose", locationNote: "",
    category: "Founding Anniversary", status: "Scheduled",
    description: "A week-long event blending religious devotion, cultural showcases, and community activities." },
  { month: "May", dateText: "1st-2nd week", title: "Sandalan Festival and Santa Cruzan", municipality: "Looc", locationNote: "",
    category: "Festival", status: "Scheduled",
    description: "A religious and cultural event honoring the Blessed Virgin Mary, culminating in the Flores de Mayo procession." },
  { month: "May", dateText: "1-8", title: "Feast of St. Michael the Archangel", municipality: "Calintaan", locationNote: "",
    category: "Feast / Fiesta", status: "Scheduled",
    description: "A religious festivity with solemn processions, masses, and community activities." },
  { month: "May", dateText: "7", title: "Tambuid Festival", municipality: "Calintaan", locationNote: "",
    category: "Festival", status: "Scheduled",
    description: "A month-long celebration emphasizing Mangyan heritage and environmental conservation." },
  { month: "May", dateText: "Whole month", title: "Sandalan Festival", municipality: "Lubang", locationNote: "",
    category: "Festival", status: "Scheduled",
    description: "A faith-based celebration with nightly dancing, processions, and community feasts." },
  { month: "May", dateText: "Tentative", title: "Flores de Mayo", municipality: "Sta. Cruz", locationNote: "",
    category: "Parade / Procession", status: "Tentative",
    description: "A partnership event featuring floral processions, performances, and community engagement." },
  { month: "June", dateText: "5", title: "Founding Anniversary", municipality: "Lubang", locationNote: "",
    category: "Founding Anniversary", status: "Scheduled",
    description: "A celebration of Lubang’s progress through parades, cultural events, and community programs." },
  { month: "June", dateText: "18", title: "Calintaan Founding Anniversary", municipality: "Calintaan", locationNote: "",
    category: "Founding Anniversary", status: "Scheduled",
    description: "Commemorating the town’s history with parades, performances, and festivities." },
  { month: "August", dateText: "12", title: "Pandanggo sa Ilaw Festival", municipality: "Lubang", locationNote: "",
    category: "Festival", status: "Scheduled",
    description: "A cultural dance festival celebrating the artistic heritage of Lubang." },
  { month: "August", dateText: "15", title: "Feast of Our Lady of the Assumption", municipality: "Lubang", locationNote: "",
    category: "Feast / Fiesta", status: "Scheduled",
    description: "A religious fiesta honoring the town’s patroness through processions and celebrations." },
  { month: "September", dateText: "15", title: "Feast of the Holy Cross Parish", municipality: "Sta. Cruz", locationNote: "",
    category: "Feast / Fiesta", status: "Scheduled",
    description: "A revived cultural and religious event featuring music, dance, and traditional cuisine." },
  { month: "September", dateText: "27", title: "World Tourism Day", municipality: "San Jose", locationNote: "",
    category: "Observance / Awareness", status: "Scheduled",
    description: "A tourism awareness event with training, cultural showcases, and guided tours." },
  { month: "September", dateText: "Tentative", title: "World Tourism Day Celebration", municipality: "Sta. Cruz", locationNote: "",
    category: "Observance / Awareness", status: "Tentative",
    description: "Promoting local tourism and products through exhibits and interactive events." },
  { month: "October", dateText: "10", title: "Karakol Parade", municipality: "Mamburao", locationNote: "",
    category: "Parade / Procession", status: "Scheduled",
    description: "A lively street dance procession in honor of Nuestra Señora del Pilar." },
  { month: "October", dateText: "11", title: "Fluvial Parade", municipality: "Mamburao", locationNote: "",
    category: "Parade / Procession", status: "Scheduled",
    description: "A maritime procession showcasing decorated boats in thanksgiving for bountiful harvests." },
  { month: "October", dateText: "12", title: "Feast of Nuestra Señora del Pilar", municipality: "Mamburao", locationNote: "",
    category: "Feast / Fiesta", status: "Scheduled",
    description: "A town fiesta with religious activities and community gatherings." },
  { month: "October", dateText: "24", title: "Feast of San Rafael Archangel & Apo Iraya Festival", municipality: "Abra de Ilog", locationNote: "",
    category: "Feast / Fiesta", status: "Scheduled",
    description: "A dual celebration honoring San Rafael and the cultural heritage of the Iraya Mangyan." },
  { month: "October", dateText: "24", title: "Looc Town Fiesta", municipality: "Looc", locationNote: "",
    category: "Feast / Fiesta", status: "Scheduled",
    description: "A faith-based event featuring cultural performances and religious activities." },
  { month: "October", dateText: "Tentative", title: "Indigenous People’s Month", municipality: "Multiple Municipalities", locationNote: "San Jose & Sta. Cruz",
    category: "Observance / Awareness", status: "Tentative",
    description: "Events highlighting Mangyan traditions, artistry, and advocacy efforts." },
  { month: "October", dateText: "Tentative", title: "Tamaraw Conservation Month", municipality: "San Jose", locationNote: "",
    category: "Observance / Awareness", status: "Tentative",
    description: "A month-long awareness campaign on the conservation of the endangered Tamaraw." },
  { month: "November", dateText: "15", title: "Arawatan Festival", municipality: "Province-wide", locationNote: "",
    category: "Festival", status: "Scheduled",
    description: "Focal celebration in the founding anniversary of the province of Occidental Mindoro." },
  { month: "November", dateText: "Tentative", title: "Annual Christmas Lighting", municipality: "San Jose", locationNote: "",
    category: "Christmas / Holiday", status: "Tentative",
    description: "A festive event marking the start of the holiday season with light displays and performances." },
  { month: "December", dateText: "1", title: "Pandurucan Parol Festival", municipality: "San Jose", locationNote: "",
    category: "Christmas / Holiday", status: "Scheduled",
    description: "A competition of locally crafted lanterns symbolizing unity and creativity." },
  { month: "December", dateText: "2", title: "San Jose Night Market Anniversary", municipality: "San Jose", locationNote: "",
    category: "Trade Fair / Market", status: "Scheduled",
    description: "A celebration of local businesses and cultural vibrancy." },
  { month: "December", dateText: "5", title: "Tanglawan 2025", municipality: "Sta. Cruz", locationNote: "",
    category: "Christmas / Holiday", status: "Scheduled",
    description: "A Christmas lighting event featuring performances and community testimonials." },
  { month: "December", dateText: "15", title: "Commemoration of the Liberation of Occidental Mindoro", municipality: "San Jose", locationNote: "",
    category: "Commemoration", status: "Scheduled",
    description: "A tribute to World War II heroes with ceremonies and cultural presentations." },
  { month: "December", dateText: "30", title: "Rizal Day", municipality: "San Jose", locationNote: "",
    category: "Commemoration", status: "Scheduled",
    description: "A solemn commemoration of Dr. Jose Rizal’s legacy with patriotic activities." },
  { month: "December", dateText: "1st week", title: "Pailaw Festival", municipality: "Looc", locationNote: "",
    category: "Christmas / Holiday", status: "Scheduled",
    description: "A dazzling Christmas lights festival symbolizes unity and joy." },
  { month: "December", dateText: "7", title: "Parol Festival", municipality: "Rizal", locationNote: "",
    category: "Christmas / Holiday", status: "Scheduled",
    description: "A showcase of creatively crafted Christmas lanterns promoting local artistry." },
  { month: "December", dateText: "16", title: "Pailaw", municipality: "Magsaysay", locationNote: "",
    category: "Christmas / Holiday", status: "Scheduled",
    description: "A festive light display event with entertainment and community activities." },
  { month: "December", dateText: "Whole month", title: "Paskuhan sa Guraan", municipality: "Paluan", locationNote: "",
    category: "Christmas / Holiday", status: "Scheduled",
    description: "A holiday celebration with cultural performances and festive activities." },
];


// ======================================================================
// SECTION 8 of 22: js/calendar-logic.js
// ======================================================================
/**
 * CALENDAR LOGIC: sorting, Excel rows, and loading the 2025 starter data (no screens, only logic).
 */

// "18-20" -> 18, "30-31 (until April 1)" -> 30. Text like "Tentative", "Whole month" or
// "1st week" has no exact day, so it sorts after the dated events of that month.
function calendarDayKey(dateText){
  const m = String(dateText||"").trim().match(/^(\d{1,2})(?!\w)/);
  return m ? parseInt(m[1], 10) : 100;
}

// Records saved before the calendar types existed have no type: they are the Provincial and Municipal calendar.
function calendarTypeOf(d){
  return d && (d.calendarType==="tourism" || d.calendarType==="arawatan") ? d.calendarType : "provincial";
}

function compareCalendarEvents(a, b){
  const yr = d => calendarTypeOf(d)==="provincial" ? 0 : (parseInt(d.year, 10) || 0);   // provincial = annual, no year
  const ya = yr(a), yb = yr(b);
  if(ya !== yb) return ya - yb;
  const ma = CALENDAR_MONTHS.indexOf(a.month), mb = CALENDAR_MONTHS.indexOf(b.month);
  if(ma !== mb) return ma - mb;
  const da = calendarDayKey(a.dateText), db = calendarDayKey(b.dateText);
  if(da !== db) return da - db;
  return String(a.title||"").localeCompare(String(b.title||""));
}

// "Looc" or "Multiple Municipalities (San Jose & Sta. Cruz)"
function calendarLocation(d){
  const base = d.municipality || "";
  return d.locationNote ? (base ? base + " (" + d.locationNote + ")" : d.locationNote) : base;
}

function calendarEventKey(d){
  const t = calendarTypeOf(d);
  return [t, t==="provincial" ? "" : d.year, d.month, d.dateText, d.title, d.municipality].map(normalizeKey).join("|");
}

function buildCalendarRows(list){
  return list.map((d,i)=>[
    i+1, CALENDAR_TYPE_LABEL[calendarTypeOf(d)], calendarTypeOf(d)==="provincial" ? "" : (d.year||""),
    d.month||"", d.dateText||"", d.title||"", d.municipality||"",
    d.locationNote||"", d.category||"", d.status||"", d.description||"", d.remarks||"",
  ]);
}

function parseCalendarRow(row){
  const title = String(row["Activity / Event"]||"").trim();
  const month = matchFromList(row["Month"], CALENDAR_MONTHS);
  const municipality = matchFromList(row["Municipality / Venue"], CALENDAR_LOCATIONS);
  if(!title || !month || !municipality) return null;
  // Excel may turn a text like "1-3" into a date; keep just the day number in that case.
  let dateText = row["Date"];
  if(dateText instanceof Date) dateText = String(dateText.getDate());
  const typeLabel = matchFromList(row["Calendar Type"], CALENDAR_TYPES.map(t=>t.label));
  const typeKey = (CALENDAR_TYPES.find(t=>t.label===typeLabel) || {key:"provincial"}).key;   // no type column = Provincial and Municipal
  return {
    calendarType: typeKey,
    year: typeKey==="provincial" ? "" : (String(row["Year"]||"").trim() || String(new Date().getFullYear())),
    month, municipality,
    dateText: String(dateText||"").trim(),
    title,
    locationNote: String(row["Other Location Details"]||"").trim(),
    category: typeKey==="arawatan" ? "" : (matchFromList(row["Category"], CALENDAR_CATEGORIES) || "Other"),
    status: matchFromList(row["Status"], CALENDAR_STATUSES) || "Scheduled",
    description: String(row["Description"]||"").trim(),
    remarks: String(row["Remarks"]||"").trim(),
  };
}

// Records from js/calendar-seed.js that are not already in `existing`, each with a new id.
function calendarSeedRecords(existing){
  const have = new Set(existing.map(calendarEventKey));
  const out = [];
  CALENDAR_2025_SEED.forEach((e, i) => {
    const rec = { ...e, calendarType: "provincial", year: "" };
    if(have.has(calendarEventKey(rec))) return;
    have.add(calendarEventKey(rec));
    out.push({ ...rec, id: "CAL-2025-" + String(i+1).padStart(3, "0") });
  });
  return out;
}


// ======================================================================
// SECTION 9 of 22: js/cloud.js
// ======================================================================
/**
 * CLOUD SAVE / LOAD: reads and writes the inventory in Firebase Firestore (inventory/data).
 */

const CLOUD_DOC = () => window.db.collection("inventory").doc("data");

function withTimeout(promise, ms, label){
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(label + " timed out")), ms)),
  ]);
}

async function saveInventoryToCloud(establishments, attractions, cbtos, officers, calendar, directoryCategories, arawatanThemes, protectedAreas, paOptions, calendarCategories, printLogos){
  await withTimeout(CLOUD_DOC().set({
    establishments, attractions, cbtos: cbtos||[], officers: officers||[], calendar: calendar||[],
    directoryCategories: (directoryCategories && directoryCategories.length) ? directoryCategories : DIRECTORY_CATEGORIES,
    arawatanThemes: arawatanThemes || {},
    protectedAreas: protectedAreas || [],
    paOptions: paOptions || {},
    calendarCategories: (calendarCategories && calendarCategories.length) ? calendarCategories : CALENDAR_CATEGORIES,
    printLogos: printLogos || {left:"", right:""},
    updatedAt: new Date().toISOString(),
  }), 15000, "Saving");
}

async function loadInventoryFromCloud(){
  const snap = await withTimeout(CLOUD_DOC().get(), 15000, "Loading");
  if(!snap.exists) return null;
  return snap.data();
}


// ======================================================================
// SECTION 10 of 22: js/ui-components.jsx
// ======================================================================
/**
 * SHARED SCREEN PARTS: icons, form fields, badges, pop-up windows, confirm dialogs, charts, filter bar.
 */

const Icon = ({d, size=16, color="currentColor"}) => (
  <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const ICONS = {
  plus: "M12 5v14M5 12h14",
  edit: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z",
  trash: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6",
  x: "M18 6 6 18M6 6l12 12",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM21 21l-4.3-4.3",
  pin: "M12 21s7-6.4 7-11.5A7 7 0 0 0 5 9.5C5 14.6 12 21 12 21ZM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  download: "M12 3v12M7 10l5 5 5-5M4 21h16",
  upload: "M12 21V9M7 14l5-5 5 5M4 3h16",
  eye: "M1.5 12S5 5 12 5s10.5 7 10.5 7-3.5 7-10.5 7S1.5 12 1.5 12Z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
};

function Field({label, required, children}){
  return (<label className="field">
    <span className="field-label">{label}{required && <span className="req"> *</span>}</span>
    {children}
  </label>);
}

function Pill({children, tone="teal"}){
  return <span className={"pill pill-"+tone}>{children}</span>;
}

function StatCard({label, value}){
  return (<div className="stat-card">
    <div className="stat-label">{label}</div>
    <div className="stat-value">{value}</div>
  </div>);
}

function Modal({title, onClose, children, wide}){
  return (<div className="modal-overlay" onMouseDown={(e)=>{ if(e.target===e.currentTarget) onClose(); }}>
    <div className={"modal" + (wide ? " modal-wide" : "")}>
      <div className="modal-header">
        <h3>{title}</h3>
        <button className="btn-ghost" onClick={onClose}><Icon d={ICONS.x} color="#5E6E6A" /></button>
      </div>
      <div className="modal-body">{children}</div>
    </div>
  </div>);
}

function ConfirmDialog({text, onCancel, onConfirm}){
  return (<div className="modal-overlay" style={{alignItems:"center"}}>
    <div className="confirm-box">
      <p style={{fontSize:14,margin:0}}>{text}</p>
      <div className="confirm-actions">
        <button className="btn" onClick={onCancel}>Cancel</button>
        <button className="btn btn-danger" onClick={onConfirm}>Delete</button>
      </div>
    </div>
  </div>);
}

function WarningDialog({text, onStay, onDiscard}){
  return (<div className="modal-overlay" style={{alignItems:"center", zIndex:60}}>
    <div className="confirm-box">
      <p style={{fontSize:14,margin:0}}>{text}</p>
      <div className="confirm-actions">
        <button className="btn btn-primary" onClick={onStay}>Stay and Continue Editing</button>
        <button className="btn btn-danger" onClick={onDiscard}>Discard Changes</button>
      </div>
    </div>
  </div>);
}

function ViewField({label, value}){
  const display = (value===undefined || value===null || value==="") ? "—" : value;
  return (<div className="view-field">
    <div className="view-field-label">{label}</div>
    <div className="view-field-value">{display}</div>
  </div>);
}

function BarList({data, color}){
  const max = Math.max(1, ...data.map(d=>d.count));
  return (<div>
    {data.map(d=>(
      <div className="bar-row" key={d.name}>
        <div className="bar-label" title={d.name}>{d.name}</div>
        <div className="bar-track"><div className="bar-fill" style={{width:(d.count/max*100)+"%", background:color}}></div></div>
        <div className="bar-count">{d.count}</div>
      </div>
    ))}
    {data.length===0 && <div style={{fontSize:13,color:"var(--subtext)"}}>No data yet.</div>}
  </div>);
}

function Donut({data, total}){
  let acc = 0;
  const stops = data.map((d,i)=>{
    const pct = total ? (d.value/total*100) : 0;
    const start = acc; acc += pct;
    return PIE_COLORS[i % PIE_COLORS.length] + " " + start.toFixed(2) + "% " + acc.toFixed(2) + "%";
  }).join(", ");
  return (<div className="donut-wrap">
    <div className="donut" style={{background: total ? ("conic-gradient(" + stops + ")") : "#EDEFEE"}}>
      <div className="donut-hole"><b>{total}</b><span>total</span></div>
    </div>
    <div>
      {data.map((d,i)=>(
        <div className="legend-item" key={d.name}>
          <span className="legend-dot" style={{background:PIE_COLORS[i % PIE_COLORS.length]}}></span>
          {d.name} — {d.value}
        </div>
      ))}
    </div>
  </div>);
}

function SingleSheetToolbar({ title, sheetName, headers, buildRows, data, setData, parseRow, dedupeKey, idPrefix, isAdmin, filenamePrefix }){
  const fileRef = useRef(null);

  const handleExport = () => {
    if (!isAdmin) { alert("View-only mode: only the admin can download data."); return; }
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([headers, ...buildRows(data)]);
    ws['!cols'] = headers.map(h => ({ wch: Math.max(14, h.length + 2) }));
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    XLSX.writeFile(wb, filenamePrefix + "-" + timestamp() + ".xlsx");
  };

  const handleFile = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if(!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const wb = XLSX.read(evt.target.result, { type: "array", cellDates: true });
        const rows = sheetToRows(wb, sheetName, headers);
        const existingKeys = new Set(data.map(dedupeKey));
        const toAdd = [];
        let skipped = 0, dup = 0;
        rows.forEach(row => {
          const parsed = parseRow(row);
          if(!parsed){ skipped++; return; }
          const key = dedupeKey(parsed);
          if(existingKeys.has(key)){ dup++; return; }
          existingKeys.add(key);
          toAdd.push({ ...parsed, id: idPrefix+"-import-"+Date.now()+"-"+Math.random().toString(36).slice(2,7) });
        });
        if(toAdd.length) setData(prev => [...prev, ...toAdd]);
        alert(
          title + " import complete.\n\n" +
          "Added: " + toAdd.length + "\n" +
          "Skipped (missing required fields): " + skipped + "\n" +
          "Skipped (already in list): " + dup
        );
      } catch(err){
        alert("Could not read this file. Please upload the .xlsx file with the original '" + sheetName + "' sheet, unedited headers.");
      }
    };
    reader.readAsArrayBuffer(file);
  };

  return (<div className="data-toolbar">
    <div className="grow"><b>Backup &amp; Import:</b> {isAdmin
      ? "Download this list as an Excel file to back up or edit offline, then upload it back to bulk-add records."
      : "You are in view-only mode. Download and upload actions are available only to the administrator."}
    </div>
    {isAdmin && (
      <button className="btn btn-outline-teal" onClick={handleExport}><Icon d={ICONS.download} size={14} color="#1C6B6E" /> Download Excel</button>
    )}
    {isAdmin && (
      <button className="btn btn-outline-gold" onClick={()=>fileRef.current.click()}><Icon d={ICONS.upload} size={14} color="#8A5F16" /> Upload Excel</button>
    )}
    <input ref={fileRef} type="file" accept=".xlsx,.xls" onChange={handleFile} />
  </div>);
}

function FilterBar({filters, setFilters, options, fields}){
  const update = (k,v) => setFilters(prev=>({...prev, [k]: v}));
  return (<div className="filter-bar">
    {fields.map(fld=>(
      <div className="filter-field" key={fld.key}>
        <div className="filter-field-label">{fld.label}</div>
        {fld.type==="search" ? (
          <div className="search-wrap">
            <span className="search-icon"><Icon d={ICONS.search} size={13} /></span>
            <input type="text" value={filters[fld.key]||""} onChange={(e)=>update(fld.key, e.target.value)} placeholder={fld.placeholder} />
          </div>
        ) : (
          <MultiSelectFilter options={options[fld.key]||[]} value={filterSel(filters[fld.key])} onChange={(v)=>update(fld.key, v)} allLabel="All" />
        )}
      </div>
    ))}
    <button className="clear-btn" onClick={()=>setFilters({})}>Clear filters</button>
  </div>);
}

// =====================================================================
// RECORDS PRINT REPORTS (Enterprises, Accreditation, Attractions, CBTOs)
// Same print mechanism, header, look and generated-by note as the
// Directory print report (re-uses its .dir-print-root print styles).
// =====================================================================
function PrintIcon(){
  return (<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#1C6B6E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>);
}


// ======================================================================
// SECTION 11 of 22: js/print-builders.jsx
// ======================================================================
/**
 * PRINT REPORT DATA: which columns and filters appear on each printed report.
 */

function printCell(v){ return (v===undefined || v===null || v==="") ? "—" : String(v); }

function printFilterSummary(fields, filters){
  const parts = fields.filter(fl => filters && filterSel(filters[fl.key]).length).map(fl => fl.label + ": " + filterSel(filters[fl.key]).join(", "));
  return parts.length ? parts.join("; ") : "None (all records)";
}

const ENTERPRISE_PRINT_FILTERS = [
  {key:"name", label:"Enterprise"}, {key:"municipality", label:"Municipality"}, {key:"classification", label:"Classification"},
  {key:"type", label:"Type"}, {key:"isAttraction", label:"Also an Attraction"}, {key:"status", label:"Status"}, {key:"statusYear", label:"Status As of Year"}, {key:"tourlista", label:"TourLISTA"}, {key:"petFriendly", label:"Pet Friendly"}, {key:"amenities", label:"Amenities (has all)"}, {key:"facilities", label:"Facilities (has all)"}, {key:"year", label:"Year"},
];

const ACCRED_PRINT_FILTERS = [
  {key:"year", label:"Year"}, {key:"month", label:"Month"}, {key:"name", label:"Enterprise"},
  {key:"municipality", label:"Municipality"}, {key:"classification", label:"Classification"},
  {key:"type", label:"Type"}, {key:"dot", label:"DOT List As Of"}, {key:"estatus", label:"Enterprise Status"}, {key:"status", label:"Status"},
];

const ATTRACTION_PRINT_FILTERS = [
  {key:"name", label:"Attraction"}, {key:"municipality", label:"Municipality"}, {key:"category", label:"Category"},
  {key:"codeSel", label:"Attraction Code"}, {key:"otherText", label:"Other Attraction"},
  {key:"selection", label:"Status"}, {key:"physicalCondition", label:"Physical Condition"}, {key:"declarationStatus", label:"Declaration Status"},
  {key:"tourlista", label:"TourLISTA"}, {key:"operational", label:"Operational Status"}, {key:"operationalYear", label:"Operational As of Year"}, {key:"alsoEnterprise", label:"Also an Enterprise"},
  {key:"proprietor", label:"Proprietor / Owner"}, {key:"classification", label:"Classification"}, {key:"type", label:"Enterprise Type"},
  {key:"e_status", label:"Enterprise Status"}, {key:"petFriendly", label:"Pet Friendly"}, {key:"amenities", label:"Amenities (has all)"}, {key:"facilities", label:"Facilities (has all)"},
];

const CBTO_PRINT_FILTERS = [
  {key:"nameAddress", label:"CBTO Name"}, {key:"municipality", label:"Municipality"},
];

const CALENDAR_PRINT_FILTERS = [
  {key:"title", label:"Search"}, {key:"year", label:"Year"}, {key:"month", label:"Month"},
  {key:"municipality", label:"Municipality"}, {key:"category", label:"Category"}, {key:"status", label:"Status"},
];

// Enterprises: every field of the Enterprises Excel export except the accreditation
// columns, which now live in (and print from) the Accreditation section.
function buildEnterprisesPrint(list, filters){
  const keep = ESTAB_HEADERS.map((h,i)=> /accredit/i.test(h) ? -1 : i).filter(i=>i>=0);
  return {
    title: "Enterprises Records",
    filterText: printFilterSummary(ENTERPRISE_PRINT_FILTERS, filters),
    total: list.length,
    headers: keep.map(i=>ESTAB_HEADERS[i]),
    rows: buildEstabRows(list).map(r=>keep.map(i=>printCell(r[i]))),
    colWidths: [3,10,8,6,6,7,9,6,7,4,4,4,4,8,4,4,4,6,5,4,6,6,10,6,10,6],
    dense: true,
  };
}

function buildAttractionsPrint(list, filters){
  return {
    title: "Attractions Records",
    filterText: printFilterSummary(ATTRACTION_PRINT_FILTERS, filters),
    total: list.length,
    headers: ATTR_HEADERS,
    rows: buildAttrRows(list).map(r=>r.map(printCell)),
    colWidths: [4,8,13,5,6,6,8,9,5,11,8,11,4,4,5,6,6],
    dense: true,
  };
}

function buildCbtosPrint(list, filters){
  return {
    title: "CBTOs Records",
    filterText: printFilterSummary(CBTO_PRINT_FILTERS, filters),
    total: list.length,
    headers: CBTO_HEADERS,
    rows: buildCbtoRows(list).map(r=>r.map(printCell)),
    colWidths: [4,9,20,13,7,7,7,16,17],
    dense: false,
  };
}

// Calendar of Activities: one row per activity, in date order (the list passed in is already sorted).
function buildCalendarPrint(list, filters, calType, themes){
  const type = calType || "tourism";
  const th = themes || {};
  const years = filterSel(filters && filters.year);
  const year = years.length ? " " + years.join(", ") : "";
  const common = d => [printCell(d.month), printCell(d.dateText), printCell(d.title), printCell(calendarLocation(d))];
  const base = {
    title: CALENDAR_TYPE_LABEL[type] + (type==="provincial" ? "" : year),
    filterText: printFilterSummary(CALENDAR_PRINT_FILTERS, filters),
    total: list.length,
    dense: false,
  };
  if(type==="provincial"){
    return { ...base,
      headers: ["No.","Month","Date","Activity / Event","Municipality / Venue","Category","Status","Description"],
      rows: list.map((d,i)=>[i+1, ...common(d), printCell(d.category), printCell(d.status), printCell(d.description)]),
      colWidths: [4,8,9,21,13,11,7,27],
    };
  }
  if(type==="arawatan"){
    const theme = years.length===1 ? th[years[0]] : "";
    return { ...base,
      filterText: (theme ? "Theme: " + theme + "; " : "") + base.filterText,
      headers: ["No.","Year","Theme","Month","Date","Activity","Venue","Status","Description"],
      rows: list.map((d,i)=>[i+1, printCell(d.year), printCell(th[d.year]), ...common(d), printCell(d.status), printCell(d.description)]),
      colWidths: [4,5,16,8,8,17,11,7,24],
    };
  }
  return { ...base,
    headers: ["No.","Year","Month","Date","Activity / Event","Municipality / Venue","Category","Status","Description"],
    rows: list.map((d,i)=>[i+1, printCell(d.year), ...common(d), printCell(d.category), printCell(d.status), printCell(d.description)]),
    colWidths: [4,5,8,9,19,11,10,7,27],
  };
}

// Accreditation Monitoring Report: one row per accreditation period in the selected
// year (and month, if chosen). The Year filter is required, so it is always in the title.
function buildAccreditationPrint(rows, filters){
  const count = {Valid:0, "To Expire":0, Expired:0};
  rows.forEach(r=>{ if(count[r.status]!==undefined) count[r.status]++; });
  const notAccred = filters && filters.status==="Not Accredited";
  const period = (filters && filters.month ? filters.month + " " : "") + (filters && filters.year ? filters.year : "");
  const summary = (!notAccred && rows.length)
    ? "  |  Valid: " + count.Valid + " · To Expire: " + count["To Expire"] + " · Expired: " + count.Expired
    : "";
  return {
    title: notAccred ? "Accreditation Monitoring Report — Enterprises Not Accredited" : "Accreditation Monitoring Report — " + period,
    filterText: printFilterSummary(ACCRED_PRINT_FILTERS, filters) + summary,
    total: rows.length,
    headers: ["No.","Name of Enterprise","Municipality","Classification","Type","Level of Accreditation","Accreditation Number","Date Accredited","Valid Until","DOT List As Of","Status"],
    rows: rows.map((r,i)=>[
      i+1, printCell(r.d.name), printCell(r.d.municipality), printCell(r.d.classification), printCell(r.d.type),
      printCell(r.h && r.h.type), printCell(r.h && r.h.number),
      (r.h && r.h.accredDate) ? formatDateDisplay(r.h.accredDate) : "—",
      (r.h && r.h.validity) ? formatDateDisplay(r.h.validity) : "—",
      accredEnterpriseAsOfText(r.d) || "—",
      r.status,
    ]),
    colWidths: [4,16,8,9,10,8,11,8,8,8,10],
    dense: true,
  };
}

// Month-by-month summary for one year (printed from the Accreditation dashboard).
function buildAccreditationMonthlyPrint(year, municipality, monthly, yearStats){
  return {
    title: "Accreditation Monthly Summary — " + year,
    filterText: "Year: " + year + "; Municipality: " + (municipality || "All"),
    total: yearStats.accredited.size,
    headers: ["Month","Accredited","To Expire","Expired"],
    rows: [
      ...monthly.map(m=>[m.month, m.accredited, m.toExpire, m.expired]),
      [<strong key="t">Year total (enterprises)</strong>, <strong key="a">{yearStats.accredited.size}</strong>, <strong key="b">{yearStats.toExpire.size}</strong>, <strong key="c">{yearStats.expired.size}</strong>],
    ],
    colWidths: [34,22,22,22],
    dense: false,
  };
}

// One enterprise's complete accreditation record (printed from the record view).
function buildEnterpriseAccreditationPrint(d){
  const hist = sortAccredHistoryDesc(getAccredHistory(d));
  return {
    title: "Accreditation Record",
    filterText: "Enterprise: " + (d.name||"—") + "; Municipality: " + (d.municipality||"—") + "; Type: " + (d.type||"—"),
    total: hist.length,
    headers: ["No.","Level of Accreditation","Accreditation Number","Date Accredited","Valid Until","DOT List As Of","Status"],
    rows: hist.map((h,i)=>[
      i+1, printCell(h.type), printCell(h.number),
      h.accredDate ? formatDateDisplay(h.accredDate) : "—",
      h.validity ? formatDateDisplay(h.validity) : "—",
      accredAllAsOf(h).length ? accredAsOfText(h) : "—",
      accredPeriodStatus(h, ""),
    ]),
    colWidths: [5,17,20,15,15,15,13],
    dense: false,
  };
}


// ======================================================================
// SECTION 12 of 22: js/establishments.jsx

// ======================================================================
// HIDE / SHOW FIELDS (Enterprises and Attractions records): choose which table columns and
// which filter fields are shown. The choice is remembered in this browser.
// ======================================================================
function useHiddenFields(storageKey, seedKey, seedCols){
  const [hidden, setHidden] = useState(() => {
    try{
      const v = JSON.parse(localStorage.getItem(storageKey) || "{}");
      let cols = Array.isArray(v.cols) ? v.cols : [];
      const filters = Array.isArray(v.filters) ? v.filters : [];
      // one-time default: hide newly added columns so the table is not overwhelming (the person can show them in "Fields")
      if(seedKey && seedCols && !localStorage.getItem(seedKey)){
        cols = [...cols, ...seedCols.filter(k => !cols.includes(k))];
        localStorage.setItem(seedKey, "1");
        localStorage.setItem(storageKey, JSON.stringify({cols, filters}));
      }
      return { cols, filters };
    }catch(e){ return { cols: [], filters: [] }; }
  });
  const save = (next) => { setHidden(next); try{ localStorage.setItem(storageKey, JSON.stringify(next)); }catch(e){} };
  const toggle = (group, key) => {
    const cur = hidden[group] || [];
    save({...hidden, [group]: cur.includes(key) ? cur.filter(k => k!==key) : [...cur, key]});
  };
  const reset = () => save({ cols: [], filters: [] });
  return { hidden, toggle, reset };
}

function FieldVisibilityMenu({columns, filterFields, hidden, onToggle, onReset}){
  const [open, setOpen] = useState(false);
  const count = hidden.cols.length + hidden.filters.length;
  const box = (checked, label, onChange) => (
    <label key={label} className="fv-item">
      <input type="checkbox" style={{width:"auto"}} checked={checked} onChange={onChange} /> {label}
    </label>
  );
  return (<div style={{position:"relative"}}>
    <button type="button" className="btn btn-outline-teal btn-sm" onClick={()=>setOpen(o=>!o)} title="Choose which fields to show or hide">
      Hide / Show Fields{count ? " ("+count+" hidden)" : ""}
    </button>
    {open && (<React.Fragment>
      <div className="fv-backdrop" onClick={()=>setOpen(false)} />
      <div className="fv-menu">
        <div className="fv-title">Table columns</div>
        {columns.filter(c=>!c.fixed).map(c => box(!hidden.cols.includes(c.key), c.label, ()=>onToggle("cols", c.key)))}
        <div className="fv-title" style={{marginTop:10}}>Filter fields</div>
        {filterFields.map(fl => box(!hidden.filters.includes(fl.key), fl.label, ()=>onToggle("filters", fl.key)))}
        <div style={{display:"flex", justifyContent:"space-between", marginTop:12, gap:8}}>
          <button type="button" className="btn btn-sm" onClick={onReset}>Show all</button>
          <button type="button" className="btn btn-primary btn-sm" onClick={()=>setOpen(false)}>Done</button>
        </div>
      </div>
    </React.Fragment>)}
  </div>);
}

// ======================================================================
/**
 * ENTERPRISES SCREEN: the enterprise list, add/edit form and read-only view.
 */

const emptyEstablishment = {
  name: "", proprietor: "", email: "", municipality: "", classification: "",
  type: "", address: "", contact: "", rooms: "", bedCapacityNormal: "", bedCapacityAdjusted: "", petFriendly: "Not Verified", amenities: [], amenitiesOthers: "", facilities: [], facilitiesOthers: "", functionHalls: [], maleEmployees: "",
  femaleEmployees: "", remarks: "",
  accredHistory: [], status: "Operational", statusOthers: "", statusYear: CURRENT_YEAR_TEXT, year: "",
  tourlista: NOT_VERIFIED, registrationType: "", guideType: "",
  isAttraction: false, attrSelection: NOT_VERIFIED, attrPhysicalCondition: NOT_VERIFIED, attrDeclarationStatus: NOT_VERIFIED, attrOperational: NOT_VERIFIED,
  attrOperationalYear: "", attrCodes: [], attrLatitude: "", attrLongitude: "", attrRemarks: ""
};

// Fields that are locked and auto-filled with "N/A":
//  - Tour Guides: proprietor, rooms, bed capacities and employees.
//  - Secondary Enterprises: only a Farm Tourism Camp has rooms, bed capacities and Function / Conference Halls;
//    a Restaurant has Function / Conference Halls only; every other secondary type has none of them.
//    These fields are hidden in the form and saved as N/A.
const FARM_TOURISM_CAMP = "Farm Tourism Camp";
const RESTAURANT_TYPE = "Restaurant";
//  - Primary Enterprises: only the accommodation types below have rooms, bed capacities and Function / Conference Halls;
//    every other primary type (travel agencies, transport, MICE, tour guides, etc.) has none of them.
//  - Tour Guides (Primary): no Pet Friendly, Male / Female Employees, TourLISTA, Amenities or Facilities. They instead have
//    "Type of Registration" (DOT-registered / No Registration / Locally Registered) and "Type of Guide" (typed in).
const TOUR_GUIDES_TYPE = "Tour Guides";
const TOUR_GUIDE_REG_TYPES = ["DOT-registered","No Registration","Locally Registered"];
const ACCOMMODATION_TYPES = ["Hotel","Resort","Apartment Hotel","Mabuhay Accommodation","Homestay"];
function hidesRoomsBeds(obj){
  if(!obj) return false;
  if(obj.classification === "Secondary Enterprises") return obj.type !== FARM_TOURISM_CAMP;
  if(obj.classification === "Primary Enterprises") return !!obj.type && !ACCOMMODATION_TYPES.includes(obj.type);
  return false;
}
function enterpriseNAKeys(obj){
  if(!obj) return [];
  if(obj.type === "Tour Guides") return ["proprietor","rooms","bedCapacityNormal","bedCapacityAdjusted","maleEmployees","femaleEmployees"];
  if(hidesRoomsBeds(obj)) return ["rooms","bedCapacityNormal","bedCapacityAdjusted"];
  return [];
}
function enterpriseHallsNA(obj){
  if(!obj) return false;
  if(obj.classification === "Secondary Enterprises") return obj.type !== FARM_TOURISM_CAMP && obj.type !== RESTAURANT_TYPE;
  if(obj.classification === "Primary Enterprises") return !!obj.type && !ACCOMMODATION_TYPES.includes(obj.type);
  return false;
}
function applyTourGuideAutoFields(obj){
  if(!obj) return obj;
  const keys = enterpriseNAKeys(obj);
  const hallsNA = enterpriseHallsNA(obj);
  if(!keys.length && !hallsNA) return obj;
  const out = {...obj};
  keys.forEach(k => { out[k] = "N/A"; });
  if(hallsNA) out.functionHalls = [];
  if(obj.type === TOUR_GUIDES_TYPE){
    out.petFriendly = "Not Verified"; out.tourlista = NOT_APPLICABLE;
    out.amenities = []; out.amenitiesOthers = ""; out.facilities = []; out.facilitiesOthers = "";
  }
  return out;
}

function EstablishmentForm({initial, onCancel, onSave, existingData, mode, onDirtyChange}){
  // A new enterprise starts with one empty accreditation row so the fields are visible right away.
  const [f, setF] = useState(() => applyTourGuideAutoFields(initial ? {...initial, accredHistory: accredHistoryForForm(initial)} : {...emptyEstablishment, accredHistory: [{type:"", number:"", accredDate:"", validity:"", dotAsOf:""}]}));
  const [dupeWarning, setDupeWarning] = useState(null);
  const [confirmSave, setConfirmSave] = useState(null);
  const initialSnapshotRef = useRef(applyTourGuideAutoFields(initial ? {...initial, accredHistory: accredHistoryForForm(initial)} : emptyEstablishment));

  useEffect(() => {
    if(typeof onDirtyChange !== "function") return;
    const baseline = initialSnapshotRef.current;
    const isDirty = diffEstablishment(baseline, f).length > 0;
    onDirtyChange(isDirty);
  }, [f]);
  
  const set = (k) => (e) => {
    const v = e && e.target ? e.target.value : e;
    setF(prev=>{
      const next = {...prev, [k]: v};
      if(k==="classification"){
        next.type = "";
        // keep only the accreditation levels allowed for the new classification
        const allowed = accredLevelsForClassification(v);
        next.accredHistory = (prev.accredHistory||[]).map(h => allowed.includes(h.type) ? h : {...h, type:""});
      }
      if(k==="status" && v!=="Others") next.statusOthers = "";
      if(prev.type === TOUR_GUIDES_TYPE && next.type !== TOUR_GUIDES_TYPE){
        // leaving Tour Guides: drop the guide-only fields and make TourLISTA / Pet Friendly editable again
        next.registrationType = ""; next.guideType = "";
        if(next.tourlista === NOT_APPLICABLE) next.tourlista = NOT_VERIFIED;
      }
      {
        // fields that were locked as N/A but are applicable again (e.g. switching to Farm Tourism Camp) — clear the N/A so they can be typed
        const stillNA = enterpriseNAKeys(next);
        enterpriseNAKeys(prev).forEach(key=>{ if(!stillNA.includes(key) && next[key]==="N/A") next[key]=""; });
      }
      return applyTourGuideAutoFields(next);
    });
  };

  const addHistoryEntry = () => {
    setF(prev => ({...prev, accredHistory: [{type:"", number:"", accredDate:"", validity:"", dotAsOf:""}, ...(prev.accredHistory||[])]}));
  };
  const sortHistoryAfterTyping = (e) => {
    if(e && e.relatedTarget && e.currentTarget.contains(e.relatedTarget)) return;   // still inside the accreditation area
    setF(prev => ({...prev, accredHistory: accredSortAfterTyping(prev.accredHistory)}));
  };
  const updateHistoryEntry = (idx, key, value) => {
    setF(prev => {
      const next = (prev.accredHistory||[]).slice();
      next[idx] = {...next[idx], [key]: value};
      return {...prev, accredHistory: next};
    });
  };
  const removeHistoryEntry = (idx) => {
    setF(prev => {
      const next = (prev.accredHistory||[]).slice();
      next.splice(idx,1);
      return {...prev, accredHistory: next};
    });
  };
  const toggleAmenity = (name) => {
    setF(prev => {
      const cur = Array.isArray(prev.amenities) ? prev.amenities : [];
      return {...prev, amenities: cur.includes(name) ? cur.filter(a=>a!==name) : [...cur, name]};
    });
  };
  const toggleFacility = (name) => {
    setF(prev => {
      const cur = Array.isArray(prev.facilities) ? prev.facilities : [];
      return {...prev, facilities: cur.includes(name) ? cur.filter(a=>a!==name) : [...cur, name]};
    });
  };
  const addHall = () => {
    setF(prev => ({...prev, functionHalls: [...getHalls(prev), {name: nextHallName(getHalls(prev)), capacity:""}]}));
  };
  const updateHall = (idx, key, value) => {
    setF(prev => {
      const next = getHalls(prev).slice();
      next[idx] = {...next[idx], [key]: value};
      return {...prev, functionHalls: next};
    });
  };
  const removeHall = (idx) => {
    setF(prev => {
      const next = getHalls(prev).slice();
      next.splice(idx,1);
      return {...prev, functionHalls: next};
    });
  };
  // ---- "Also an Attraction": the attraction fields appear only after this is ticked ----
  const setAttrFlag = (on) => setF(prev => ({...prev, isAttraction: on,
    ...((on && !(Array.isArray(prev.attrCodes) && prev.attrCodes.length)) ? {attrCodes:[{category:"", code:"", other:""}]} : {})}));
  const setA = (k) => (e) => { const v = e && e.target ? e.target.value : e; setF(prev => ({...prev, [k]: v})); };
  const attrCodeRows = Array.isArray(f.attrCodes) ? f.attrCodes : [];
  const updateAttrCode = (idx, patch) => setF(prev => ({...prev, attrCodes: (Array.isArray(prev.attrCodes) ? prev.attrCodes : []).map((c,i)=> i===idx ? {...c, ...patch} : c)}));
  const addAttrCode = () => setF(prev => ({...prev, attrCodes: [...(Array.isArray(prev.attrCodes) ? prev.attrCodes : []), {category:"", code:"", other:""}]}));
  const removeAttrCode = (idx) => setF(prev => ({...prev, attrCodes: (Array.isArray(prev.attrCodes) ? prev.attrCodes : []).filter((c,i)=>i!==idx)}));
  const typeOptions = f.classification==="Primary Enterprises" ? PRIMARY_TYPES : f.classification==="Secondary Enterprises" ? SECONDARY_TYPES : [];
  const naKeys = enterpriseNAKeys(f);
  const isNA = (k) => naKeys.includes(k);
  const hallsNA = enterpriseHallsNA(f);
  const hideRoomsBeds = hidesRoomsBeds(f);   // Secondary: rooms / beds only for Farm Tourism Camp; Primary: only accommodation types
  const isTourGuide = f.type === TOUR_GUIDES_TYPE;
  const [showAmenities, setShowAmenities] = useState(false);
  const [showFacilities, setShowFacilities] = useState(false);

  const finalizeSave = (cleanedForm) => {
    cleanedForm = {...cleanedForm, petFriendly: cleanedForm.petFriendly || "Not Verified", petFriendlyChecked: true, dateUpdated: dateToISO(new Date())};   // Date Updated is set automatically on every save
    if(mode === "edit"){
      const changes = diffEstablishment(initialSnapshotRef.current, cleanedForm);
      if(changes.length === 0){
        onSave(cleanedForm);
        return;
      }
      setConfirmSave({ changes, formToSave: cleanedForm });
      return;
    }
    onSave(cleanedForm);
  };

  const submit = () => {
    if(!f.municipality || !f.name || !f.classification || !f.type){
      alert("Please complete municipality, name, classification, and type.");
      return;
    }
    const accredProblem = validateAccredEntries(f.accredHistory, initialSnapshotRef.current.accredHistory);
    if(accredProblem){
      alert(accredProblem);
      return;
    }
    let attrPart = {};
    if(f.isAttraction){
      const ac = cleanEnterpriseAttraction(f);
      if(ac.error){ alert(ac.error); return; }
      attrPart = ac.fields;
    }
    const cleanedForm = applyTourGuideAutoFields({...f, ...attrPart, accredHistory: normalizeAccredHistory(f.accredHistory), functionHalls: normalizeHalls(f.functionHalls)});
    const dupes = findPossibleDuplicates(cleanedForm.name, existingData, cleanedForm.id);
    if(dupes.length){
      setF(cleanedForm);
      setDupeWarning(dupes);
      return;
    }
    finalizeSave(cleanedForm);
  };
  const confirmSaveAnyway = () => {
    setDupeWarning(null);
    finalizeSave({...f, accredHistory: normalizeAccredHistory(f.accredHistory), functionHalls: normalizeHalls(f.functionHalls)});
  };

  if(confirmSave){
    return (<div>
      <div className="warning-box">
        <div style={{fontWeight:700, color:"var(--navy)", fontSize:15, marginBottom:6}}>Confirm Changes</div>
        <div style={{fontSize:13, color:"var(--text)", marginBottom:12}}>
          You are about to update this establishment. Do you want to proceed with saving these changes?
        </div>
        <div style={{background:"#fff", border:"1px solid var(--border)", borderRadius:8, overflow:"hidden"}}>
          {confirmSave.changes.map((c,idx)=>(
            <div className="change-summary-item" key={c.key || idx}>
              <div style={{fontWeight:600, fontSize:13, color:"var(--navy)"}}>{c.label}</div>
              <div style={{fontSize:12, color:"var(--subtext)"}}>{c.from} → {c.to}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="form-actions">
        <button className="btn" onClick={()=>setConfirmSave(null)}>Cancel / Go Back</button>
        <button className="btn btn-primary" onClick={()=>onSave(confirmSave.formToSave)}>Confirm / Save Changes</button>
      </div>
    </div>);
  }

  if(dupeWarning){
    return (<div>
      <div style={{background:"var(--danger-soft)", border:"1px solid var(--danger)", borderRadius:10, padding:16}}>
        <div style={{fontWeight:700, color:"var(--danger)", fontSize:15, marginBottom:6}}>Possible Duplicate Enterprise</div>
        <div style={{fontSize:13, color:"var(--text)", marginBottom:12}}>
          An establishment with the same or similar name already exists. Please check the existing records before saving.
        </div>
        <div style={{background:"#fff", border:"1px solid var(--border)", borderRadius:8, overflow:"hidden"}}>
          {dupeWarning.map(d=>(
            <div key={d.id} style={{padding:"8px 12px", borderTop:"1px solid var(--border)"}}>
              <div style={{fontWeight:600, fontSize:13}}>{d.name}</div>
              <div style={{fontSize:12, color:"var(--subtext)"}}>{d.municipality || "No municipality on record"}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="form-actions">
        <button className="btn" onClick={()=>setDupeWarning(null)}>Cancel / Go Back</button>
        <button className="btn btn-primary" onClick={confirmSaveAnyway}>Continue Saving Anyway</button>
      </div>
    </div>);
  }

  return (<div>
    <div className="form-grid">
      <Field label="Name of Enterprise" required><input type="text" value={f.name} onChange={set("name")} placeholder="e.g. Bayfront Hotel" /></Field>
      <Field label="Municipality" required>
        <select value={f.municipality} onChange={set("municipality")}>
          <option value="">Select municipality</option>
          {MUNICIPALITIES.map(m=><option key={m} value={m}>{m}</option>)}
        </select>
      </Field>
      <Field label="Proprietor / Owner">
        <input type="text" value={f.proprietor} onChange={set("proprietor")} placeholder="Full name of proprietor or owner" disabled={isNA("proprietor")} />
      </Field>
      <Field label="Classification" required>
        <select value={f.classification} onChange={set("classification")}>
          <option value="">Select classification</option>
          {CLASSIFICATIONS.map(c=><option key={c} value={c}>{c}</option>)}
        </select>
      </Field>
      <Field label="Type" required>
        <select value={f.type} onChange={set("type")} disabled={!f.classification}>
          <option value="">{f.classification ? "Select type" : "Select classification first"}</option>
          {typeOptions.map(t=><option key={t} value={t}>{t}</option>)}
        </select>
      </Field>
      {isTourGuide && (
        <Field label="Type of Registration">
          <select value={f.registrationType||""} onChange={set("registrationType")}>
            <option value="">Select type of registration</option>
            {TOUR_GUIDE_REG_TYPES.map(o=><option key={o} value={o}>{o}</option>)}
          </select>
        </Field>
      )}
      {isTourGuide && (
        <Field label="Type of Guide"><input type="text" value={f.guideType||""} onChange={set("guideType")} placeholder="Type of guide (type here)" /></Field>
      )}
      <div style={{gridColumn:"1 / -1"}}>
        <label style={{display:"flex", alignItems:"center", gap:10, padding:"10px 12px", border:"1px solid var(--border, #d6dedb)", borderRadius:10, cursor:"pointer", background: f.isAttraction ? "#E7F3F1" : "transparent", marginBottom:14}}>
          <input type="checkbox" style={{width:18, height:18, flex:"none"}} checked={!!f.isAttraction} onChange={(e)=>setAttrFlag(e.target.checked)} />
          <span>
            <b>Also an Attraction</b>
            <span style={{display:"block", fontSize:11, color:"var(--subtext)"}}>Tick this if the enterprise is also a tourist attraction. It will then appear in the Attractions list too (same record, nothing to retype).</span>
          </span>
        </label>
        {f.isAttraction && (
          <div style={{border:"1px dashed var(--border, #d6dedb)", borderRadius:10, padding:"12px 14px", marginBottom:14}}>
            <div style={{fontSize:12, fontWeight:700, color:"var(--navy)", marginBottom:2}}>Attraction details</div>
            <div style={{fontSize:11, color:"var(--subtext)", marginBottom:10}}>Name, municipality, year, TourLISTA and Date Updated are taken from the enterprise above. Every dropdown starts as "Not Verified".</div>
            <div className="form-grid">
              <Field label="Attraction Status">
                <select value={f.attrSelection||NOT_VERIFIED} onChange={setA("attrSelection")}>
                  {ATTRACTION_SELECTIONS.map(s=><option key={s} value={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="Physical Condition">
                <select value={f.attrPhysicalCondition||NOT_VERIFIED} onChange={setA("attrPhysicalCondition")}>
                  {ATTR_PHYSICAL_OPTIONS.map(s=><option key={s} value={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="Declaration Status">
                <select value={f.attrDeclarationStatus||NOT_VERIFIED} onChange={setA("attrDeclarationStatus")}>
                  {ATTR_DECLARATION_OPTIONS.map(s=><option key={s} value={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="Attraction Operational Status">
                <select value={f.attrOperational||NOT_VERIFIED} onChange={(e)=>{
                  const v = e.target.value;
                  setF(prev=>({...prev, attrOperational: v, attrOperationalYear: (v && v!==NOT_APPLICABLE && v!==NOT_VERIFIED && !prev.attrOperationalYear) ? CURRENT_YEAR_TEXT : prev.attrOperationalYear}));
                }}>
                  {ATTR_OPERATIONAL_OPTIONS.map(o=><option key={o} value={o}>{o}</option>)}
                </select>
              </Field>
              <Field label="Operational Status As of Year">
                <select value={f.attrOperationalYear||""} onChange={setA("attrOperationalYear")}>
                  <option value="">Select year</option>
                  {asOfYearOptions(f.attrOperationalYear).map(y=><option key={y} value={y}>{y}</option>)}
                </select>
              </Field>
              <div style={{gridColumn:"1 / -1"}}>
                <Field label="Attraction Category and Code">
                  <div style={{fontSize:11, color:"var(--subtext)", marginTop:-2, marginBottom:8}}>
                    Optional until verified (leave blank if not yet known). An attraction can have more than one code: click "Add Code". If you choose an "Other" code, type what the attraction is.
                  </div>
                  {attrCodeRows.map((c,idx)=>(
                    <div key={idx} style={{marginBottom:10, paddingBottom:10, borderBottom: idx < attrCodeRows.length-1 ? "1px dashed var(--border, #d6dedb)" : "none"}}>
                      <div style={{display:"grid", gridTemplateColumns:"1fr 1.6fr auto", gap:8, alignItems:"center"}}>
                        <select value={c.category||""} onChange={e=>updateAttrCode(idx, {category:e.target.value, code:"", other:""})}>
                          <option value="">Select category</option>
                          {Object.keys(ATTRACTION_CATEGORIES).map(cat=><option key={cat} value={cat}>{cat}</option>)}
                        </select>
                        <select value={c.code||""} onChange={e=>updateAttrCode(idx, {code:e.target.value, other: isOtherCode(e.target.value) ? c.other : ""})} disabled={!c.category}>
                          <option value="">{c.category ? "Select code" : "Select category first"}</option>
                          {(c.category ? ATTRACTION_CATEGORIES[c.category] : []).map(o=><option key={o.code} value={o.code}>{o.code} — {o.label}</option>)}
                        </select>
                        <button type="button" className="btn-ghost" onClick={()=>removeAttrCode(idx)} title="Remove this code"><Icon d={ICONS.trash} color="#A8442D" /></button>
                      </div>
                      {c.code && (
                        <div style={{fontSize:12, color:"var(--subtext)", marginTop:5}}><b>{c.code}</b> — {attrCodeLabel(c)}</div>
                      )}
                      {isOtherCode(c.code) && (
                        <input type="text" style={{marginTop:6}} value={c.other||""} onChange={e=>updateAttrCode(idx, {other:e.target.value})} placeholder="Please specify: what is this attraction? (e.g. Bamboo organ, Heritage house)" />
                      )}
                    </div>
                  ))}
                  <button type="button" className="btn btn-outline-teal btn-sm" onClick={addAttrCode}><Icon d={ICONS.plus} size={13} color="#1C6B6E" /> Add Code</button>
                </Field>
              </div>
              <Field label="Latitude"><input type="text" value={f.attrLatitude||""} onChange={setA("attrLatitude")} placeholder="e.g. 12.6625" /></Field>
              <Field label="Longitude"><input type="text" value={f.attrLongitude||""} onChange={setA("attrLongitude")} placeholder="e.g. 120.4855" /></Field>
              <div style={{gridColumn:"1 / -1"}}>
                <Field label="Attraction Remarks / Description"><input type="text" value={f.attrRemarks||""} onChange={setA("attrRemarks")} placeholder="Optional description of the attraction" /></Field>
              </div>
            </div>
          </div>
        )}
      </div>
      <Field label="Address"><input type="text" value={f.address} onChange={set("address")} placeholder="Street, Barangay" /></Field>
      <Field label="Contact Number"><input type="text" value={f.contact} onChange={set("contact")} placeholder="09XX-XXX-XXXX" /></Field>
      <Field label="Email Address">
        <input type="email" value={f.email} onChange={set("email")} placeholder="example@email.com" />
      </Field>
      {!hideRoomsBeds && <Field label="Number of Rooms"><input type="text" value={f.rooms} onChange={set("rooms")} placeholder="0" disabled={isNA("rooms")} /></Field>}
      {!hideRoomsBeds && <Field label="Bed Capacity (Normal)"><input type="text" value={f.bedCapacityNormal||""} onChange={set("bedCapacityNormal")} placeholder="0" disabled={isNA("bedCapacityNormal")} /></Field>}
      {!hideRoomsBeds && <Field label="Bed Capacity (Adjusted)"><input type="text" value={f.bedCapacityAdjusted||""} onChange={set("bedCapacityAdjusted")} placeholder="0" disabled={isNA("bedCapacityAdjusted")} /></Field>}
      {!isTourGuide && (
      <Field label="Pet Friendly?">
        <select value={f.petFriendly||"Not Verified"} onChange={set("petFriendly")}>
          {PET_FRIENDLY_OPTIONS.map(o=><option key={o} value={o}>{o}</option>)}
        </select>
      </Field>
      )}
      {!isTourGuide && <Field label="Male Employees"><input type="text" value={f.maleEmployees} onChange={set("maleEmployees")} placeholder="0" disabled={isNA("maleEmployees")} /></Field>}
      {!isTourGuide && <Field label="Female Employees"><input type="text" value={f.femaleEmployees} onChange={set("femaleEmployees")} placeholder="0" disabled={isNA("femaleEmployees")} /></Field>}
      <Field label="Remarks"><input type="text" value={f.remarks} onChange={set("remarks")} placeholder="Optional remarks" /></Field>
      <Field label="Date Updated">
        <input type="text" value={f.dateUpdated ? formatDateDisplay(f.dateUpdated) : ""} placeholder="Set automatically when you save" disabled readOnly />
      </Field>
      <Field label="Year (Established / Registered)"><input type="text" value={f.year} onChange={set("year")} placeholder="e.g. 2021" /></Field>
      <Field label="Status of Enterprise">
        <select value={f.status} onChange={set("status")}>
          {ESTAB_STATUSES.map(s=><option key={s} value={s}>{s}</option>)}
        </select>
      </Field>
      {f.status==="Others" && (
        <Field label="Please specify"><input type="text" value={f.statusOthers} onChange={set("statusOthers")} placeholder="Specify status" /></Field>
      )}
      <Field label="Status As of Year">
        <select value={f.statusYear||""} onChange={set("statusYear")}>
          <option value="">Select year</option>
          {asOfYearOptions(f.statusYear).map(y=><option key={y} value={y}>{y}</option>)}
        </select>
      </Field>
      {!isTourGuide && (
      <Field label="Registered on TourLISTA?">
        <select value={f.tourlista||NOT_VERIFIED} onChange={set("tourlista")}>
          {ESTAB_TOURLISTA_OPTIONS.map(o=><option key={o} value={o}>{o}</option>)}
        </select>
      </Field>
      )}
      {!hallsNA && (
      <div style={{gridColumn:"1 / -1"}}>
        <Field label="Function Hall / Conference Hall Capacity">
          <div style={{fontSize:11, color:"var(--subtext)", marginTop:-2, marginBottom:8}}>
            Click "Add Function Hall" for each hall or conference room (Function Hall 1, Function Hall 2, ...). You may rename a hall. Rows without a capacity are not saved.
          </div>
          <React.Fragment>
          {getHalls(f).map((h,idx)=>(
            <div key={idx} style={{display:"grid", gridTemplateColumns:"1fr 1fr auto", gap:8, marginBottom:8, alignItems:"center"}}>
              <input type="text" value={h.name||""} onChange={e=>updateHall(idx,"name",e.target.value)} placeholder={"Function Hall " + (idx+1)} />
              <input type="text" value={h.capacity||""} onChange={e=>updateHall(idx,"capacity",e.target.value)} placeholder="Capacity (pax)" />
              <button type="button" className="btn-ghost" onClick={()=>removeHall(idx)} title="Remove this hall"><Icon d={ICONS.trash} color="#A8442D" /></button>
            </div>
          ))}
          <button type="button" className="btn btn-outline-teal btn-sm" onClick={addHall}><Icon d={ICONS.plus} size={13} color="#1C6B6E" /> Add Function Hall</button>
          </React.Fragment>
        </Field>
      </div>
      )}
      {!isTourGuide && (<React.Fragment>
      <div style={{gridColumn:"1 / -1"}}>
        <Field label="Amenities">
          <button type="button" className="btn btn-outline-teal btn-sm" style={{marginBottom:10}} onClick={()=>setShowAmenities(v=>!v)}>
            {showAmenities ? "Hide Amenities" : "Show Amenities"}{(f.amenities||[]).length ? " (" + (f.amenities||[]).length + " selected)" : ""}
          </button>
          {showAmenities && (<React.Fragment>
          <div style={{display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(230px, 1fr))", gap:6, marginBottom:10}}>
            {AMENITY_OPTIONS.map(a=>(
              <label key={a} style={{display:"flex", gap:8, alignItems:"center", fontSize:13, cursor:"pointer"}}>
                <input type="checkbox" style={{width:"auto"}} checked={(f.amenities||[]).includes(a)} onChange={()=>toggleAmenity(a)} />{a}
              </label>
            ))}
          </div>
          <input type="text" value={f.amenitiesOthers||""} onChange={set("amenitiesOthers")} placeholder="Other amenities (type here, separate with commas)" />
          </React.Fragment>)}
        </Field>
      </div>
      <div style={{gridColumn:"1 / -1"}}>
        <Field label="Facilities">
          <button type="button" className="btn btn-outline-teal btn-sm" style={{marginBottom:10}} onClick={()=>setShowFacilities(v=>!v)}>
            {showFacilities ? "Hide Facilities" : "Show Facilities"}{(f.facilities||[]).length ? " (" + (f.facilities||[]).length + " selected)" : ""}
          </button>
          {showFacilities && (<React.Fragment>
          <div style={{display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(230px, 1fr))", gap:6, marginBottom:10}}>
            {FACILITY_OPTIONS.map(a=>(
              <label key={a} style={{display:"flex", gap:8, alignItems:"center", fontSize:13, cursor:"pointer"}}>
                <input type="checkbox" style={{width:"auto"}} checked={(f.facilities||[]).includes(a)} onChange={()=>toggleFacility(a)} />{a}
              </label>
            ))}
          </div>
          <input type="text" value={f.facilitiesOthers||""} onChange={set("facilitiesOthers")} placeholder="Other facilities (type here, separate with commas)" />
          </React.Fragment>)}
        </Field>
      </div>
      </React.Fragment>)}
      <div style={{gridColumn:"1 / -1"}}>
        <Field label="Accreditation">
          <div style={{fontSize:11, color:"var(--subtext)", marginTop:-2, marginBottom:8}}>
            Leave blank if the enterprise is not accredited. Add one period for every accreditation. Enter at least one date. DOT List As Of = date of the DOT file where the enterprise first appeared. An accreditation is counted from its Date Accredited (or, if blank, its DOT List As Of date) up to its Valid Until month; with no Valid Until, it is counted only in the year of that date.
          </div>
          <div onBlur={sortHistoryAfterTyping}>
          {(f.accredHistory||[]).map((h, idx)=>(
            <div key={idx} style={{display:"flex", gap:8, alignItems:"flex-start", marginBottom:8, flexWrap:"wrap"}}>
              <div style={{flex:"1 1 130px"}}>
                <div style={{fontSize:11, fontWeight:700, color:"var(--subtext)", marginBottom:4}}>Level of Accreditation</div>
                <select value={h.type} onChange={(e)=>updateHistoryEntry(idx,"type",e.target.value)} disabled={!f.classification}>
                  <option value="">{f.classification ? "Select level" : "Select classification first"}</option>
                  {accredLevelsForClassification(f.classification).map(t=><option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div style={{flex:"1 1 150px"}}>
                <div style={{fontSize:11, fontWeight:700, color:"var(--subtext)", marginBottom:4}}>Accreditation Number</div>
                <input type="text" value={h.number} onChange={(e)=>updateHistoryEntry(idx,"number",e.target.value)} placeholder="e.g. ACC-2026-0001" />
              </div>
              <div style={{flex:"1 1 140px"}}>
                <div style={{fontSize:11, fontWeight:700, color:"var(--subtext)", marginBottom:4}}>Date Accredited</div>
                <input type="date" value={h.accredDate} onChange={(e)=>updateHistoryEntry(idx,"accredDate",e.target.value)} />
              </div>
              <div style={{flex:"1 1 140px"}}>
                <div style={{fontSize:11, fontWeight:700, color:"var(--subtext)", marginBottom:4}}>Valid Until</div>
                <input type="date" value={h.validity} onChange={(e)=>updateHistoryEntry(idx,"validity",e.target.value)} />
              </div>
              <AsOfDatesField h={h} idx={idx} update={updateHistoryEntry} />
              <button type="button" className="btn-ghost" style={{marginTop:18}} onMouseDown={(e)=>e.preventDefault()} onClick={()=>removeHistoryEntry(idx)} title="Remove this period">
                <Icon d={ICONS.trash} color="#A8442D" />
              </button>
            </div>
          ))}
          </div>
          <button type="button" className="btn btn-outline-teal" onMouseDown={(e)=>e.preventDefault()} onClick={addHistoryEntry}>
            <Icon d={ICONS.plus} size={13} color="#1C6B6E" /> Add Accreditation Period
          </button>
        </Field>
      </div>
    </div>
    <div className="form-actions">
      <button className="btn" onClick={onCancel}>Cancel</button>
      <button className="btn btn-primary" onClick={submit}>{mode==="edit" ? "Save Changes" : "Save Enterprise"}</button>
    </div>
  </div>);
}

// ======================================================================
// PRINTABLE INSPECTION FORM (same fields as the Add / Edit Enterprise form)
// item = an enterprise record (prints it filled in) or null (prints a blank form)
// ======================================================================
function buildEstablishmentFormHTML(item){
  const d = item || {};
  const esc = v => String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const box = on => '<span class="cb">' + (on ? "X" : "&nbsp;") + '</span>';
  const check = (label, on) => '<span class="opt">' + box(on) + esc(label) + '</span>';
  const fld = (label, value, grow) => '<div class="f" style="flex:' + (grow||1) + '"><div class="fl">' + esc(label) + '</div><div class="fv">' + (value ? esc(value) : "&nbsp;") + '</div></div>';
  const row = (...cells) => '<div class="row">' + cells.join("") + '</div>';
  const sec = t => '<div class="sec">' + esc(t) + '</div>';
  const listChecks = (opts, chosen) => '<div class="grid3">' + opts.map(o => check(o, (chosen||[]).includes(o))).join("") + '</div>';

  const types = (list) => '<div class="grid3">' + list.map(t => check(t, d.type===t)).join("") + '</div>';
  const emp = (Number(d.maleEmployees)||0) + (Number(d.femaleEmployees)||0);
  const totalEmp = (d.maleEmployees==null && d.femaleEmployees==null) ? "" : (String(d.maleEmployees||"")==="N/A" ? "N/A" : (d.maleEmployees||d.femaleEmployees ? emp : ""));
  const statusOn = s => d.status === s;

  // Function halls: always at least 4 lines
  const halls = getHalls(d).slice();
  while(halls.length < 4) halls.push({name:"", capacity:""});
  const hallRows = halls.map((h,i) => '<tr><td>' + esc(h.name || ("Function Hall " + (i+1))) + '</td><td>' + esc(h.capacity) + '</td></tr>').join("");

  // Accreditation: always at least 3 lines
  const hist = (item ? sortAccredHistoryDesc(getAccredHistory(d)) : []).slice();
  while(hist.length < 3) hist.push({type:"", number:"", accredDate:"", validity:"", dotAsOf:""});
  const histRows = hist.map(h => '<tr><td>' + esc(h.type) + '</td><td>' + esc(h.number) + '</td><td>' + esc(h.accredDate ? formatDateDisplay(h.accredDate) : "") + '</td><td>' + esc(h.validity ? formatDateDisplay(h.validity) : "") + '</td><td>' + esc(accredAsOfText(h)).replace(/\n/g, "<br>") + '</td></tr>').join("");

  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Enterprise Inspection Form${d.name ? " - " + esc(d.name) : ""}</title>
<style>
  @page { size: A4 portrait; margin: 10mm; }
  *{ box-sizing:border-box; }
  body{ font-family: Arial, Helvetica, sans-serif; font-size: 9.5pt; color:#000; margin:0; }
  .hd{ display:flex; align-items:center; justify-content:center; gap:12px; text-align:center; line-height:1.3; margin-bottom:6px; }
  .hd .ht{ flex:1; } .hd .lg{ width:64px; height:64px; object-fit:contain; flex:none; }
  .hd .t1{ font-size:9pt; } .hd .t2{ font-size:13pt; font-weight:700; margin-top:2px; }
  .sec{ background:#e5e7eb; border:1px solid #000; font-weight:700; padding:2px 6px; margin:8px 0 4px; font-size:9.5pt; text-transform:uppercase; }
  .row{ display:flex; gap:10px; margin-bottom:3px; }
  .f{ min-width:0; } .fl{ font-size:7.5pt; color:#333; } .fv{ border-bottom:1px solid #000; min-height:17px; padding:1px 2px; font-weight:600; }
  .grid3{ display:grid; grid-template-columns:repeat(3, 1fr); gap:2px 8px; margin:2px 0 4px; }
  .grid2{ display:grid; grid-template-columns:repeat(2, 1fr); gap:2px 8px; }
  .opt{ display:flex; gap:5px; align-items:flex-start; font-size:8.5pt; }
  .cb{ flex:none; display:inline-block; width:11px; height:11px; border:1px solid #000; text-align:center; line-height:10px; font-size:9pt; font-weight:700; margin-top:1px; }
  .inl{ display:flex; gap:14px; align-items:center; flex-wrap:wrap; margin:2px 0 4px; }
  .lbl{ font-size:8.5pt; font-weight:700; margin-top:3px; }
  table{ width:100%; border-collapse:collapse; margin:2px 0 4px; }
  th, td{ border:1px solid #000; padding:2px 4px; font-size:8.5pt; height:19px; text-align:left; }
  th{ background:#f3f4f6; }
  .lines div{ border-bottom:1px solid #000; height:20px; }
  .sig{ display:flex; gap:24px; margin-top:22px; }
  .sig div{ flex:1; text-align:center; font-size:8.5pt; } .sig .ln{ border-top:1px solid #000; margin-top:26px; padding-top:2px; }
  .sec, .row, table, .sig, .opt{ break-inside: avoid; }
</style></head><body>
<div class="hd">
  <img class="lg" src="${esc(PRINT_LOGOS.left || new URL(PGO_LOGO_URI, location.href).href)}" onerror="this.style.visibility='hidden'" />
  <div class="ht">
    <div class="t1">Province of Occidental Mindoro &mdash; Provincial Tourism, Culture and Arts Division</div>
    <div class="t2">TOURISM ENTERPRISE INSPECTION FORM</div>
  </div>
  <img class="lg" src="${esc(PRINT_LOGOS.right || new URL(PRINT_LOGO_RIGHT_URI, location.href).href)}" onerror="this.style.visibility='hidden'" />
</div>

${sec("A. Enterprise Information")}
${row(fld("Name of Enterprise", d.name, 2), fld("Municipality", d.municipality, 1))}
${row(fld("Proprietor / Owner", d.proprietor, 2), fld("Contact Number", d.contact, 1))}
${row(fld("Address (Street, Barangay)", d.address, 2), fld("Email Address", d.email, 1))}
<div class="lbl">Municipality</div>
<div class="inl">${MUNICIPALITIES.map(m => check(m, d.municipality===m)).join("")}</div>
<div class="lbl">Classification</div>
<div class="inl">${CLASSIFICATIONS.map(c => check(c, d.classification===c)).join("")}</div>
<div class="lbl">Type &mdash; Primary Enterprises</div>
${types(PRIMARY_TYPES)}
<div class="lbl">Type &mdash; Secondary Enterprises</div>
${types(SECONDARY_TYPES)}

${sec("B. Capacity, Employees and Status")}
${row(fld("Number of Rooms", d.rooms), fld("Bed Capacity (Normal)", d.bedCapacityNormal), fld("Bed Capacity (Adjusted)", d.bedCapacityAdjusted))}
${row(fld("Male Employees", d.maleEmployees), fld("Female Employees", d.femaleEmployees), fld("Total Employees", item ? totalEmp : ""))}
${row(fld("Year (Established / Registered)", d.year), fld("Date Updated", d.dateUpdated ? formatDateDisplay(d.dateUpdated) : ""), fld("Date of Inspection", ""))}
<div class="inl"><b style="font-size:8.5pt">Pet Friendly?</b> ${check("Yes", item && d.petFriendly==="Yes")} ${check("No", item && d.petFriendly==="No")} ${check("Not Verified", item && d.petFriendly!=="Yes" && d.petFriendly!=="No")}
  &nbsp;&nbsp;<b style="font-size:8.5pt">Registered on TourLISTA?</b> ${check("Yes", item && d.tourlista==="Yes")} ${check("No", item && d.tourlista!=="Yes" && d.tourlista!=="Not Applicable")} ${check("Not Applicable", item && d.tourlista==="Not Applicable")}</div>
<div class="inl"><b style="font-size:8.5pt">Status of Enterprise</b> ${check("Operational", statusOn("Operational"))} ${check("Not Operational", statusOn("Not Operational"))} ${check("Others: " + (d.status==="Others" ? (d.statusOthers||"") : "__________________"), statusOn("Others"))} &nbsp;&nbsp;<b style="font-size:8.5pt">As of Year:</b> ${d.statusYear ? d.statusYear : "________"}</div>

${sec("C. Function Hall / Conference Hall Capacity")}
<table><thead><tr><th>Function / Conference Hall</th><th style="width:30%">Capacity (pax)</th></tr></thead><tbody>${hallRows}</tbody></table>

${sec("D. Facilities")}
${listChecks(FACILITY_OPTIONS, d.facilities)}
${row(fld("Other facilities", d.facilitiesOthers))}

${sec("E. Amenities")}
${listChecks(AMENITY_OPTIONS, d.amenities)}
${row(fld("Other amenities", d.amenitiesOthers))}

${sec("F. Accreditation")}
<table><thead><tr><th>Level of Accreditation</th><th>Accreditation Number</th><th>Date Accredited</th><th>Valid Until</th><th>DOT List As Of</th></tr></thead><tbody>${histRows}</tbody></table>

${sec("G. Remarks / Inspection Findings")}
${d.remarks ? '<div class="fv" style="min-height:0;margin-bottom:2px">Remarks on file: ' + esc(d.remarks) + '</div>' : ""}
<div class="lines"><div></div><div></div><div></div><div></div></div>

<div class="sig">
  <div><div class="ln">Inspected by (Name and Signature)</div></div>
  <div><div class="ln">Enterprise Representative (Name and Signature)</div></div>
  <div><div class="ln">Date of Inspection</div></div>
</div>
</body></html>`;
  return html;
}

function printEstablishmentForm(item){
  const w = window.open("", "_blank");
  if(!w){ alert("The form could not open. Please allow pop-ups for this page and try again."); return; }
  w.document.open(); w.document.write(buildEstablishmentFormHTML(item || null)); w.document.close();
  w.focus();
  setTimeout(() => { try{ w.print(); }catch(e){} }, 400);
}

function EstablishmentViewInfo({item, onEdit, onClose, isAdmin}){
  if(!item) return null;
  return (<div>
    <div className="view-readonly-banner"><Icon d={ICONS.eye} size={14} color="#1C6B6E" /> Read-only view — no changes can be made here. Use Edit to modify this record.</div>
    <div className="view-grid">
      <ViewField label="Name of Enterprise" value={item.name} />
      <ViewField label="Municipality" value={item.municipality} />
      <ViewField label="Proprietor / Owner" value={item.proprietor} />
      <ViewField label="Classification" value={item.classification} />
      <ViewField label="Type" value={item.type} />
      <ViewField label="Address" value={item.address} />
      <ViewField label="Contact Number" value={item.contact} />
      <ViewField label="Email Address" value={item.email} />
      {!hidesRoomsBeds(item) && <ViewField label="Number of Rooms" value={item.rooms} />}
      {!hidesRoomsBeds(item) && <ViewField label="Bed Capacity (Normal)" value={item.bedCapacityNormal} />}
      {!hidesRoomsBeds(item) && <ViewField label="Bed Capacity (Adjusted)" value={item.bedCapacityAdjusted} />}
      {item.type === TOUR_GUIDES_TYPE && <ViewField label="Type of Registration" value={item.registrationType || "—"} />}
      {item.type === TOUR_GUIDES_TYPE && <ViewField label="Type of Guide" value={item.guideType || "—"} />}
      {item.type !== TOUR_GUIDES_TYPE && <ViewField label="Pet Friendly?" value={item.petFriendly||"Not Verified"} />}
      {item.type !== TOUR_GUIDES_TYPE && <React.Fragment>
      <ViewField label="Amenities" value={(Array.isArray(item.amenities) && item.amenities.length) ? item.amenities.join(", ") : "—"} />
      <ViewField label="Other Amenities" value={item.amenitiesOthers || "—"} />
      <ViewField label="Facilities" value={(Array.isArray(item.facilities) && item.facilities.length) ? item.facilities.join(", ") : "—"} />
      <ViewField label="Other Facilities" value={item.facilitiesOthers || "—"} />
      </React.Fragment>}
      <ViewField label="Date Updated" value={item.dateUpdated ? formatDateDisplay(item.dateUpdated) : "—"} />
      {!enterpriseHallsNA(item) && <ViewField label="Function Hall / Conference Hall Capacity" value={hallsToText(getHalls(item)) || "—"} />}
      {item.type !== TOUR_GUIDES_TYPE && <ViewField label="Male Employees" value={item.maleEmployees} />}
      {item.type !== TOUR_GUIDES_TYPE && <ViewField label="Female Employees" value={item.femaleEmployees} />}
      {item.type !== TOUR_GUIDES_TYPE && <ViewField label="Total Employees" value={totalEmployees(item)} />}
      <ViewField label="Remarks" value={item.remarks} />
      <ViewField label="Year Established / Registered" value={item.year} />
      <ViewField label="Status of Enterprise" value={item.status==="Others" && item.statusOthers ? item.statusOthers : item.status} />
      <ViewField label="Status As of Year" value={item.statusYear} />
      {item.type !== TOUR_GUIDES_TYPE && <ViewField label="Registered on TourLISTA?" value={item.tourlista||NOT_VERIFIED} />}
      <ViewField label="Also an Attraction?" value={item.isAttraction ? "Yes" : "No"} />
      {item.isAttraction && <React.Fragment>
        <ViewField label="Attraction Status" value={item.attrSelection||NOT_VERIFIED} />
        <ViewField label="Attraction Physical Condition" value={item.attrPhysicalCondition||NOT_VERIFIED} />
        <ViewField label="Attraction Declaration Status" value={item.attrDeclarationStatus||NOT_VERIFIED} />
        <ViewField label="Attraction Operational Status" value={(item.attrOperational||NOT_VERIFIED) + ((item.attrOperationalYear && item.attrOperational && item.attrOperational!==NOT_APPLICABLE && item.attrOperational!==NOT_VERIFIED) ? " (as of " + item.attrOperationalYear + ")" : "")} />
        <ViewField label="Attraction Category and Code" value={attrCodesText(item.attrCodes) || "—"} />
        <ViewField label="Attraction Latitude" value={item.attrLatitude || "—"} />
        <ViewField label="Attraction Longitude" value={item.attrLongitude || "—"} />
        <ViewField label="Attraction Remarks / Description" value={item.attrRemarks || "—"} />
      </React.Fragment>}
    </div>

    <div style={{marginTop:14}}>
      <div className="view-field-label" style={{marginBottom:6}}>Accreditation</div>
      <div style={{display:"flex", alignItems:"center", gap:8, flexWrap:"wrap", marginBottom:8}}>
        <Pill tone={accredStatusTone(getAccredState(item)==="Accredited" ? "Valid" : getAccredState(item))}>{getAccredState(item)}</Pill>
        {latestAccredEntry(item) && latestAccredEntry(item).validity && (
          <span style={{fontSize:12, color:"var(--subtext)"}}>
            {getAccredState(item)==="Expired" ? "Expired on " : "Valid until "}{formatDateDisplay(latestAccredEntry(item).validity)}
          </span>
        )}
      </div>
      <AccredHistoryTable list={getAccredHistory(item)} />
    </div>

    <div className="form-actions">
      <button className="btn" onClick={onClose}>Close</button>
      <button className="btn btn-outline-teal" onClick={()=>printEstablishmentForm(item)}><PrintIcon /> Print Inspection Form</button>
      {isAdmin && (
        <button className="btn btn-primary" onClick={onEdit}><Icon d={ICONS.edit} size={13} color="#fff" /> Edit This Enterprise</button>
      )}
    </div>
  </div>);
}


const ESTAB_COLS = [
  {key:"name", label:"Enterprise", fixed:true, render:(d)=>(<td><div style={{fontWeight:600}}>{d.name}</div><div className="cell-sub">{d.address}</div></td>)},
  {key:"municipality", label:"Municipality", render:(d)=>(<td>{d.municipality}</td>)},
  {key:"rooms", label:"Rooms", render:(d)=>(<td>{d.rooms}</td>)},
  {key:"bedN", label:"Bed Cap. (Normal)", render:(d)=>(<td>{d.bedCapacityNormal}</td>)},
  {key:"bedA", label:"Bed Cap. (Adjusted)", render:(d)=>(<td>{d.bedCapacityAdjusted}</td>)},
  {key:"halls", label:"Function / Conference Halls", render:(d)=>(<td>{getHalls(d).map((h,i)=><div key={i} className="cell-sub">{h.name}: {h.capacity}</div>)}</td>)},
  {key:"male", label:"Male", render:(d)=>(<td>{d.maleEmployees}</td>)},
  {key:"female", label:"Female", render:(d)=>(<td>{d.femaleEmployees}</td>)},
  {key:"totalEmp", label:"Total Employees", render:(d)=>(<td>{totalEmployees(d)}</td>)},
  {key:"type", label:"Type", render:(d)=>(<td>{d.type}</td>)},
  {key:"isAttraction", label:"Attraction", render:(d)=>(<td>{d.isAttraction ? <Pill tone="teal">Also an Attraction</Pill> : <span className="cell-sub">—</span>}</td>)},
  {key:"regType", label:"Type of Registration", render:(d)=>(<td>{d.registrationType}</td>)},
  {key:"guideType", label:"Type of Guide", render:(d)=>(<td>{d.guideType}</td>)},
  {key:"tourlista", label:"TourLISTA", render:(d)=>(<td><Pill tone={d.tourlista==="Yes"?"teal":((d.tourlista===NOT_APPLICABLE||!d.tourlista||d.tourlista===NOT_VERIFIED)?"grey":"gold")}>{d.tourlista==="Yes"?"Yes":(d.tourlista==="No"?"No":(d.tourlista===NOT_APPLICABLE?NOT_APPLICABLE:NOT_VERIFIED))}</Pill></td>)},
  {key:"pet", label:"Pet Friendly", render:(d)=>(<td><Pill tone={d.petFriendly==="Yes"?"teal":(d.petFriendly==="No"?"gold":"grey")}>{d.petFriendly==="Yes"?"Yes":(d.petFriendly==="No"?"No":"Not Verified")}</Pill></td>)},
  {key:"status", label:"Status", render:(d)=>(<td><Pill tone={d.status==="Operational"?"teal":d.status==="Not Operational"?"danger":"gold"}>{d.status==="Others" && d.statusOthers ? d.statusOthers : d.status}</Pill>{d.statusYear && <div className="cell-sub">as of {d.statusYear}</div>}</td>)},
];
const ESTAB_FILTER_FIELDS = [
  {key:"name", label:"Enterprise", type:"search", placeholder:"Search by name"},
  {key:"municipality", label:"Municipality"},
  {key:"classification", label:"Classification"},
  {key:"type", label:"Type"},
  {key:"isAttraction", label:"Also an Attraction"},
  {key:"status", label:"Status"},
  {key:"statusYear", label:"Status As of Year"},
  {key:"tourlista", label:"TourLISTA"},
  {key:"petFriendly", label:"Pet Friendly"},
  {key:"registrationType", label:"Type of Registration"},
  {key:"amenities", label:"Amenities (has all)"},
  {key:"facilities", label:"Facilities (has all)"},
  {key:"year", label:"Year"},
];

function EstablishmentsSection({data, setData, isAdmin}){
  const [view, setView] = useState("dashboard");
  const [filters, setFilters] = useState({});
  const [modal, setModal] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [printing, setPrinting] = useState(false);
  const [formDirty, setFormDirty] = useState(false);
  const [showLeaveWarning, setShowLeaveWarning] = useState(false);
  const fv = useHiddenFields("inv_hidden_enterprises");
  const toggleField = (group, key) => {
    if(group==="filters" && !fv.hidden.filters.includes(key)) setFilters(prev => { const n = {...prev}; delete n[key]; return n; });   // a hidden filter no longer filters
    fv.toggle(group, key);
  };
  const resetFields = () => fv.reset();

  const options = useMemo(()=>({
    municipality: MUNICIPALITIES,
    // The Type list follows the chosen Classification (Primary shows only the primary types, Secondary only the secondary types).
    type: (()=>{
      const cl = filterSel(filters.classification);
      if(!cl.length) return [...new Set(data.map(d=>d.type))].sort();
      const pool = [
        ...(cl.includes("Primary Enterprises") ? PRIMARY_TYPES : []),
        ...(cl.includes("Secondary Enterprises") ? SECONDARY_TYPES : []),
        ...data.filter(d=>cl.includes(d.classification)).map(d=>d.type),
      ];
      return [...new Set(pool.filter(Boolean))].sort();
    })(),
    classification: CLASSIFICATIONS,
    isAttraction: ["Yes","No"],
    tourlista: ESTAB_TOURLISTA_OPTIONS,
    petFriendly: PET_FRIENDLY_OPTIONS,
    registrationType: TOUR_GUIDE_REG_TYPES,
    amenities: AMENITY_OPTIONS,
    facilities: FACILITY_OPTIONS,
    status: ESTAB_STATUSES,
    statusYear: [...new Set(data.map(d=>d.statusYear).filter(Boolean))].sort().reverse(),
    year: [...new Set(data.map(d=>d.year).filter(Boolean))].sort().reverse(),
  }), [data, filters.classification]);

  // When the Classification changes, drop any chosen Type that no longer belongs to it.
  useEffect(()=>{
    const chosen = filterSel(filters.type);
    if(!chosen.length) return;
    const kept = chosen.filter(t => options.type.includes(t));
    if(kept.length !== chosen.length) setFilters(prev => ({...prev, type: kept}));
  }, [filters.classification]);

  const filtered = useMemo(()=>data.filter(d=>{
    if(filters.name && !d.name.toLowerCase().includes(filters.name.toLowerCase())) return false;
    if(!matchSel(filters.municipality, d.municipality)) return false;
    if(!matchSel(filters.classification, d.classification)) return false;
    if(!matchSel(filters.type, d.type)) return false;
    if(!matchSel(filters.isAttraction, d.isAttraction ? "Yes" : "No")) return false;
    if(!matchSel(filters.status, d.status)) return false;
    if(!matchSel(filters.statusYear, d.statusYear||"")) return false;
    if(!matchSel(filters.tourlista, d.tourlista||"No")) return false;
    if(!matchSel(filters.petFriendly, d.petFriendly||"Not Verified")) return false;
    if(!matchSel(filters.registrationType, d.registrationType||"")) return false;
    const wantAm = filterSel(filters.amenities);   // an enterprise must have ALL the ticked amenities
    if(wantAm.length && !wantAm.every(a => (d.amenities||[]).includes(a))) return false;
    const wantFac = filterSel(filters.facilities);   // an enterprise must have ALL the ticked facilities
    if(wantFac.length && !wantFac.every(a => (d.facilities||[]).includes(a))) return false;
    if(!matchSel(filters.year, d.year)) return false;
    return true;
  }).sort((a,b)=>(a.municipality+a.name).localeCompare(b.municipality+b.name)), [data, filters]);

  const byMunicipality = useMemo(()=>{
    const m = {}; data.forEach(d=>{ m[d.municipality]=(m[d.municipality]||0)+1; });
    return Object.entries(m).map(([name,count])=>({name,count})).sort((a,b)=>b.count-a.count);
  }, [data]);
  const byClassification = useMemo(()=>{
    const m = {}; data.forEach(d=>{ m[d.classification]=(m[d.classification]||0)+1; });
    return Object.entries(m).map(([name,value])=>({name,value}));
  }, [data]);
  const byType = useMemo(()=>{
    const m = {}; data.forEach(d=>{ m[d.type]=(m[d.type]||0)+1; });
    return Object.entries(m).map(([name,count])=>({name,count})).sort((a,b)=>b.count-a.count);
  }, [data]);

  const save = (f) => {
    if(modal.mode==="edit"){
      setData(prev=>prev.map(d=> d.id===modal.item.id ? {...f, id:d.id} : d));
    } else {
      setData(prev=>[...prev, {...f, id:"E-"+Date.now()}]);
    }
    setFormDirty(false);
    setModal(null);
  };

  const handleDelete = () => {
    setData(prev => prev.filter(d => d.id !== toDelete.id));
    setToDelete(null);
  };

  // Guarded close: if the edit/add form has unsaved changes, ask before discarding.
  const requestCloseModal = () => {
    if(modal && modal.mode !== "view" && formDirty){
      setShowLeaveWarning(true);
    } else {
      setModal(null);
      setFormDirty(false);
    }
  };
  const stayEditing = () => setShowLeaveWarning(false);
  const discardAndClose = () => {
    setShowLeaveWarning(false);
    setFormDirty(false);
    setModal(null);
  };

  return (<div>
    <div className="toolbar-row">
      <div className="view-toggle">
        <button className={view==="dashboard"?"active":""} onClick={()=>setView("dashboard")}>Dashboard</button>
        <button className={view==="records"?"active":""} onClick={()=>setView("records")}>Records</button>
      </div>
      <div style={{display:"flex", gap:8, flexWrap:"wrap", alignItems:"center"}}>
        {view==="records" && (
          <FieldVisibilityMenu columns={ESTAB_COLS} filterFields={ESTAB_FILTER_FIELDS} hidden={fv.hidden} onToggle={toggleField} onReset={resetFields} />
        )}
        {view==="records" && (
          <button className="btn btn-outline-teal btn-sm" onClick={()=>{ if(!filtered.length){ alert("No records to print for this selection."); return; } setPrinting(true); }}>
            <PrintIcon /> Print Report
          </button>
        )}
        <button className="btn btn-outline-teal btn-sm" onClick={()=>printEstablishmentForm(null)} title="Print an empty inspection form (same fields as the Add Enterprise form)">
          <PrintIcon /> Blank Inspection Form
        </button>
        {isAdmin && (
          <button className="btn btn-primary" onClick={()=>{ setFormDirty(false); setModal({mode:"add"}); }}><Icon d={ICONS.plus} size={15} color="#fff" /> Add Enterprise</button>
        )}
      </div>
    </div>

    {view==="dashboard" ? (
      <div>
        <div className="stat-cards">
          <StatCard label="Total Enterprises" value={data.length} />
          <StatCard label="Operational" value={data.filter(d=>d.status==="Operational").length} />
          <StatCard label="Not Operational / Others" value={data.filter(d=>d.status!=="Operational").length} />
          <StatCard label="Also Attractions" value={data.filter(d=>d.isAttraction).length} />
          <StatCard label="On TourLISTA" value={data.filter(d=>d.tourlista==="Yes").length} />
          <StatCard label="Total Employees" value={data.reduce((sum,d)=>sum+totalEmployees(d),0)} />
          <StatCard label="Total Employees (TourLISTA-Registered)" value={data.filter(d=>d.tourlista==="Yes").reduce((sum,d)=>sum+totalEmployees(d),0)} />
          <StatCard label="Municipalities Covered" value={new Set(data.map(d=>d.municipality)).size} />
        </div>
        <div className="charts-grid">
          <div className="panel">
            <div className="panel-title">Per Municipality</div>
            <BarList data={byMunicipality} color="#1C6B6E" />
          </div>
          <div className="panel">
            <div className="panel-title">Per Classification</div>
            <Donut data={byClassification} total={data.length} />
          </div>
          <div className="panel span-2">
            <div className="panel-title">Per Type</div>
            <BarList data={byType} color="#C08A2E" />
          </div>
        </div>
      </div>
    ) : (
      <div>
        <FilterBar filters={filters} setFilters={setFilters} options={options} fields={ESTAB_FILTER_FIELDS.filter(fl=>!fv.hidden.filters.includes(fl.key))} />
        <div className="records-count" style={{margin:"0 2px 10px", fontSize:14, color:"#0E3B3C"}}>
          Showing <strong>{filtered.length}</strong> enterprise{filtered.length===1?"":"s"}
          {filtered.length !== data.length && <span style={{opacity:.7}}> out of {data.length} total</span>}
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr>{ESTAB_COLS.filter(c=>!fv.hidden.cols.includes(c.key)).map(c=><th key={c.key}>{c.label}</th>)}<th>Actions</th></tr></thead>
            <tbody>
              {filtered.map((d,i)=>{
                return (
                <tr key={d.id} className={i%2?"odd":""}>
                  {ESTAB_COLS.filter(c=>!fv.hidden.cols.includes(c.key)).map(c=><React.Fragment key={c.key}>{c.render(d)}</React.Fragment>)}
                  <td>
                    <div className="actions-cell">
                      <button className="btn btn-outline-teal btn-sm" onClick={()=>{ setFormDirty(false); setModal({mode:"view", item:d}); }}>
                        <Icon d={ICONS.eye} size={13} color="#1C6B6E" /> View Info
                      </button>
                      {isAdmin && (
                        <>
                          <button className="btn btn-primary btn-sm" onClick={()=>{ setFormDirty(false); setModal({mode:"edit", item:d}); }}>
                            <Icon d={ICONS.edit} size={13} color="#fff" /> Edit
                          </button>
                          <button className="btn-ghost" onClick={()=>setToDelete(d)} title="Delete"><Icon d={ICONS.trash} color="#A8442D" /></button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
                );
              })}
              {filtered.length===0 && <tr><td colSpan={ESTAB_COLS.length - fv.hidden.cols.filter(k=>ESTAB_COLS.some(c=>c.key===k && !c.fixed)).length + 1} className="empty-row">No establishments match these filters.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    )}

    {modal && modal.mode==="view" && (
      <Modal title="Enterprise Information" onClose={()=>setModal(null)}>
        <EstablishmentViewInfo
          item={modal.item}
          onClose={()=>setModal(null)}
          onEdit={()=>{ setFormDirty(false); setModal({mode:"edit", item:modal.item}); }}
          isAdmin={isAdmin}
        />
      </Modal>
    )}
    {modal && isAdmin && (modal.mode==="edit" || modal.mode==="add") && (
      <Modal title={modal.mode==="edit" ? "Edit Enterprise" : "Add Enterprise"} onClose={requestCloseModal}>
        <EstablishmentForm
          key={modal.mode + (modal.item ? modal.item.id : "new")}
          mode={modal.mode}
          initial={modal.item}
          onCancel={requestCloseModal}
          onSave={save}
          onDirtyChange={setFormDirty}
          existingData={data}
        />
      </Modal>
    )}
    {printing && <RecordsPrintReport {...buildEnterprisesPrint(filtered, filters)} onDone={()=>setPrinting(false)} />}
    {showLeaveWarning && (
      <WarningDialog
        text="You have unsaved changes. Are you sure you want to leave without saving?"
        onStay={stayEditing}
        onDiscard={discardAndClose}
      />
    )}
    {toDelete && (
      <ConfirmDialog text={'Delete "'+toDelete.name+'"? This cannot be undone.'} onCancel={()=>setToDelete(null)} onConfirm={handleDelete} />
    )}
  </div>);
}


// ======================================================================
// SECTION 13 of 22: js/attractions.jsx
// ======================================================================
/**
 * ATTRACTIONS SCREEN: the tourist attractions list and its add/edit form.
 */

const emptyAttraction = {
  municipality: "", name: "", yearEstablished: "", selection: NOT_VERIFIED,
  physicalCondition: NOT_VERIFIED, declarationStatus: NOT_VERIFIED, category: "", code: "", codes: [{category:"", code:"", other:""}],
  remarks: "", latitude: "", longitude: "", tourlista: NOT_VERIFIED, operational: NOT_VERIFIED, operationalYear: "", dateUpdated: "",
  // enterprise fields (no accreditation); for an attraction that is also an enterprise these are saved in the enterprise record
  proprietor: "", classification: "", type: "", registrationType: "", guideType: "", address: "", contact: "", email: "",
  rooms: "", bedCapacityNormal: "", bedCapacityAdjusted: "", petFriendly: NOT_VERIFIED, maleEmployees: "", femaleEmployees: "",
  estabRemarks: "", status: "", statusOthers: "", statusYear: "", functionHalls: [], amenities: [], amenitiesOthers: "", facilities: [], facilitiesOthers: ""
};

// ENTERPRISE DETAILS inside the Attraction form (same fields as the Enterprise form, except accreditation)
function EnterpriseDetailFields({f, setF}){
  const [showAmenities, setShowAmenities] = useState(false);
  const [showFacilities, setShowFacilities] = useState(false);
  const setE = (k) => (e) => {
    const v = e && e.target ? e.target.value : e;
    setF(prev => {
      const next = {...prev, [k]: v};
      if(k==="classification") next.type = "";
      if(k==="status" && v!=="Others") next.statusOthers = "";
      if(prev.type === TOUR_GUIDES_TYPE && next.type !== TOUR_GUIDES_TYPE){
        next.registrationType = ""; next.guideType = "";
        if(next.tourlista === NOT_APPLICABLE) next.tourlista = NOT_VERIFIED;
      }
      const stillNA = enterpriseNAKeys(next);
      enterpriseNAKeys(prev).forEach(key => { if(!stillNA.includes(key) && next[key]==="N/A") next[key] = ""; });
      return applyTourGuideAutoFields(next);
    });
  };
  const toggleIn = (key, name) => setF(prev => {
    const cur = Array.isArray(prev[key]) ? prev[key] : [];
    return {...prev, [key]: cur.includes(name) ? cur.filter(a=>a!==name) : [...cur, name]};
  });
  const halls = getHalls(f);
  const addHall = () => setF(prev => ({...prev, functionHalls: [...getHalls(prev), {name: nextHallName(getHalls(prev)), capacity:""}]}));
  const updateHall = (idx, key, value) => setF(prev => { const n = getHalls(prev).slice(); n[idx] = {...n[idx], [key]: value}; return {...prev, functionHalls: n}; });
  const removeHall = (idx) => setF(prev => { const n = getHalls(prev).slice(); n.splice(idx,1); return {...prev, functionHalls: n}; });
  const typeOptions = f.classification==="Primary Enterprises" ? PRIMARY_TYPES : f.classification==="Secondary Enterprises" ? SECONDARY_TYPES : [];
  const naKeys = enterpriseNAKeys(f);
  const isNA = (k) => naKeys.includes(k);
  const hallsNA = enterpriseHallsNA(f);
  const hideRoomsBeds = hidesRoomsBeds(f);
  const isTourGuide = f.type === TOUR_GUIDES_TYPE;
  return (<div className="form-grid">
    <Field label="Proprietor / Owner"><input type="text" value={f.proprietor||""} onChange={setE("proprietor")} placeholder="Full name of proprietor or owner" disabled={isNA("proprietor")} /></Field>
    <Field label="Classification">
      <select value={f.classification||""} onChange={setE("classification")}>
        <option value="">Select classification</option>
        {CLASSIFICATIONS.map(c=><option key={c} value={c}>{c}</option>)}
      </select>
    </Field>
    <Field label="Type">
      <select value={f.type||""} onChange={setE("type")} disabled={!f.classification}>
        <option value="">{f.classification ? "Select type" : "Select classification first"}</option>
        {typeOptions.map(t=><option key={t} value={t}>{t}</option>)}
      </select>
    </Field>
    {isTourGuide && (
      <Field label="Type of Registration">
        <select value={f.registrationType||""} onChange={setE("registrationType")}>
          <option value="">Select type of registration</option>
          {TOUR_GUIDE_REG_TYPES.map(o=><option key={o} value={o}>{o}</option>)}
        </select>
      </Field>
    )}
    {isTourGuide && <Field label="Type of Guide"><input type="text" value={f.guideType||""} onChange={setE("guideType")} placeholder="Type of guide (type here)" /></Field>}
    <Field label="Address"><input type="text" value={f.address||""} onChange={setE("address")} placeholder="Street, Barangay" /></Field>
    <Field label="Contact Number"><input type="text" value={f.contact||""} onChange={setE("contact")} placeholder="09XX-XXX-XXXX" /></Field>
    <Field label="Email Address"><input type="email" value={f.email||""} onChange={setE("email")} placeholder="example@email.com" /></Field>
    {!hideRoomsBeds && <Field label="Number of Rooms"><input type="text" value={f.rooms||""} onChange={setE("rooms")} placeholder="0" disabled={isNA("rooms")} /></Field>}
    {!hideRoomsBeds && <Field label="Bed Capacity (Normal)"><input type="text" value={f.bedCapacityNormal||""} onChange={setE("bedCapacityNormal")} placeholder="0" disabled={isNA("bedCapacityNormal")} /></Field>}
    {!hideRoomsBeds && <Field label="Bed Capacity (Adjusted)"><input type="text" value={f.bedCapacityAdjusted||""} onChange={setE("bedCapacityAdjusted")} placeholder="0" disabled={isNA("bedCapacityAdjusted")} /></Field>}
    {!isTourGuide && (
      <Field label="Pet Friendly?">
        <select value={f.petFriendly||NOT_VERIFIED} onChange={setE("petFriendly")}>
          {PET_FRIENDLY_OPTIONS.map(o=><option key={o} value={o}>{o}</option>)}
        </select>
      </Field>
    )}
    {!isTourGuide && <Field label="Male Employees"><input type="text" value={f.maleEmployees||""} onChange={setE("maleEmployees")} placeholder="0" disabled={isNA("maleEmployees")} /></Field>}
    {!isTourGuide && <Field label="Female Employees"><input type="text" value={f.femaleEmployees||""} onChange={setE("femaleEmployees")} placeholder="0" disabled={isNA("femaleEmployees")} /></Field>}
    <Field label="Status of Enterprise">
      <select value={f.status||""} onChange={setE("status")}>
        {!f.status && <option value="">Select status</option>}
        {ESTAB_STATUSES.map(s=><option key={s} value={s}>{s}</option>)}
      </select>
    </Field>
    {f.status==="Others" && <Field label="Please specify"><input type="text" value={f.statusOthers||""} onChange={setE("statusOthers")} placeholder="Specify status" /></Field>}
    <Field label="Enterprise Status As of Year">
      <select value={f.statusYear||""} onChange={setE("statusYear")}>
        <option value="">Select year</option>
        {asOfYearOptions(f.statusYear).map(y=><option key={y} value={y}>{y}</option>)}
      </select>
    </Field>
    <div style={{gridColumn:"1 / -1"}}>
      <Field label="Enterprise Remarks"><input type="text" value={f.estabRemarks||""} onChange={setE("estabRemarks")} placeholder="Optional remarks about the enterprise" /></Field>
    </div>
    {!hallsNA && (
    <div style={{gridColumn:"1 / -1"}}>
      <Field label="Function Hall / Conference Hall Capacity">
        <div style={{fontSize:11, color:"var(--subtext)", marginTop:-2, marginBottom:8}}>Click "Add Function Hall" for each hall or conference room. Rows without a capacity are not saved.</div>
        {halls.map((h,idx)=>(
          <div key={idx} style={{display:"grid", gridTemplateColumns:"1fr 1fr auto", gap:8, marginBottom:8, alignItems:"center"}}>
            <input type="text" value={h.name||""} onChange={e=>updateHall(idx,"name",e.target.value)} placeholder={"Function Hall " + (idx+1)} />
            <input type="text" value={h.capacity||""} onChange={e=>updateHall(idx,"capacity",e.target.value)} placeholder="Capacity (pax)" />
            <button type="button" className="btn-ghost" onClick={()=>removeHall(idx)} title="Remove this hall"><Icon d={ICONS.trash} color="#A8442D" /></button>
          </div>
        ))}
        <button type="button" className="btn btn-outline-teal btn-sm" onClick={addHall}><Icon d={ICONS.plus} size={13} color="#1C6B6E" /> Add Function Hall</button>
      </Field>
    </div>
    )}
    {!isTourGuide && (<React.Fragment>
      <div style={{gridColumn:"1 / -1"}}>
        <Field label="Amenities">
          <button type="button" className="btn btn-outline-teal btn-sm" style={{marginBottom:10}} onClick={()=>setShowAmenities(v=>!v)}>
            {showAmenities ? "Hide Amenities" : "Show Amenities"}{(f.amenities||[]).length ? " (" + (f.amenities||[]).length + " selected)" : ""}
          </button>
          {showAmenities && (<React.Fragment>
            <div style={{display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(230px, 1fr))", gap:6, marginBottom:10}}>
              {AMENITY_OPTIONS.map(a=>(
                <label key={a} style={{display:"flex", gap:8, alignItems:"center", fontSize:13, cursor:"pointer"}}>
                  <input type="checkbox" style={{width:"auto"}} checked={(f.amenities||[]).includes(a)} onChange={()=>toggleIn("amenities", a)} />{a}
                </label>
              ))}
            </div>
            <input type="text" value={f.amenitiesOthers||""} onChange={setE("amenitiesOthers")} placeholder="Other amenities (type here, separate with commas)" />
          </React.Fragment>)}
        </Field>
      </div>
      <div style={{gridColumn:"1 / -1"}}>
        <Field label="Facilities">
          <button type="button" className="btn btn-outline-teal btn-sm" style={{marginBottom:10}} onClick={()=>setShowFacilities(v=>!v)}>
            {showFacilities ? "Hide Facilities" : "Show Facilities"}{(f.facilities||[]).length ? " (" + (f.facilities||[]).length + " selected)" : ""}
          </button>
          {showFacilities && (<React.Fragment>
            <div style={{display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(230px, 1fr))", gap:6, marginBottom:10}}>
              {FACILITY_OPTIONS.map(a=>(
                <label key={a} style={{display:"flex", gap:8, alignItems:"center", fontSize:13, cursor:"pointer"}}>
                  <input type="checkbox" style={{width:"auto"}} checked={(f.facilities||[]).includes(a)} onChange={()=>toggleIn("facilities", a)} />{a}
                </label>
              ))}
            </div>
            <input type="text" value={f.facilitiesOthers||""} onChange={setE("facilitiesOthers")} placeholder="Other facilities (type here, separate with commas)" />
          </React.Fragment>)}
        </Field>
      </div>
    </React.Fragment>)}
  </div>);
}

function AttractionForm({initial, onCancel, onSave, linked}){
  const [f, setF] = useState(() => {
    const base = initial || emptyAttraction;
    const cs = getAttrCodes(base);
    return {...base, codes: cs.length ? cs : [{category:"", code:"", other:""}]};
  });
  const set = (k) => (e) => {
    const v = e && e.target ? e.target.value : e;
    setF(prev=>({...prev, [k]: v}));
  };
  // Attraction codes: one row per code (an attraction can have more than one)
  const updateCode = (idx, patch) => setF(prev => ({...prev, codes: prev.codes.map((c,i)=> i===idx ? {...c, ...patch} : c)}));
  const addCode = () => setF(prev => ({...prev, codes: [...prev.codes, {category:"", code:"", other:""}]}));
  const removeCode = (idx) => setF(prev => {
    const next = prev.codes.filter((c,i)=>i!==idx);
    return {...prev, codes: next.length ? next : [{category:"", code:"", other:""}]};
  });
  const submit = () => {
    const codes = f.codes.filter(c => c.category || c.code);
    if(!f.municipality || !f.name){
      alert("Please complete municipality and name of the attraction.");
      return;
    }
    if((!linked && !codes.length) || codes.some(c => !c.category || !c.code)){
      alert("Please choose a category and a code for every attraction code row (or remove the empty row).");
      return;
    }
    if(codes.some((c,i) => codes.findIndex(x=>x.code===c.code)!==i)){
      alert("The same attraction code is listed twice. Please remove the duplicate.");
      return;
    }
    if(codes.some(c => isOtherCode(c.code) && !String(c.other||"").trim())){
      alert('Please specify what the attraction is for every "Other" code.');
      return;
    }
    const cleaned = codes.map(c => ({category:c.category, code:c.code, other: isOtherCode(c.code) ? String(c.other).trim() : ""}));
    // category / code mirror the first entry so older records, Analytics and exports keep working
    onSave(applyTourGuideAutoFields({...f, functionHalls: normalizeHalls(f.functionHalls), codes: cleaned, category: cleaned.length ? cleaned[0].category : "", code: cleaned.length ? cleaned[0].code : ""}));
  };
  return (<div>
    {linked && (
      <div className="warning-box" style={{marginBottom:12, fontSize:12}}>
        This attraction is also an enterprise: every field below, including the enterprise details, is saved in its enterprise record (the same record shown in Enterprises).
      </div>
    )}
    <div className="form-grid">
      <Field label="Municipality" required>
        <select value={f.municipality} onChange={set("municipality")}>
          <option value="">Select municipality</option>
          {MUNICIPALITIES.map(m=><option key={m} value={m}>{m}</option>)}
        </select>
      </Field>
      <Field label="Name of Attraction" required><input type="text" value={f.name} onChange={set("name")} placeholder="e.g. Apo Reef Natural Park" /></Field>
      <Field label="Year Established"><input type="text" value={f.yearEstablished} onChange={set("yearEstablished")} placeholder="e.g. 1930" /></Field>
      <Field label="Status">
        <select value={f.selection||NOT_VERIFIED} onChange={set("selection")}>
          {ATTRACTION_SELECTIONS.map(s=><option key={s} value={s}>{s}</option>)}
        </select>
      </Field>
      <Field label="Physical Condition">
        <select value={f.physicalCondition||NOT_VERIFIED} onChange={set("physicalCondition")}>
          {ATTR_PHYSICAL_OPTIONS.map(s=><option key={s} value={s}>{s}</option>)}
        </select>
      </Field>
      <Field label="Declaration Status">
        <select value={f.declarationStatus||NOT_VERIFIED} onChange={set("declarationStatus")}>
          {ATTR_DECLARATION_OPTIONS.map(s=><option key={s} value={s}>{s}</option>)}
        </select>
      </Field>
      <Field label="Registered on TourLISTA?">
        <select value={f.tourlista||NOT_VERIFIED} onChange={set("tourlista")}>
          {ATTR_TOURLISTA_OPTIONS.map(o=><option key={o} value={o}>{o}</option>)}
        </select>
      </Field>
      <Field label="Operational Status">
        <select value={f.operational||NOT_VERIFIED} onChange={(e)=>{
          const v = e.target.value;
          // choosing a status for the first time suggests the current year as the "As of Year"
          setF(prev=>({...prev, operational: v, operationalYear: (v && v!==NOT_APPLICABLE && v!==NOT_VERIFIED && !prev.operationalYear) ? CURRENT_YEAR_TEXT : prev.operationalYear}));
        }}>
          {ATTR_OPERATIONAL_OPTIONS.map(o=><option key={o} value={o}>{o}</option>)}
        </select>
      </Field>
      <Field label="Operational Status As of Year">
        <select value={f.operationalYear||""} onChange={set("operationalYear")}>
          <option value="">Select year</option>
          {asOfYearOptions(f.operationalYear).map(y=><option key={y} value={y}>{y}</option>)}
        </select>
      </Field>
      <div style={{gridColumn:"1 / -1"}}>
        <Field label="Attraction Category and Code" required={!linked}>
          <div style={{fontSize:11, color:"var(--subtext)", marginTop:-2, marginBottom:8}}>
            An attraction can have more than one code. Click "Add Code" for each additional one. If you choose an "Other" code, type what the attraction is.
          </div>
          {f.codes.map((c,idx)=>(
            <div key={idx} style={{marginBottom:10, paddingBottom:10, borderBottom: idx < f.codes.length-1 ? "1px dashed var(--border, #d6dedb)" : "none"}}>
              <div style={{display:"grid", gridTemplateColumns:"1fr 1.6fr auto", gap:8, alignItems:"center"}}>
                <select value={c.category} onChange={e=>updateCode(idx, {category:e.target.value, code:"", other:""})}>
                  <option value="">Select category</option>
                  {Object.keys(ATTRACTION_CATEGORIES).map(cat=><option key={cat} value={cat}>{cat}</option>)}
                </select>
                <select value={c.code} onChange={e=>updateCode(idx, {code:e.target.value, other: isOtherCode(e.target.value) ? c.other : ""})} disabled={!c.category}>
                  <option value="">{c.category ? "Select code" : "Select category first"}</option>
                  {(c.category ? ATTRACTION_CATEGORIES[c.category] : []).map(o=><option key={o.code} value={o.code}>{o.code} — {o.label}</option>)}
                </select>
                <button type="button" className="btn-ghost" onClick={()=>removeCode(idx)} title="Remove this code"><Icon d={ICONS.trash} color="#A8442D" /></button>
              </div>
              {c.code && (
                <div style={{fontSize:12, color:"var(--subtext)", marginTop:5}}>
                  <b>{c.code}</b> — {attrCodeLabel(c)}
                </div>
              )}
              {isOtherCode(c.code) && (
                <input type="text" style={{marginTop:6}} value={c.other||""} onChange={e=>updateCode(idx, {other:e.target.value})} placeholder="Please specify: what is this attraction? (e.g. Bamboo organ, Heritage house)" />
              )}
            </div>
          ))}
          <button type="button" className="btn btn-outline-teal btn-sm" onClick={addCode}><Icon d={ICONS.plus} size={13} color="#1C6B6E" /> Add Code</button>
        </Field>
      </div>
      <Field label="Latitude"><input type="text" value={f.latitude} onChange={set("latitude")} placeholder="e.g. 12.6625" /></Field>
      <Field label="Longitude"><input type="text" value={f.longitude} onChange={set("longitude")} placeholder="e.g. 120.4855" /></Field>
      <Field label="Date Updated">
        <input type="text" value={f.dateUpdated ? formatDateDisplay(f.dateUpdated) : ""} placeholder="Set automatically when you save" disabled readOnly />
      </Field>
      <div style={{gridColumn:"1 / -1"}}>
        <Field label="Remarks / Description"><input type="text" value={f.remarks||""} onChange={set("remarks")} placeholder="Optional remarks or description of the attraction" /></Field>
      </div>
      <div style={{gridColumn:"1 / -1", borderTop:"1px solid var(--border, #d6dedb)", marginTop:6, paddingTop:12}}>
        <div style={{fontSize:13, fontWeight:700, color:"var(--navy)", marginBottom:2}}>Enterprise details</div>
        <div style={{fontSize:11, color:"var(--subtext)", marginBottom:10}}>Same fields as an Enterprise (without accreditation). Leave blank what does not apply.</div>
        <EnterpriseDetailFields f={f} setF={setF} />
      </div>
    </div>
    <div className="form-actions">
      <button className="btn" onClick={onCancel}>Cancel</button>
      <button className="btn btn-primary" onClick={submit}>Save Attraction</button>
    </div>
  </div>);
}


// One-line remarks: shows a single line with "…" and a Show more link only when the text does not fit; click to expand.
function OneLineText({text}){
  const [open, setOpen] = useState(false);
  const [overflow, setOverflow] = useState(false);
  const ref = useRef(null);
  const t = String(text||"");
  useEffect(() => {
    const el = ref.current;
    if(el && !open) setOverflow(el.scrollWidth > el.clientWidth + 1);
  }, [t, open]);
  const link = {background:"none", border:"none", padding:0, marginTop:2, cursor:"pointer", color:"#1C6B6E", fontSize:12, fontWeight:600, textDecoration:"underline"};
  return (<div>
    <div ref={ref} style={open ? {} : {whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis"}}>{t}</div>
    {(overflow || open) && <button type="button" onClick={()=>setOpen(o=>!o)} style={link}>{open ? "Show less" : "Show more"}</button>}
  </div>);
}

const ATTR_ENTERPRISE_COL_KEYS = ["e_proprietor","e_classification","e_type","e_address","e_contact","e_email","e_rooms","e_bedN","e_bedA","e_halls","e_male","e_female","e_totalEmp","e_pet","e_amenities","e_facilities","e_status","e_remarks"];
const ATTR_COLS = [
  {key:"name", label:"Attraction", fixed:true, weight:1, render:(d)=>(<td><div style={{fontWeight:600}}>{d.name}</div>{d.fromEnterprise && <div className="cell-sub">Also an enterprise</div>}</td>)},
  {key:"municipality", label:"Municipality", weight:1, render:(d)=>(<td>{d.municipality}</td>)},
  {key:"category", label:"Category", weight:1, render:(d)=>(<td>{attrCategories(d).map(c=><div key={c}>{c}</div>)}</td>)},
  {key:"code", label:"Code & Description", weight:2.4, render:(d)=>(
    <td>
      {getAttrCodes(d).map((c,ci)=>(
        <div key={ci} style={{marginBottom: ci < getAttrCodes(d).length-1 ? 6 : 0}}>
          <span style={{fontWeight:600}}>{c.code}</span>
          {attrCodeLabel(c) && <span className="cell-sub"> — {attrCodeLabel(c)}</span>}
          {isOtherCode(c.code) && c.other && <div style={{fontSize:12, fontStyle:"italic"}}>Specified: {c.other}</div>}
        </div>
      ))}
    </td>)},
  {key:"selection", label:"Status", weight:1, render:(d)=>(<td><Pill tone="teal">{d.selection}</Pill></td>)},
  {key:"condition", label:"Physical Condition", weight:1, render:(d)=>(<td>{d.physicalCondition ? <Pill tone={conditionTone(d.physicalCondition)}>{d.physicalCondition}</Pill> : <span className="cell-sub">—</span>}</td>)},
  {key:"declaration", label:"Declaration Status", weight:1, render:(d)=>(<td>{d.declarationStatus ? <Pill tone={declarationTone(d.declarationStatus)}>{d.declarationStatus}</Pill> : <span className="cell-sub">—</span>}</td>)},
  {key:"tourlista", label:"TourLISTA", weight:1, render:(d)=>(<td><Pill tone={d.tourlista==="Yes"?"teal":((d.tourlista===NOT_APPLICABLE||!d.tourlista||d.tourlista===NOT_VERIFIED)?"grey":"gold")}>{d.tourlista==="Yes"?"Yes":(d.tourlista==="No"?"No":(d.tourlista===NOT_APPLICABLE?NOT_APPLICABLE:NOT_VERIFIED))}</Pill></td>)},
  {key:"operational", label:"Operational", weight:1, render:(d)=>(<td>{d.operational ? <div><Pill tone={d.operational==="Operational"?"teal":(d.operational===NOT_APPLICABLE?"grey":(d.operational==="Under Maintenance"?"gold":"danger"))}>{d.operational}</Pill>{d.operationalYear && d.operational!==NOT_APPLICABLE && <div className="cell-sub">as of {d.operationalYear}</div>}</div> : <span className="cell-sub">—</span>}</td>)},
  {key:"e_proprietor", label:"Proprietor / Owner", weight:1.2, render:(d)=>(<td>{d.proprietor}</td>)},
  {key:"e_classification", label:"Classification", weight:1, render:(d)=>(<td>{d.classification}</td>)},
  {key:"e_type", label:"Enterprise Type", weight:1, render:(d)=>(<td>{d.type}</td>)},
  {key:"e_address", label:"Address", weight:1.3, render:(d)=>(<td>{d.address}</td>)},
  {key:"e_contact", label:"Contact Number", weight:1, render:(d)=>(<td>{d.contact}</td>)},
  {key:"e_email", label:"Email Address", weight:1.2, render:(d)=>(<td>{d.email}</td>)},
  {key:"e_rooms", label:"Rooms", weight:0.7, render:(d)=>(<td>{d.rooms}</td>)},
  {key:"e_bedN", label:"Bed Cap. (Normal)", weight:0.8, render:(d)=>(<td>{d.bedCapacityNormal}</td>)},
  {key:"e_bedA", label:"Bed Cap. (Adjusted)", weight:0.8, render:(d)=>(<td>{d.bedCapacityAdjusted}</td>)},
  {key:"e_halls", label:"Function / Conference Halls", weight:1.2, render:(d)=>(<td>{getHalls(d).map((h,i)=><div key={i} className="cell-sub">{h.name}: {h.capacity}</div>)}</td>)},
  {key:"e_male", label:"Male Employees", weight:0.7, render:(d)=>(<td>{d.maleEmployees}</td>)},
  {key:"e_female", label:"Female Employees", weight:0.7, render:(d)=>(<td>{d.femaleEmployees}</td>)},
  {key:"e_totalEmp", label:"Total Employees", weight:0.7, render:(d)=>(<td>{(d.maleEmployees||d.femaleEmployees) ? totalEmployees(d) : ""}</td>)},
  {key:"e_pet", label:"Pet Friendly", weight:0.9, render:(d)=>(<td><Pill tone={d.petFriendly==="Yes"?"teal":(d.petFriendly==="No"?"gold":"grey")}>{d.petFriendly==="Yes"?"Yes":(d.petFriendly==="No"?"No":NOT_VERIFIED)}</Pill></td>)},
  {key:"e_amenities", label:"Amenities", weight:1.6, render:(d)=>(<td>{[...(Array.isArray(d.amenities)?d.amenities:[]), d.amenitiesOthers].filter(Boolean).join(", ")}</td>)},
  {key:"e_facilities", label:"Facilities", weight:1.6, render:(d)=>(<td>{[...(Array.isArray(d.facilities)?d.facilities:[]), d.facilitiesOthers].filter(Boolean).join(", ")}</td>)},
  {key:"e_status", label:"Enterprise Status", weight:1, render:(d)=>(<td>{d.status ? <div><Pill tone={d.status==="Operational"?"teal":d.status==="Not Operational"?"danger":"gold"}>{d.status==="Others" && d.statusOthers ? d.statusOthers : d.status}</Pill>{d.statusYear && <div className="cell-sub">as of {d.statusYear}</div>}</div> : <span className="cell-sub">—</span>}</td>)},
  {key:"e_remarks", label:"Enterprise Remarks", weight:1.3, render:(d)=>(<td>{d.estabRemarks ? <OneLineText text={d.estabRemarks} /> : <span className="cell-sub">—</span>}</td>)},
  {key:"dateUpdated", label:"Date Updated", weight:1, render:(d)=>(<td>{d.dateUpdated ? formatDateDisplay(d.dateUpdated) : <span className="cell-sub">—</span>}</td>)},
  {key:"remarks", label:"Remarks / Description", weight:1.4, render:(d)=>(<td>{d.remarks ? <OneLineText text={d.remarks} /> : <span className="cell-sub">—</span>}</td>)},
];
const ATTR_FILTER_FIELDS = [
  {key:"name", label:"Attraction", type:"search", placeholder:"Search by name"},
  {key:"municipality", label:"Municipality"},
  {key:"category", label:"Category"},
  {key:"codeSel", label:"Attraction Code"},
  {key:"otherText", label:"Other Attraction", type:"search", placeholder:"Search specified \"Other\""},
  {key:"selection", label:"Status"},
  {key:"physicalCondition", label:"Physical Condition"},
  {key:"declarationStatus", label:"Declaration Status"},
  {key:"tourlista", label:"TourLISTA"},
  {key:"operational", label:"Operational Status"},
  {key:"operationalYear", label:"Operational As of Year"},
  {key:"alsoEnterprise", label:"Also an Enterprise"},
  {key:"proprietor", label:"Proprietor / Owner", type:"search", placeholder:"Search owner"},
  {key:"classification", label:"Classification"},
  {key:"type", label:"Enterprise Type"},
  {key:"e_status", label:"Enterprise Status"},
  {key:"petFriendly", label:"Pet Friendly"},
  {key:"amenities", label:"Amenities (has all)"},
  {key:"facilities", label:"Facilities (has all)"},
];

function AttractionsSection({data: rawData, setData, setEstablishments, isAdmin}){
  // standalone attractions + enterprises ticked "Also an Attraction" (already merged by App); blank dropdowns read as "Not Verified"
  const data = useMemo(()=>rawData.map(withAttrDefaults), [rawData]);
  const [view, setView] = useState("dashboard");
  const [printing, setPrinting] = useState(false);
  const [filters, setFilters] = useState({});
  const [modal, setModal] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const fv = useHiddenFields("inv_hidden_attractions", "inv_hidden_attractions_ent_seed1", ATTR_ENTERPRISE_COL_KEYS);
  const toggleField = (group, key) => {
    if(group==="filters" && !fv.hidden.filters.includes(key)) setFilters(prev => { const n = {...prev}; delete n[key]; return n; });   // a hidden filter no longer filters
    fv.toggle(group, key);
  };

  const options = useMemo(()=>({
    municipality: MUNICIPALITIES,
    category: Object.keys(ATTRACTION_CATEGORIES),
    codeSel: ATTRACTION_CODE_OPTIONS,
    selection: ATTRACTION_SELECTIONS,
    physicalCondition: ATTR_PHYSICAL_OPTIONS,
    declarationStatus: ATTR_DECLARATION_OPTIONS,
    tourlista: ATTR_TOURLISTA_OPTIONS,
    operational: ATTR_OPERATIONAL_OPTIONS,
    operationalYear: [...new Set(data.map(d=>d.operationalYear).filter(Boolean))].sort().reverse(),
    alsoEnterprise: ["Yes","No"],
    classification: CLASSIFICATIONS,
    type: (()=>{
      const cl = filterSel(filters.classification);
      const pool = [
        ...((!cl.length || cl.includes("Primary Enterprises")) ? PRIMARY_TYPES : []),
        ...((!cl.length || cl.includes("Secondary Enterprises")) ? SECONDARY_TYPES : []),
      ];
      return [...new Set(pool)].sort();
    })(),
    e_status: ESTAB_STATUSES,
    petFriendly: PET_FRIENDLY_OPTIONS,
    amenities: AMENITY_OPTIONS,
    facilities: FACILITY_OPTIONS,
  }), [data, filters.classification]);

  const filtered = useMemo(()=>data.filter(d=>{
    if(filters.name && !d.name.toLowerCase().includes(filters.name.toLowerCase())) return false;
    if(!matchSel(filters.municipality, d.municipality)) return false;
    const dCodes = getAttrCodes(d);
    const catSel = filterSel(filters.category);
    if(catSel.length && !dCodes.some(c => catSel.includes(c.category))) return false;
    const codeSel = filterSel(filters.codeSel).map(x => String(x).split(" — ")[0]);
    if(codeSel.length && !dCodes.some(c => codeSel.includes(c.code))) return false;
    // "Other Attraction" filter: only attractions with an "Other" code whose specified text contains what was typed
    const otherQ = (filters.otherText||"").trim().toLowerCase();
    if(otherQ && !dCodes.some(c => isOtherCode(c.code) && (c.other||"").toLowerCase().includes(otherQ))) return false;
    if(!matchSel(filters.selection, d.selection)) return false;
    if(!matchSel(filters.physicalCondition, d.physicalCondition)) return false;
    if(!matchSel(filters.declarationStatus, d.declarationStatus)) return false;
    if(!matchSel(filters.tourlista, d.tourlista||"No")) return false;
    if(!matchSel(filters.operational, d.operational||"")) return false;
    if(!matchSel(filters.operationalYear, d.operationalYear||"")) return false;
    if(!matchSel(filters.alsoEnterprise, d.fromEnterprise ? "Yes" : "No")) return false;
    if(filters.proprietor && !String(d.proprietor||"").toLowerCase().includes(filters.proprietor.toLowerCase())) return false;
    if(!matchSel(filters.classification, d.classification||"")) return false;
    if(!matchSel(filters.type, d.type||"")) return false;
    if(!matchSel(filters.e_status, d.status||"")) return false;
    if(!matchSel(filters.petFriendly, d.petFriendly||NOT_VERIFIED)) return false;
    const wantAm = filterSel(filters.amenities);
    if(wantAm.length && !wantAm.every(a => (d.amenities||[]).includes(a))) return false;
    const wantFac = filterSel(filters.facilities);
    if(wantFac.length && !wantFac.every(a => (d.facilities||[]).includes(a))) return false;
    return true;
  }), [data, filters]);

  const byMunicipality = useMemo(()=>{
    const m = {}; data.forEach(d=>{ m[d.municipality]=(m[d.municipality]||0)+1; });
    return Object.entries(m).map(([name,count])=>({name,count})).sort((a,b)=>b.count-a.count);
  }, [data]);
  const byCategory = useMemo(()=>{
    const m = {}; data.forEach(d=>{ attrCategories(d).forEach(c=>{ m[c]=(m[c]||0)+1; }); });
    return Object.entries(m).map(([name,value])=>({name,value}));
  }, [data]);
  const byPhysicalCondition = useMemo(()=>{
    const m = {}; data.forEach(d=>{ const k = d.physicalCondition || "Not Specified"; m[k]=(m[k]||0)+1; });
    return Object.entries(m).map(([name,count])=>({name,count})).sort((a,b)=>b.count-a.count);
  }, [data]);
  const byDeclarationStatus = useMemo(()=>{
    const m = {}; data.forEach(d=>{ const k = d.declarationStatus || "Not Specified"; m[k]=(m[k]||0)+1; });
    return Object.entries(m).map(([name,count])=>({name,count})).sort((a,b)=>b.count-a.count);
  }, [data]);

  const save = (f) => {
    const stamped = {...f, dateUpdated: dateToISO(new Date())};   // Date Updated is set automatically on every save
    if(modal.mode==="edit" && modal.item.fromEnterprise){
      // linked attraction: the details are saved inside the enterprise record
      const eid = modal.item.id;
      setEstablishments(prev=>prev.map(e=> e.id===eid ? applyAttractionToEstablishment(e, stamped) : e));
    } else if(modal.mode==="edit"){
      setData(prev=>prev.map(d=> d.id===modal.item.id ? {...stamped, id:d.id} : d));
    } else {
      setData(prev=>[...prev, {...stamped, id:"A-"+Date.now()}]);
    }
    setModal(null);
  };

  const handleDelete = () => {
    if(toDelete.fromEnterprise){
      // only un-tick "Also an Attraction"; the enterprise record itself is kept
      const eid = toDelete.id;
      setEstablishments(prev=>prev.map(e=> e.id===eid ? {...e, isAttraction:false} : e));
    } else {
      setData(prev => prev.filter(d => d.id !== toDelete.id));
    }
    setToDelete(null);
  };

  return (<div>
    <div className="toolbar-row">
      <div className="view-toggle">
        <button className={view==="dashboard"?"active":""} onClick={()=>setView("dashboard")}>Dashboard</button>
        <button className={view==="records"?"active":""} onClick={()=>setView("records")}>Records</button>
      </div>
      <div style={{display:"flex", gap:8, flexWrap:"wrap", alignItems:"center"}}>
        {view==="records" && (
          <FieldVisibilityMenu columns={ATTR_COLS} filterFields={ATTR_FILTER_FIELDS} hidden={fv.hidden} onToggle={toggleField} onReset={fv.reset} />
        )}
        {view==="records" && (
          <button className="btn btn-outline-teal btn-sm" onClick={()=>{ if(!filtered.length){ alert("No records to print for this selection."); return; } setPrinting(true); }}>
            <PrintIcon /> Print Report
          </button>
        )}
        {isAdmin && (
          <button className="btn btn-primary" onClick={()=>setModal({mode:"add"})}><Icon d={ICONS.plus} size={15} color="#fff" /> Add Attraction</button>
        )}
      </div>
    </div>

    {data.some(d=>d.fromEnterprise) && (
      <div style={{fontSize:12, color:"var(--subtext)", margin:"-4px 2px 10px"}}>
        {data.filter(d=>d.fromEnterprise).length} of these attractions come from Enterprises (ticked "Also an Attraction"). To add more, tick that box in the enterprise form.
      </div>
    )}

    {view==="dashboard" ? (
      <div>
        <div className="stat-cards">
          <StatCard label="Total Attractions" value={data.length} />
          <StatCard label="Existing" value={data.filter(d=>d.selection==="Existing").length} />
          <StatCard label="Potential" value={data.filter(d=>d.selection==="Potential").length} />
          <StatCard label="Emerging" value={data.filter(d=>d.selection==="Emerging").length} />
          <StatCard label="Municipalities Covered" value={new Set(data.map(d=>d.municipality)).size} />
          <StatCard label="Declared (National/Local)" value={data.filter(d=>d.declarationStatus==="Nationally Declared"||d.declarationStatus==="Locally Declared").length} />
          <StatCard label="On TourLISTA" value={data.filter(d=>d.tourlista==="Yes").length} />
          <StatCard label="Operational" value={data.filter(d=>d.operational==="Operational").length} />
          <StatCard label="Not Operational" value={data.filter(d=>d.operational==="Not Operational").length} />
          <StatCard label="Under Maintenance" value={data.filter(d=>d.operational==="Under Maintenance").length} />
          <StatCard label="Good / Excellent Condition" value={data.filter(d=>d.physicalCondition==="Good"||d.physicalCondition==="Excellent").length} />
        </div>
        <div className="charts-grid">
          <div className="panel">
            <div className="panel-title">Per Municipality</div>
            <BarList data={byMunicipality} color="#1C6B6E" />
          </div>
          <div className="panel">
            <div className="panel-title">Per Category</div>
            <Donut data={byCategory} total={data.length} />
          </div>
          <div className="panel span-2">
            <div className="panel-title">Per Physical Condition</div>
            <BarList data={byPhysicalCondition} color="#C08A2E" />
          </div>
          <div className="panel span-2">
            <div className="panel-title">Per Declaration Status</div>
            <BarList data={byDeclarationStatus} color="#0E3B3C" />
          </div>
        </div>
      </div>
    ) : (
      <div>
        <FilterBar filters={filters} setFilters={setFilters} options={options} fields={ATTR_FILTER_FIELDS.filter(fl=>!fv.hidden.filters.includes(fl.key))} />
        <div className="table-wrap">
          <table className="table-even">
            {(() => {
              const vis = ATTR_COLS.filter(c=>!fv.hidden.cols.includes(c.key));
              const wSum = vis.reduce((x,c)=>x+c.weight, 1);   // +1 = Actions column
              return (<React.Fragment>
                <colgroup>{vis.map(c=><col key={c.key} style={{width:(c.weight*100/wSum).toFixed(4)+"%"}} />)}<col style={{width:(100/wSum).toFixed(4)+"%"}} /></colgroup>
                <thead><tr>{vis.map(c=><th key={c.key}>{c.label}</th>)}<th>Actions</th></tr></thead>
              </React.Fragment>);
            })()}
            <tbody>
              {filtered.map((d,i)=>(
                <tr key={d.id} className={i%2?"odd":""}>
                  {ATTR_COLS.filter(c=>!fv.hidden.cols.includes(c.key)).map(c=><React.Fragment key={c.key}>{c.render(d)}</React.Fragment>)}
                  <td>
                    <div style={{display:"flex",gap:10}}>
                      {isAdmin && (
                        <>
                          <button className="btn-ghost" onClick={()=>setModal({mode:"edit", item:d})}><Icon d={ICONS.edit} color="#1C6B6E" /></button>
                          <button className="btn-ghost" onClick={()=>setToDelete(d)}><Icon d={ICONS.trash} color="#A8442D" /></button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length===0 && <tr><td colSpan={ATTR_COLS.length - fv.hidden.cols.filter(k=>ATTR_COLS.some(c=>c.key===k && !c.fixed)).length + 1} className="empty-row">No attractions match these filters.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    )}

    {printing && <RecordsPrintReport {...buildAttractionsPrint(filtered, filters)} onDone={()=>setPrinting(false)} />}
    {modal && isAdmin && (
      <Modal title={modal.mode==="edit" ? "Edit Attraction" : "Add Attraction"} onClose={()=>setModal(null)}>
        <AttractionForm initial={modal.item} linked={!!(modal.item && modal.item.fromEnterprise)} onCancel={()=>setModal(null)} onSave={save} />
      </Modal>
    )}
    {toDelete && (
      <ConfirmDialog text={toDelete.fromEnterprise ? ('Remove "'+toDelete.name+'" from Attractions? The enterprise record is kept; only its "Also an Attraction" tick is removed.') : ('Delete "'+toDelete.name+'"? This cannot be undone.')} onCancel={()=>setToDelete(null)} onConfirm={handleDelete} />
    )}
  </div>);
}


// ======================================================================
// PROTECTED AREAS AND CONSERVATION SITES INVENTORY (new section, placed after Attractions)
// ======================================================================
/**
 * PROTECTED AREAS & CONSERVATION SITES: list, dashboard, add/edit form, filters and print report.
 * Category and Declaration Status are dropdowns with "Add" and "Edit / Delete Choices" options; the
 * added choices are saved to the cloud together with the records (field: paOptions).
 */

const PA_DEFAULT_OPTIONS = {
  category: [
    "Marine Protected Areas","Fish Sanctuaries","Marine Reserves","Mangrove Conservation Areas","Natural Parks",
    "Wildlife Sanctuaries","Bird Sanctuaries","Protected Landscapes and Seascapes","Watershed Forest Reserves"
  ],
  declaration: ["Nationally Declared","Locally Declared","Registered","Unregistered/For Validation"],
};

// Merge saved options with the defaults (defaults first, then anything added by the user).
// Once a choice has been renamed or deleted, the full list is saved (marker _v:2) and used as it is,
// so the built-in choices can be edited or removed like any other.
function mergePaOptions(saved){
  const out = {};
  Object.keys(PA_DEFAULT_OPTIONS).forEach(k=>{
    if(saved && saved._v===2 && Array.isArray(saved[k])){ out[k] = saved[k].filter(Boolean); return; }
    const extra = (saved && Array.isArray(saved[k])) ? saved[k] : [];
    out[k] = [...PA_DEFAULT_OPTIONS[k], ...extra.filter(x => x && !PA_DEFAULT_OPTIONS[k].some(d => d.toLowerCase()===String(x).toLowerCase()))];
  });
  return out;
}

// The extra detail asked for under each Declaration Status
function paDetailLabel(status){
  const s = String(status||"").toLowerCase();
  if(!s || s.includes("unregistered")) return "";
  if(s.includes("national")) return "Laws Applied";
  if(s.includes("local")) return "Ordinance Number";
  if(s.startsWith("registered") || s.includes("registration")) return "Registration";
  return "Details (optional)";
}
function paDetailPlaceholder(status){
  const s = String(status||"").toLowerCase();
  if(s.includes("national")) return "e.g. Republic Act No. 7586 (NIPAS Act), Proclamation No. ...";
  if(s.includes("local")) return "e.g. Municipal Ordinance No. 2015-04";
  if(s.startsWith("registered") || s.includes("registration")) return "e.g. Registering body and registration number";
  return "";
}

const PA_PRINT_FILTERS = [
  {key:"name", label:"Name"}, {key:"municipality", label:"Municipality"}, {key:"category", label:"Category"},
  {key:"declarationStatus", label:"Declaration Status"}, {key:"remarks", label:"Remarks"},
  {key:"description", label:"Description"}, {key:"coordinates", label:"Coordinates"},
];
const PA_HEADERS = ["No.","Name of Protected Area or Conservation Site","Municipality","Category","Declaration Status","Laws Applied / Ordinance No. / Registration","Remarks","Description","Latitude","Longitude","Date Updated"];

function buildPaRows(list){
  return list.map((d,i)=>[
    i+1, d.name||"", d.municipality||"", d.category||"", d.declarationStatus||"", d.declarationDetail||"",
    d.remarks||"", d.description||"", d.latitude||"", d.longitude||"", isoToDateObj(d.dateUpdated),
  ]);
}

function buildPaPrint(list, filters){
  const q = (k) => (filters && typeof filters[k]==="string" && filters[k].trim()) ? filters[k].trim() : "";
  const textParts = [];
  if(q("name")) textParts.push("Name: " + q("name"));
  if(q("remarks")) textParts.push("Remarks: " + q("remarks"));
  if(q("description")) textParts.push("Description: " + q("description"));
  if(q("coordinates")) textParts.push("Coordinates: " + q("coordinates"));
  const selFilters = PA_PRINT_FILTERS.filter(fl => !["name","remarks","description","coordinates"].includes(fl.key));
  const sel = printFilterSummary(selFilters, filters);
  const all = [...textParts, ...(sel==="None (all records)" ? [] : [sel])];
  return {
    title: "Protected Areas and Conservation Sites Records",
    filterText: all.length ? all.join("; ") : "None (all records)",
    total: list.length,
    headers: PA_HEADERS,
    rows: list.map((d,i)=>[
      i+1, d.name, d.municipality, d.category, d.declarationStatus, d.declarationDetail, d.remarks, d.description, d.latitude, d.longitude,
      d.dateUpdated ? formatDateDisplay(d.dateUpdated) : ""
    ].map(printCell)),
    colWidths: [4,14,10,11,10,13,12,17,7,7,8],
    dense: false,
  };
}

// Long text in a table cell: shows the first part, with a "Show more" / "Show less" button.
function ExpandableText({text, limit=140, prefix}){
  const [open, setOpen] = useState(false);
  const t = String(text||"");
  const long = t.length > limit;
  const shown = (!long || open) ? t : t.slice(0, limit).replace(/\s+\S*$/, "") + "…";
  return (<div>
    {prefix}{shown}
    {long && (
      <div>
        <button type="button" onClick={()=>setOpen(o=>!o)}
          style={{background:"none", border:"none", padding:0, marginTop:3, cursor:"pointer", color:"#1C6B6E", fontSize:12, fontWeight:600, textDecoration:"underline"}}>
          {open ? "Show less" : "Show more"}
        </button>
      </div>
    )}
  </div>);
}

// Dropdown that also lets the user type a NEW choice ("Add ...") and use it right away.
function SelectWithAdd({label, required, value, onChange, options, onAddOption, addLabel, placeholder, onRenameOption, onDeleteOption, usage}){
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const [managing, setManaging] = useState(false);
  const [editing, setEditing] = useState(null);     // the choice being renamed
  const [editText, setEditText] = useState("");
  const [mErr, setMErr] = useState("");
  const canManage = !!(onRenameOption && onDeleteOption);
  const saveRename = () => {
    const nn = editText.trim();
    const msg = onRenameOption(editing, nn);
    if(msg){ setMErr(msg); return; }
    if(value===editing && nn) onChange(nn);       // keep the form pointing at the renamed choice
    setEditing(null); setEditText(""); setMErr("");
  };
  const removeChoice = (o) => {
    if(!window.confirm('Delete the choice "' + o + '"?')) return;
    const msg = onDeleteOption(o);
    if(msg){ setMErr(msg); return; }
    if(value===o) onChange("");
    setMErr("");
  };
  const list = (!value || options.includes(value)) ? options : [...options, value];
  const commit = () => {
    const name = text.trim();
    if(!name){ setErr("Please type a name."); return; }
    const existing = options.find(o => o.toLowerCase()===name.toLowerCase());
    if(existing){ onChange(existing); }
    else { onAddOption(name); onChange(name); }
    setAdding(false); setText(""); setErr("");
  };
  return (<Field label={label} required={required}>
    <select value={value||""} onChange={e=>onChange(e.target.value)}>
      <option value="">{placeholder || "Select"}</option>
      {list.map(o=><option key={o} value={o}>{o}</option>)}
    </select>
    {!adding && (
      <div style={{display:"flex", gap:6, marginTop:6, flexWrap:"wrap"}}>
        <button type="button" className="btn btn-outline-teal btn-sm" onClick={()=>setAdding(true)}><Icon d={ICONS.plus} size={12} color="#1C6B6E" /> {addLabel}</button>
        {canManage && <button type="button" className="btn btn-sm" onClick={()=>{ setManaging(m=>!m); setEditing(null); setMErr(""); }}><Icon d={ICONS.edit} size={12} color="#1C6B6E" /> {managing ? "Close" : "Edit / Delete Choices"}</button>}
      </div>
    )}
    {canManage && managing && (
      <div style={{marginTop:6, padding:8, border:"1px solid var(--border)", borderRadius:8, background:"var(--bg, #f7f8f8)"}}>
        <div style={{fontSize:11, fontWeight:700, color:"var(--subtext)", marginBottom:4}}>Edit or delete choices</div>
        {options.length===0 && <div style={{fontSize:12, color:"var(--subtext)"}}>No choices yet.</div>}
        {options.map(o=>(
          <div key={o} style={{display:"flex", alignItems:"center", gap:8, padding:"4px 0", borderTop:"1px solid var(--border)"}}>
            {editing===o ? (<>
              <input type="text" value={editText} autoFocus style={{flex:1}}
                onChange={e=>{ setEditText(e.target.value); setMErr(""); }}
                onKeyDown={e=>{ if(e.key==="Enter"){ e.preventDefault(); saveRename(); } if(e.key==="Escape"){ setEditing(null); setMErr(""); } }} />
              <button type="button" className="btn btn-primary btn-sm" onClick={saveRename}>Save</button>
              <button type="button" className="btn btn-sm" onClick={()=>{ setEditing(null); setMErr(""); }}>Cancel</button>
            </>) : (<>
              <span style={{flex:1, fontSize:13}}>{o}{usage ? <span className="cell-sub"> ({usage(o)} record{usage(o)===1?"":"s"})</span> : null}</span>
              <button type="button" className="btn-ghost" title="Rename" onClick={()=>{ setEditing(o); setEditText(o); setMErr(""); }}><Icon d={ICONS.edit} color="#1C6B6E" /></button>
              <button type="button" className="btn-ghost" title="Delete" onClick={()=>removeChoice(o)}><Icon d={ICONS.trash} color="#A8442D" /></button>
            </>)}
          </div>
        ))}
        {mErr && <div style={{fontSize:12, color:"var(--danger)", marginTop:4}}>{mErr}</div>}
      </div>
    )}
    {adding && (
      <div style={{marginTop:6, padding:8, border:"1px solid var(--border)", borderRadius:8, background:"var(--bg, #f7f8f8)"}}>
        <div style={{fontSize:11, fontWeight:700, color:"var(--subtext)", marginBottom:4}}>New choice</div>
        <input type="text" value={text} autoFocus placeholder="Type the new choice"
          onChange={e=>{ setText(e.target.value); setErr(""); }}
          onKeyDown={e=>{ if(e.key==="Enter"){ e.preventDefault(); commit(); } }} />
        {err && <div style={{fontSize:12, color:"var(--danger)", marginTop:4}}>{err}</div>}
        <div style={{display:"flex", gap:6, marginTop:6}}>
          <button type="button" className="btn btn-sm" onClick={()=>{ setAdding(false); setText(""); setErr(""); }}>Cancel</button>
          <button type="button" className="btn btn-primary btn-sm" onClick={commit}>Add</button>
        </div>
      </div>
    )}
  </Field>);
}

const emptyProtectedArea = {
  name: "", municipality: "", category: "", declarationStatus: "", declarationDetail: "",
  remarks: "", description: "", latitude: "", longitude: "", dateUpdated: ""
};

function ProtectedAreaForm({initial, options, onAddOption, onRenameOption, onDeleteOption, usage, onCancel, onSave}){
  const [f, setF] = useState(() => ({...emptyProtectedArea, ...(initial||{})}));
  const set = (k) => (e) => {
    const v = e && e.target ? e.target.value : e;
    setF(prev=>({...prev, [k]: v}));
  };
  const detailLabel = paDetailLabel(f.declarationStatus);
  const submit = () => {
    if(!f.name.trim() || !f.municipality || !f.category){
      alert("Please complete the name, municipality and category.");
      return;
    }
    const lat = String(f.latitude||"").trim(), lng = String(f.longitude||"").trim();
    // Coordinates never block saving: a missing or unusual value only shows a warning you can accept.
    if(!lat || !lng){
      if(!window.confirm("Warning: the " + (!lat && !lng ? "latitude and longitude are" : (!lat ? "latitude is" : "longitude is")) + " blank.\n\nSave this record anyway?")) return;
    } else if(isNaN(Number(lat)) || Math.abs(Number(lat))>90 || isNaN(Number(lng)) || Math.abs(Number(lng))>180){
      if(!window.confirm("Warning: the coordinates are not in decimal format (e.g. Latitude 12.6625, Longitude 120.4855).\n\nSave this record anyway?")) return;
    }
    const { operational: _removed, ...clean } = f;   // Operational Status no longer exists
    onSave({...clean, latitude: lat, longitude: lng, name: f.name.trim(), declarationDetail: detailLabel ? (f.declarationDetail||"").trim() : ""});
  };
  return (<div>
    <div className="form-grid">
      <div style={{gridColumn:"1 / -1"}}>
        <Field label="Name of Protected Area or Conservation Site" required>
          <input type="text" value={f.name} onChange={set("name")} placeholder="e.g. Apo Reef Natural Park" />
        </Field>
      </div>
      <Field label="Municipality" required>
        <select value={f.municipality} onChange={set("municipality")}>
          <option value="">Select municipality</option>
          {MUNICIPALITIES.map(m=><option key={m} value={m}>{m}</option>)}
        </select>
      </Field>
      <SelectWithAdd label="Category" required value={f.category} onChange={set("category")}
        options={options.category} onAddOption={(n)=>onAddOption("category", n)} addLabel="Add Category" placeholder="Select category"
        onRenameOption={(o,n)=>onRenameOption("category", o, n)} onDeleteOption={(o)=>onDeleteOption("category", o)} usage={(o)=>usage("category", o)} />
      <SelectWithAdd label="Declaration Status" value={f.declarationStatus}
        onChange={(v)=>setF(prev=>({...prev, declarationStatus: v}))}
        options={options.declaration} onAddOption={(n)=>onAddOption("declaration", n)} addLabel="Add Declaration Status" placeholder="Select status"
        onRenameOption={(o,n)=>onRenameOption("declaration", o, n)} onDeleteOption={(o)=>onDeleteOption("declaration", o)} usage={(o)=>usage("declaration", o)} />
      {detailLabel && (
        <div style={{gridColumn:"1 / -1"}}>
          <Field label={detailLabel}>
            <input type="text" value={f.declarationDetail||""} onChange={set("declarationDetail")} placeholder={paDetailPlaceholder(f.declarationStatus)} />
          </Field>
        </div>
      )}
      <Field label="Latitude"><input type="text" value={f.latitude||""} onChange={set("latitude")} placeholder="e.g. 12.6625" /></Field>
      <Field label="Longitude"><input type="text" value={f.longitude||""} onChange={set("longitude")} placeholder="e.g. 120.4855" /></Field>
      <Field label="Date Updated">
        <input type="text" value={f.dateUpdated ? formatDateDisplay(f.dateUpdated) : ""} placeholder="Set automatically when you save" disabled readOnly />
      </Field>
      <div style={{gridColumn:"1 / -1"}}>
        <Field label="Description">
          <textarea rows={4} value={f.description||""} onChange={set("description")} placeholder="Describe the protected area or conservation site" style={{width:"100%", resize:"vertical"}} />
        </Field>
      </div>
      <div style={{gridColumn:"1 / -1"}}>
        <Field label="Remarks">
          <textarea rows={3} value={f.remarks||""} onChange={set("remarks")} placeholder="Any remarks or notes about this record" style={{width:"100%", resize:"vertical"}} />
        </Field>
      </div>
    </div>
    <div className="form-actions">
      <button className="btn" onClick={onCancel}>Cancel</button>
      <button className="btn btn-primary" onClick={submit}>Save Record</button>
    </div>
  </div>);
}

function ProtectedAreasSection({data, setData, isAdmin, options: savedOptions, setOptions}){
  const [view, setView] = useState("dashboard");
  const [printing, setPrinting] = useState(false);
  const [filters, setFilters] = useState({});
  const [modal, setModal] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  // choices = saved list + anything found in the records
  const options = useMemo(()=>{
    const base = mergePaOptions(savedOptions);
    const extra = (k, field) => [...new Set(data.map(d=>d[field]).filter(v=>v && !base[k].includes(v)))];
    return {
      category: [...base.category, ...extra("category","category")],
      declaration: [...base.declaration, ...extra("declaration","declarationStatus")],
    };
  }, [savedOptions, data]);

  // Operational Status was removed: clear it from any existing record
  useEffect(()=>{
    if(data.some(d => d && Object.prototype.hasOwnProperty.call(d, "operational"))){
      setData(prev => prev.map(d => { const { operational, ...rest } = d; return rest; }));
    }
  }, [data]);

  const addOption = (kind, name) => {
    setOptions(prev => {
      const cur = mergePaOptions(prev);
      if(cur[kind].some(o=>o.toLowerCase()===name.toLowerCase())) return prev;
      return {...cur, [kind]: [...cur[kind], name], _v:2};
    });
  };

  // Edit / delete the choices of the Category and Declaration Status dropdowns
  const choiceField = {category:"category", declaration:"declarationStatus"};
  const countUse = (kind, name) => data.filter(d => d[choiceField[kind]]===name).length;
  const renameOption = (kind, oldName, newName) => {
    const nn = String(newName||"").trim();
    if(!nn) return "Please type a name.";
    if(nn===oldName) return "";
    if(options[kind].some(o => o!==oldName && o.toLowerCase()===nn.toLowerCase())) return "That choice already exists.";
    setOptions(prev => {
      const cur = mergePaOptions(prev);
      const list = cur[kind].includes(oldName) ? cur[kind].map(o => o===oldName ? nn : o) : [...cur[kind], nn];
      return {...cur, [kind]: list, _v:2};
    });
    const field = choiceField[kind];
    setData(prev => prev.map(d => d[field]===oldName ? {...d, [field]: nn} : d));   // records follow the new name
    return "";
  };
  const deleteOption = (kind, name) => {
    const n = countUse(kind, name);
    if(n>0) return 'Cannot delete "' + name + '": it is used by ' + n + ' record' + (n>1 ? "s" : "") + '. Change those records first, or rename the choice instead.';
    setOptions(prev => {
      const cur = mergePaOptions(prev);
      return {...cur, [kind]: cur[kind].filter(o => o!==name), _v:2};
    });
    return "";
  };

  const filterOptions = useMemo(()=>({
    municipality: MUNICIPALITIES,
    category: options.category,
    declarationStatus: options.declaration,
  }), [options]);

  const filtered = useMemo(()=>data.filter(d=>{
    const nq = (filters.name||"").trim().toLowerCase();
    if(nq && !(d.name||"").toLowerCase().includes(nq)) return false;
    const rq = (filters.remarks||"").trim().toLowerCase();
    if(rq && !(d.remarks||"").toLowerCase().includes(rq)) return false;
    const dq = (filters.description||"").trim().toLowerCase();
    if(dq && !((d.description||"")+" "+(d.declarationDetail||"")).toLowerCase().includes(dq)) return false;
    const cq = (filters.coordinates||"").trim().toLowerCase();
    if(cq && !((d.latitude||"")+" "+(d.longitude||"")).toLowerCase().includes(cq)) return false;
    if(!matchSel(filters.municipality, d.municipality)) return false;
    if(!matchSel(filters.category, d.category)) return false;
    if(!matchSel(filters.declarationStatus, d.declarationStatus||"")) return false;
    return true;
  }), [data, filters]);

  const countBy = (fn, blank) => {
    const m = {}; data.forEach(d=>{ const k = fn(d) || blank; m[k]=(m[k]||0)+1; });
    return Object.entries(m).map(([name,count])=>({name,count,value:count})).sort((a,b)=>b.count-a.count);
  };
  const byMunicipality = useMemo(()=>countBy(d=>d.municipality, "Not Specified"), [data]);
  const byCategory = useMemo(()=>countBy(d=>d.category, "Not Specified"), [data]);
  const byDeclaration = useMemo(()=>countBy(d=>d.declarationStatus, "Not Specified"), [data]);

  const save = (f) => {
    const stamped = {...f, dateUpdated: dateToISO(new Date())};   // Date Updated is set automatically on every save
    if(modal.mode==="edit"){
      setData(prev=>prev.map(d=> d.id===modal.item.id ? {...stamped, id:d.id} : d));
    } else {
      setData(prev=>[...prev, {...stamped, id:"PA-"+Date.now()}]);
    }
    setModal(null);
  };
  const handleDelete = () => {
    setData(prev => prev.filter(d => d.id !== toDelete.id));
    setToDelete(null);
  };

  return (<div>
    <div className="toolbar-row">
      <div className="view-toggle">
        <button className={view==="dashboard"?"active":""} onClick={()=>setView("dashboard")}>Dashboard</button>
        <button className={view==="records"?"active":""} onClick={()=>setView("records")}>Records</button>
      </div>
      <div style={{display:"flex", gap:8, flexWrap:"wrap", alignItems:"center"}}>
        {view==="records" && (
          <button className="btn btn-outline-teal btn-sm" onClick={()=>{ if(!filtered.length){ alert("No records to print for this selection."); return; } setPrinting(true); }}>
            <PrintIcon /> Print Report
          </button>
        )}
        {isAdmin && (
          <button className="btn btn-primary" onClick={()=>setModal({mode:"add"})}><Icon d={ICONS.plus} size={15} color="#fff" /> Add Protected Area / Conservation Site</button>
        )}
      </div>
    </div>

    {view==="dashboard" ? (
      <div>
        <div className="stat-cards">
          <StatCard label="Total Protected Areas & Conservation Sites" value={data.length} />
          <StatCard label="Municipalities Covered" value={new Set(data.map(d=>d.municipality).filter(Boolean)).size} />
          {options.declaration.map(s => <StatCard key={s} label={s} value={data.filter(d=>d.declarationStatus===s).length} />)}
        </div>
        <div className="charts-grid">
          <div className="panel">
            <div className="panel-title">Per Municipality</div>
            <BarList data={byMunicipality} color="#1C6B6E" />
          </div>
          <div className="panel">
            <div className="panel-title">Per Category</div>
            <Donut data={byCategory} total={data.length} />
          </div>
          <div className="panel span-2">
            <div className="panel-title">Per Declaration Status</div>
            <BarList data={byDeclaration} color="#0E3B3C" />
          </div>
        </div>
      </div>
    ) : (
      <div>
        <FilterBar filters={filters} setFilters={setFilters} options={filterOptions} fields={[
          {key:"name", label:"Name", type:"search", placeholder:"Search by name"},
          {key:"municipality", label:"Municipality"},
          {key:"category", label:"Category"},
          {key:"declarationStatus", label:"Declaration Status"},
          {key:"remarks", label:"Remarks", type:"search", placeholder:"Search remarks"},
          {key:"description", label:"Description", type:"search", placeholder:"Search description / laws / ordinance"},
          {key:"coordinates", label:"Coordinates", type:"search", placeholder:"Search latitude / longitude"},
        ]} />
        <div className="table-wrap">
          <table className="table-even">
            {(() => {
              const cols = ["Name","Municipality","Category","Declaration Status","Remarks","Description","Coordinates","Date Updated","Actions"];
              const weights = cols.map(h => h==="Description" ? 2.2 : (h==="Name" ? 1.4 : (h==="Declaration Status" ? 1.6 : (h==="Remarks" ? 1.6 : 1))));
              const wSum = weights.reduce((x,y)=>x+y, 0);
              return (<React.Fragment>
                <colgroup>{cols.map((h,i)=><col key={h} style={{width:(weights[i]*100/wSum).toFixed(4)+"%"}} />)}</colgroup>
                <thead><tr>{cols.map(h=><th key={h}>{h}</th>)}</tr></thead>
              </React.Fragment>);
            })()}
            <tbody>
              {filtered.map((d,i)=>(
                <tr key={d.id} className={i%2?"odd":""}>
                  <td><div style={{fontWeight:600}}>{d.name}</div></td>
                  <td>{d.municipality}</td>
                  <td>{d.category || <span className="cell-sub">—</span>}</td>
                  <td>
                    {d.declarationStatus ? <Pill tone={declarationTone(d.declarationStatus)}>{d.declarationStatus}</Pill> : <span className="cell-sub">—</span>}
                    {d.declarationDetail && <div className="cell-sub" style={{marginTop:4}}><ExpandableText text={d.declarationDetail} limit={70} prefix={paDetailLabel(d.declarationStatus) + ": "} /></div>}
                  </td>
                  <td>{d.remarks ? <ExpandableText text={d.remarks} limit={100} /> : <span className="cell-sub">—</span>}</td>
                  <td>{d.description ? <ExpandableText text={d.description} limit={160} /> : <span className="cell-sub">—</span>}</td>
                  <td>{(d.latitude || d.longitude) ? <div>{d.latitude || "—"}<br/>{d.longitude || "—"}</div> : <span className="cell-sub">—</span>}</td>
                  <td>{d.dateUpdated ? formatDateDisplay(d.dateUpdated) : <span className="cell-sub">—</span>}</td>
                  <td>
                    <div style={{display:"flex",gap:10}}>
                      {isAdmin && (
                        <>
                          <button className="btn-ghost" onClick={()=>setModal({mode:"edit", item:d})}><Icon d={ICONS.edit} color="#1C6B6E" /></button>
                          <button className="btn-ghost" onClick={()=>setToDelete(d)}><Icon d={ICONS.trash} color="#A8442D" /></button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length===0 && <tr><td colSpan="9" className="empty-row">No protected areas or conservation sites match these filters.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    )}

    {printing && <RecordsPrintReport {...buildPaPrint(filtered, filters)} onDone={()=>setPrinting(false)} />}
    {modal && isAdmin && (
      <Modal title={modal.mode==="edit" ? "Edit Protected Area / Conservation Site" : "Add Protected Area / Conservation Site"} onClose={()=>setModal(null)}>
        <ProtectedAreaForm initial={modal.item} options={options} onAddOption={addOption} onRenameOption={renameOption} onDeleteOption={deleteOption} usage={countUse} onCancel={()=>setModal(null)} onSave={save} />
      </Modal>
    )}
    {toDelete && (
      <ConfirmDialog text={'Delete "'+toDelete.name+'"? This cannot be undone.'} onCancel={()=>setToDelete(null)} onConfirm={handleDelete} />
    )}
  </div>);
}


// ======================================================================
// SECTION 14 of 22: js/cbto.jsx
// ======================================================================
/**
 * CBTO SCREEN: community-based tourism organizations list and form.
 */

const emptyCbto = {
  municipality: "", nameAddress: "", contactPersonNumber: "",
  maleMembers: "", femaleMembers: "", natureOfActivity: "", purpose: "",
};

function CbtoForm({initial, onCancel, onSave}){
  const [f, setF] = useState(initial || emptyCbto);
  const set = (k) => (e) => {
    const v = e && e.target ? e.target.value : e;
    setF(prev=>({...prev, [k]: v}));
  };
  const submit = () => {
    if(!f.municipality || !f.nameAddress){
      alert("Please complete municipality and name/address of the CBTO.");
      return;
    }
    onSave(f);
  };
  return (<div>
    <div className="form-grid">
      <Field label="Municipality" required>
        <select value={f.municipality} onChange={set("municipality")}>
          <option value="">Select municipality</option>
          {MUNICIPALITIES.map(m=><option key={m} value={m}>{m}</option>)}
        </select>
      </Field>
      <Field label="Name and Address of CBTO" required><input type="text" value={f.nameAddress} onChange={set("nameAddress")} placeholder="e.g. Sablayan Fisherfolk Tourism Assoc., Brgy. Poblacion" /></Field>
      <div style={{gridColumn:"1 / -1"}}>
        <Field label="Contact Person and Number"><input type="text" value={f.contactPersonNumber} onChange={set("contactPersonNumber")} placeholder="e.g. Juan Dela Cruz, 0917-000-0000" /></Field>
      </div>
      <Field label="Number of Male Members"><input type="text" inputMode="numeric" value={f.maleMembers} onChange={set("maleMembers")} placeholder="0" /></Field>
      <Field label="Number of Female Members"><input type="text" inputMode="numeric" value={f.femaleMembers} onChange={set("femaleMembers")} placeholder="0" /></Field>
      <div style={{gridColumn:"1 / -1"}}>
        <Field label="Total Members"><input type="text" value={cbtoTotalMembers(f)} disabled /></Field>
      </div>
      <div style={{gridColumn:"1 / -1"}}>
        <Field label="Nature of Activity in the Destination"><input type="text" value={f.natureOfActivity} onChange={set("natureOfActivity")} placeholder="e.g. Guided boat tours, mangrove conservation" /></Field>
      </div>
      <div style={{gridColumn:"1 / -1"}}>
        <Field label="Purpose / Objective"><input type="text" value={f.purpose} onChange={set("purpose")} placeholder="e.g. Livelihood generation for local fisherfolk" /></Field>
      </div>
    </div>
    <div className="form-actions">
      <button className="btn" onClick={onCancel}>Cancel</button>
      <button className="btn btn-primary" onClick={submit}>Save CBTO</button>
    </div>
  </div>);
}

function CbtoSection({data, setData, isAdmin}){
  const [view, setView] = useState("dashboard");
  const [printing, setPrinting] = useState(false);
  const [filters, setFilters] = useState({});
  const [modal, setModal] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  const options = useMemo(()=>({ municipality: MUNICIPALITIES }), []);

  const filtered = useMemo(()=>data.filter(d=>{
    if(filters.nameAddress && !(d.nameAddress||"").toLowerCase().includes(filters.nameAddress.toLowerCase())) return false;
    if(!matchSel(filters.municipality, d.municipality)) return false;
    return true;
  }).sort((a,b)=>(a.municipality+a.nameAddress).localeCompare(b.municipality+b.nameAddress)), [data, filters]);

  const byMunicipality = useMemo(()=>{
    const m = {}; data.forEach(d=>{ m[d.municipality]=(m[d.municipality]||0)+1; });
    return Object.entries(m).map(([name,count])=>({name,count})).sort((a,b)=>b.count-a.count);
  }, [data]);

  const totalMale = data.reduce((s,d)=>s+(Number(d.maleMembers)||0),0);
  const totalFemale = data.reduce((s,d)=>s+(Number(d.femaleMembers)||0),0);

  const save = (f) => {
    if(modal.mode==="edit"){
      setData(prev=>prev.map(d=> d.id===modal.item.id ? {...f, id:d.id} : d));
    } else {
      setData(prev=>[...prev, {...f, id:"C-"+Date.now()}]);
    }
    setModal(null);
  };
  const handleDelete = () => {
    setData(prev => prev.filter(d => d.id !== toDelete.id));
    setToDelete(null);
  };

  return (<div>
    <SingleSheetToolbar
      title="CBTO" sheetName="CBTOs" headers={CBTO_HEADERS} buildRows={buildCbtoRows}
      data={data} setData={setData} parseRow={parseCbtoRow}
      dedupeKey={d=>(d.nameAddress+"|"+d.municipality).toLowerCase()}
      idPrefix="C" isAdmin={isAdmin} filenamePrefix="CBTO-Directory"
    />
    <div className="toolbar-row">
      <div className="view-toggle">
        <button className={view==="dashboard"?"active":""} onClick={()=>setView("dashboard")}>Dashboard</button>
        <button className={view==="records"?"active":""} onClick={()=>setView("records")}>Records</button>
      </div>
      <div style={{display:"flex", gap:8, flexWrap:"wrap", alignItems:"center"}}>
        {view==="records" && (
          <button className="btn btn-outline-teal btn-sm" onClick={()=>{ if(!filtered.length){ alert("No records to print for this selection."); return; } setPrinting(true); }}>
            <PrintIcon /> Print Report
          </button>
        )}
        {isAdmin && (
          <button className="btn btn-primary" onClick={()=>setModal({mode:"add"})}><Icon d={ICONS.plus} size={15} color="#fff" /> Add CBTO</button>
        )}
      </div>
    </div>

    {view==="dashboard" ? (
      <div>
        <div className="stat-cards">
          <StatCard label="Total CBTOs" value={data.length} />
          <StatCard label="Total Members" value={totalMale+totalFemale} />
          <StatCard label="Male Members" value={totalMale} />
          <StatCard label="Female Members" value={totalFemale} />
          <StatCard label="Municipalities Covered" value={new Set(data.map(d=>d.municipality)).size} />
        </div>
        <div className="charts-grid">
          <div className="panel span-2">
            <div className="panel-title">CBTOs Per Municipality</div>
            <BarList data={byMunicipality} color="#1C6B6E" />
          </div>
        </div>
      </div>
    ) : (
      <div>
        <FilterBar filters={filters} setFilters={setFilters} options={options} fields={[
          {key:"nameAddress", label:"CBTO Name", type:"search", placeholder:"Search by name"},
          {key:"municipality", label:"Municipality"},
        ]} />
        <div className="table-wrap">
          <table>
            <thead><tr>{["Municipality","Name and Address of CBTO","Contact Person and Number","Male","Female","Total Members","Nature of Activity","Purpose/Objective","Actions"].map(h=><th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {filtered.map((d,i)=>(
                <tr key={d.id} className={i%2?"odd":""}>
                  <td>{d.municipality}</td>
                  <td>{d.nameAddress}</td>
                  <td>{d.contactPersonNumber}</td>
                  <td>{d.maleMembers}</td>
                  <td>{d.femaleMembers}</td>
                  <td>{cbtoTotalMembers(d)}</td>
                  <td>{d.natureOfActivity}</td>
                  <td>{d.purpose}</td>
                  <td>
                    <div className="actions-cell">
                      {isAdmin && (<>
                        <button className="btn-ghost" onClick={()=>setModal({mode:"edit", item:d})}><Icon d={ICONS.edit} color="#1C6B6E" /></button>
                        <button className="btn-ghost" onClick={()=>setToDelete(d)}><Icon d={ICONS.trash} color="#A8442D" /></button>
                      </>)}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length===0 && <tr><td colSpan="9" className="empty-row">No CBTOs match these filters.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    )}

    {printing && <RecordsPrintReport {...buildCbtosPrint(filtered, filters)} onDone={()=>setPrinting(false)} />}
    {modal && isAdmin && (
      <Modal title={modal.mode==="edit" ? "Edit CBTO" : "Add CBTO"} onClose={()=>setModal(null)}>
        <CbtoForm initial={modal.item} onCancel={()=>setModal(null)} onSave={save} />
      </Modal>
    )}
    {toDelete && (
      <ConfirmDialog text={'Delete "'+toDelete.nameAddress+'"? This cannot be undone.'} onCancel={()=>setToDelete(null)} onConfirm={handleDelete} />
    )}
  </div>);
}


// ======================================================================
// SECTION 15 of 22: js/directory.jsx
// ======================================================================
/**
 * DIRECTORY SCREEN: tourism officers / contacts directory, list and form.
 */

const emptyDirectoryRecord = {
  provinceCity: "", municipality: "", name: "", position: "", officeAgency: "",
  contact: "", email: "", category: "Tourism Officer",
  years: [String(new Date().getFullYear())], year: String(new Date().getFullYear()),
  termStart: "", termEnd: "",
  status: "Active",
};

// Columns of the printed Directory report: [heading, width %, value]
const DIR_PRINT_COLS = [
  ["Province/City", 12, d=>d.provinceCity || "—"],
  ["Municipality", 13, d=>d.municipality || "—"],
  ["Name", 17, d=>d.name || "—"],
  ["Position/Designation", 18, d=>d.position || "—"],
  ["Office/Agency", 16, d=>d.officeAgency || "—"],
  ["Contact Number", 11, d=>d.contact || "—"],
  ["Email Address", 13, d=>d.email || "—"],
  ["Term", 12, d=>formatDirectoryTerm(d) || "—"],
];

const DIRECTORY_PLURALS = {"Elected Official":"Elected Officials","PTC Member":"PTC Members","Department Head":"Department Heads","Tourism Officer":"Tourism Officers","Others":"Others"};

function DirectoryForm({initial, onCancel, onSave, existingData, officeOptions, categories, onAddCategory, onRenameCategory, categoryCount}){
  const [f, setF] = useState(() => normalizeDirectoryRecord(initial || emptyDirectoryRecord));
  const [dupeWarning, setDupeWarning] = useState(null);
  // Year picker: tick one or many years (e.g. every year of a 3-year term)
  const curYear = new Date().getFullYear();
  const [customYear, setCustomYear] = useState("");
  const years = f.years || [];
  const setYears = (arr) => {
    const clean = [...new Set(arr)].sort();
    setF(prev=>({...prev, years: clean, year: clean.join(", ")}));
  };
  const toggleYear = (y) => setYears(years.includes(y) ? years.filter(x=>x!==y) : [...years, y]);
  const pad2 = n => String(n).padStart(2,"0");
  // Term start / end pickers (month + year). Choosing one part fills a sensible default for the other.
  const splitTerm = v => { const m = /^(\d{4})-(\d{2})$/.exec(v||""); return m ? [m[1], String(Number(m[2]))] : ["",""]; };
  const setTermPart = (key, part, val) => setF(prev=>{
    let [y, mo] = splitTerm(prev[key]);
    if(part==="y") y = val; else mo = val;
    if(!y && !mo) return {...prev, [key]: ""};
    if(!y) y = (splitTerm(prev.termStart)[0]) || String(curYear);
    if(!mo) mo = String(TERM_DEFAULT_MONTH);
    return {...prev, [key]: y+"-"+pad2(Number(mo))};
  });
  const clearTerm = () => setF(prev=>({...prev, termStart:"", termEnd:""}));
  const addCustomYear = () => {
    const y = customYear.trim();
    if(!/^\d{4}$/.test(y)){ alert("Please type a 4-digit year, e.g. 2030."); return; }
    setYears([...years, y]);
    setCustomYear("");
  };
  const numericYears = years.map(Number).filter(n=>!isNaN(n));
  const yearLo = Math.min(curYear-6, ...numericYears), yearHi = Math.max(curYear+8, ...numericYears);
  const yearChoices = [...new Set([
    ...Array.from({length: yearHi-yearLo+1}, (_,i)=>String(yearLo+i)),
    ...years,
  ])].sort();
  // Add / Edit category: small inline editor under the Category dropdown
  const [catMode, setCatMode] = useState(null);   // null | "add" | "edit"
  const [catText, setCatText] = useState("");
  const [catError, setCatError] = useState("");
  const startCat = (mode) => { setCatMode(mode); setCatText(mode==="edit" ? f.category : ""); setCatError(""); };
  const cancelCat = () => { setCatMode(null); setCatText(""); setCatError(""); };
  const saveCat = () => {
    const name = catText.trim().replace(/\s+/g, " ");
    if(!name){ setCatError("Please type a category name."); return; }
    let err = "";
    if(catMode==="add") err = onAddCategory(name);
    else if(name !== f.category) err = onRenameCategory(f.category, name);
    if(err){ setCatError(err); return; }
    setF(prev=>({...prev, category: name}));
    cancelCat();
  };
  const set = (k) => (e) => {
    const v = e && e.target ? e.target.value : e;
    setF(prev=>({...prev, [k]: v}));
  };

  const finalizeSave = (cleaned) => onSave(cleaned);

  const submit = () => {
    if(!f.name || !f.municipality || !f.category || (!years.length && !f.termStart && !f.termEnd)){
      alert("Please complete name, municipality, category, and either tick at least one year or set the term of office.");
      return;
    }
    if(f.termStart && f.termEnd && f.termEnd < f.termStart){
      alert("Term End cannot be earlier than Term Start.");
      return;
    }
    const dupes = findPossibleDirectoryDuplicates(f, existingData, f.id);
    if(dupes.length){
      setDupeWarning(dupes);
      return;
    }
    finalizeSave(f);
  };
  const confirmSaveAnyway = () => {
    setDupeWarning(null);
    finalizeSave(f);
  };

  if(dupeWarning){
    return (<div>
      <div style={{background:"var(--danger-soft)", border:"1px solid var(--danger)", borderRadius:10, padding:16}}>
        <div style={{fontWeight:700, color:"var(--danger)", fontSize:15, marginBottom:6}}>Possible Duplicate Record</div>
        <div style={{fontSize:13, color:"var(--text)", marginBottom:12}}>
          A directory record with the same or similar name already exists for this municipality, year, and category. Please review before saving.
        </div>
        <div style={{background:"#fff", border:"1px solid var(--border)", borderRadius:8, overflow:"hidden"}}>
          {dupeWarning.map(d=>(
            <div key={d.id} style={{padding:"8px 12px", borderTop:"1px solid var(--border)"}}>
              <div style={{fontWeight:600, fontSize:13}}>{d.name} — {d.position || "No position on record"}</div>
              <div style={{fontSize:12, color:"var(--subtext)"}}>{d.municipality || "—"} · {d.year || "—"} · {d.category || "—"}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="form-actions">
        <button className="btn" onClick={()=>setDupeWarning(null)}>Cancel / Go Back</button>
        <button className="btn btn-primary" onClick={confirmSaveAnyway}>Continue Saving Anyway</button>
      </div>
    </div>);
  }

  return (<div>
    <div className="form-grid">
      <Field label="Province/City"><input type="text" value={f.provinceCity} onChange={set("provinceCity")} placeholder="e.g. Occidental Mindoro" /></Field>
      <Field label="Municipality" required>
        <input type="text" list="directory-municipality-options" value={f.municipality} onChange={set("municipality")} placeholder="e.g. Mamburao, or any municipality/province" />
        <datalist id="directory-municipality-options">
          {[PROVINCE_NAME, ...MUNICIPALITIES].map(m=><option key={m} value={m} />)}
        </datalist>
      </Field>
      <Field label="Name" required><input type="text" value={f.name} onChange={set("name")} placeholder="Full name" /></Field>
      <Field label="Position/Designation"><input type="text" value={f.position} onChange={set("position")} placeholder="e.g. Municipal Tourism Officer II" /></Field>
      <Field label="Office/Agency">
        <input type="text" list="directory-office-options" value={f.officeAgency} onChange={set("officeAgency")} placeholder="e.g. Municipal Tourism Office, MENRO, MSWDO" />
        <datalist id="directory-office-options">
          {(officeOptions||[]).map(o=><option key={o} value={o} />)}
        </datalist>
      </Field>
      <Field label="Contact Number"><input type="text" value={f.contact} onChange={set("contact")} /></Field>
      <Field label="Email Address"><input type="email" value={f.email} onChange={set("email")} /></Field>
      <Field label="Category" required>
        <select value={f.category} onChange={set("category")}>
          {(categories.includes(f.category) ? categories : [...categories, f.category]).map(o=><option key={o} value={o}>{o}</option>)}
        </select>
        {!catMode && (
          <div style={{display:"flex", gap:6, marginTop:6}}>
            <button type="button" className="btn btn-outline-teal btn-sm" onClick={()=>startCat("add")}><Icon d={ICONS.plus} size={12} color="#1C6B6E" /> Add Category</button>
            <button type="button" className="btn btn-outline-teal btn-sm" onClick={()=>startCat("edit")}><Icon d={ICONS.edit} size={12} color="#1C6B6E" /> Edit Category</button>
          </div>
        )}
        {catMode && (
          <div style={{marginTop:6, padding:8, border:"1px solid var(--border)", borderRadius:8, background:"var(--bg, #f7f8f8)"}}>
            <div style={{fontSize:11, fontWeight:700, color:"var(--subtext)", marginBottom:4}}>
              {catMode==="add" ? "New category name" : "Rename \"" + f.category + "\""}
            </div>
            <input type="text" value={catText} autoFocus onChange={e=>{ setCatText(e.target.value); setCatError(""); }}
              onKeyDown={e=>{ if(e.key==="Enter"){ e.preventDefault(); saveCat(); } }}
              placeholder={catMode==="add" ? "e.g. Barangay Official" : "New name"} />
            {catMode==="edit" && (
              <div style={{fontSize:11, color:"var(--subtext)", marginTop:4}}>
                Renaming applies to all {categoryCount(f.category)} record(s) using this category.
              </div>
            )}
            {catError && <div style={{fontSize:12, color:"var(--danger)", marginTop:4}}>{catError}</div>}
            <div style={{display:"flex", gap:6, marginTop:6}}>
              <button type="button" className="btn btn-sm" onClick={cancelCat}>Cancel</button>
              <button type="button" className="btn btn-primary btn-sm" onClick={saveCat}>{catMode==="add" ? "Add" : "Save Name"}</button>
            </div>
          </div>
        )}
      </Field>      <div className="field" style={{gridColumn:"1 / -1"}}>
        <span className="field-label">Year(s) <span className="req">*</span> <span style={{fontWeight:400}}>— tick every year covered, or leave blank and set the term of office below</span></span>
        <div className="year-picker">
          <div className="year-chips">
            {yearChoices.map(y=>(
              <button type="button" key={y} className={"year-chip" + (years.includes(y) ? " on" : "")} aria-pressed={years.includes(y)} onClick={()=>toggleYear(y)}>{y}</button>
            ))}
          </div>
          <div className="year-term-row">
            <span>Other year:</span>
            <input type="text" inputMode="numeric" maxLength={4} value={customYear} placeholder="e.g. 2040"
              onChange={e=>setCustomYear(e.target.value.replace(/\D/g,""))}
              onKeyDown={e=>{ if(e.key==="Enter"){ e.preventDefault(); addCustomYear(); } }} style={{width:90}} />
            <button type="button" className="btn btn-sm" onClick={addCustomYear}>Add</button>
            <button type="button" className="btn btn-sm" onClick={()=>setYears([])} disabled={!years.length}>Clear years</button>
          </div>
          <div className="year-term-row" style={{marginTop:8}}>
            <span><b>Term of office</b> (optional):</span>
            <span>Start</span>
            <select value={splitTerm(f.termStart)[1]} onChange={e=>setTermPart("termStart","m",e.target.value)} aria-label="Term start month">
              <option value="">Month</option>
              {TERM_MONTHS.map((n,i)=><option key={n} value={String(i+1)}>{n}</option>)}
            </select>
            <select value={splitTerm(f.termStart)[0]} onChange={e=>setTermPart("termStart","y",e.target.value)} aria-label="Term start year">
              <option value="">Year</option>
              {yearChoices.map(y=><option key={y} value={y}>{y}</option>)}
            </select>
            <span>End</span>
            <select value={splitTerm(f.termEnd)[1]} onChange={e=>setTermPart("termEnd","m",e.target.value)} aria-label="Term end month">
              <option value="">Month</option>
              {TERM_MONTHS.map((n,i)=><option key={n} value={String(i+1)}>{n}</option>)}
            </select>
            <select value={splitTerm(f.termEnd)[0]} onChange={e=>setTermPart("termEnd","y",e.target.value)} aria-label="Term end year">
              <option value="">Year</option>
              {[...new Set([...yearChoices, String(yearHi+1), String(yearHi+2)])].sort().map(y=><option key={y} value={y}>{y}</option>)}
            </select>
            <button type="button" className="btn btn-sm" onClick={clearTerm} disabled={!f.termStart && !f.termEnd}>Clear term</button>
          </div>
          <div className="year-selected">Selected: {years.length ? <b>{years.join(", ")}</b> : <i>none yet</i>}</div>
        </div>
      </div>
      <Field label="Status">
        <select value={f.status} onChange={set("status")}>
          {DIRECTORY_STATUSES.map(o=><option key={o} value={o}>{o}</option>)}
        </select>
      </Field>
    </div>
    <div className="form-actions">
      <button className="btn" onClick={onCancel}>Cancel</button>
      <button className="btn btn-primary" onClick={submit}>Save Record</button>
    </div>
  </div>);
}

function directoryCategoryTone(category){
  if(category==="Elected Official") return "gold";
  if(category==="Department Head") return "navy";
  if(category==="Others") return "grey";
  return "teal"; // Tourism Officer, PTC Member
}

function DirectoryViewInfo({item, onEdit, onClose, isAdmin}){
  if(!item) return null;
  return (<div>
    <div className="view-readonly-banner"><Icon d={ICONS.eye} size={14} color="#1C6B6E" /> Read-only view — no changes can be made here. Use Edit to modify this record.</div>
    <div className="view-grid">
      <ViewField label="Province/City" value={item.provinceCity} />
      <ViewField label="Municipality" value={item.municipality} />
      <ViewField label="Name" value={item.name} />
      <ViewField label="Position/Designation" value={item.position} />
      <ViewField label="Office/Agency" value={item.officeAgency} />
      <ViewField label="Contact Number" value={item.contact} />
      <ViewField label="Email Address" value={item.email} />
      <ViewField label="Category" value={item.category} />
      <ViewField label={(item.years||[]).length>1 ? "Years" : "Year"} value={item.year} />
      <ViewField label="Term of Office" value={formatDirectoryTerm(item)} />
      <ViewField label="Status" value={item.status} />
    </div>
    <div className="form-actions">
      <button className="btn" onClick={onClose}>Close</button>
      {isAdmin && (
        <button className="btn btn-primary" onClick={onEdit}><Icon d={ICONS.edit} size={13} color="#fff" /> Edit This Record</button>
      )}
    </div>
  </div>);
}

// Directory: general directory of tourism-related personnel (formerly "Tourism Officers
// Directory"). All records are non-destructively normalized via normalizeDirectoryRecord
// so existing officer entries keep working and display as "Tourism Officer".
function DirectorySection({data: rawData, setData, isAdmin, categories: savedCategories, setCategories}){
  const data = useMemo(()=>rawData.map(normalizeDirectoryRecord), [rawData]);

  // Category list = the saved list + any category found in records (e.g. from an Excel import)
  const categories = useMemo(()=>{
    const base = (savedCategories && savedCategories.length) ? savedCategories : DIRECTORY_CATEGORIES;
    const extra = [...new Set(data.map(d=>d.category).filter(c=>c && !base.includes(c)))];
    return [...base, ...extra];
  }, [savedCategories, data]);
  const addCategory = (name) => {
    if(categories.some(c=>c.toLowerCase()===name.toLowerCase())) return "That category already exists.";
    if(setCategories) setCategories([...categories, name]);
    return "";
  };
  const renameCategory = (oldName, newName) => {
    if(newName.toLowerCase()!==oldName.toLowerCase() && categories.some(c=>c.toLowerCase()===newName.toLowerCase())) return "That category already exists.";
    if(setCategories) setCategories(categories.map(c=>c===oldName ? newName : c));
    setData(prev=>prev.map(d=> normalizeDirectoryRecord(d).category===oldName ? {...d, category:newName} : d));
    setFilters(prev=> filterSel(prev.category).includes(oldName) ? {...prev, category: filterSel(prev.category).map(c=>c===oldName ? newName : c)} : prev);
    return "";
  };
  const categoryCount = (name) => data.filter(d=>d.category===name).length;

  const [view, setView] = useState("dashboard");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({});
  const [modal, setModal] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [page, setPage] = useState(1);
  const [banner, setBanner] = useState(null);
  const pageSize = 15;
  const [printing, setPrinting] = useState(false);
  const [notedBy, setNotedBy] = useState(null);
  const [printCols, setPrintCols] = useState(null);

  const flashBanner = (type, text) => {
    setBanner({type, text});
    setTimeout(()=>setBanner(b => (b && b.text===text) ? null : b), 3500);
  };

  const options = useMemo(()=>({
    provinceCity: [...new Set(data.map(d=>d.provinceCity).filter(Boolean))].sort(compareLGU),
    municipality: [...new Set(data.map(d=>d.municipality).filter(Boolean))].sort(compareLGU),
    category: categories,
    officeAgency: [...new Set(data.map(d=>d.officeAgency).filter(Boolean))].sort(),
    year: [...new Set(data.flatMap(d=>directoryCoveredYears(d)).filter(Boolean))].sort().reverse(),
    status: DIRECTORY_STATUSES,
  }), [data, categories]);

  // LGU order for the Directory list and its printout: Province / province-level records first,
  // then municipalities A-Z, then name A-Z, then newest year first.
  const lguCompareRecords = useMemo(()=>{
    const muniSet = new Set(MUNICIPALITIES.map(m=>m.toLowerCase()));
    const isProvince = d => {
      const m = (d.municipality||"").trim().toLowerCase();
      return !m || !muniSet.has(m) || m === (d.provinceCity||"").trim().toLowerCase() || isProvinceLGU(d.municipality);
    };
    const cmp = (a,b) => String(a||"").localeCompare(String(b||""), undefined, {sensitivity:"base"});
    return (a,b) => {
      const pa = isProvince(a) ? 0 : 1, pb = isProvince(b) ? 0 : 1;
      if(pa !== pb) return pa - pb;
      const c = cmp(a.municipality, b.municipality); if(c) return c;
      const ly = d => (d.years && d.years.length) ? d.years[d.years.length-1] : "";
      return cmp(a.name, b.name) || cmp(ly(b), ly(a));
    };
  }, []);

  const filtered = useMemo(()=>{
    const q = search.trim().toLowerCase();
    return data.filter(d=>{
      if(!matchSel(filters.provinceCity, d.provinceCity)) return false;
      if(!matchSel(filters.municipality, d.municipality)) return false;
      if(!matchSel(filters.category, d.category)) return false;
      if(!matchSel(filters.officeAgency, d.officeAgency)) return false;
      { const fy = filterSel(filters.year); if(fy.length && !directoryCoveredYears(d).some(y=>fy.includes(y))) return false; }
      if(!matchSel(filters.status, d.status)) return false;
      if(q){
        const hay = [d.name,d.position,d.officeAgency,d.contact,d.email].join(" ").toLowerCase();
        if(!hay.includes(q)) return false;
      }
      return true;
    }).sort(lguCompareRecords);
  }, [data, filters, search, lguCompareRecords]);

  useEffect(()=>{ setPage(1); }, [filters, search, data.length]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageClamped = Math.min(page, totalPages);
  const paged = filtered.slice((pageClamped-1)*pageSize, pageClamped*pageSize);

  const byMunicipality = useMemo(()=>{
    const m = {}; filtered.forEach(d=>{ if(d.municipality) m[d.municipality]=(m[d.municipality]||0)+1; });
    return Object.entries(m).map(([name,count])=>({name,count})).sort((a,b)=>b.count-a.count);
  }, [filtered]);
  const byCategory = useMemo(()=>{
    const m = {}; filtered.forEach(d=>{ m[d.category]=(m[d.category]||0)+1; });
    return Object.entries(m).map(([name,value])=>({name,value}));
  }, [filtered]);

  const officeOptions = options.officeAgency;

  // ---- Print Report (Directory records) ----
  useEffect(()=>{
    if(!printing || !notedBy) return;
    const st = document.createElement("style");
    st.id = "dir-page-style";
    st.textContent = "@page { margin: 12mm; }";
    document.head.appendChild(st);
    document.body.classList.add("printing-directory");
    const cleanup = () => {
      document.body.classList.remove("printing-directory");
      const el = document.getElementById("dir-page-style");
      if(el) el.remove();
    };
    const done = () => { cleanup(); setPrinting(false); setNotedBy(null); };
    window.addEventListener("afterprint", done, {once:true});
    const t = setTimeout(()=>window.print(), 200);
    return ()=>{ clearTimeout(t); window.removeEventListener("afterprint", done); cleanup(); };
  }, [printing, notedBy]);

  const printList = useMemo(()=>[...filtered].sort(lguCompareRecords), [filtered, lguCompareRecords]);
  const printTitle = (() => {
    const cs = filterSel(filters.category);
    return cs.length===1 ? (DIRECTORY_PLURALS[cs[0]] || cs[0]) + " Directory" : "Directory";
  })();

  const printFilterText = (() => {
    const labels = {provinceCity:"Province/City", municipality:"Municipality", category:"Category", officeAgency:"Office/Agency", year:"Year", status:"Status"};
    const parts = Object.keys(labels).filter(k=>filterSel(filters[k]).length).map(k=>labels[k]+": "+filterSel(filters[k]).join(", "));
    if(search.trim()) parts.push('Search: "'+search.trim()+'"');
    return parts.join("  |  ") || "None (all records)";
  })();

  const save = (f) => {
    if(modal.mode==="edit"){
      setData(prev=>prev.map(d=> d.id===modal.item.id ? {...f, id:d.id} : d));
      flashBanner("success", "Record updated successfully.");
    } else {
      setData(prev=>[...prev, {...f, id:"DIR-"+Date.now()}]);
      flashBanner("success", "Record added successfully.");
    }
    setModal(null);
  };
  const handleDelete = () => {
    setData(prev => prev.filter(d => d.id !== toDelete.id));
    setToDelete(null);
    flashBanner("success", "Record deleted.");
  };

  const exportSubset = (list, label) => {
    if (!isAdmin) { alert("View-only mode: only the admin can download data."); return; }
    if (!list.length) { flashBanner("error", "No records to export for this selection."); return; }
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([DIRECTORY_HEADERS, ...buildDirectoryRows(list)]);
    ws['!cols'] = DIRECTORY_HEADERS.map(h => ({ wch: Math.max(14, h.length + 2) }));
    XLSX.utils.book_append_sheet(wb, ws, "Directory");
    XLSX.writeFile(wb, "Directory-" + label + "-" + timestamp() + ".xlsx");
  };
  const handleExportYear = () => {
    const ys = filterSel(filters.year);
    if(!ys.length){ flashBanner("error", "Select a Year filter first to export that year's records."); return; }
    exportSubset(data.filter(d=>directoryCoveredYears(d).some(y=>ys.includes(y))), "Year-"+ys.join("-"));
  };

  return (<div>
    {banner && <div className={"directory-banner " + (banner.type==="error"?"error":"success")}>{banner.text}</div>}

    <SingleSheetToolbar
      title="Directory" sheetName="Directory" headers={DIRECTORY_HEADERS} buildRows={buildDirectoryRows}
      data={data} setData={setData} parseRow={parseDirectoryRow}
      dedupeKey={d=>(d.name+"|"+d.municipality+"|"+d.year+"|"+d.category).toLowerCase()}
      idPrefix="DIR" isAdmin={isAdmin} filenamePrefix="Directory-All"
    />

    <div className="toolbar-row">
      <div className="view-toggle">
        <button className={view==="dashboard"?"active":""} onClick={()=>setView("dashboard")}>Dashboard</button>
        <button className={view==="records"?"active":""} onClick={()=>setView("records")}>Records</button>
      </div>
      <div style={{display:"flex", gap:8, flexWrap:"wrap", alignItems:"center"}}>
        {view==="records" && (<>
          <button className="btn btn-outline-teal btn-sm" onClick={()=>{ if(!filtered.length){ flashBanner("error","No records to print for this selection."); return; } setPrinting(true); }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#1C6B6E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg> Print Report
          </button>
        </>)}
        {isAdmin && <button className="btn btn-outline-teal btn-sm" onClick={()=>exportSubset(filtered, "Filtered")}><Icon d={ICONS.download} size={13} color="#1C6B6E" /> Export Filtered</button>}
        {isAdmin && <button className="btn btn-outline-teal btn-sm" onClick={handleExportYear}><Icon d={ICONS.download} size={13} color="#1C6B6E" /> Export Selected Year</button>}
        {isAdmin && (
          <button className="btn btn-primary" onClick={()=>setModal({mode:"add"})}><Icon d={ICONS.plus} size={15} color="#fff" /> Add Record</button>
        )}
      </div>
    </div>

    <div className="directory-search search-wrap">
      <span className="search-icon"><Icon d={ICONS.search} size={13} /></span>
      <input type="text" value={search} onChange={e=>setSearch(e.target.value)}
        placeholder="Search by name, position/designation, office/agency, contact number, or email address" />
    </div>

    <FilterBar filters={filters} setFilters={setFilters} options={options} fields={[
      {key:"provinceCity", label:"Province/City"},
      {key:"municipality", label:"Municipality"},
      {key:"category", label:"Category"},
      {key:"officeAgency", label:"Office/Agency"},
      {key:"year", label:"Year"},
      {key:"status", label:"Status"},
    ]} />

    <div className="stat-cards">
      <StatCard label="Total Directory Records" value={filtered.length} />
      <StatCard label="Active" value={filtered.filter(d=>d.status==="Active").length} />
      <StatCard label="Inactive" value={filtered.filter(d=>d.status==="Inactive").length} />
      {categories.map(c=><StatCard key={c} label={DIRECTORY_PLURALS[c] || c} value={filtered.filter(d=>d.category===c).length} />)}
    </div>

    {view==="dashboard" ? (
      <div className="charts-grid">
        <div className="panel">
          <div className="panel-title">Per Municipality (current filters)</div>
          <BarList data={byMunicipality} color="#1C6B6E" />
        </div>
        <div className="panel">
          <div className="panel-title">Per Category (current filters)</div>
          <Donut data={byCategory} total={filtered.length} />
        </div>
      </div>
    ) : (
      <div>
        <div className="table-wrap">
          <table className="table-even">
            {(() => {
              const cols = ["Province/City","Municipality","Name","Position/Designation","Office/Agency","Contact Number","Email Address","Category","Year","Status","Actions"];
              const pct = (100/cols.length).toFixed(4)+"%";
              return (<React.Fragment>
                <colgroup>{cols.map(h=><col key={h} style={{width:pct}} />)}</colgroup>
                <thead><tr>{cols.map(h=><th key={h}>{h}</th>)}</tr></thead>
              </React.Fragment>);
            })()}
            <tbody>
              {paged.map((d,i)=>(
                <tr key={d.id} className={i%2?"odd":""}>
                  <td>{d.provinceCity || <span className="cell-sub">—</span>}</td>
                  <td>{d.municipality || <span className="cell-sub">—</span>}</td>
                  <td style={{fontWeight:600}}>{d.name}</td>
                  <td>{d.position || <span className="cell-sub">—</span>}</td>
                  <td>{d.officeAgency || <span className="cell-sub">—</span>}</td>
                  <td>{d.contact || <span className="cell-sub">—</span>}</td>
                  <td>{d.email || <span className="cell-sub">—</span>}</td>
                  <td><Pill tone={directoryCategoryTone(d.category)}>{d.category}</Pill></td>
                  <td>{d.year}{formatDirectoryTerm(d) && <div className="cell-sub">{formatDirectoryTerm(d)}</div>}</td>
                  <td><Pill tone={d.status==="Active"?"teal":"danger"}>{d.status}</Pill></td>
                  <td>
                    <div className="actions-cell">
                      <button className="btn btn-outline-teal btn-sm" onClick={()=>setModal({mode:"view", item:d})}>
                        <Icon d={ICONS.eye} size={13} color="#1C6B6E" /> View
                      </button>
                      {isAdmin && (<>
                        <button className="btn btn-primary btn-sm" onClick={()=>setModal({mode:"edit", item:d})}>
                          <Icon d={ICONS.edit} size={13} color="#fff" /> Edit
                        </button>
                        <button className="btn-ghost" onClick={()=>setToDelete(d)} title="Delete"><Icon d={ICONS.trash} color="#A8442D" /></button>
                      </>)}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length===0 && <tr><td colSpan="11" className="empty-row">No directory records match these filters. Try adjusting your search or clearing filters.</td></tr>}
            </tbody>
          </table>
        </div>
        {filtered.length>0 && (
          <div className="directory-pagination">
            <span>Page {pageClamped} of {totalPages} · {filtered.length} record{filtered.length===1?"":"s"}</span>
            <button className="btn btn-sm" disabled={pageClamped<=1} onClick={()=>setPage(p=>Math.max(1,p-1))}>Previous</button>
            <button className="btn btn-sm" disabled={pageClamped>=totalPages} onClick={()=>setPage(p=>Math.min(totalPages,p+1))}>Next</button>
          </div>
        )}
      </div>
    )}

    {modal && modal.mode==="view" && (
      <Modal title="Directory Record" onClose={()=>setModal(null)}>
        <DirectoryViewInfo item={modal.item} onClose={()=>setModal(null)} onEdit={()=>setModal({mode:"edit", item:modal.item})} isAdmin={isAdmin} />
      </Modal>
    )}
    {modal && isAdmin && (modal.mode==="edit" || modal.mode==="add") && (
      <Modal title={modal.mode==="edit" ? "Edit Directory Record" : "Add Directory Record"} onClose={()=>setModal(null)}>
        <DirectoryForm initial={modal.item} onCancel={()=>setModal(null)} onSave={save} existingData={data} officeOptions={officeOptions}
          categories={categories} onAddCategory={addCategory} onRenameCategory={renameCategory} categoryCount={categoryCount} />
      </Modal>
    )}
    {printing && !notedBy && <NotedByDialog columns={DIR_PRINT_COLS.map(c=>c[0])} onConfirm={(c, sel)=>{ setNotedBy(c); setPrintCols(sel); }} onCancel={()=>setPrinting(false)} />}
    {printing && notedBy && ReactDOM.createPortal(
      <div className="dir-print-root">
        <div className="print-report-header">
          <PrintLogoLeft />
          <div className="prh-text">
            <div className="prh-l1">Republic of the Philippines</div>
            <div className="prh-l2">Provincial Government of Occidental Mindoro</div>
            <div className="prh-l3">Provincial Tourism, Culture and Arts Division</div>
            <div className="prh-l4">Planning Development, Data Banking and Administrative Section</div>
          </div>
          <PrintLogoRight />
        </div>
        <div className="dir-title-block">
          <h3 className="dir-title">{printTitle}</h3>
          <p className="dir-sub">Filters applied: <b>{printFilterText}</b> &nbsp;|&nbsp; Total records: <b>{filtered.length}</b></p>
        </div>
        {(() => {
          const dc = (printCols || DIR_PRINT_COLS.map((c,i)=>i)).map(i=>DIR_PRINT_COLS[i]);
          const aw = dc.map(c => printAutoWidth(c[0], printList.map(d=>c[2](d))));
          const tw = aw.reduce((t,w)=>t+w, 0);
          return (<table className="dir-print-table">
            <colgroup>{dc.map((c,k)=><col key={c[0]} style={{width:(aw[k]/tw*100).toFixed(3)+"%"}} />)}</colgroup>
            <thead><tr>{dc.map(c=><th key={c[0]}>{c[0]}</th>)}</tr></thead>
            <tbody>
              {printList.map(d=>(
                <tr key={d.id}>{dc.map(c=><td key={c[0]} style={c[0]==="Name" ? {fontWeight:600} : undefined}>{c[2](d)}</td>)}</tr>
              ))}
            </tbody>
          </table>);
        })()}
        <div className="report-generated-note">
          <p>This report was generated through the Tourism Inventory and Calendar of Activities by the <strong>Provincial Tourism, Culture and Arts Division – Planning Development, Data Banking and Administrative Section</strong>. Figures reflect the records encoded in the system as of the date generated.</p>
          <p style={{marginTop:4}}>Date generated: {new Date().toLocaleString("en-PH", {year:"numeric", month:"long", day:"numeric", hour:"numeric", minute:"2-digit"})}</p>
        </div>
        <PrintSignatories notedBy={notedBy} />
      </div>,
      document.body
    )}
    {toDelete && (
      <ConfirmDialog text={'Delete the record for "'+toDelete.name+'" ('+(toDelete.municipality||"—")+', '+(toDelete.year||"—")+')? This cannot be undone.'} onCancel={()=>setToDelete(null)} onConfirm={handleDelete} />
    )}
  </div>);
}


// ======================================================================
// SECTION 16 of 22: js/calendar.jsx
// ======================================================================
/**
 * CALENDAR SCREEN: Calendar of Activities (festivals, anniversaries, feasts) with add / edit / delete,
 * filters, a month-by-month view, a records table, Excel download/upload and a print report.
 */

const emptyCalendarEvent = {
  calendarType: "tourism",
  year: String(new Date().getFullYear()), month: "", dateText: "", title: "",
  municipality: "", locationNote: "", category: "Festival", status: "Scheduled", description: "",
};

function calIso(y,m,d){ const dt = new Date(y,m,d); if(isNaN(dt) || dt.getMonth()!==m) return ""; return y+"-"+String(m+1).padStart(2,"0")+"-"+String(d).padStart(2,"0"); }
function calComposeDate(from,to){
  if(!from) return "";
  const [fy,fm,fd] = from.split("-").map(Number);
  if(!to || to===from) return String(fd);
  const [ty,tm,td] = to.split("-").map(Number);
  return (ty===fy && tm===fm) ? fd+"-"+td : fd+" - "+CALENDAR_MONTHS[tm-1].slice(0,3)+" "+td;
}
// Old records only have the typed Date text; turn plain numbers ("18-20") into picker dates.
function calWithDates(base, fallbackYear){
  if(base.dateFrom!==undefined) return base;
  const txt = String(base.dateText||""), mi = CALENDAR_MONTHS.indexOf(base.month);
  if(mi<0 || !/^[\d\s,\-\u2013&]+$/.test(txt) || !/\d/.test(txt)) return {...base, dateFrom:"", dateTo:""};
  const y = parseInt(base.year,10) || parseInt(fallbackYear,10) || new Date().getFullYear();
  const n = txt.match(/\d{1,2}/g), a = parseInt(n[0],10), b = parseInt(n[n.length-1],10);
  const from = calIso(y,mi,a), to = b>a ? calIso(y,mi,b) : "";
  return {...base, dateFrom: from, dateTo: to};
}

function CalendarForm({initial, onCancel, onSave, calType, defaultYear, categories, onAddCategory, onRenameCategory, onDeleteCategory, categoryUsage}){
  const [f, setF] = useState(() => calWithDates(initial
    ? {...initial, calendarType: calendarTypeOf(initial)}
    : {...emptyCalendarEvent, calendarType: calType, year: defaultYear || emptyCalendarEvent.year,
       month: calType==="arawatan" ? "November" : "", category: calType==="arawatan" ? "" : "Festival"}, defaultYear));
  const type = f.calendarType;
  const set = (k) => (e) => {
    const v = e && e.target ? e.target.value : e;
    setF(prev=>({...prev, [k]: v}));
  };
  const setDates = (from, to) => setF(prev => {
    const n = {...prev, dateFrom: from, dateTo: to};
    if(from){
      const [y,m] = from.split("-").map(Number);
      n.month = CALENDAR_MONTHS[m-1];
      if(prev.calendarType!=="provincial") n.year = String(y);
      n.dateText = calComposeDate(from, to);
    }
    return n;
  });
  const setType = (e) => {
    const v = e.target.value;
    setF(prev=>({...prev, calendarType: v,
      year: v!=="provincial" && !prev.year ? (defaultYear || emptyCalendarEvent.year) : prev.year,
      category: v==="arawatan" ? "" : (prev.category || "Festival")}));
  };
  const submit = () => {
    if(type!=="provincial" && !/^\d{4}$/.test(String(f.year||"").trim())){
      alert("Please enter the year as 4 digits, e.g. 2026.");
      return;
    }
    if(!f.month || !f.title.trim() || !f.municipality){
      alert("Please complete the month, the name of the activity, and the municipality.");
      return;
    }
    onSave({...f,
      year: type==="provincial" ? "" : String(f.year).trim(),
      category: type==="arawatan" ? "" : (f.category || "Other"),
      title: f.title.trim(), dateText: String(f.dateText||"").trim()});
  };
  return (<div>
    <div className="form-grid">
      <div style={{gridColumn:"1 / -1"}}>
        <Field label="Calendar Type" required>
          <select value={type} onChange={setType}>
            {CALENDAR_TYPES.map(t=><option key={t.key} value={t.key}>{t.label}</option>)}
          </select>
        </Field>
      </div>
      {type!=="provincial" && (
        <Field label="Year" required><input type="text" inputMode="numeric" value={f.year} onChange={set("year")} placeholder="e.g. 2026" /></Field>
      )}
      <Field label="Month" required>
        <select value={f.month} onChange={set("month")}>
          <option value="">Select month</option>
          {CALENDAR_MONTHS.map(m=><option key={m} value={m}>{m}</option>)}
        </select>
      </Field>
      <Field label="Date From"><input type="date" value={f.dateFrom||""} onChange={e=>setDates(e.target.value, (f.dateTo && f.dateTo>=e.target.value) ? f.dateTo : "")} /></Field>
      <Field label="Date To (if more than one day)"><input type="date" min={f.dateFrom||undefined} value={f.dateTo||""} disabled={!f.dateFrom} onChange={e=>setDates(f.dateFrom, e.target.value)} /></Field>
      <div style={{gridColumn:"1 / -1"}}>
        <Field label="Date as shown in the calendar"><input type="text" value={f.dateText} onChange={set("dateText")} placeholder="Filled in by the date picker, or type e.g. Tentative, Whole month, 1st week" /></Field>
      </div>
      <div style={{gridColumn:"1 / -1"}}>
        <Field label="Name of Activity / Event" required><input type="text" value={f.title} onChange={set("title")} placeholder={type==="arawatan" ? "e.g. Grand Parade" : "e.g. Dugoy Festival"} /></Field>
      </div>
      <Field label={type==="arawatan" ? "Municipality / Venue" : "Municipality / Venue"} required>
        <select value={f.municipality} onChange={set("municipality")}>
          <option value="">Select municipality</option>
          {CALENDAR_LOCATIONS.map(m=><option key={m} value={m}>{m}</option>)}
        </select>
      </Field>
      <Field label="Other Location Details"><input type="text" value={f.locationNote} onChange={set("locationNote")} placeholder="e.g. San Jose & Sta. Cruz (optional)" /></Field>
      {type!=="arawatan" && (
        <SelectWithAdd label="Category" value={f.category} onChange={(v)=>setF(prev=>({...prev, category: v}))}
          options={categories} onAddOption={onAddCategory} addLabel="Add Category" placeholder="Select category"
          onRenameOption={onRenameCategory} onDeleteOption={onDeleteCategory} usage={categoryUsage} />
      )}
      <Field label="Status">
        <select value={f.status} onChange={set("status")}>
          {CALENDAR_STATUSES.map(s=><option key={s} value={s}>{s}</option>)}
        </select>
      </Field>
      <div style={{gridColumn:"1 / -1"}}>
        <Field label="Description"><textarea rows={3} value={f.description} onChange={set("description")} placeholder="Short description of the activity" /></Field>
      </div>
    </div>
    <div className="form-actions">
      <button className="btn" onClick={onCancel}>Cancel</button>
      <button className="btn btn-primary" onClick={submit}>Save Activity</button>
    </div>
  </div>);
}

// Arawatan: one theme per year.
function ArawatanThemeForm({initialYear, initialTheme, lockYear, onCancel, onSave}){
  const [year, setYear] = useState(initialYear || String(new Date().getFullYear()));
  const [theme, setTheme] = useState(initialTheme || "");
  const submit = () => {
    if(!/^\d{4}$/.test(String(year).trim())){ alert("Please enter the year as 4 digits, e.g. 2026."); return; }
    onSave(String(year).trim(), theme.trim());
  };
  return (<div>
    <div className="form-grid">
      <Field label="Year" required><input type="text" inputMode="numeric" value={year} disabled={!!lockYear} onChange={e=>setYear(e.target.value)} placeholder="e.g. 2026" /></Field>
      <div style={{gridColumn:"1 / -1"}}>
        <Field label="Theme"><textarea rows={2} value={theme} autoFocus onChange={e=>setTheme(e.target.value)} placeholder="Theme of the Arawatan celebration for this year" /></Field>
      </div>
    </div>
    <div style={{fontSize:11, color:"var(--subtext)", marginTop:6}}>Leave the theme blank to remove it for this year.</div>
    <div className="form-actions">
      <button className="btn" onClick={onCancel}>Cancel</button>
      <button className="btn btn-primary" onClick={submit}>Save Theme</button>
    </div>
  </div>);
}

// ---- Activity plan: to-do list, budget and remarks (saved inside each calendar record) ----
const calPeso = n => "\u20B1" + (Number(n)||0).toLocaleString("en-PH",{minimumFractionDigits:2, maximumFractionDigits:2});
function calLineTotal(b){ return b.unitCost!==undefined ? (Number(b.unitCost)||0)*(Number(b.qty)||0) : (Number(b.amount)||0); }
function calPlanStats(d){
  const todos = d.todos||[], budget = d.budget||[];
  return { total: todos.length, done: todos.filter(t=>t.done).length,
    amount: budget.reduce((n,b)=>n+calLineTotal(b),0), hasRemarks: !!String(d.remarks||"").trim() };
}
// First and last day numbers found in the Date text ("18-20" -> [18,20]; "Tentative" -> null).
function calDayRange(d){
  const m = String(d.dateText||"").match(/\d{1,2}/g);
  if(!m) return null;
  const a = parseInt(m[0],10), b = parseInt(m[m.length-1],10);
  return a>=1 && a<=31 ? [a, b<a ? 31 : (b<=31 ? b : a)] : null;
}
const calUid = () => "T" + Date.now() + Math.floor(Math.random()*1000);

function ReasonDialog({onCancel, onConfirm}){
  const [r, setR] = useState("");
  return (<div className="modal-overlay" style={{alignItems:"center"}}>
    <div className="confirm-box">
      <p style={{fontSize:14, margin:"0 0 8px", fontWeight:600}}>Reason for editing</p>
      <textarea rows={3} autoFocus style={{width:"100%"}} value={r} onChange={e=>setR(e.target.value)} placeholder="Why is this activity being edited? (required)" />
      <div className="confirm-actions">
        <button className="btn" onClick={onCancel}>Cancel</button>
        <button className="btn btn-primary" disabled={!r.trim()} onClick={()=>onConfirm(r.trim())}>Save Changes</button>
      </div>
    </div>
  </div>);
}
const calWhen = iso => { try { return new Date(iso).toLocaleString("en-PH",{year:"numeric",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}); } catch(e){ return iso||""; } };

function CalendarPlanForm({item, canEdit, onCancel, onSave}){
  const [todos, setTodos] = useState(item.todos||[]);
  const [budget, setBudget] = useState((item.budget||[]).map(b=> b.unitCost===undefined ? {...b, unit:"", unitCost: b.amount||"", qty: b.amount ? 1 : ""} : b));
  const [remarks, setRemarks] = useState(item.remarks||"");
  const [subs, setSubs] = useState(item.subs||[]);
  const upS = (id, k, v) => setSubs(p=>p.map(x=>x.id===id ? {...x, [k]:v} : x));
  const upT = (id, k, v) => setTodos(p=>p.map(t=>t.id===id ? {...t, [k]:v} : t));
  const upB = (id, k, v) => setBudget(p=>p.map(b=>b.id===id ? {...b, [k]:v} : b));
  const total = budget.reduce((n,b)=>n+calLineTotal(b),0);
  const totalQty = budget.reduce((n,b)=>n+(b.unitCost===undefined ? 0 : (Number(b.qty)||0)),0);
  const done = todos.filter(t=>t.done).length;
  return (<div>
    <div style={{fontSize:13, marginBottom:10}}><b>{item.title}</b> <span className="cell-sub">{item.month}{item.dateText ? " " + item.dateText : ""}{item.year ? ", " + item.year : ""} &middot; {calendarLocation(item)}</span></div>

    <div className="panel-title">Sub-Activities <span className="cal-count">{subs.length}</span></div>
    {subs.length===0 && <div className="cal-none">No sub-activities yet (e.g. a pageant on the last day of a festival).</div>}
    {subs.map(x=>(
      <div className="plan-row" key={x.id}>
        <input type="text" value={x.title} disabled={!canEdit} onChange={e=>upS(x.id,"title",e.target.value)} placeholder="Sub-activity (e.g. Pageant)" />
        <input type="date" style={{flex:"0 0 150px"}} value={x.date||""} disabled={!canEdit} title={x.dateText && !x.date ? "Current: " + x.dateText : ""} onChange={e=>setSubs(p=>p.map(y=>y.id===x.id ? {...y, date:e.target.value, dateText:e.target.value ? formatDateDisplay(e.target.value) : ""} : y))} />
        <input type="text" style={{flex:"0 0 170px"}} value={x.venue||""} disabled={!canEdit} onChange={e=>upS(x.id,"venue",e.target.value)} placeholder="Venue / notes" />
        {canEdit && <button className="btn-ghost" title="Remove" onClick={()=>setSubs(p=>p.filter(y=>y.id!==x.id))}><Icon d={ICONS.trash} color="#A8442D" /></button>}
      </div>
    ))}
    {canEdit && <button className="btn btn-outline-teal btn-sm" onClick={()=>setSubs(p=>[...p,{id:calUid(), title:"", date:"", dateText:"", venue:""}])}>+ Add Sub-Activity</button>}

    <div className="panel-title" style={{marginTop:16}}>To-Do List <span className="cal-count">{done} of {todos.length} done</span></div>
    {todos.length===0 && <div className="cal-none">No tasks yet.</div>}
    {todos.map(t=>(
      <div className="plan-row" key={t.id}>
        <input type="checkbox" checked={!!t.done} disabled={!canEdit} onChange={e=>upT(t.id,"done",e.target.checked)} />
        <input type="text" className={t.done?"plan-done":""} value={t.text} disabled={!canEdit} onChange={e=>upT(t.id,"text",e.target.value)} placeholder="What needs to be accomplished" />
        <input type="text" style={{maxWidth:150}} value={t.person||""} disabled={!canEdit} onChange={e=>upT(t.id,"person",e.target.value)} placeholder="In charge" />
        {canEdit && <button className="btn-ghost" title="Remove" onClick={()=>setTodos(p=>p.filter(x=>x.id!==t.id))}><Icon d={ICONS.trash} color="#A8442D" /></button>}
      </div>
    ))}
    {canEdit && <button className="btn btn-outline-teal btn-sm" onClick={()=>setTodos(p=>[...p,{id:calUid(), text:"", person:"", done:false}])}>+ Add Task</button>}

    <div className="panel-title" style={{marginTop:16}}>Budgetary Requirement <span className="cal-count">Grand Total {calPeso(total)}</span></div>
    {budget.length===0 && <div className="cal-none">No budget items yet.</div>}
    {budget.length>0 && <div className="plan-row plan-head"><span style={{flex:"1 1 auto"}}>Particulars</span><span style={{width:100}}>Unit of Issue</span><span style={{width:110}}>Unit Cost</span><span style={{width:70}}>Qty</span><span style={{width:120}}>Total Cost</span>{canEdit && <span style={{width:30}}></span>}</div>}
    {budget.map(b=>(
      <div className="plan-row" key={b.id}>
        <input type="text" value={b.particular} disabled={!canEdit} onChange={e=>upB(b.id,"particular",e.target.value)} placeholder="Particulars (e.g. Sound system, Meals)" />
        <input type="text" style={{flex:"0 0 100px"}} value={b.unit||""} disabled={!canEdit} onChange={e=>upB(b.id,"unit",e.target.value)} placeholder="pc, pax, set" />
        <input type="number" min="0" step="0.01" style={{flex:"0 0 110px"}} value={b.unitCost} disabled={!canEdit} onChange={e=>upB(b.id,"unitCost",e.target.value)} placeholder="0.00" />
        <input type="number" min="0" step="any" style={{flex:"0 0 70px"}} value={b.qty} disabled={!canEdit} onChange={e=>upB(b.id,"qty",e.target.value)} placeholder="0" />
        <div className="plan-total">{calPeso(calLineTotal(b))}</div>
        {canEdit && <button className="btn-ghost" title="Remove" onClick={()=>setBudget(p=>p.filter(x=>x.id!==b.id))}><Icon d={ICONS.trash} color="#A8442D" /></button>}
      </div>
    ))}
    {budget.length>0 && <div className="plan-row plan-foot"><span style={{flex:"1 1 auto", textAlign:"right"}}>Total</span><span style={{width:100}}></span><span style={{width:110}}></span><span style={{width:70}}>{totalQty}</span><span className="plan-total">{calPeso(total)}</span>{canEdit && <span style={{width:30}}></span>}</div>}
    {canEdit && <button className="btn btn-outline-teal btn-sm" onClick={()=>setBudget(p=>[...p,{id:calUid(), particular:"", unit:"", unitCost:"", qty:""}])}>+ Add Budget Item</button>}

    <div className="panel-title" style={{marginTop:16}}>Remarks</div>
    <textarea rows={3} style={{width:"100%"}} value={remarks} disabled={!canEdit} onChange={e=>setRemarks(e.target.value)} placeholder="Notes, updates, issues or reminders for this activity" />

    <div className="form-actions">
      <button className="btn" onClick={onCancel}>{canEdit ? "Cancel" : "Close"}</button>
      {canEdit && <button className="btn btn-primary" onClick={()=>onSave({subs: subs.filter(x=>x.title.trim()).map(x=>({id:x.id, title:x.title.trim(), date:x.date||"", dateText:(x.dateText||"").trim(), venue:(x.venue||"").trim()})), todos: todos.filter(t=>t.text.trim()), budget: budget.filter(b=>b.particular.trim()||Number(b.unitCost)).map(b=>({id:b.id, particular:b.particular.trim(), unit:(b.unit||"").trim(), unitCost:b.unitCost, qty:b.qty})), remarks: remarks.trim()})}>Save</button>}
    </div>
  </div>);
}

// "This Month" monitor: activities of the current month across all three calendars.
function CalendarMonthMonitor({data, calType, onOpen, onDetails}){
  const now = new Date(), month = CALENDAR_MONTHS[now.getMonth()], year = String(now.getFullYear()), today = now.getDate();
  const list = data.filter(d => calendarTypeOf(d)===calType && d.month===month && d.status!=="Cancelled" && (calType==="provincial" || String(d.year)===year))
    .map(d => { const r = calDayRange(d);
      const state = !r ? {k:"tba", t:"Date to be set", o:99} : today>=r[0] && today<=r[1] ? {k:"now", t:r[0]===r[1] ? "Today" : "Ongoing", o:r[0]}
        : today<r[0] ? {k:"soon", t:(r[0]-today)+" day"+(r[0]-today===1?"":"s")+" to go", o:r[0]} : {k:"past", t:"Date has passed", o:r[0]};
      return {d, r, state}; })
    .sort((a,b)=>a.state.o-b.state.o);
  const upcoming = list.filter(x=>x.state.k==="now" || x.state.k==="soon").length;
  return (<div className="panel cal-month">
    <div className="panel-title">This Month &mdash; {CALENDAR_TYPE_LABEL[calType]} &mdash; {month} {year} <span className="cal-count">{list.length} {list.length===1?"activity":"activities"}, {upcoming} still to conduct</span></div>
    {list.length===0 && <div className="cal-none">No activities listed for this month.</div>}
    {list.map(({d, state})=>{ const s = calPlanStats(d); return (
      <div className="cal-item" key={d.id}>
        <div className="cal-date">{month.slice(0,3)} {d.dateText || "\u2014"}</div>
        <div className="cal-body">
          <div className="cal-title">{d.title} <span className={"mon-chip mon-"+state.k}>{state.t}</span> {calendarStatusPill(d.status)}</div>
          <div className="cal-meta"><Icon d={ICONS.pin} size={12} color="#5E6E6A" /> {calendarLocation(d)}</div>
          <div className="cal-plan">To-do: {s.total ? s.done+"/"+s.total+" done" : "none yet"} &middot; Budget: {s.amount ? calPeso(s.amount) : "not set"}{s.hasRemarks ? " \u00B7 has remarks" : ""}</div>
        </div>
        <div className="actions-cell"><button className="btn btn-sm" onClick={()=>onDetails(d)}>Show Details</button><button className="btn btn-outline-teal btn-sm" onClick={()=>onOpen(d)}>To-Do / Budget</button></div>
      </div>); })}
  </div>);
}

// ---- Activity details (screen) and per-activity print form ----
function CalendarDetailBody({item, themes, print}){
  const t = calendarTypeOf(item), cls = print ? "dir-print-table" : "";
  const rows = [["Calendar", CALENDAR_TYPE_LABEL[t]]];
  if(t!=="provincial") rows.push(["Year", item.year||"\u2014"]);
  if(t==="arawatan") rows.push(["Theme", (themes||{})[item.year]||"\u2014"]);
  rows.push(["Activity / Event", item.title], ["Month", item.month||"\u2014"], ["Date", item.dateText||"\u2014"], ["Municipality / Venue", calendarLocation(item)||"\u2014"]);
  if(t!=="arawatan") rows.push(["Category", item.category||"\u2014"]);
  rows.push(["Status", item.status||"\u2014"], ["Description", item.description||"\u2014"]);
  const todos = item.todos||[], budget = item.budget||[], subs = item.subs||[], hist = item.history||[];
  const lines = budget.map(b => b.unitCost===undefined ? {...b, unit:"", unitCost:b.amount||0, qty:b.amount?1:0} : b);
  const totalQty = lines.reduce((n,b)=>n+(Number(b.qty)||0),0), total = lines.reduce((n,b)=>n+(Number(b.unitCost)||0)*(Number(b.qty)||0),0);
  const H = {textAlign:"left"}, R = {textAlign:"right"};
  return (<div className={print ? "" : "act-detail"}>
    <table className={cls}><tbody>{rows.map(r=><tr key={r[0]}><th style={{width:"28%", ...H}}>{r[0]}</th><td>{r[1]}</td></tr>)}</tbody></table>

    {subs.length>0 && (<div>
      <div className="panel-title" style={{marginTop:14}}>Sub-Activities</div>
      <table className={cls}>
        <thead><tr><th style={{width:40}}>No.</th><th style={H}>Sub-Activity</th><th style={{width:"16%", ...H}}>Date</th><th style={{width:"28%", ...H}}>Venue / Notes</th></tr></thead>
        <tbody>{subs.map((x,i)=><tr key={x.id}><td>{i+1}</td><td>{x.title}</td><td>{x.dateText||""}</td><td>{x.venue||""}</td></tr>)}</tbody>
      </table>
    </div>)}

    <div className="panel-title" style={{marginTop:14}}>To-Do List <span className="cal-count">{todos.filter(x=>x.done).length} of {todos.length} done</span></div>
    {todos.length===0 ? <div className="cal-none">No tasks recorded.</div> : (
      <table className={cls}>
        <thead><tr><th style={{width:40}}>No.</th><th style={H}>Task</th><th style={{width:"22%", ...H}}>In charge</th><th style={{width:90}}>Status</th></tr></thead>
        <tbody>{todos.map((x,i)=><tr key={x.id}><td>{i+1}</td><td>{x.text}</td><td>{x.person||""}</td><td>{x.done ? "Done" : "Pending"}</td></tr>)}</tbody>
      </table>)}

    <div className="panel-title" style={{marginTop:14}}>Budgetary Requirement</div>
    {lines.length===0 ? <div className="cal-none">No budget items recorded.</div> : (
      <table className={cls}>
        <thead><tr><th style={{width:40}}>No.</th><th style={H}>Particulars</th><th>Unit of Issue</th><th>Unit Cost</th><th>Qty</th><th>Total Cost</th></tr></thead>
        <tbody>
          {lines.map((b,i)=><tr key={b.id}><td>{i+1}</td><td>{b.particular}</td><td>{b.unit||""}</td><td style={R}>{calPeso(b.unitCost)}</td><td style={R}>{b.qty}</td><td style={R}>{calPeso((Number(b.unitCost)||0)*(Number(b.qty)||0))}</td></tr>)}
          <tr><td colSpan={4} style={{...R, fontWeight:700}}>TOTAL</td><td style={{...R, fontWeight:700}}>{totalQty}</td><td style={{...R, fontWeight:700}}>{calPeso(total)}</td></tr>
        </tbody>
      </table>)}

    <div className="panel-title" style={{marginTop:14}}>Remarks</div>
    <div style={{fontSize:13, whiteSpace:"pre-wrap"}}>{item.remarks ? item.remarks : <span className="cal-none">No remarks.</span>}</div>

    {hist.length>0 && (<div>
      <div className="panel-title" style={{marginTop:14}}>Edit History</div>
      <table className={cls}>
        <thead><tr><th style={{width:"24%", ...H}}>Date &amp; Time</th><th style={{width:"26%", ...H}}>What was edited</th><th style={H}>Reason</th></tr></thead>
        <tbody>{hist.map((h,i)=><tr key={i}><td>{calWhen(h.at)}</td><td>{h.what}</td><td>{h.reason}</td></tr>)}</tbody>
      </table>
    </div>)}
  </div>);
}

function CalendarActivityPrint({item, themes, onDone}){
  useEffect(()=>{
    const st = document.createElement("style");
    st.id = "act-page-style";
    st.textContent = "@page { margin: 12mm; } .dir-print-root table.dir-print-table { width: 100% !important; margin-bottom: 4px; } .dir-print-root .dir-print-table th, .dir-print-root .dir-print-table td { white-space: normal !important; overflow-wrap: anywhere !important; vertical-align: top; }";
    document.head.appendChild(st);
    document.body.classList.add("printing-directory");
    const cleanup = () => { document.body.classList.remove("printing-directory"); const el = document.getElementById("act-page-style"); if(el) el.remove(); };
    const done = () => { cleanup(); onDone(); };
    window.addEventListener("afterprint", done, {once:true});
    const tm = setTimeout(()=>window.print(), 200);
    return ()=>{ clearTimeout(tm); window.removeEventListener("afterprint", done); cleanup(); };
  }, []);
  const generatedOn = new Date().toLocaleString("en-PH", {year:"numeric", month:"long", day:"numeric", hour:"numeric", minute:"2-digit"});
  return ReactDOM.createPortal(
    <div className="dir-print-root">
      <div className="print-report-header">
        <PrintLogoLeft />
        <div className="prh-text">
          <div className="prh-l1">Republic of the Philippines</div>
          <div className="prh-l2">Provincial Government of Occidental Mindoro</div>
          <div className="prh-l3">Provincial Tourism, Culture and Arts Division</div>
          <div className="prh-l4">Planning Development, Data Banking and Administrative Section</div>
        </div>
        <PrintLogoRight />
      </div>
      <div className="dir-title-block"><h3 className="dir-title">Activity Details Form</h3></div>
      <CalendarDetailBody item={item} themes={themes} print />
      <div className="report-generated-note"><p>Date generated: {generatedOn}</p></div>
      <PrintSignatories notedBy={null} />
    </div>,
    document.body
  );
}

function calendarStatusPill(status){
  if(!status || status==="Scheduled") return null;
  const tone = status==="Cancelled" ? "danger" : status==="Completed" ? "grey" : "gold";
  return <Pill tone={tone}>{status}</Pill>;
}

function CalendarSection({data, setData, isAdmin, arawatanThemes, setArawatanThemes, categories, setCategories}){
  const themes = arawatanThemes || {};
  const cats = (categories && categories.length) ? categories : CALENDAR_CATEGORIES;
  const addCat = (n) => setCategories && setCategories(prev => { const cur = (prev && prev.length) ? prev : CALENDAR_CATEGORIES; return cur.some(c=>c.toLowerCase()===n.toLowerCase()) ? cur : [...cur, n]; });
  const renameCat = (o, n) => {
    if(!n) return "Please type a name.";
    if(cats.some(c=>c!==o && c.toLowerCase()===n.toLowerCase())) return "That category already exists.";
    setCategories(cats.map(c=>c===o ? n : c));
    setData(prev=>prev.map(d=>d.category===o ? {...d, category:n} : d));
    return "";
  };
  const catUsage = (o) => data.filter(d=>d.category===o).length;
  const delCat = (o) => { const u = catUsage(o); if(u) return "Cannot delete: " + u + " activit" + (u===1 ? "y uses" : "ies use") + " this category."; setCategories(cats.filter(c=>c!==o)); return ""; };
  const [calType, setCalType] = useState("tourism");
  const [view, setView] = useState("monthly");
  const [printing, setPrinting] = useState(false);
  const [filters, setFilters] = useState({});
  const [modal, setModal] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  const [printItem, setPrintItem] = useState(null);
  const [pendingEdit, setPendingEdit] = useState(null);   // edit waiting for its reason
  const oneYear = filterSel(filters.year).length===1 ? filterSel(filters.year)[0] : "";
  const switchType = (k) => { setCalType(k); setFilters({}); setView("monthly"); };
  const typed = useMemo(()=>data.filter(d=>calendarTypeOf(d)===calType), [data, calType]);

  const options = useMemo(()=>({
    year: [...new Set([...typed.map(d=>d.year), ...(calType==="arawatan" ? Object.keys(themes) : [])].filter(Boolean))].sort((a,b)=>String(b).localeCompare(String(a))),
    month: CALENDAR_MONTHS,
    municipality: CALENDAR_LOCATIONS,
    category: cats,
    status: CALENDAR_STATUSES,
  }), [typed, themes, calType, cats]);

  const filtered = useMemo(()=>typed.filter(d=>{
    if(filters.title){
      const hay = ((d.title||"")+" "+(d.description||"")+" "+calendarLocation(d)).toLowerCase();
      if(!hay.includes(filters.title.toLowerCase())) return false;
    }
    if(!matchSel(filters.year, d.year)) return false;
    if(!matchSel(filters.month, d.month)) return false;
    if(!matchSel(filters.municipality, d.municipality)) return false;
    if(!matchSel(filters.category, d.category)) return false;
    if(!matchSel(filters.status, d.status)) return false;
    return true;
  }).sort(compareCalendarEvents), [typed, filters]);

  // Month-by-month groups (Tourism Office and Provincial/Municipal). Months with no events are
  // still listed ("No listed events") when only the year/month filters are used.
  const groups = useMemo(()=>{
    if(calType==="arawatan") return [];
    const narrowed = !!(filters.title || filterSel(filters.municipality).length || filterSel(filters.category).length || filterSel(filters.status).length);
    const months = filterSel(filters.month).length ? CALENDAR_MONTHS.filter(m=>filterSel(filters.month).includes(m)) : CALENDAR_MONTHS;
    const out = [];
    if(calType==="provincial"){            // annual: no year
      months.forEach(m => {
        const items = filtered.filter(d => d.month===m);
        if(items.length===0 && narrowed) return;
        out.push({ year:"", month:m, items });
      });
      return out;
    }
    const years = filterSel(filters.year).length ? [...filterSel(filters.year)].sort()
      : [...new Set((narrowed ? filtered : typed).map(d=>d.year).filter(Boolean))].sort();
    years.forEach(y => months.forEach(m => {
      const items = filtered.filter(d => d.year===y && d.month===m);
      if(items.length===0 && narrowed) return;
      out.push({ year:y, month:m, items });
    }));
    return out;
  }, [filtered, typed, filters, calType]);

  // Arawatan: one panel per year (theme + that year's activities).
  const arawatanGroups = useMemo(()=>{
    if(calType!=="arawatan") return [];
    const narrowed = !!(filters.title || filterSel(filters.month).length || filterSel(filters.municipality).length || filterSel(filters.status).length);
    const years = filterSel(filters.year).length ? [...filterSel(filters.year)].sort().reverse()
      : [...new Set([...typed.map(d=>d.year), ...Object.keys(themes)].filter(Boolean))].sort().reverse();
    return years.map(y=>({ year:y, items: filtered.filter(d=>d.year===y) })).filter(g=>!narrowed || g.items.length);
  }, [filtered, typed, filters, calType, themes]);

  const save = (f) => {
    if(modal.mode==="edit"){
      setPendingEdit({kind:"edit", f});   // ask for the reason first
      return;
    } else {
      setData(prev=>[...prev, {...f, id:"CAL-"+Date.now()}]);
    }
    if(f.calendarType !== calType) setCalType(f.calendarType);   // follow the record to its calendar
    setModal(null);
  };
  const saveTheme = (year, theme) => {
    if(setArawatanThemes){
      setArawatanThemes(prev=>{ const n = {...(prev||{})}; if(theme) n[year] = theme; else delete n[year]; return n; });
    }
    setModal(null);
  };
  const handleDelete = () => {
    setData(prev => prev.filter(d => d.id !== toDelete.id));
    setToDelete(null);
  };
  const savePlan = (plan) => setPendingEdit({kind:"plan", plan});
  const confirmEdit = (reason) => {
    const p = pendingEdit, id = modal.item.id;
    const entry = {at: new Date().toISOString(), what: p.kind==="edit" ? "Activity details" : "Sub-activities, to-do, budget, remarks", reason};
    setData(prev=>prev.map(d=> d.id===id ? {...d, ...(p.kind==="edit" ? p.f : p.plan), id:d.id, history:[...(d.history||[]), entry]} : d));
    if(p.kind==="edit" && p.f.calendarType !== calType) setCalType(p.f.calendarType);
    setPendingEdit(null);
    setModal(null);
  };
  const loadSeed = () => {
    const fresh = calendarSeedRecords(data);
    if(!fresh.length){ alert("The 2025 calendar is already in the list."); return; }
    setData(prev => [...prev, ...fresh]);
  };

  const municipalitiesCovered = new Set(typed.map(d=>d.municipality).filter(m=>MUNICIPALITIES.includes(m))).size;
  const rowActions = (d) => (
    <div className="actions-cell">
      <button className="btn btn-sm" onClick={()=>setModal({mode:"details", item:d})}>Show Details</button>
      <button className="btn btn-outline-teal btn-sm" onClick={()=>setModal({mode:"plan", item:d})}>To-Do / Budget</button>
      {isAdmin && (<>
        <button className="btn-ghost" title="Edit" onClick={()=>setModal({mode:"edit", item:d})}><Icon d={ICONS.edit} color="#1C6B6E" /></button>
        <button className="btn-ghost" title="Delete" onClick={()=>setToDelete(d)}><Icon d={ICONS.trash} color="#A8442D" /></button>
      </>)}
    </div>
  );

  const filterFields = calType==="tourism" ? [
      {key:"title", label:"Search", type:"search", placeholder:"Activity, place or description"},
      {key:"year", label:"Year"}, {key:"month", label:"Month"}, {key:"municipality", label:"Municipality"},
      {key:"category", label:"Category"}, {key:"status", label:"Status"},
    ] : calType==="provincial" ? [
      {key:"title", label:"Search", type:"search", placeholder:"Activity, place or description"},
      {key:"month", label:"Month"}, {key:"municipality", label:"Municipality"},
      {key:"category", label:"Category"}, {key:"status", label:"Status"},
    ] : [
      {key:"title", label:"Search", type:"search", placeholder:"Activity, place or description"},
      {key:"year", label:"Year"}, {key:"month", label:"Month"}, {key:"municipality", label:"Municipality"},
      {key:"status", label:"Status"},
    ];

  const locCell = d => calendarLocation(d);
  const colDefs = calType==="provincial" ? [
      ["Month", d=>d.month], ["Date", d=>d.dateText], ["Activity / Event", d=>d.title], ["Municipality / Venue", locCell],
      ["Category", d=>d.category], ["Status", d=>d.status], ["Description", d=>d.description],
    ] : calType==="arawatan" ? [
      ["Year", d=>d.year], ["Theme", d=>themes[d.year] || "—"], ["Month", d=>d.month], ["Date", d=>d.dateText],
      ["Activity", d=>d.title], ["Venue", locCell], ["Status", d=>d.status], ["Description", d=>d.description],
    ] : [
      ["Year", d=>d.year], ["Month", d=>d.month], ["Date", d=>d.dateText], ["Activity / Event", d=>d.title],
      ["Municipality / Venue", locCell], ["Category", d=>d.category], ["Status", d=>d.status], ["Description", d=>d.description],
    ];

  const itemRow = (d, dateLabel) => (
    <div className="cal-item" key={d.id}>
      <div className="cal-date">{dateLabel}</div>
      <div className="cal-body">
        <div className="cal-title">{d.title} {calendarStatusPill(d.status)} {d.category && <Pill tone="teal">{d.category}</Pill>}</div>
        <div className="cal-meta"><Icon d={ICONS.pin} size={12} color="#5E6E6A" /> {calendarLocation(d)}</div>
        {d.description && <div className="cal-desc">{d.description}</div>}
        {(d.subs||[]).length>0 && <div className="cal-subs"><b>Sub-activities:</b>{d.subs.map(x=><div key={x.id}>&bull; {x.dateText ? x.dateText + " \u2014 " : ""}{x.title}{x.venue ? " (" + x.venue + ")" : ""}</div>)}</div>}
        {(()=>{ const s = calPlanStats(d); return <div className="cal-plan">To-do: {s.total ? s.done+"/"+s.total+" done" : "none yet"} &middot; Budget: {s.amount ? calPeso(s.amount) : "not set"}</div>; })()}
        {d.remarks && <div className="cal-remarks"><b>Remarks:</b> {d.remarks}</div>}
      </div>
      {rowActions(d)}
    </div>
  );

  const emptyText = calType==="provincial"
    ? (isAdmin ? "Add the annual celebrations one by one, upload an Excel file, or start with the Provincial Tourism Office Calendar of Events (" + CALENDAR_2025_SEED.length + " activities)." : "This calendar is empty. The administrator has not added any activities yet.")
    : (isAdmin ? "Add activities one by one using Add Activity, or upload an Excel file." : "This calendar is empty. The administrator has not added any activities yet.");

  return (<div>
    <SingleSheetToolbar
      title="Calendar" sheetName="Calendar" headers={CALENDAR_HEADERS} buildRows={buildCalendarRows}
      data={data} setData={setData} parseRow={parseCalendarRow}
      dedupeKey={calendarEventKey}
      idPrefix="CAL" isAdmin={isAdmin} filenamePrefix="Calendar-of-Activities"
    />

    <div className="view-toggle" style={{flexWrap:"wrap", marginBottom:12}}>
      {CALENDAR_TYPES.map(t=>(
        <button key={t.key} className={calType===t.key?"active":""} onClick={()=>switchType(t.key)}>
          {t.label} ({data.filter(d=>calendarTypeOf(d)===t.key).length})
        </button>
      ))}
    </div>

    <div className="toolbar-row">
      <div className="view-toggle">
        <button className={view==="monthly"?"active":""} onClick={()=>setView("monthly")}>{calType==="arawatan" ? "By Year" : "By Month"}</button>
        <button className={view==="records"?"active":""} onClick={()=>setView("records")}>Records</button>
      </div>
      <div style={{display:"flex", gap:8, flexWrap:"wrap", alignItems:"center"}}>
        <button className="btn btn-outline-teal btn-sm" onClick={()=>{ if(!filtered.length){ alert("No activities to print for this selection."); return; } setPrinting(true); }}>
          <PrintIcon /> Print Report
        </button>
        {isAdmin && calType==="arawatan" && (
          <button className="btn btn-outline-gold" onClick={()=>setModal({mode:"theme", year: oneYear, theme: oneYear ? (themes[oneYear]||"") : "", lock:false})}>Set Theme</button>
        )}
        {isAdmin && (
          <button className="btn btn-primary" onClick={()=>setModal({mode:"add"})}><Icon d={ICONS.plus} size={15} color="#fff" /> Add Activity</button>
        )}
      </div>
    </div>

    <div className="stat-cards">
      <StatCard label="Total Activities" value={typed.length} />
      <StatCard label="Showing" value={filtered.length} />
      <StatCard label="Tentative" value={typed.filter(d=>d.status==="Tentative").length} />
      {calType==="arawatan"
        ? <StatCard label="Years with Theme" value={Object.keys(themes).length} />
        : <StatCard label="Municipalities with Activities" value={municipalitiesCovered} />}
    </div>

    {typed.length===0 && (calType!=="arawatan" || Object.keys(themes).length===0) && (
      <div className="panel cal-empty">
        <div className="panel-title">No activities yet</div>
        <p>{emptyText}</p>
        {isAdmin && calType==="provincial" && <button className="btn btn-outline-gold" onClick={loadSeed}>Load 2025 Calendar of Events</button>}
      </div>
    )}

    <CalendarMonthMonitor data={data} calType={calType} onOpen={d=>setModal({mode:"plan", item:d})} onDetails={d=>setModal({mode:"details", item:d})} />

    <FilterBar filters={filters} setFilters={setFilters} options={options} fields={filterFields} />

    {view==="monthly" ? (
      calType==="arawatan" ? (
        <div>
          {arawatanGroups.map(g=>(
            <div className="panel cal-month" key={g.year}>
              <div className="panel-title">Arawatan {g.year} <span className="cal-count">{g.items.length} {g.items.length===1 ? "activity" : "activities"}</span></div>
              <div style={{display:"flex", gap:10, alignItems:"center", flexWrap:"wrap", margin:"2px 0 8px"}}>
                <div style={{fontSize:13}}><b>Theme:</b> {themes[g.year] ? themes[g.year] : <span className="cell-sub">(no theme set)</span>}</div>
                {isAdmin && <button className="btn btn-outline-teal btn-sm" onClick={()=>setModal({mode:"theme", year:g.year, theme:themes[g.year]||"", lock:true})}>{themes[g.year] ? "Edit Theme" : "Set Theme"}</button>}
              </div>
              {g.items.length===0 && <div className="cal-none">(No listed activities)</div>}
              {g.items.map(d=>itemRow(d, (d.month ? d.month.slice(0,3) : "") + (d.dateText ? " " + d.dateText : "") || "—"))}
            </div>
          ))}
          {arawatanGroups.length===0 && typed.length>0 && <div className="panel"><div className="empty-row">No activities match these filters.</div></div>}
        </div>
      ) : (
        <div>
          {groups.map(g=>(
            <div className="panel cal-month" key={g.year+"-"+g.month}>
              <div className="panel-title">{g.month} {g.year} <span className="cal-count">{g.items.length} {g.items.length===1 ? "activity" : "activities"}</span></div>
              {g.items.length===0 && <div className="cal-none">(No listed events)</div>}
              {g.items.map(d=>itemRow(d, d.dateText || "—"))}
            </div>
          ))}
          {groups.length===0 && typed.length>0 && <div className="panel"><div className="empty-row">No activities match these filters.</div></div>}
        </div>
      )
    ) : (
      <div className="table-wrap">
        <table>
          <thead><tr>{[...colDefs.map(c=>c[0]), "Actions"].map(h=><th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {filtered.map((d,i)=>(
              <tr key={d.id} className={i%2?"odd":""}>
                {colDefs.map(c=><td key={c[0]}>{c[1](d)}</td>)}
                <td>{rowActions(d)}</td>
              </tr>
            ))}
            {filtered.length===0 && <tr><td colSpan={colDefs.length+1} className="empty-row">No activities match these filters.</td></tr>}
          </tbody>
        </table>
      </div>
    )}

    {printing && <RecordsPrintReport {...buildCalendarPrint(filtered, filters, calType, themes)} onDone={()=>setPrinting(false)} />}
    {modal && isAdmin && (modal.mode==="edit" || modal.mode==="add") && (
      <Modal title={(modal.mode==="edit" ? "Edit Activity" : "Add Activity") + " — " + CALENDAR_TYPE_LABEL[modal.item ? calendarTypeOf(modal.item) : calType]} onClose={()=>setModal(null)}>
        <CalendarForm initial={modal.item} onCancel={()=>setModal(null)} onSave={save} calType={calType} defaultYear={oneYear}
          categories={cats} onAddCategory={addCat} onRenameCategory={renameCat} onDeleteCategory={delCat} categoryUsage={catUsage} />
      </Modal>
    )}
    {modal && isAdmin && modal.mode==="theme" && (
      <Modal title="Arawatan Theme" onClose={()=>setModal(null)}>
        <ArawatanThemeForm initialYear={modal.year} initialTheme={modal.theme} lockYear={modal.lock} onCancel={()=>setModal(null)} onSave={saveTheme} />
      </Modal>
    )}
    {modal && modal.mode==="details" && (
      <Modal title="Activity Details" wide onClose={()=>setModal(null)}>
        <CalendarDetailBody item={data.find(x=>x.id===modal.item.id) || modal.item} themes={themes} />
        <div className="form-actions">
          <button className="btn" onClick={()=>setModal(null)}>Close</button>
          <button className="btn btn-outline-teal" onClick={()=>setModal({mode:"plan", item:modal.item})}>{isAdmin ? "Edit To-Do / Budget" : "To-Do / Budget"}</button>
          <button className="btn btn-primary" onClick={()=>{ setPrintItem(data.find(x=>x.id===modal.item.id) || modal.item); setModal(null); }}><PrintIcon /> Print Form</button>
        </div>
      </Modal>
    )}
    {pendingEdit && <ReasonDialog onCancel={()=>setPendingEdit(null)} onConfirm={confirmEdit} />}
    {printItem && <CalendarActivityPrint item={printItem} themes={themes} onDone={()=>setPrintItem(null)} />}
    {modal && modal.mode==="plan" && (
      <Modal title="Sub-Activities, To-Do, Budget & Remarks" onClose={()=>setModal(null)}>
        <CalendarPlanForm item={modal.item} canEdit={isAdmin} onCancel={()=>setModal(null)} onSave={savePlan} />
      </Modal>
    )}
    {toDelete && (
      <ConfirmDialog text={'Delete "'+toDelete.title+'"? This cannot be undone.'} onCancel={()=>setToDelete(null)} onConfirm={handleDelete} />
    )}
  </div>);
}


// ======================================================================
// SECTION 17 of 22: js/accreditation.jsx
// ======================================================================
/**
 * ACCREDITATION SCREEN: accreditation records, form and history.
 */

// =====================================================================
// ACCREDITATION SECTION (moved out of Enterprises — same data, same fields:
// each enterprise's accredHistory is read and saved on the establishment record)
// =====================================================================
// Accreditation history table (one row per period, latest first) — used by the
// Enterprises "View Info" and by the Accreditation record view.
function AccredHistoryTable({list}){
  const history = sortAccredHistoryDesc(list);
  if(history.length===0){
    return <div style={{fontSize:12, color:"var(--subtext)"}}>No accreditation history recorded.</div>;
  }
  return (
    <div className="table-wrap">
      <table style={{minWidth:"auto"}}>
        <thead><tr><th>Level</th><th>Number</th><th>Date Accredited</th><th>Valid Until</th><th>DOT List As Of</th><th>Status</th></tr></thead>
        <tbody>
          {history.map((h,idx)=>{
            const st = accredPeriodStatus(h, "");
            return (
              <tr key={idx} className={idx%2?"odd":""}>
                <td>{h.type||"—"}</td>
                <td>{h.number||"—"}</td>
                <td>{h.accredDate?formatDateDisplay(h.accredDate):"—"}</td>
                <td>{h.validity?formatDateDisplay(h.validity):"—"}</td>
                <td style={{whiteSpace:"pre-line"}}>{accredAllAsOf(h).length ? accredAsOfText(h) : "—"}</td>
                <td><Pill tone={accredStatusTone(st)}>{st}</Pill></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function AccreditationViewInfo({item, onEdit, onClose, isAdmin}){
  const [printing, setPrinting] = useState(false);
  if(!item) return null;
  const accredState = getAccredState(item);
  const latestAccred = latestAccredEntry(item);
  const history = getAccredHistory(item);
  return (<div>
    <div className="view-readonly-banner"><Icon d={ICONS.eye} size={14} color="#1C6B6E" /> Read-only view — no changes can be made here. Use Edit to modify this record.</div>
    <div className="view-grid">
      <ViewField label="Name of Enterprise" value={item.name} />
      <ViewField label="Municipality" value={item.municipality} />
      <ViewField label="Classification" value={item.classification} />
      <ViewField label="Type" value={item.type} />
      <ViewField label="Status of Accreditation" value={accredState} />
      {latestAccred && (<React.Fragment>
        <ViewField label="Level of Accreditation" value={latestAccred.type} />
        <ViewField label="Accreditation Number" value={latestAccred.number} />
        <ViewField label="Accreditation Validity" value={latestAccred.validity ? formatDateDisplay(latestAccred.validity) : ""} />
      </React.Fragment>)}
    </div>

    <div style={{marginTop:14}}>
      <div className="view-field-label" style={{marginBottom:6}}>Accredited Years</div>
      <div style={{display:"flex", flexWrap:"wrap", gap:6, marginBottom:16}}>
        {establishmentAccreditedYears(item).length===0 ? (
          <span style={{fontSize:12, color:"var(--subtext)"}}>No accreditation records on file.</span>
        ) : establishmentAccreditedYears(item).map(y=><span key={y} className="pill pill-teal">{y}</span>)}
      </div>
      <div className="view-field-label" style={{marginBottom:6}}>Accreditation History (all records, latest first)</div>
      <AccredHistoryTable list={history} />
    </div>

    <div className="form-actions">
      <button className="btn" onClick={onClose}>Close</button>
      {history.length>0 && (
        <button className="btn btn-outline-teal" onClick={()=>setPrinting(true)}><PrintIcon /> Print Record</button>
      )}
      {isAdmin && (
        <button className="btn btn-primary" onClick={onEdit}><Icon d={ICONS.edit} size={13} color="#fff" /> Edit Accreditation</button>
      )}
    </div>
    {printing && <RecordsPrintReport {...buildEnterpriseAccreditationPrint(item)} onDone={()=>setPrinting(false)} />}
  </div>);
}

function AccreditationForm({initial, onCancel, onSave, onDirtyChange}){
  const [f, setF] = useState(() => ({...initial, accredHistory: accredHistoryForForm(initial)}));
  const [confirmSave, setConfirmSave] = useState(null);
  const initialSnapshotRef = useRef({...initial, accredHistory: accredHistoryForForm(initial)});

  useEffect(() => {
    if(typeof onDirtyChange !== "function") return;
    onDirtyChange(diffEstablishment(initialSnapshotRef.current, f).length > 0);
  }, [f]);

  const addHistoryEntry = () => {
    setF(prev => ({...prev, accredHistory: [{type:"", number:"", accredDate:"", validity:"", dotAsOf:""}, ...(prev.accredHistory||[])]}));
  };
  // Accredited years / status are shown from the SAVED history, so typing a year does not flash every year in between.
  const savedHistory = (initialSnapshotRef.current && initialSnapshotRef.current.accredHistory) || [];
  const savedView = {...f, accredHistory: savedHistory};
  const savedKeys = new Set(normalizeAccredHistory(savedHistory).map(accredEntryKey));
  const historyChanged = normalizeAccredHistory(f.accredHistory).map(accredEntryKey).join("#") !== normalizeAccredHistory(savedHistory).map(accredEntryKey).join("#");
  const sortHistoryAfterTyping = (e) => {
    if(e && e.relatedTarget && e.currentTarget.contains(e.relatedTarget)) return;   // still inside the accreditation area
    setF(prev => ({...prev, accredHistory: accredSortAfterTyping(prev.accredHistory)}));
  };
  const updateHistoryEntry = (idx, key, value) => {
    setF(prev => {
      const next = (prev.accredHistory||[]).slice();
      next[idx] = {...next[idx], [key]: value};
      return {...prev, accredHistory: next};
    });
  };
  const removeHistoryEntry = (idx) => {
    setF(prev => {
      const next = (prev.accredHistory||[]).slice();
      next.splice(idx,1);
      return {...prev, accredHistory: next};
    });
  };

  const submit = () => {
    const problem = validateAccredEntries(f.accredHistory, initialSnapshotRef.current.accredHistory);
    if(problem){
      alert(problem);
      return;
    }
    const cleaned = {...f, accredHistory: normalizeAccredHistory(f.accredHistory)};
    const changes = diffEstablishment(initialSnapshotRef.current, cleaned);
    if(changes.length === 0){
      onSave(cleaned.accredHistory);
      return;
    }
    setConfirmSave({ changes, list: cleaned.accredHistory });
  };

  if(confirmSave){
    return (<div>
      <div className="warning-box">
        <div style={{fontWeight:700, color:"var(--navy)", fontSize:15, marginBottom:6}}>Confirm Changes</div>
        <div style={{fontSize:13, color:"var(--text)", marginBottom:12}}>
          You are about to update this establishment. Do you want to proceed with saving these changes?
        </div>
        <div style={{background:"#fff", border:"1px solid var(--border)", borderRadius:8, overflow:"hidden"}}>
          {confirmSave.changes.map((c,idx)=>(
            <div className="change-summary-item" key={c.key || idx}>
              <div style={{fontWeight:600, fontSize:13, color:"var(--navy)"}}>{c.label}</div>
              <div style={{fontSize:12, color:"var(--subtext)"}}>{c.from} → {c.to}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="form-actions">
        <button className="btn" onClick={()=>setConfirmSave(null)}>Cancel / Go Back</button>
        <button className="btn btn-primary" onClick={()=>onSave(confirmSave.list)}>Confirm / Save Changes</button>
      </div>
    </div>);
  }

  return (<div>
    <div className="view-grid" style={{marginBottom:14}}>
      <ViewField label="Name of Enterprise" value={initial.name} />
      <ViewField label="Municipality" value={initial.municipality} />
      <ViewField label="Classification" value={initial.classification} />
      <ViewField label="Type" value={initial.type} />
    </div>
    <div className="form-grid">
      <Field label="Status of Accreditation">
        <div style={{display:"flex", alignItems:"center", gap:8, height:36}}>
          <span className={"pill " + (getAccredState(savedView)==="Accredited" ? "pill-teal" : getAccredState(savedView)==="Expired" ? "pill-danger" : "pill-grey")}>
            {getAccredState(savedView)}
          </span>
          <span style={{fontSize:11, color:"var(--subtext)"}}>{historyChanged ? "Updates after you save" : "Based on the Accreditation History below"}</span>
        </div>
      </Field>
      <div style={{gridColumn:"1 / -1"}}>
        <Field label="Accredited Years">
          <div style={{display:"flex", flexWrap:"wrap", gap:6}}>
            {establishmentAccreditedYears(savedView).length===0 ? (
              <span style={{fontSize:12, color:"var(--subtext)"}}>{historyChanged ? "The accredited years will be updated after you save." : "No accreditation records yet — add an accreditation period below."}</span>
            ) : (
              establishmentAccreditedYears(savedView).map(y=>(
                <span key={y} className="pill pill-teal">{y}</span>
              ))
            )}
          </div>
          <div style={{fontSize:11, color:"var(--subtext)", marginTop:6}}>
            Automatically calculated from the Date Accredited and Valid Until of each accreditation period below.
          </div>
        </Field>
      </div>
      <div style={{gridColumn:"1 / -1"}}>
        <Field label="Accreditation History">
          <div style={{fontSize:11, color:"var(--subtext)", marginTop:-2, marginBottom:8}}>
            Record every past accreditation period — level, number, accreditation date, and validity date. All records are kept; the latest appears first.
          </div>
          <div onBlur={sortHistoryAfterTyping}>
          {(f.accredHistory||[]).map((h, idx)=>(
            <div key={idx} style={{display:"flex", gap:8, alignItems:"flex-start", marginBottom:8, flexWrap:"wrap"}}>
              <div style={{flex:"1 1 130px"}}>
                <div style={{fontSize:11, fontWeight:700, color:"var(--subtext)", marginBottom:4}}>Level of Accreditation</div>
                <select value={h.type} onChange={(e)=>updateHistoryEntry(idx,"type",e.target.value)}>
                  <option value="">Select level</option>
                  {accredLevelsForClassification(f.classification).map(t=><option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div style={{flex:"1 1 150px"}}>
                <div style={{fontSize:11, fontWeight:700, color:"var(--subtext)", marginBottom:4}}>Accreditation Number</div>
                <input type="text" value={h.number} onChange={(e)=>updateHistoryEntry(idx,"number",e.target.value)} placeholder="e.g. ACC-2020-0001" />
              </div>
              <div style={{flex:"1 1 140px"}}>
                <div style={{fontSize:11, fontWeight:700, color:"var(--subtext)", marginBottom:4}}>Accreditation Date</div>
                <input type="date" value={h.accredDate} onChange={(e)=>updateHistoryEntry(idx,"accredDate",e.target.value)} />
              </div>
              <div style={{flex:"1 1 140px"}}>
                <div style={{fontSize:11, fontWeight:700, color:"var(--subtext)", marginBottom:4}}>Valid Until</div>
                <input type="date" value={h.validity} onChange={(e)=>updateHistoryEntry(idx,"validity",e.target.value)} />
              </div>
              <AsOfDatesField h={h} idx={idx} update={updateHistoryEntry} />
              <div style={{flex:"1 1 110px", fontSize:12, color:"var(--subtext)"}}>
                {savedKeys.has(accredEntryKey(h)) ? (accredEntryCoverageYears(h).length>0 ? ("Covers: " + accredEntryCoverageYears(h).join(", ")) : "") : "Years update after saving"}
              </div>
              <button type="button" className="btn-ghost" style={{marginTop:18}} onMouseDown={(e)=>e.preventDefault()} onClick={()=>removeHistoryEntry(idx)} title="Remove this period">
                <Icon d={ICONS.trash} color="#A8442D" />
              </button>
            </div>
          ))}
          </div>
          {(!f.accredHistory || f.accredHistory.length===0) && (
            <div style={{fontSize:12, color:"var(--subtext)", marginBottom:8}}>No accreditation history recorded yet.</div>
          )}
          <button type="button" className="btn btn-outline-teal" onMouseDown={(e)=>e.preventDefault()} onClick={addHistoryEntry}>
            <Icon d={ICONS.plus} size={13} color="#1C6B6E" /> Add Accreditation Period
          </button>
        </Field>
      </div>
    </div>
    <div className="form-actions">
      <button className="btn" onClick={onCancel}>Cancel</button>
      <button className="btn btn-primary" onClick={submit}>Save Changes</button>
    </div>
  </div>);
}

// Dropdown with checkboxes: pick one, several, or none (none = all).
// Dropdown with a typing box: type to narrow the list, then tick what you want. Used by every filter.
function FilterSearchBox({value, onChange, placeholder}){
  const inputRef = useRef(null);
  useEffect(()=>{ if(inputRef.current) inputRef.current.focus(); }, []);
  return (
    <input ref={inputRef} type="text" value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder || "Type to search..."}
      onKeyDown={e=>{ if(e.key==="Enter") e.preventDefault(); }}
      style={{width:"100%", boxSizing:"border-box", padding:"6px 8px", marginBottom:6, fontSize:13, border:"1px solid #cbd5e1", borderRadius:6, background:"#fff", color:"#1f2937"}} />
  );
}
function matchesTyped(text, q){
  const t = String(text||"").toLowerCase();
  return String(q||"").toLowerCase().split(/\s+/).filter(Boolean).every(w => t.includes(w));
}

function MultiSelectFilter({options, value, onChange, allLabel, format}){
  const fmt = format || (x=>x);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = useRef(null);
  useEffect(()=>{
    const h = (e) => { if(ref.current && !ref.current.contains(e.target)) { setOpen(false); setQ(""); } };
    document.addEventListener("mousedown", h);
    return ()=>document.removeEventListener("mousedown", h);
  }, []);
  const sel = Array.isArray(value) ? value : [];
  const toggle = (o) => onChange(sel.includes(o) ? sel.filter(x=>x!==o) : [...sel, o]);
  const label = sel.length===0 ? allLabel : (sel.length<=2 ? sel.map(fmt).join(", ") : sel.length + " selected");
  const shown = options.filter(o => matchesTyped(fmt(o), q));
  return (
    <div ref={ref} style={{position:"relative"}}>
      <button type="button" className="btn" style={{width:"100%", justifyContent:"space-between", textAlign:"left"}} onClick={()=>{ setOpen(o=>!o); setQ(""); }}>
        <span>{label}</span><span>▾</span>
      </button>
      {open && (
        <div style={{position:"absolute", zIndex:30, top:"100%", left:0, minWidth:"100%", maxHeight:300, overflowY:"auto", background:"#fff", color:"#1f2937", border:"1px solid #cbd5e1", borderRadius:8, padding:6, boxShadow:"0 6px 18px rgba(0,0,0,.15)"}}>
          {options.length > 6 && <FilterSearchBox value={q} onChange={setQ} />}
          {shown.map(o=>(
            <label key={o} style={{display:"flex", gap:8, alignItems:"center", padding:"6px 8px", cursor:"pointer", fontSize:13, whiteSpace:"nowrap"}}>
              <input type="checkbox" checked={sel.includes(o)} onChange={()=>toggle(o)} style={{width:"auto"}} />{fmt(o)}
            </label>
          ))}
          {shown.length===0 && <div style={{padding:"6px 8px", fontSize:12, color:"#64748b"}}>No matches</div>}
          {sel.length>0 && <button type="button" className="clear-btn" onClick={()=>onChange([])}>Clear</button>}
        </div>
      )}
    </div>
  );
}

// Single-choice dropdown you can type into (used for the year / month / municipality filters).
// options: [{value, label}]. A value of "" is the "All" choice when it is listed in options.
function SearchableSelect({options, value, onChange, disabled, title, style}){
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = useRef(null);
  useEffect(()=>{
    const h = (e) => { if(ref.current && !ref.current.contains(e.target)) { setOpen(false); setQ(""); } };
    document.addEventListener("mousedown", h);
    return ()=>document.removeEventListener("mousedown", h);
  }, []);
  const cur = options.find(o => String(o.value)===String(value));
  const shown = options.filter(o => matchesTyped(o.label, q));
  const pick = (v) => { onChange(v); setOpen(false); setQ(""); };
  return (
    <div ref={ref} style={{position:"relative", ...(style||{})}}>
      <button type="button" className="btn" disabled={disabled} title={title} style={{width:"100%", justifyContent:"space-between", textAlign:"left"}} onClick={()=>{ setOpen(o=>!o); setQ(""); }}>
        <span>{cur ? cur.label : ""}</span><span>▾</span>
      </button>
      {open && !disabled && (
        <div style={{position:"absolute", zIndex:30, top:"100%", left:0, minWidth:"100%", maxHeight:300, overflowY:"auto", background:"#fff", color:"#1f2937", border:"1px solid #cbd5e1", borderRadius:8, padding:6, boxShadow:"0 6px 18px rgba(0,0,0,.15)"}}>
          {options.length > 6 && <FilterSearchBox value={q} onChange={setQ} />}
          {shown.map(o=>(
            <div key={String(o.value)} onClick={()=>pick(o.value)}
              style={{padding:"6px 8px", cursor:"pointer", fontSize:13, whiteSpace:"nowrap", borderRadius:4, background: String(o.value)===String(value) ? "#e6f2f1" : "transparent", fontWeight: String(o.value)===String(value) ? 600 : 400}}>
              {o.label}
            </div>
          ))}
          {shown.length===0 && <div style={{padding:"6px 8px", fontSize:12, color:"#64748b"}}>No matches</div>}
        </div>
      )}
    </div>
  );
}

function AccreditationSection({data, setData, isAdmin}){
  const [view, setView] = useState("dashboard");
  const [filters, setFilters] = useState({});
  const [modal, setModal] = useState(null);
  const [statMunicipality, setStatMunicipality] = useState("");
  // The YEAR is a required filter: it is always set (defaults to the current year) and
  // has no "All" choice, so the dashboard, the records and the printed report always
  // refer to one specific year.
  const [statYear, setStatYear] = useState(() => String(new Date().getFullYear()));
  const [formDirty, setFormDirty] = useState(false);
  const [showLeaveWarning, setShowLeaveWarning] = useState(false);
  const [printing, setPrinting] = useState(false);   // false | "records" | "monthly"

  const dashYear = statYear === "ALL" ? String(new Date().getFullYear()) : statYear;   // the dashboard needs one real year
  const yearOptions = useMemo(()=>{
    const ys = new Set([String(new Date().getFullYear())]);
    data.forEach(d=>{
      getAccredHistory(d).forEach(h=>{
        accredEntryCoverageYears(h).forEach(y=>ys.add(y));
        const a = yearOfISO(h.accredDate);
        if(a!==null) ys.add(String(a));
      });
    });
    return Array.from(ys).sort().reverse();
  }, [data]);

  // The Type list follows the chosen Classification (Primary shows only primary types, and so on).
  const clsKey = filterSel(filters.classification).join("|");
  const typeOptions = useMemo(()=>[...new Set(data.filter(d=>matchSel(filters.classification, d.classification)).map(d=>d.type))].filter(Boolean).sort(), [data, clsKey]);

  // ---------- Dashboard numbers ----------
  const scoped = useMemo(()=> statMunicipality ? data.filter(d=>d.municipality===statMunicipality) : data, [data, statMunicipality]);
  const yearStats = useMemo(()=>accredYearStats(scoped, dashYear), [scoped, dashYear]);
  const monthly = useMemo(()=>accredMonthlyStats(scoped, dashYear), [scoped, dashYear]);
  const expiringSoon = useMemo(()=>accredExpiringSoon(scoped, 60), [scoped]);
  const accreditedByType = useMemo(()=>{
    const m = {};
    scoped.forEach(d=>{ if(yearStats.accredited.has(d.id)) m[d.type] = (m[d.type]||0) + 1; });
    return Object.entries(m).map(([name,count])=>({name,count})).sort((a,b)=>b.count-a.count);
  }, [scoped, yearStats]);
  const accredPerYear = useMemo(()=>{
    const counts = {};
    scoped.forEach(d=>{ establishmentAccreditedYears(d).forEach(y=>{ counts[y] = (counts[y]||0) + 1; }); });
    return Object.entries(counts).map(([name,count])=>({name,count})).sort((a,b)=>a.name.localeCompare(b.name));
  }, [scoped]);

  // ---------- Records list ----------
  const monthSel = filterSel(filters.month);
  const monthNum = monthSel.map(m => CALENDAR_MONTHS.indexOf(m) + 1);
  const records = useMemo(()=>{
    const ents = data.filter(d=>{
      if(filters.name && !d.name.toLowerCase().includes(filters.name.toLowerCase())) return false;
      if(!matchSel(filters.municipality, d.municipality)) return false;
      if(!matchSel(filters.classification, d.classification)) return false;
      if(!matchSel(filters.type, d.type)) return false;
      if(!matchSel(filters.estatus, d.status)) return false;
      return true;
    });
    return accredRecordRows(ents, statYear, monthNum, filters.status, filters.dot);
  }, [data, filters, statYear, monthSel.join("|")]);
  const dotOptions = useMemo(()=>{
    const ds = new Set();
    data.forEach(d=>getAccredHistory(d).forEach(h=>{ accredAllAsOf(h).forEach(x => ds.add(x)); }));
    return Array.from(ds).sort().reverse();
  }, [data]);
  // Enterprises that came with each DOT list received in the selected year
  const dotSummary = useMemo(()=>{
    const m = {};
    scoped.forEach(d=>getAccredHistory(d).forEach(h=>{
      accredAllAsOf(h).forEach(x => { if(isoInPeriod(x, dashYear, "")){ (m[x] = m[x] || new Set()).add(d.id); } });
    }));
    return Object.entries(m).map(([date,set])=>({date, count:set.size})).sort((a,b)=>a.date.localeCompare(b.date));
  }, [scoped, dashYear]);
  const statusSel = Array.isArray(filters.status) ? filters.status : [];
  const dotSel = Array.isArray(filters.dot) ? filters.dot : (filters.dot ? [filters.dot] : []);
  const onlyNotAccred = statusSel.length===1 && statusSel[0]==="Not Accredited";

  const printFilters = {
    year: statYear === "ALL" ? "All Years" : statYear, month: monthSel.join(", "), name: filters.name, municipality: filterSel(filters.municipality).join(", "),
    classification: filterSel(filters.classification).join(", "), type: filterSel(filters.type).join(", "), estatus: filterSel(filters.estatus).join(", "), status: statusSel.join(", "),
    dot: dotSel.map(formatDateDisplay).join(", "),
  };

  // Saves only the accreditation history onto the existing enterprise record.
  const saveAccred = (list) => {
    setData(prev=>prev.map(d=> d.id===modal.item.id ? {...d, accredHistory: list} : d));
    setFormDirty(false);
    setModal(null);
  };
  const requestCloseModal = () => {
    if(modal && modal.mode !== "view" && formDirty){
      setShowLeaveWarning(true);
    } else {
      setModal(null);
      setFormDirty(false);
    }
  };
  const stayEditing = () => setShowLeaveWarning(false);
  const discardAndClose = () => {
    setShowLeaveWarning(false);
    setFormDirty(false);
    setModal(null);
  };

  const updateFilter = (k, v) => setFilters(prev=>{
    const n = {...prev, [k]: v};
    if(k==="classification"){   // drop chosen types that no longer belong to the selected classification
      const ok = new Set(data.filter(d=>matchSel(v, d.classification)).map(d=>d.type));
      const t = filterSel(prev.type).filter(x=>ok.has(x));
      n.type = t.length ? t : undefined;
    }
    return n;
  });
  const yearSelect = (
    <SearchableSelect value={statYear} onChange={setStatYear} options={[{value:"ALL", label:"All Years"}, ...yearOptions.map(y=>({value:y, label:String(y)}))]} />
  );
  const requiredMark = <span style={{color:"var(--danger)"}}> *</span>;
  const currentMonthName = CALENDAR_MONTHS[new Date().getMonth()];

  const printMonthly = () => {
    if(!scoped.length){ alert("No records to print for this selection."); return; }
    setPrinting("monthly");
  };
  const printRecords = () => {
    if(!statYear){ alert("Please select a year first."); return; }
    if(!records.length){ alert("No records to print for this selection."); return; }
    setPrinting("records");
  };

  return (<div>
    <div className="toolbar-row">
      <div className="view-toggle">
        <button className={view==="dashboard"?"active":""} onClick={()=>setView("dashboard")}>Dashboard</button>
        <button className={view==="records"?"active":""} onClick={()=>setView("records")}>Records</button>
      </div>
      <div style={{display:"flex", gap:8, flexWrap:"wrap", alignItems:"center"}}>
        {view==="dashboard" ? (
          <button className="btn btn-outline-teal btn-sm" onClick={printMonthly}><PrintIcon /> Print Monthly Summary</button>
        ) : (
          <button className="btn btn-outline-teal btn-sm" onClick={printRecords}><PrintIcon /> Print Report</button>
        )}
      </div>
    </div>

    {view==="dashboard" ? (
      <div>
        <div className="filter-bar" style={{marginBottom:14}}>
          <div className="filter-field">
            <div className="filter-field-label">Year{requiredMark}</div>
            {yearSelect}
          </div>
          <div className="filter-field">
            <div className="filter-field-label">Municipality</div>
            <SearchableSelect value={statMunicipality} onChange={setStatMunicipality}
              options={[{value:"", label:"All Municipalities"}, ...MUNICIPALITIES.map(m=>({value:m, label:m}))]} />
          </div>
        </div>

        <div className="stat-cards">
          <StatCard label={"Accredited in " + dashYear} value={yearStats.accredited.size} />
          <StatCard label={"Valid Through Dec 31, " + dashYear} value={yearStats.valid.size} />
          <StatCard label={"To Expire in " + dashYear} value={yearStats.toExpire.size} />
          <StatCard label={"Expired in " + dashYear} value={yearStats.expired.size} />
        </div>

        <div className="charts-grid">
          <div className="panel span-2">
            <div className="panel-title">Monthly Monitoring — {dashYear}</div>
            <div style={{fontSize:12, color:"var(--subtext)", marginBottom:10}}>
              An enterprise is Accredited in every month from its Date Accredited (or DOT list date) up to its Valid Until month (e.g. DOT list Sep 2021, valid until Jul 2022 = accredited in 2021 and 2022). With no Valid Until, it counts only in the year of its DOT list / Date Accredited. To Expire and Expired count the month of the Valid Until date (To Expire = still valid today, Expired = already lapsed).
            </div>
            <div className="table-wrap">
              <table style={{minWidth:"auto"}}>
                <thead><tr><th>Month</th><th>Accredited</th><th>To Expire</th><th>Expired</th><th></th></tr></thead>
                <tbody>
                  {monthly.map((m,i)=>{
                    const isNow = String(new Date().getFullYear())===String(dashYear) && m.month===currentMonthName;
                    return (
                      <tr key={m.month} className={i%2?"odd":""} style={isNow ? {fontWeight:700} : undefined}>
                        <td>{m.month}{isNow ? " (this month)" : ""}</td>
                        <td>{m.accredited}</td>
                        <td>{m.toExpire}</td>
                        <td>{m.expired}</td>
                        <td>
                          {(m.accredited+m.toExpire+m.expired)>0 && (
                            <button className="btn btn-outline-teal btn-sm" onClick={()=>{
                              setStatYear(dashYear);
                              setFilters({month: [m.month], ...(statMunicipality ? {municipality: [statMunicipality]} : {})});
                              setView("records");
                            }}>View records</button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  <tr style={{fontWeight:700}}>
                    <td>Year total (enterprises)</td>
                    <td>{yearStats.accredited.size}</td>
                    <td>{yearStats.toExpire.size}</td>
                    <td>{yearStats.expired.size}</td>
                    <td></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="panel span-2">
            <div className="panel-title">Expiring Within the Next 60 Days</div>
            {expiringSoon.length===0 ? (
              <div style={{fontSize:13, color:"var(--subtext)"}}>No accreditation is due to expire in the next 60 days.</div>
            ) : (
              <div className="table-wrap">
                <table style={{minWidth:"auto"}}>
                  <thead><tr><th>Enterprise</th><th>Municipality</th><th>Level</th><th>Accreditation No.</th><th>Valid Until</th><th>Days Left</th><th></th></tr></thead>
                  <tbody>
                    {expiringSoon.map((r,i)=>(
                      <tr key={r.d.id} className={i%2?"odd":""}>
                        <td>{r.d.name}</td>
                        <td>{r.d.municipality}</td>
                        <td>{r.h.type||"—"}</td>
                        <td>{r.h.number||"—"}</td>
                        <td>{formatDateDisplay(r.h.validity)}</td>
                        <td><Pill tone={r.daysLeft<=30?"danger":"gold"}>{r.daysLeft} day{r.daysLeft===1?"":"s"}</Pill></td>
                        <td><button className="btn btn-outline-teal btn-sm" onClick={()=>{ setFormDirty(false); setModal({mode:"view", item:r.d}); }}>View Info</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="panel span-2">
            <div className="panel-title">DOT Lists Received in {dashYear}</div>
            {dotSummary.length===0 ? (
              <div style={{fontSize:13, color:"var(--subtext)"}}>No DOT list dates encoded for {dashYear}. Fill in "DOT List As Of" in an enterprise's accreditation to track each DOT file.</div>
            ) : (
              <div className="table-wrap">
                <table style={{minWidth:"auto"}}>
                  <thead><tr><th>DOT List As Of</th><th>Enterprises Listed</th><th></th></tr></thead>
                  <tbody>
                    {dotSummary.map((r,i)=>(
                      <tr key={r.date} className={i%2?"odd":""}>
                        <td>{formatDateDisplay(r.date)}</td>
                        <td>{r.count}</td>
                        <td><button className="btn btn-outline-teal btn-sm" onClick={()=>{ setFilters({dot: [r.date], ...(statMunicipality ? {municipality: [statMunicipality]} : {})}); setView("records"); }}>View records</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="panel">
            <div className="panel-title">Accredited for {dashYear} by Type</div>
            {accreditedByType.length===0
              ? <div style={{fontSize:13, color:"var(--subtext)"}}>No accredited enterprises for {dashYear}.</div>
              : <BarList data={accreditedByType} color="#C08A2E" />}
          </div>
          <div className="panel">
            <div className="panel-title">Accredited Enterprises per Year</div>
            {accredPerYear.length===0
              ? <div style={{fontSize:13, color:"var(--subtext)"}}>No accreditation history recorded yet.</div>
              : <BarList data={accredPerYear} color="#2B7A57" />}
          </div>
        </div>
      </div>
    ) : (
      <div>
        <div className="filter-bar">
          <div className="filter-field">
            <div className="filter-field-label">Year{requiredMark}</div>
            {yearSelect}
          </div>
          <div className="filter-field">
            <div className="filter-field-label">Month</div>
            <MultiSelectFilter options={CALENDAR_MONTHS} value={monthSel} onChange={(v)=>updateFilter("month", v)} allLabel="All months" />
          </div>
          <div className="filter-field">
            <div className="filter-field-label">Enterprise</div>
            <div className="search-wrap">
              <span className="search-icon"><Icon d={ICONS.search} size={13} /></span>
              <input type="text" value={filters.name||""} onChange={(e)=>updateFilter("name", e.target.value)} placeholder="Search by name" />
            </div>
          </div>
          <div className="filter-field">
            <div className="filter-field-label">Municipality</div>
            <MultiSelectFilter options={MUNICIPALITIES} value={filterSel(filters.municipality)} onChange={(v)=>updateFilter("municipality", v)} allLabel="All" />
          </div>
          <div className="filter-field">
            <div className="filter-field-label">Classification</div>
            <MultiSelectFilter options={CLASSIFICATIONS} value={filterSel(filters.classification)} onChange={(v)=>updateFilter("classification", v)} allLabel="All" />
          </div>
          <div className="filter-field">
            <div className="filter-field-label">Type</div>
            <MultiSelectFilter options={typeOptions} value={filterSel(filters.type)} onChange={(v)=>updateFilter("type", v)} allLabel="All" />
          </div>
          <div className="filter-field">
            <div className="filter-field-label">DOT List As Of</div>
            <MultiSelectFilter options={dotOptions} value={dotSel} onChange={(v)=>updateFilter("dot", v)} allLabel="All" format={formatDateDisplay} />
          </div>
          <div className="filter-field">
            <div className="filter-field-label">Enterprise Status</div>
            <MultiSelectFilter options={ESTAB_STATUSES} value={filterSel(filters.estatus)} onChange={(v)=>updateFilter("estatus", v)} allLabel="All" />
          </div>
          <div className="filter-field">
            <div className="filter-field-label">Status</div>
            <MultiSelectFilter options={["Valid","To Expire","Expired","No Validity","Not Accredited"]} value={statusSel} onChange={(v)=>updateFilter("status", v)} allLabel="All" />
          </div>
          <button className="clear-btn" onClick={()=>setFilters({})}>Clear filters</button>
        </div>
        <div className="rec-count">
          <b>{records.length}</b> record{records.length===1 ? "" : "s"} found
          {(() => { const parts = [["Status", statusSel], ["Enterprise Status", filterSel(filters.estatus)], ["Municipality", filterSel(filters.municipality)], ["Classification", filterSel(filters.classification)], ["Type", filterSel(filters.type)], ["Month", monthSel], ["DOT List", dotSel.map(formatDateDisplay)]]
            .filter(x=>x[1].length).map(x=>x[0] + ": " + x[1].join(", "));
            return parts.length ? " \u2014 " + parts.join(" \u00B7 ") : ""; })()}
        </div>
        <div style={{fontSize:12, color:"var(--subtext)", margin:"8px 0"}}>
          {onlyNotAccred
            ? "Showing " + records.length + " enterprise" + (records.length===1?"":"s") + " not accredited in " + (statYear==="ALL" ? "any year " : (monthSel.length ? monthSel.join(", ") + " " : "") + statYear + " ") + "(no accreditation covering that period, including those accredited only in earlier years)."
            : dotSel.length ? "Showing " + records.length + " accreditation record" + (records.length===1?"":"s") + " that came with the DOT list as of " + dotSel.map(formatDateDisplay).join("; ") + ". One row per enterprise per year (the accreditation in force, i.e. latest Valid Until)."
            : statYear==="ALL" ? "Showing " + records.length + " enterprise" + (records.length===1?"":"s") + " with an accreditation in any year. One row per enterprise (the accreditation in force, i.e. latest Valid Until); every accredited year is listed under the enterprise. Month is not used when All Years is chosen."
            : "Showing " + records.length + " accreditation record" + (records.length===1?"":"s") + " for " + (monthSel.length ? monthSel.join(", ") + " " : "") + statYear + ". One row per enterprise per year (the accreditation in force, i.e. latest Valid Until). Year is required; Month is optional."}
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr>{["Enterprise","Municipality","Type","Level / Accreditation No.","Date Accredited","Valid Until","DOT List As Of","Status","Actions"].map(h=><th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {records.map((r,i)=>(
                <tr key={r.d.id + "-" + (r.h ? accredEntryKey(r.h) : "none") + "-" + i} className={i%2?"odd":""}>
                  <td><div style={{fontWeight:600}}>{r.d.name}</div><div className="cell-sub">{r.d.address}</div>
                    {statYear==="ALL" && <div className="cell-sub" style={{marginTop:4}}>Accredited years: {establishmentAccreditedYears(r.d).slice().reverse().join(", ") || "—"}</div>}</td>
                  <td>{r.d.municipality}</td>
                  <td>{r.d.type}</td>
                  <td>
                    <div>{(r.h && r.h.type) || "—"}</div>
                    <div className="cell-sub">{(r.h && r.h.number) || "—"}</div>
                  </td>
                  <td>{r.h && r.h.accredDate ? formatDateDisplay(r.h.accredDate) : "—"}</td>
                  <td>{r.h && r.h.validity ? formatDateDisplay(r.h.validity) : "—"}</td>
                  <td style={{whiteSpace:"pre-line"}}>{accredEnterpriseAsOfText(r.d) || "—"}</td>
                  <td>
                    <Pill tone={accredStatusTone(r.status)}>{r.status}</Pill>
                    {r.expiryIn && <div className="cell-sub">{r.status==="Expired" ? "Expired " : "Expires "}{monthSel.length ? "in the selected month" + (monthSel.length===1 ? "" : "s") : "in " + statYear}</div>}
                  </td>
                  <td>
                    <div className="actions-cell">
                      <button className="btn btn-outline-teal btn-sm" onClick={()=>{ setFormDirty(false); setModal({mode:"view", item:r.d}); }}>
                        <Icon d={ICONS.eye} size={13} color="#1C6B6E" /> View Info
                      </button>
                      {isAdmin && (
                        <button className="btn btn-primary btn-sm" onClick={()=>{ setFormDirty(false); setModal({mode:"edit", item:r.d}); }}>
                          <Icon d={ICONS.edit} size={13} color="#fff" /> Edit
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {records.length===0 && <tr><td colSpan="9" className="empty-row">No accreditation records match these filters.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    )}

    {modal && modal.mode==="view" && (
      <Modal title="Accreditation Information" onClose={()=>setModal(null)}>
        <AccreditationViewInfo
          item={modal.item}
          onClose={()=>setModal(null)}
          onEdit={()=>{ setFormDirty(false); setModal({mode:"edit", item:modal.item}); }}
          isAdmin={isAdmin}
        />
      </Modal>
    )}
    {modal && isAdmin && modal.mode==="edit" && (
      <Modal title="Edit Accreditation" onClose={requestCloseModal}>
        <AccreditationForm
          key={"accred-" + modal.item.id}
          initial={modal.item}
          onCancel={requestCloseModal}
          onSave={saveAccred}
          onDirtyChange={setFormDirty}
        />
      </Modal>
    )}
    {printing==="records" && <RecordsPrintReport {...buildAccreditationPrint(records, printFilters)} onDone={()=>setPrinting(false)} />}
    {printing==="monthly" && <RecordsPrintReport {...buildAccreditationMonthlyPrint(dashYear, statMunicipality, monthly, yearStats)} onDone={()=>setPrinting(false)} />}
    {showLeaveWarning && (
      <WarningDialog
        text="You have unsaved changes. Are you sure you want to leave without saving?"
        onStay={stayEditing}
        onDiscard={discardAndClose}
      />
    )}
  </div>);
}


// ======================================================================
// SECTION 18 of 22: js/records-print.jsx
// ======================================================================
/**
 * PRINT REPORT LAYOUT: the printable table shown when you press Print.
 */

// "Noted by" name and position are typed in a small box before printing (remembered on this computer).
const NOTED_BY_KEY = "tourism-inventory-noted-by";
const PREPARED_BY_DEFAULT = { name: "RYAN R. TAJONERA", position: "Tourism Operations Officer II" };
function loadNotedBy(){
  try{
    const v = JSON.parse(localStorage.getItem(NOTED_BY_KEY) || "null");
    if(v && typeof v === "object") return {
      preparedName: v.preparedName != null ? String(v.preparedName) : PREPARED_BY_DEFAULT.name,
      preparedPosition: v.preparedPosition != null ? String(v.preparedPosition) : PREPARED_BY_DEFAULT.position,
      name: String(v.name||""), position: String(v.position||"")
    };
  }catch(e){}
  return { preparedName: PREPARED_BY_DEFAULT.name, preparedPosition: PREPARED_BY_DEFAULT.position, name: "", position: "" };
}
function saveNotedBy(v){ try{ localStorage.setItem(NOTED_BY_KEY, JSON.stringify(v)); }catch(e){} }

// Print options box: choose which columns to print (when `columns` is given) and the Noted by name / position.
// onConfirm(notedBy, selectedColumnIndexes | null)
const PRINT_CHART_KEY = "tourism-print-chart";
function NotedByDialog({ onConfirm, onCancel, columns, chartOption }){
  const [v, setV] = useState(loadNotedBy);
  const [incChart, setIncChart] = useState(() => { try{ return localStorage.getItem(PRINT_CHART_KEY) !== "0"; }catch(e){ return true; } });
  const colKey = columns ? "tourism-print-cols:" + columns.join("|") : "";
  const [sel, setSel] = useState(() => {
    if(!columns) return [];
    try{
      const st = JSON.parse(localStorage.getItem(colKey) || "null");
      if(Array.isArray(st)){
        const ok = st.filter(i => Number.isInteger(i) && i >= 0 && i < columns.length);
        if(ok.length) return ok;
      }
    }catch(e){}
    return columns.map((c,i)=>i);
  });
  const toggle = (i) => setSel(p => p.includes(i) ? p.filter(x=>x!==i) : [...p, i].sort((a,b)=>a-b));
  const go = () => {
    if(columns && sel.length === 0){ alert("Please tick at least one column to print."); return; }
    const c = { preparedName: v.preparedName.trim(), preparedPosition: v.preparedPosition.trim(), name: v.name.trim(), position: v.position.trim() };
    saveNotedBy(c);
    if(columns){ try{ localStorage.setItem(colKey, JSON.stringify(sel)); }catch(e){} }
    if(chartOption){ try{ localStorage.setItem(PRINT_CHART_KEY, incChart ? "1" : "0"); }catch(e){} }
    onConfirm(c, columns ? sel : null, { includeChart: chartOption ? incChart : true });
  };
  const onKey = (e) => { if(e.key === "Enter"){ e.preventDefault(); go(); } };
  return (
    <Modal title="Print Report" onClose={onCancel}>
      {columns && (
        <div style={{marginBottom:14}}>
          <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6}}>
            <div style={{fontSize:12, fontWeight:700, color:"var(--subtext)"}}>Columns to print</div>
            <div style={{display:"flex", gap:10}}>
              <button type="button" className="clear-btn" onClick={()=>setSel(columns.map((c,i)=>i))}>Select all</button>
              <button type="button" className="clear-btn" onClick={()=>setSel([])}>Clear</button>
            </div>
          </div>
          <div style={{display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(190px, 1fr))", gap:4}}>
            {columns.map((c,i)=>(
              <label key={i} style={{display:"flex", gap:8, alignItems:"center", fontSize:13, cursor:"pointer"}}>
                <input type="checkbox" style={{width:"auto"}} checked={sel.includes(i)} onChange={()=>toggle(i)} />{c}
              </label>
            ))}
          </div>
        </div>
      )}
      {chartOption && (
        <label style={{display:"flex", gap:8, alignItems:"center", fontSize:13, cursor:"pointer", margin:"0 0 14px", fontWeight:600}}>
          <input type="checkbox" style={{width:"auto"}} checked={incChart} onChange={e=>setIncChart(e.target.checked)} />
          Include the Distribution graph in the printout
        </label>
      )}
      <div className="form-grid">
        <Field label="Prepared by — Name"><input type="text" autoFocus={!columns} value={v.preparedName} onKeyDown={onKey} onChange={e=>setV({...v, preparedName:e.target.value})} placeholder="Full name" /></Field>
        <Field label="Prepared by — Position"><input type="text" value={v.preparedPosition} onKeyDown={onKey} onChange={e=>setV({...v, preparedPosition:e.target.value})} placeholder="e.g. Tourism Operations Officer II" /></Field>
        <Field label="Noted by — Name"><input type="text" value={v.name} onKeyDown={onKey} onChange={e=>setV({...v, name:e.target.value})} placeholder="Full name" /></Field>
        <Field label="Noted by — Position"><input type="text" value={v.position} onKeyDown={onKey} onChange={e=>setV({...v, position:e.target.value})} placeholder="e.g. Provincial Tourism Officer" /></Field>
      </div>
      <div style={{fontSize:11, color:"var(--subtext)", marginTop:8}}>Leave a name blank to print an empty signature line.</div>
      <div className="form-actions">
        <button className="btn" onClick={onCancel}>Cancel</button>
        <button className="btn btn-primary" onClick={go}>Print</button>
      </div>
    </Modal>
  );
}

// Prepared by / Noted by block printed at the end of every report.
function PrintSignatories({ notedBy }){
  const nb = notedBy || { name: "", position: "" };
  const pb = notedBy && notedBy.preparedName != null
    ? { name: notedBy.preparedName, position: notedBy.preparedPosition || "" }
    : PREPARED_BY_DEFAULT;
  return (
    <div className="print-signatories">
      <div className="sig-block">
        <div className="sig-label">Prepared by:</div>
        <div className="sig-gap" />
        {pb.name ? <div>{pb.name}</div> : <div className="sig-line" />}
        {pb.position ? <div>{pb.position}</div> : null}
      </div>
      <div className="sig-block">
        <div className="sig-label">Noted by:</div>
        <div className="sig-gap" />
        {nb.name ? <div>{nb.name}</div> : <div className="sig-line" />}
        {nb.position ? <div>{nb.position}</div> : null}
      </div>
    </div>
  );
}

// AUTO-FIT COLUMN WIDTHS for printed reports: each column gets a share of the page based on the text it actually holds
// (a short column such as "Year" stays narrow, a column of long text gets more room), never narrower than its longest
// word / heading word so words are not chopped. Returns a relative weight; the caller turns the weights into percentages.
function printAutoWidth(header, values){
  const CAP = 34, WORD_CAP = 22;
  let longestWord = 0;
  const lens = [];
  (values || []).forEach(v => {
    String(v==null ? "" : v).split("\n").forEach(line => {
      const t = line.trim();
      lens.push(t.length);
      t.split(/\s+/).forEach(w => { if(w.length > longestWord) longestWord = w.length; });
    });
  });
  let headWord = 0;
  String(header || "").split(/\s+/).forEach(w => { if(w.length > headWord) headWord = w.length; });
  lens.sort((a,b)=>a-b);
  const p90 = lens.length ? lens[Math.min(lens.length-1, Math.floor(lens.length*0.9))] : 0;   // ignore a few extra-long outliers
  const need = Math.max(Math.min(longestWord, WORD_CAP), Math.ceil(headWord*1.15), Math.min(CAP, p90));
  return need + 2;   // +2 = cell padding
}

function RecordsPrintReport({ title, filterText, total, headers, rows, colWidths, dense, onDone }){
  const [notedBy, setNotedBy] = useState(null);
  const [pickedCols, setPickedCols] = useState(null);
  useEffect(()=>{
    if(!notedBy) return;
    const st = document.createElement("style");
    st.id = "rec-page-style";
    st.textContent = "@page { margin: 12mm; } " +
      ".dir-print-root table.dir-print-table { table-layout: fixed !important; width: 100% !important; } " +
      ".dir-print-root .dir-print-table th, .dir-print-root .dir-print-table td { white-space: normal !important; overflow-wrap: anywhere !important; word-break: break-word !important; overflow: hidden; vertical-align: top; } " +
      ".dir-print-root .dir-print-table td *, .dir-print-root .dir-print-table th * { white-space: normal !important; overflow-wrap: anywhere !important; max-width: 100%; }";
    document.head.appendChild(st);
    document.body.classList.add("printing-directory");
    const cleanup = () => {
      document.body.classList.remove("printing-directory");
      const el = document.getElementById("rec-page-style");
      if(el) el.remove();
    };
    const done = () => { cleanup(); onDone(); };
    window.addEventListener("afterprint", done, {once:true});
    const t = setTimeout(()=>window.print(), 200);
    return ()=>{ clearTimeout(t); window.removeEventListener("afterprint", done); cleanup(); };
  }, [notedBy]);
  if(!notedBy) return <NotedByDialog columns={headers} onConfirm={(c, sel)=>{ setNotedBy(c); setPickedCols(sel); }} onCancel={onDone} />;
  const idx = pickedCols || headers.map((h,i)=>i);
  const autoW = {};
  idx.forEach(i => { autoW[i] = printAutoWidth(headers[i], rows.map(r=>r[i])); });
  const totalW = idx.reduce((t,i)=>t + autoW[i], 0);
  const generatedOn = new Date().toLocaleString("en-PH", {year:"numeric", month:"long", day:"numeric", hour:"numeric", minute:"2-digit"});
  return ReactDOM.createPortal(
    <div className={"dir-print-root" + (dense ? " rec-dense" : "")}>
      <div className="print-report-header">
        <PrintLogoLeft />
        <div className="prh-text">
          <div className="prh-l1">Republic of the Philippines</div>
          <div className="prh-l2">Provincial Government of Occidental Mindoro</div>
          <div className="prh-l3">Provincial Tourism, Culture and Arts Division</div>
          <div className="prh-l4">Planning Development, Data Banking and Administrative Section</div>
        </div>
        <PrintLogoRight />
      </div>
      <div className="dir-title-block">
        <h3 className="dir-title">{title}</h3>
        <p className="dir-sub">Filters applied: <b>{filterText}</b> &nbsp;|&nbsp; Total records: <b>{total}</b></p>
      </div>
      <table className="dir-print-table">
        <colgroup>{idx.map(i=><col key={i} style={{width:(autoW[i]/totalW*100).toFixed(3)+"%"}} />)}</colgroup>
        <thead><tr>{idx.map(i=><th key={i}>{headers[i]}</th>)}</tr></thead>
        <tbody>
          {rows.map((r,k)=>(<tr key={k}>{idx.map(i=><td key={i} style={{whiteSpace:"pre-line"}}>{r[i]}</td>)}</tr>))}
        </tbody>
      </table>
    <div className="report-generated-note">
      <p>This report was generated through the Tourism Inventory and Calendar of Activities by the <strong>Provincial Tourism, Culture and Arts Division – Planning Development, Data Banking and Administrative Section</strong>. Figures reflect the records encoded in the system as of the date generated.</p>
      <p style={{marginTop:4}}>Date generated: {generatedOn}</p>
    </div>
    <PrintSignatories notedBy={notedBy} />
    </div>,
    document.body
  );
}


// ======================================================================
// SECTION 19 of 22: js/backup.jsx
// ======================================================================
/**
 * BACKUP TOOLBAR: Excel backup / restore buttons above each screen.
 */

function BackupToolbar({ establishments, attractions, setEstablishments, setAttractions, protectedAreas, setProtectedAreas, cloudStatus, lastSaved, cloudError, onSave, isAdmin, printLogos, setPrintLogos }){
  const fileRef = useRef(null);
  const [logoDlg, setLogoDlg] = useState(false);

  const handleExport = () => {
    if (!isAdmin) {
      alert("View-only mode: only the admin can download data.");
      return;
    }
    exportInventoryWorkbook(establishments, attractions, protectedAreas);
  };

  const handleFile = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if(!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const wb = XLSX.read(evt.target.result, { type: "array", cellDates: true });
        const { establishments: newEstab, estabSkipped, attractions: newAttr, attrSkipped, protectedAreas: newPa, paSkipped } = parseImportedWorkbook(wb);

        const existingEstabKeys = new Set(establishments.map(d => (d.name+"|"+d.municipality).toLowerCase()));
        const estabToAdd = [];
        let estabDup = 0;
        newEstab.forEach(d => {
          const key = (d.name+"|"+d.municipality).toLowerCase();
          if(existingEstabKeys.has(key)){ estabDup++; return; }
          existingEstabKeys.add(key);
          estabToAdd.push({ ...d, id: "E-import-"+Date.now()+"-"+Math.random().toString(36).slice(2,7) });
        });

        const existingAttrKeys = new Set(attractions.map(d => (d.name+"|"+d.municipality).toLowerCase()));
        const attrToAdd = [];
        let attrDup = 0;
        newAttr.forEach(d => {
          const key = (d.name+"|"+d.municipality).toLowerCase();
          if(existingAttrKeys.has(key)){ attrDup++; return; }
          existingAttrKeys.add(key);
          attrToAdd.push({ ...d, id: "A-import-"+Date.now()+"-"+Math.random().toString(36).slice(2,7) });
        });

        const existingPaKeys = new Set((protectedAreas||[]).map(d => (d.name+"|"+d.municipality).toLowerCase()));
        const paToAdd = [];
        let paDup = 0;
        newPa.forEach(d => {
          const key = (d.name+"|"+d.municipality).toLowerCase();
          if(existingPaKeys.has(key)){ paDup++; return; }
          existingPaKeys.add(key);
          paToAdd.push({ ...d, id: "PA-import-"+Date.now()+"-"+Math.random().toString(36).slice(2,7) });
        });

        if(estabToAdd.length) setEstablishments(prev => [...prev, ...estabToAdd]);
        if(attrToAdd.length) setAttractions(prev => [...prev, ...attrToAdd]);
        if(paToAdd.length && setProtectedAreas) setProtectedAreas(prev => [...prev, ...paToAdd]);

        alert(
          "Import complete.\n\n" +
          "Enterprises added: " + estabToAdd.length + "\n" +
          "Enterprises skipped (missing required fields): " + estabSkipped + "\n" +
          "Enterprises skipped (already in inventory): " + estabDup + "\n\n" +
          "Attractions added: " + attrToAdd.length + "\n" +
          "Attractions skipped (missing required fields): " + attrSkipped + "\n" +
          "Attractions skipped (already in inventory): " + attrDup + "\n\n" +
          "Protected Areas added: " + paToAdd.length + "\n" +
          "Protected Areas skipped (missing required fields): " + paSkipped + "\n" +
          "Protected Areas skipped (already in inventory): " + paDup
        );
      } catch(err){
        alert("Could not read this file. Please upload the .xlsx backup file with the original 'Enterprises', 'Attractions' and 'Protected Areas' sheets, unedited headers.");
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const statusText = cloudStatus === "loading" ? "Loading saved data…"
    : cloudStatus === "saving" ? "Saving…"
    : cloudStatus === "error" ? (cloudError || "Could not reach the cloud — check your connection.")
    : lastSaved ? "Last saved: " + new Date(lastSaved).toLocaleString()
    : "Not saved yet.";

  return (<div className="data-toolbar">
    <div className="grow"><b>Backup &amp; Submission:</b> {isAdmin
      ? "Download the inventory as an Excel file to back up or submit to the national agency — fill it in (here or offline), then upload it back to bulk-add records instead of encoding one by one."
      : "You are in view-only mode. Download, upload, and save actions are available only to the administrator."}
      <div style={{fontSize:12, color: cloudStatus==="error" ? "#A8442D" : "#5E6E6A", marginTop:4}}>{statusText}</div>
    </div>
    {isAdmin && (
      <button className="btn btn-primary" onClick={onSave} disabled={cloudStatus==="saving"}><Icon d={ICONS.download} size={14} color="#fff" /> {cloudStatus==="saving" ? "Saving…" : "Save"}</button>
    )}
    {isAdmin && <button className="btn btn-outline-teal" onClick={()=>setLogoDlg(true)}>Print Logos</button>}
    {logoDlg && <PrintLogosDialog logos={printLogos || {left:"",right:""}} onChange={setPrintLogos} onClose={()=>setLogoDlg(false)} />}
    {isAdmin && (
      <button className="btn btn-outline-teal" onClick={handleExport}><Icon d={ICONS.download} size={14} color="#1C6B6E" /> Download Excel Backup</button>
    )}
    {isAdmin && (
      <button className="btn btn-outline-gold" onClick={()=>fileRef.current.click()}><Icon d={ICONS.upload} size={14} color="#8A5F16" /> Upload Encoded Excel</button>
    )}
    <input ref={fileRef} type="file" accept=".xlsx,.xls" onChange={handleFile} />
  </div>);
}


// ======================================================================
// SECTION 20 of 22: js/login.jsx
// ======================================================================
/**
 * LOGIN SCREEN: the sign-in form.
 */

function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await window.auth.signInWithEmailAndPassword(email, password);
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app" style={{maxWidth:420, marginTop:80}}>
      <div style={{textAlign:"center"}}>
        <img className="login-logo" src={PGO_LOGO_LOGIN_URI} alt="Official Seal of the Province of Occidental Mindoro" />
        <div className="eyebrow">PROVINCIAL TOURISM OFFICE</div>
        <h1 className="title" style={{fontSize:24}}>Sign in</h1>
        <p className="subtitle" style={{marginLeft:"auto", marginRight:"auto"}}>Enter your email and password to access the inventory.</p>
      </div>
      <form onSubmit={handleLogin} style={{marginTop:24}}>
        <label className="field">
          <span className="field-label">Email</span>
          <input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="email" />
        </label>
        <label className="field">
          <span className="field-label">Password</span>
          <input type="password" value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="current-password" />
        </label>
        {error && <div style={{color:"var(--danger)", fontSize:13, marginBottom:12}}>{error}</div>}
        <button className="btn btn-primary" type="submit" disabled={loading} style={{width:"100%"}}>
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}


// ======================================================================
// SECTION 21 of 22: js/analytics.jsx
// ======================================================================
/**
 * ANALYTICS SCREEN: summary numbers, charts and the analytics report.
 */

function AnalyticsSection({establishments, attractions, cbtos, protectedAreas, paOptions}){
  const REPORTS = [
    {id:"estab-muni", label:"Enterprises by Municipality", desc:"Enterprise counts per municipality with accreditation status, operating status, rooms and employees.",
     note:"Accredited / Expired / Not Accredited are computed from each enterprise's accreditation history. Rooms and employee counts exclude entries marked N/A (e.g., Tour Guides)."},
    {id:"estab-type", label:"Enterprises by Type", desc:"Enterprise counts per type with accreditation status, operating status, rooms and employees.",
     note:"Accredited / Expired / Not Accredited are computed from each enterprise's accreditation history. Rooms and employee counts exclude entries marked N/A (e.g., Tour Guides)."},
    {id:"attr-muni",  label:"Attractions by Municipality", desc:"Attraction counts per municipality by status and declaration status.",
     note:"Status refers to Existing, Potential or Emerging attractions as encoded in the inventory."},
    {id:"attr-cat",   label:"Attractions by Category", desc:"Attraction counts per category by status and physical condition.",
     note:"Status refers to Existing, Potential or Emerging attractions as encoded in the inventory."},
    {id:"pa-muni",    label:"Protected Areas by Municipality", desc:"Protected areas and conservation sites per municipality by declaration status.",
     note:"Counts come from the Protected Areas and Conservation Sites Inventory. Records with no status encoded are included in the Total only."},
    {id:"pa-cat",     label:"Protected Areas by Category", desc:"Protected areas and conservation sites per category by declaration status.",
     note:"Counts come from the Protected Areas and Conservation Sites Inventory. Records with no status encoded are included in the Total only."},
    {id:"cbto-muni",  label:"CBTOs by Municipality", desc:"Community-Based Tourism Organizations and their membership per municipality.",
     note:"Total Members is the sum of male and female members of each CBTO."},
  ];
  const [report, setReport] = useState("estab-muni");
  const [filters, setFilters] = useState({});
  const [now, setNow] = useState(new Date());
  const [notedBy, setNotedBy] = useState(loadNotedBy);
  const [askNoted, setAskNoted] = useState(false);
  const [printCols, setPrintCols] = useState(null);   // column numbers kept while printing (null = all)
  const [printChart, setPrintChart] = useState(null);   // false = leave the Distribution graph out of the printout (null = show)

  useEffect(()=>{
    const h = ()=>setNow(new Date());
    window.addEventListener("beforeprint", h);
    return ()=>window.removeEventListener("beforeprint", h);
  }, []);

  const n = v => Number(v)||0;
  const sum = (list, fn) => list.reduce((a,d)=>a+fn(d), 0);
  const ALL_TYPES = [...PRIMARY_TYPES, ...SECONDARY_TYPES];
  const CATS = Object.keys(ATTRACTION_CATEGORIES);

  const munis = [...MUNICIPALITIES];
  [...establishments, ...attractions, ...cbtos, ...(protectedAreas||[])].forEach(d=>{
    if(d.municipality && !munis.includes(d.municipality)) munis.push(d.municipality);
  });

  // ----- build the selected report -----
  let title = "", cols = [], rows = [], numStart = 1, fields = [];
  const cur = REPORTS.find(r=>r.id===report);

  const estabList = establishments.filter(d =>
    matchSel(filters.classification, d.classification) &&
    matchSel(filters.type, d.type) &&
    matchSel(filters.estatus, d.status) &&
    matchSel(filters.municipality, d.municipality));
  // Accreditation Year / Month filter. Every enterprise accredited in the chosen period is counted ONCE:
  //   Expired    = its accreditation ended (Valid Until already passed) within the period, with no other accreditation still running
  //   Accredited = accredited in the period and NOT expired in it
  //   so Accredited + Expired = all enterprises accredited in that year (or month).
  //   Not Accredited = no accreditation in that period.
  const accYear = filters.year || "", accMonth = filters.month || "";
  const accFlags = d => {
    let covered = false, running = false;
    getAccredHistory(d).forEach(h=>{
      const covers = accMonth ? accredEntryCoversMonth(h, accYear, accMonth) : accredEntryCoverageYears(h).includes(String(accYear));
      if(!covers) return;
      covered = true;
      const endedInPeriod = isoInPeriod(h.validity, accYear, accMonth) && accredPeriodExpired(h);
      if(!endedInPeriod) running = true;
    });
    return { acc: covered && running, exp: covered && !running, none: !covered };
  };
  const estabCounts = list => {
    let nAcc, nExp, nNot;
    if(accYear){
      const fl = list.map(accFlags);
      nAcc = fl.filter(x=>x.acc).length;
      nExp = fl.filter(x=>x.exp).length;
      nNot = fl.filter(x=>x.none).length;
    } else {
      const st = list.map(getAccredState);
      nAcc = st.filter(s=>s==="Accredited").length;
      nExp = st.filter(s=>s==="Expired").length;
      nNot = st.filter(s=>s==="Not Accredited").length;
    }
    return [
      list.length,
      nAcc,
      nExp,
      nNot,
      list.filter(d=>d.status==="Operational").length,
      list.filter(d=>d.status==="Not Operational").length,
      list.filter(d=>d.status==="Others").length,
      sum(list, d=>n(d.rooms)),
      sum(list, d=>n(d.maleEmployees)),
      sum(list, d=>n(d.femaleEmployees)),
      sum(list, d=>n(d.maleEmployees)+n(d.femaleEmployees)),
    ];
  };
  const attrList = attractions.filter(d =>
    (filterSel(filters.category).length===0 || attrCategories(d).some(c => filterSel(filters.category).includes(c))) &&
    matchSel(filters.selection, d.selection) &&
    matchSel(filters.municipality, d.municipality));
  const attrCounts = list => [
    list.length,
    list.filter(d=>d.selection==="Existing").length,
    list.filter(d=>d.selection==="Potential").length,
    list.filter(d=>d.selection==="Emerging").length,
  ];

  // Protected Areas: choices = defaults + anything added by the user + anything found in the records
  const paBase = mergePaOptions(paOptions);
  const paOpt = {
    category: [...paBase.category, ...[...new Set((protectedAreas||[]).map(d=>d.category).filter(v=>v && !paBase.category.includes(v)))]],
    declaration: [...paBase.declaration, ...[...new Set((protectedAreas||[]).map(d=>d.declarationStatus).filter(v=>v && !paBase.declaration.includes(v)))]],
  };
  const paList = (protectedAreas||[]).filter(d =>
    matchSel(filters.pacategory, d.category) &&
    matchSel(filters.padecl, d.declarationStatus||"") &&
    matchSel(filters.municipality, d.municipality));
  const paCounts = list => [
    list.length,
    ...paOpt.declaration.map(s=>list.filter(d=>d.declarationStatus===s).length),
  ];

  if(report==="estab-muni"){
    title = "Tourism Enterprises by Municipality";
    cols = ["Municipality","Total","Primary","Secondary","Accredited","Expired","Not Accredited","Operational","Not Operational","Others","Rooms","Male Emp.","Female Emp.","Total Emp."];
    rows = munis.map(m=>{
      const l = estabList.filter(d=>d.municipality===m);
      const c = estabCounts(l);
      return [m, c[0], l.filter(d=>d.classification==="Primary Enterprises").length, l.filter(d=>d.classification==="Secondary Enterprises").length, ...c.slice(1)];
    });
    fields = [{key:"classification",all:"All Classifications"},{key:"type",all:"All Types"},{key:"estatus",all:"All Enterprise Statuses"}];
  } else if(report==="estab-type"){
    title = "Tourism Enterprises by Type";
    cols = ["Type","Class","Total","Accredited","Expired","Not Accredited","Operational","Not Operational","Others","Rooms","Male Emp.","Female Emp.","Total Emp."];
    numStart = 2;
    const types = [...ALL_TYPES];
    estabList.forEach(d=>{ if(d.type && !types.includes(d.type)) types.push(d.type); });
    rows = types.map(t=>{
      const l = estabList.filter(d=>d.type===t);
      return [t, PRIMARY_TYPES.includes(t) ? "Primary" : (SECONDARY_TYPES.includes(t) ? "Secondary" : "—"), ...estabCounts(l)];
    }).filter(r=>r[2] > 0);
    fields = [{key:"municipality",all:"All Municipalities"},{key:"estatus",all:"All Enterprise Statuses"}];
  } else if(report==="attr-muni"){
    title = "Tourism Attractions by Municipality";
    cols = ["Municipality","Total","Existing","Potential","Emerging","Nationally Declared","Locally Declared","Registered","Unregistered / For Validation"];
    rows = munis.map(m=>{
      const l = attrList.filter(d=>d.municipality===m);
      return [m, ...attrCounts(l), ...DECLARATION_STATUSES.map(s=>l.filter(d=>d.declarationStatus===s).length)];
    });
    fields = [{key:"category",all:"All Categories"},{key:"selection",all:"All Statuses"}];
  } else if(report==="attr-cat"){
    title = "Tourism Attractions by Category";
    cols = ["Category","Total","Existing","Potential","Emerging", ...PHYSICAL_CONDITIONS];
    const cats = [...CATS];
    attrList.forEach(d=>{ if(d.category && !cats.includes(d.category)) cats.push(d.category); });
    rows = cats.map(c=>{
      const l = attrList.filter(d=>attrCategories(d).includes(c));
      return [c, ...attrCounts(l), ...PHYSICAL_CONDITIONS.map(p=>l.filter(d=>d.physicalCondition===p).length)];
    });
    fields = [{key:"municipality",all:"All Municipalities"},{key:"selection",all:"All Statuses"}];
  } else if(report==="pa-muni"){
    title = "Protected Areas and Conservation Sites by Municipality";
    cols = ["Municipality","Total", ...paOpt.declaration];
    rows = munis.map(m => [m, ...paCounts(paList.filter(d=>d.municipality===m))]);
    fields = [{key:"pacategory",all:"All Categories"},{key:"padecl",all:"All Declaration Statuses"}];
  } else if(report==="pa-cat"){
    title = "Protected Areas and Conservation Sites by Category";
    cols = ["Category","Total", ...paOpt.declaration];
    rows = paOpt.category.map(c => [c, ...paCounts(paList.filter(d=>d.category===c))]);
    fields = [{key:"municipality",all:"All Municipalities"},{key:"padecl",all:"All Declaration Statuses"}];
  } else {
    title = "Community-Based Tourism Organizations (CBTOs) by Municipality";
    cols = ["Municipality","No. of CBTOs","Male Members","Female Members","Total Members"];
    rows = munis.map(m=>{
      const l = cbtos.filter(d=>d.municipality===m);
      return [m, l.length, sum(l,d=>n(d.maleMembers)), sum(l,d=>n(d.femaleMembers)), sum(l,d=>cbtoTotalMembers(d))];
    });
  }

  const totals = cols.map((c,j)=> j===0 ? "TOTAL" : (j<numStart ? "" : sum(rows, r=>n(r[j]))));
  const chartData = rows.map(r=>({name:r[0], count:n(r[numStart])})).filter(d=>d.count>0);
  const chartMax = Math.max(1, ...chartData.map(d=>d.count));
  const options = {
    classification: CLASSIFICATIONS, type: ALL_TYPES, estatus: ESTAB_STATUSES,
    municipality: munis, category: CATS, selection: ATTRACTION_SELECTIONS,
    pacategory: paOpt.category, padecl: paOpt.declaration,
  };
  const FILTER_LABELS = {classification:"Classification", type:"Type", estatus:"Enterprise Status", municipality:"Municipality", category:"Category", selection:"Status", pacategory:"Category", padecl:"Declaration Status"};
  const isEstabReport = report==="estab-muni" || report==="estab-type";
  const accYearOptions = (() => {
    const ys = new Set([String(new Date().getFullYear())]);
    establishments.forEach(d => getAccredHistory(d).forEach(h => {
      accredEntryCoverageYears(h).forEach(y => ys.add(String(y)));
      const vy = yearOfISO(h.validity); if(vy!==null) ys.add(String(vy));
    }));
    return [...ys].sort((a,b)=>b-a);
  })();
  const accPeriodText = (isEstabReport && accYear) ? ("Accreditation Year: " + accYear + (accMonth ? "  |  Month: " + CALENDAR_MONTHS[Number(accMonth)-1] : "  |  Whole year")) : "";
  const filterText = [accPeriodText, ...fields.filter(f=>filterSel(filters[f.key]).length).map(f=>FILTER_LABELS[f.key]+": "+filterSel(filters[f.key]).join(", "))].filter(Boolean).join("  |  ") || "None (all records)";
  const periodLabel = (isEstabReport && accYear) ? ("Accredited / Expired as of " + (accMonth ? CALENDAR_MONTHS[Number(accMonth)-1] + " " : "") + accYear) : "";
  const yearNote = (isEstabReport && accYear)
    ? (" Accreditation columns are for " + (accMonth ? CALENDAR_MONTHS[Number(accMonth)-1] + " " : "") + accYear + ": Accredited = accredited in that period and not expired; Expired = accredited in that period but already expired; so Accredited + Expired = total accredited in that period. Not Accredited = no accreditation in that period.")
    : "";
  const generated = now.toLocaleString("en-PH", {year:"numeric", month:"long", day:"numeric", hour:"numeric", minute:"2-digit"});
  const fmt = c => typeof c==="number" ? c.toLocaleString() : c;
  const numCls = j => (j>=numStart ? " ar-r" : "") + (j===numStart ? " ar-key" : "");

  const handlePrint = () => setAskNoted(true);
  const confirmNoted = (c, sel, opts) => {
    setNotedBy(c); setAskNoted(false); setNow(new Date());
    setPrintCols(sel ? sel.map(i=>i+1) : null);      // the first (label) column is always printed
    setPrintChart(opts && opts.includeChart === false ? false : null);
    window.addEventListener("afterprint", ()=>{ setPrintCols(null); setPrintChart(null); }, {once:true});
    setTimeout(()=>window.print(), 400);             // wait for the Prepared by / Noted by block to be drawn
  };
  const vis = cols.map((c,j)=>j).filter(j => j===0 || !printCols || printCols.includes(j));

  return (<div className="analytics-report">
    <div className="print-report-header">
      <PrintLogoLeft />
      <div className="prh-text">
        <div className="prh-l1">Republic of the Philippines</div>
        <div className="prh-l2">Provincial Government of Occidental Mindoro</div>
        <div className="prh-l3">Provincial Tourism, Culture and Arts Division</div>
        <div className="prh-l4">Planning Development, Data Banking and Administrative Section</div>
      </div>
      <PrintLogoRight />
    </div>

    <div className="ar-noprint ar-pills">
      {REPORTS.map(r=>(
        <button key={r.id} className={"ar-pill" + (report===r.id ? " active" : "")}
          onClick={()=>{ setReport(r.id); setFilters({}); }}>{r.label}</button>
      ))}
    </div>

    <div className="ar-noprint ar-card ar-toolbar">
      <div>
        <h2 className="ar-h2">{cur.label}</h2>
        <p className="ar-sub">{cur.desc}</p>
      </div>
      <div className="ar-controls">
        {isEstabReport && (<>
          <SearchableSelect style={{minWidth:210}} value={accYear} title="Accreditation year"
            onChange={v=>setFilters(prev=>({...prev, year:v, month: v ? prev.month : ""}))}
            options={[{value:"", label:"Accreditation: Current status"}, ...accYearOptions.map(y=>({value:String(y), label:"Accreditation Year: " + y}))]} />
          <SearchableSelect style={{minWidth:190}} value={accMonth} title="Month (choose a year first)" disabled={!accYear}
            onChange={v=>setFilters(prev=>({...prev, month:v}))}
            options={[{value:"", label: accYear ? "Month: Whole year" : "Month (pick a year first)"}, ...CALENDAR_MONTHS.map((m,i)=>({value:String(i+1), label:m}))]} />
        </>)}
        {fields.map(f=>(
          <div key={f.key} style={{minWidth:170}}>
            <MultiSelectFilter options={options[f.key]||[]} value={filterSel(filters[f.key])} allLabel={f.all}
              onChange={v=>setFilters(prev=>({...prev,[f.key]:v}))} />
          </div>
        ))}
        <button className="ar-btn-print" onClick={handlePrint}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
          Print Report
        </button>
      </div>
    </div>

    <div className="ar-card ar-print-card">
      <div className="ar-title-block">
        <h3 className="ar-h3">{title}</h3>
        {periodLabel && <p className="ar-sub" style={{fontWeight:700, color:"#0f172a", fontSize:13}}>{periodLabel}</p>}
        <p className="ar-sub">Filters applied: <b>{filterText}</b></p>
      </div>
      <div className="ar-scroll">
        <table className="ar-table">
          <thead>
            <tr>{vis.map(j=><th key={j} className={numCls(j).trim()}>{cols[j]}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r,i)=>(
              <tr key={i}>{vis.map(j=><td key={j} className={(j===0 ? "ar-first" : numCls(j)).trim()}>{fmt(r[j])}</td>)}</tr>
            ))}
          </tbody>
          <tfoot>
            <tr>{vis.map(j=><td key={j} className={(j===0 ? "ar-first" : numCls(j)).trim()}>{fmt(totals[j])}</td>)}</tr>
          </tfoot>
        </table>
      </div>
      <p className="ar-foot-note">Note: {cur.note}{yearNote}</p>
    </div>

    {chartData.length>0 && (
      <div className={"ar-card ar-chart-card" + (printChart===false ? " ar-noprint" : "")}>
        <h3 className="ar-h3s">Distribution — {cols[numStart]}</h3>
        {chartData.map(d=>(
          <div className="ar-bar-row" key={d.name}>
            <div className="ar-bar-label" title={d.name}>{d.name}</div>
            <div className="ar-bar-track"><div className="ar-bar-fill" style={{width:(d.count/chartMax*100)+"%"}}></div></div>
            <div className="ar-bar-count">{d.count.toLocaleString()}</div>
          </div>
        ))}
      </div>
    )}

    <div className="report-generated-note">
      <p>This report was generated through the Tourism Inventory and Calendar of Activities by the <strong>Provincial Tourism, Culture and Arts Division – Planning Development, Data Banking and Administrative Section</strong>. Figures reflect the records encoded in the system as of the date generated.</p>
      <p style={{marginTop:4}}>Date generated: {generated}</p>
    </div>
    <PrintSignatories notedBy={notedBy} />
    {askNoted && <NotedByDialog columns={cols.slice(1)} chartOption={chartData.length>0} onConfirm={confirmNoted} onCancel={()=>setAskNoted(false)} />}
  </div>);
}


// ======================================================================
// SECTION 22 of 22: js/app.jsx
// ======================================================================
/**
 * MAIN APP: login check, loading/saving, left menu and which screen is shown.
 * Keep this file LAST in the script list in index.html.
 */

function App(){
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [tab, setTab] = useState("establishments");
  const [establishments, setEstablishments] = useState([]);
  const [attractions, setAttractions] = useState([]);
  // Attractions screen / Analytics / Excel export: standalone attractions + enterprises ticked "Also an Attraction"
  const allAttractions = useMemo(() => [...attractions, ...establishments.filter(e => e.isAttraction).map(attractionFromEstablishment)], [attractions, establishments]);
  const [cbtos, setCbtos] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [calendarEvents, setCalendarEvents] = useState([]);
  const [dirCategories, setDirCategories] = useState(DIRECTORY_CATEGORIES);
  const [arawatanThemes, setArawatanThemes] = useState({});
  const [protectedAreas, setProtectedAreas] = useState([]);
  const [paOptions, setPaOptions] = useState({});
  const [calCategories, setCalCategories] = useState(CALENDAR_CATEGORIES);
  const [printLogos, setPrintLogos] = useState({left:"", right:""});
  PRINT_LOGOS = printLogos;
  const [cloudStatus, setCloudStatus] = useState("loading");
  const [lastSaved, setLastSaved] = useState(null);
  const [cloudError, setCloudError] = useState("");
  const [cloudLoaded, setCloudLoaded] = useState(false);   // auto-save only starts after the cloud data has been loaded
  const [saveTick, setSaveTick] = useState(0);
  const baselineRef = useRef(null);                         // the last version known to be in the cloud
  const savingRef = useRef(false);

  const isAdmin = user && ADMIN_EMAILS.includes(user.email);

  useEffect(() => {
    const unsub = window.auth.onAuthStateChanged(u => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    setCloudStatus("loading");
    setCloudLoaded(false);
    baselineRef.current = null;
    loadInventoryFromCloud().then(data => {
      if(cancelled) return;
      if(data){
        setEstablishments((Array.isArray(data.establishments) ? data.establishments : []).map(d => migratePetFriendly(migrateAmenityFacilities({...d, status: normalizeEstabStatus(d.status), accredHistory: getAccredHistory(d)}))));
        setAttractions(Array.isArray(data.attractions) ? data.attractions : []);
        setCbtos(Array.isArray(data.cbtos) ? data.cbtos : []);
        setOfficers(Array.isArray(data.officers) ? data.officers : []);
        setCalendarEvents(Array.isArray(data.calendar) ? data.calendar : []);
        if(Array.isArray(data.directoryCategories) && data.directoryCategories.length) setDirCategories(data.directoryCategories);
        if(data.arawatanThemes && typeof data.arawatanThemes === "object") setArawatanThemes(data.arawatanThemes);
        if(data.printLogos && typeof data.printLogos === "object") setPrintLogos({left: data.printLogos.left||"", right: data.printLogos.right||""});
        if(Array.isArray(data.calendarCategories) && data.calendarCategories.length) setCalCategories(data.calendarCategories);
        const loadedPa = Array.isArray(data.protectedAreas) ? data.protectedAreas : [];
        const hadOperational = loadedPa.some(d => d && Object.prototype.hasOwnProperty.call(d, "operational"));
        setProtectedAreas(loadedPa.map(d => { const { operational, ...rest } = d; return rest; }));   // Operational Status removed
        if(data.paOptions && typeof data.paOptions === "object"){ const { operational, ...po } = data.paOptions; setPaOptions(po); }
        if(hadOperational) baselineRef.current = "cleanup";   // forces one auto-save so the cloud copy is cleaned too
        if(data.updatedAt) setLastSaved(data.updatedAt);
      }
      setCloudStatus("idle");
      setCloudLoaded(true);
    }).catch(err => {
      console.error(err);
      if(!cancelled){ setCloudStatus("error"); setCloudError(err && err.message ? err.message : "Unknown error."); }
    });
    return () => { cancelled = true; };
  }, [user]);

  const makeSnapshot = () => JSON.stringify([establishments, attractions, cbtos, officers, calendarEvents, dirCategories, arawatanThemes, protectedAreas, paOptions, calCategories, printLogos]);

  // AUTO-SAVE: about 0.8 second after any change (add / edit / delete / Excel upload / added choices)
  // the admin's data is saved to the cloud automatically. The Save button still works as before.
  useEffect(() => {
    if (!cloudLoaded || !isAdmin) return;
    const snap = makeSnapshot();
    if (baselineRef.current === null) { baselineRef.current = snap; return; }   // just loaded: nothing to save yet
    if (snap === baselineRef.current) return;
    const run = async () => {
      if (savingRef.current) return;
      savingRef.current = true;
      setCloudStatus("saving");
      try {
        await saveInventoryToCloud(establishments, attractions, cbtos, officers, calendarEvents, dirCategories, arawatanThemes, protectedAreas, paOptions, calCategories, printLogos);
        baselineRef.current = snap;
        setLastSaved(new Date().toISOString());
        setCloudStatus("idle");
      } catch(err){
        console.error(err);
        setCloudStatus("error");
        setCloudError("Auto-save failed: " + (err && err.message ? err.message : "unknown error") + ". Your changes are still on screen — click Save to try again.");
      } finally {
        savingRef.current = false;
        setSaveTick(x => x + 1);   // re-check in case something changed while saving
      }
    };
    const t = setTimeout(run, 800);
    // also save at once if the tab is hidden / closed before the short delay ends
    const flush = () => { if (document.visibilityState === "hidden") { clearTimeout(t); run(); } };
    document.addEventListener("visibilitychange", flush);
    window.addEventListener("pagehide", run);
    return () => { clearTimeout(t); document.removeEventListener("visibilitychange", flush); window.removeEventListener("pagehide", run); };
  }, [cloudLoaded, isAdmin, saveTick, establishments, attractions, cbtos, officers, calendarEvents, dirCategories, arawatanThemes, protectedAreas, paOptions, calCategories, printLogos]);

  const handleSave = async () => {
    if (!isAdmin) return;
    setCloudStatus("saving");
    try {
      const snap = makeSnapshot();
      await saveInventoryToCloud(establishments, attractions, cbtos, officers, calendarEvents, dirCategories, arawatanThemes, protectedAreas, paOptions, calCategories, printLogos);
      baselineRef.current = snap;
      setLastSaved(new Date().toISOString());
      setCloudStatus("idle");
    } catch(err){
      console.error(err);
      setCloudStatus("error");
      setCloudError(err && err.message ? err.message : "Unknown error.");
      alert("Save failed: " + (err && err.message ? err.message : "Unknown error. Check the browser console for details."));
    }
  };

  const handleLogout = () => window.auth.signOut();

  if (!authReady) {
    return <div className="app" style={{textAlign:"center", paddingTop:100}}>Checking authentication…</div>;
  }

  if (!user) {
    return <LoginScreen />;
  }

  return (<div className="app app-shell">
    <div className="app-header">
      <div className="app-brand">
        <img className="brand-logo" src={PGO_LOGO_HEADER_URI} alt="Official Seal of the Province of Occidental Mindoro" />
        <div>
          <div className="eyebrow">PROVINCIAL TOURISM OFFICE</div>
          <h1 className="title">Tourism Inventory and Calendar of Activities</h1>
          <div className="subtitle">
            Data inventory management for provincial tourism establishments and natural/cultural attractions developed by <span className="author">RYAN R. TAJONERA</span>, Tourism Operations Officer II.
            {!isAdmin && <span className="viewonly"> — You are in view-only mode</span>}
          </div>
        </div>
      </div>
      <div className="app-account">
        <span className="account-email">
          {user.email}{" "}
          {isAdmin
            ? <span className="pill pill-teal">Admin</span>
            : <span className="pill pill-grey">Viewer</span>}
        </span>
        <button className="btn btn-sm" onClick={handleLogout}>Sign out</button>
      </div>
    </div>

    <div className="app-layout">
    <aside className="side-col">
    <div className="side-inner">
    <div className="section-tabs">
      <div className="nav-group">Data Categories</div>
      <button className={"section-tab " + (tab==="establishments"?"active":"")} onClick={()=>setTab("establishments")}>
        <svg className="nav-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 21h18M5 21V7l7-4 7 4v14"/><path d="M9 9h.01M9 13h.01M9 17h.01M15 9h.01M15 13h.01M15 17h.01"/></svg><span className="nav-text">Enterprises</span> <span className="tab-count">{establishments.length}</span>
      </button>
      <button className={"section-tab " + (tab==="accreditation"?"active":"")} onClick={()=>setTab("accreditation")}>
        <svg className="nav-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg><span className="nav-text">Accreditation</span> <span className="tab-count">{establishments.length}</span>
      </button>
      <button className={"section-tab " + (tab==="attractions"?"active":"")} onClick={()=>setTab("attractions")}>
        <svg className="nav-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg><span className="nav-text">Attractions</span> <span className="tab-count">{allAttractions.length}</span>
      </button>
      <button className={"section-tab " + (tab==="protected"?"active":"")} onClick={()=>setTab("protected")}>
        <svg className="nav-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg><span className="nav-text">Protected Areas</span> <span className="tab-count">{protectedAreas.length}</span>
      </button>
      <button className={"section-tab " + (tab==="cbtos"?"active":"")} onClick={()=>setTab("cbtos")}>
        <svg className="nav-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8"/></svg><span className="nav-text">CBTOs</span> <span className="tab-count">{cbtos.length}</span>
      </button>
      <button className={"section-tab " + (tab==="officers"?"active":"")} onClick={()=>setTab("officers")}>
        <svg className="nav-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="11" r="2.5"/><path d="M5.5 17c.6-1.8 2-2.7 3.5-2.7s2.9.9 3.5 2.7M15 9h3M15 13h3"/></svg><span className="nav-text">Directory</span> <span className="tab-count">{officers.length}</span>
      </button>
      <button className={"section-tab " + (tab==="calendar"?"active":"")} onClick={()=>setTab("calendar")}>
        <svg className="nav-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg><span className="nav-text">Calendar</span> <span className="tab-count">{calendarEvents.length}</span>
      </button>
      <div className="nav-group">Analytics &amp; Reports</div>
      <button className={"section-tab " + (tab==="analytics"?"active":"")} onClick={()=>setTab("analytics")}>
        <svg className="nav-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></svg><span className="nav-text">Analytics</span>
      </button>
    </div>
    <div className="side-foot">Provincial Tourism Office<br/>Firestore Cloud</div>
    </div>
    </aside>

    <main className="main-col">
    <BackupToolbar
      establishments={establishments} attractions={allAttractions}
      setEstablishments={setEstablishments} setAttractions={setAttractions}
      protectedAreas={protectedAreas} setProtectedAreas={setProtectedAreas}
      cloudStatus={cloudStatus} lastSaved={lastSaved} cloudError={cloudError} onSave={handleSave}
      isAdmin={isAdmin} printLogos={printLogos} setPrintLogos={setPrintLogos}
    />

    {tab === "establishments" && (
      <EstablishmentsSection data={establishments} setData={setEstablishments} isAdmin={isAdmin} />
    )}
    {tab === "accreditation" && (
      <AccreditationSection data={establishments} setData={setEstablishments} isAdmin={isAdmin} />
    )}
    {tab === "attractions" && (
      <AttractionsSection data={allAttractions} setData={setAttractions} setEstablishments={setEstablishments} isAdmin={isAdmin} />
    )}
    {tab === "protected" && (
      <ProtectedAreasSection data={protectedAreas} setData={setProtectedAreas} isAdmin={isAdmin} options={paOptions} setOptions={setPaOptions} />
    )}
    {tab === "cbtos" && (
      <CbtoSection data={cbtos} setData={setCbtos} isAdmin={isAdmin} />
    )}
    {tab === "officers" && (
      <DirectorySection data={officers} setData={setOfficers} isAdmin={isAdmin} categories={dirCategories} setCategories={setDirCategories} />
    )}
    {tab === "calendar" && (
      <CalendarSection data={calendarEvents} setData={setCalendarEvents} isAdmin={isAdmin} arawatanThemes={arawatanThemes} setArawatanThemes={setArawatanThemes} categories={calCategories} setCategories={setCalCategories} />
    )}
    {tab === "analytics" && (
      <AnalyticsSection establishments={establishments} attractions={allAttractions} cbtos={cbtos} protectedAreas={protectedAreas} paOptions={paOptions} />
    )}
    </main>
    </div>
  </div>);
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
