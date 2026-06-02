import React, { useState, useEffect, useMemo, useRef } from "react";

// Sefaria uses English tractate names: sefaria.org/Shabbat.117a
const SEFARIA_NAMES = {
  "ברכות": "Berakhot", "שבת": "Shabbat", "עירובין": "Eruvin",
  "פסחים": "Pesachim", "שקלים": "Shekalim", "יומא": "Yoma",
  "סוכה": "Sukkah", "ביצה": "Beitzah", "ראש השנה": "Rosh_Hashanah",
  "תענית": "Taanit", "מגילה": "Megillah", "מועד קטן": "Moed_Katan",
  "חגיגה": "Chagigah", "יבמות": "Yevamot", "כתובות": "Ketubot",
  "נדרים": "Nedarim", "נזיר": "Nazir", "סוטה": "Sotah",
  "גיטין": "Gittin", "קידושין": "Kiddushin", "בבא קמא": "Bava_Kamma",
  "בבא מציעא": "Bava_Metzia", "בבא בתרא": "Bava_Batra",
  "סנהדרין": "Sanhedrin", "מכות": "Makkot", "שבועות": "Shevuot",
  "עבודה זרה": "Avodah_Zarah", "הוריות": "Horayot",
  "זבחים": "Zevachim", "מנחות": "Menachot", "חולין": "Chullin",
  "בכורות": "Bekhorot", "ערכין": "Arakhin", "תמורה": "Temurah",
  "כריתות": "Keritot", "מעילה": "Meilah", "תמיד": "Tamid",
  "מידות": "Middot", "קינים": "Kinnim", "נדה": "Niddah",
};

function sefariaDafUrl(tractateHeb, idx) {
  const name = SEFARIA_NAMES[tractateHeb];
  if (!name) return null;
  const dafNum = Math.floor(idx / 2) + 2;
  const side = idx % 2 === 0 ? "a" : "b";
  return "https://www.sefaria.org/" + name + "." + dafNum + side;
}

const TRACTATES = [
  { name: "ברכות", icon: "🙏", eng: "Berakhot", seder: "זרעים", lastDaf: 64 },
  { name: "שבת", icon: "🕯️", eng: "Shabbat", seder: "מועד", lastDaf: 157 },
  { name: "עירובין", icon: "🔗", eng: "Eruvin", seder: "מועד", lastDaf: 105 },
  { name: "פסחים", icon: "🍷", eng: "Pesachim", seder: "מועד", lastDaf: 121 },
  { name: "שקלים", icon: "🪙", eng: "Shekalim", seder: "מועד", lastDaf: 22 },
  { name: "יומא", icon: "🕍", eng: "Yoma", seder: "מועד", lastDaf: 88 },
  { name: "סוכה", icon: "🌿", eng: "Sukkah", seder: "מועד", lastDaf: 56 },
  { name: "ביצה", icon: "🥚", eng: "Beitzah", seder: "מועד", lastDaf: 40 },
  { name: "ראש השנה", icon: "🍎", eng: "Rosh Hashanah", seder: "מועד", lastDaf: 35 },
  { name: "תענית", icon: "💧", eng: "Taanit", seder: "מועד", lastDaf: 31 },
  { name: "מגילה", icon: "📜", eng: "Megillah", seder: "מועד", lastDaf: 32 },
  { name: "מועד קטן", icon: "⚰️", eng: "Moed Katan", seder: "מועד", lastDaf: 29 },
  { name: "חגיגה", icon: "🎊", eng: "Chagigah", seder: "מועד", lastDaf: 27 },
  { name: "יבמות", icon: "👨‍👩‍👧‍👦", eng: "Yevamot", seder: "נשים", lastDaf: 122 },
  { name: "כתובות", icon: "💍", eng: "Ketubot", seder: "נשים", lastDaf: 112 },
  { name: "נדרים", icon: "🤝", eng: "Nedarim", seder: "נשים", lastDaf: 91 },
  { name: "נזיר", icon: "✂️", eng: "Nazir", seder: "נשים", lastDaf: 66 },
  { name: "סוטה", icon: "⚖️", eng: "Sotah", seder: "נשים", lastDaf: 49 },
  { name: "גיטין", icon: "📄", eng: "Gittin", seder: "נשים", lastDaf: 90 },
  { name: "קידושין", icon: "💒", eng: "Kiddushin", seder: "נשים", lastDaf: 82 },
  { name: "בבא קמא", icon: "🐂", eng: "Bava Kamma", seder: "נזיקין", lastDaf: 119 },
  { name: "בבא מציעא", icon: "🤝", eng: "Bava Metzia", seder: "נזיקין", lastDaf: 119 },
  { name: "בבא בתרא", icon: "🏠", eng: "Bava Batra", seder: "נזיקין", lastDaf: 176 },
  { name: "סנהדרין", icon: "👨‍⚖️", eng: "Sanhedrin", seder: "נזיקין", lastDaf: 113 },
  { name: "מכות", icon: "🏛️", eng: "Makkot", seder: "נזיקין", lastDaf: 24 },
  { name: "שבועות", icon: "🙋", eng: "Shevuot", seder: "נזיקין", lastDaf: 49 },
  { name: "עבודה זרה", icon: "🚫", eng: "Avodah Zarah", seder: "נזיקין", lastDaf: 76 },
  { name: "הוריות", icon: "📋", eng: "Horayot", seder: "נזיקין", lastDaf: 14 },
  { name: "זבחים", icon: "🔥", eng: "Zevachim", seder: "קדשים", lastDaf: 120 },
  { name: "מנחות", icon: "🌾", eng: "Menachot", seder: "קדשים", lastDaf: 110 },
  { name: "חולין", icon: "🔪", eng: "Chullin", seder: "קדשים", lastDaf: 142 },
  { name: "בכורות", icon: "🐑", eng: "Bekhorot", seder: "קדשים", lastDaf: 61 },
  { name: "ערכין", icon: "💰", eng: "Arakhin", seder: "קדשים", lastDaf: 34 },
  { name: "תמורה", icon: "🔄", eng: "Temurah", seder: "קדשים", lastDaf: 34 },
  { name: "כריתות", icon: "✂️", eng: "Keritot", seder: "קדשים", lastDaf: 28 },
  { name: "מעילה", icon: "🏺", eng: "Meilah", seder: "קדשים", lastDaf: 22 },
  { name: "תמיד", icon: "🌅", eng: "Tamid", seder: "קדשים", lastDaf: 10 },
  { name: "מידות", icon: "📐", eng: "Middot", seder: "קדשים", lastDaf: 4 },
  { name: "קינים", icon: "🕊️", eng: "Kinnim", seder: "קדשים", lastDaf: 4 },
  { name: "נדה", icon: "🌊", eng: "Niddah", seder: "טהרות", lastDaf: 73 },
];

function totalAmudim(t) { return (t.lastDaf - 1) * 2; }

// Convert integer to Hebrew letter numeral string
const HEB_LETTERS = [
  [400,"ת"],[300,"ש"],[200,"ר"],[100,"ק"],
  [90,"צ"],[80,"פ"],[70,"ע"],[60,"ס"],[50,"נ"],
  [40,"מ"],[30,"ל"],[20,"כ"],[10,"י"],
  [9,"ט"],[8,"ח"],[7,"ז"],[6,"ו"],[5,"ה"],
  [4,"ד"],[3,"ג"],[2,"ב"],[1,"א"],
];
function toHebrew(n) {
  let result = "";
  let remaining = n;
  for (const [val, letter] of HEB_LETTERS) {
    while (remaining >= val) { result += letter; remaining -= val; }
  }
  // Fix forbidden letter combos wherever they appear in the result
  result = result.replace(/יה/g, "טו").replace(/יו/g, "טז");
  return result;
}

// idx 0 = daf 2a, 1 = daf 2b, 2 = daf 3a ...
function getDafNum(idx) { return Math.floor(idx / 2) + 2; }
function isAmudA(idx) { return idx % 2 === 0; }
// Label: Hebrew letters + · (amud a) or ׃ (amud b)
function getDafLabel(idx) {
  return toHebrew(getDafNum(idx)) + (isAmudA(idx) ? "·" : "׃");
}
// Plain label for display in headings
function getDafPlain(idx) {
  return `${getDafNum(idx)}${isAmudA(idx) ? "a" : "b"}`;
}

const SEDARIM_ORDER = ["זרעים", "מועד", "נשים", "נזיקין", "קדשים", "טהרות"];
const SEDER_ENG = {
  "זרעים": "Zeraim", "מועד": "Moed", "נשים": "Nashim",
  "נזיקין": "Nezikin", "קדשים": "Kodashim", "טהרות": "Taharot",
};

// Perek starting daf numbers loaded dynamically from Sefaria API
// Fallback static data used until API loads
const PERAKIM_STATIC = {
  "ברכות":    [2, 9, 17, 24, 30, 36, 40, 51, 58],
  "שבת":      [2, 6, 20, 32, 38, 47, 54, 60, 67, 73, 80, 87, 92, 97, 102, 108, 113, 119, 130, 136, 142, 147, 153, 157],
  "עירובין":  [2, 10, 18, 26, 32, 40, 46, 53, 62, 80],
  "פסחים":    [2, 6, 11, 21, 28, 36, 42, 53, 99, 117],
  "שקלים":    [2, 5, 8, 12, 15, 18],
  "יומא":     [2, 12, 18, 31, 38, 44, 52, 65],
  "סוכה":     [2, 9, 17, 28, 35],
  "ביצה":     [2, 7, 14, 21, 30],
  "ראש השנה": [2, 8, 16, 25],
  "תענית":    [2, 10, 17, 24],
  "מגילה":    [2, 7, 17, 26],
  "מועד קטן": [2, 11, 18],
  "חגיגה":    [2, 9, 18],
  "יבמות":    [2, 10, 17, 22, 29, 35, 38, 44, 54, 58, 64, 70, 76, 83, 90, 98],
  "כתובות":   [2, 10, 16, 26, 36, 46, 54, 57, 66, 74, 83, 89, 98],
  "נדרים":    [2, 8, 13, 22, 29, 36, 45, 50, 57, 62, 67],
  "נזיר":     [2, 7, 15, 20, 25, 30, 36, 43, 55],
  "סוטה":     [2, 10, 16, 21, 26, 31, 36, 43, 47],
  "גיטין":    [2, 11, 21, 32, 41, 50, 57, 63, 78],
  "קידושין":  [2, 16, 41, 58],
  "בבא קמא":  [2, 7, 26, 33, 44, 55, 62, 72, 83, 98],
  "בבא מציעא":[2, 10, 33, 44, 51, 60, 68, 80, 93, 107],
  "בבא בתרא": [2, 13, 33, 55, 61, 72, 80, 107, 116, 167],
  "סנהדרין":  [2, 9, 17, 32, 41, 52, 61, 67, 75, 84, 99],
  "מכות":     [2, 5, 13],
  "שבועות":   [2, 6, 14, 21, 27, 33, 38, 45],
  "עבודה זרה":[2, 11, 29, 37, 54],
  "הוריות":   [2, 5, 10],
  "זבחים":    [2, 9, 18, 26, 36, 45, 51, 56, 63, 70, 78, 83, 91, 103],
  "מנחות":    [2, 9, 19, 36, 52, 59, 64, 72, 78, 84, 90, 96, 103],
  "חולין":    [2, 9, 28, 36, 43, 51, 56, 66, 74, 83, 99, 116],
  "בכורות":   [2, 5, 17, 26, 28, 35, 43, 53, 58],
  "ערכין":    [2, 4, 7, 13, 17, 21, 25, 28, 32],
  "תמורה":    [2, 7, 13, 17, 21, 27, 31],
  "כריתות":   [2, 7, 11, 15, 19, 22],
  "מעילה":    [2, 4, 7, 12, 16, 19],
  "תמיד":     [2, 3, 4, 5, 6, 7, 8],
  "מידות":    [2, 3, 4, 5, 6],
  "קינים":    [2, 3, 4],
  "נדה":      [2, 7, 21, 30, 36, 40, 48, 55, 60, 66],
};

// Map Hebrew tractate names to Sefaria API names
const SEFARIA_API_NAMES = {
  "ברכות":"Berakhot","שבת":"Shabbat","עירובין":"Eruvin","פסחים":"Pesachim",
  "שקלים":"Shekalim","יומא":"Yoma","סוכה":"Sukkah","ביצה":"Beitzah",
  "ראש השנה":"Rosh_Hashanah","תענית":"Taanit","מגילה":"Megillah",
  "מועד קטן":"Moed_Katan","חגיגה":"Chagigah","יבמות":"Yevamot",
  "כתובות":"Ketubot","נדרים":"Nedarim","נזיר":"Nazir","סוטה":"Sotah",
  "גיטין":"Gittin","קידושין":"Kiddushin","בבא קמא":"Bava_Kamma",
  "בבא מציעא":"Bava_Metzia","בבא בתרא":"Bava_Batra","סנהדרין":"Sanhedrin",
  "מכות":"Makkot","שבועות":"Shevuot","עבודה זרה":"Avodah_Zarah",
  "הוריות":"Horayot","זבחים":"Zevachim","מנחות":"Menachot","חולין":"Chullin",
  "בכורות":"Bekhorot","ערכין":"Arakhin","תמורה":"Temurah","כריתות":"Keritot",
  "מעילה":"Meilah","תמיד":"Tamid","מידות":"Middot","קינים":"Kinnim","נדה":"Niddah",
};

// Hebrew ordinal letters for perek numbers
const PEREK_LABELS = ["א","ב","ג","ד","ה","ו","ז","ח","ט","י","יא","יב","יג","יד","טו","טז","יז","יח","יט","כ","כא","כב","כג","כד"];

const SEDER_ICONS = {
  "זרעים": "🌱", "מועד": "📅", "נשים": "📜",
  "נזיקין": "⚖️", "קדשים": "🕍", "טהרות": "💧",
};
const SEDER_COLORS = {
  "זרעים": "#c8a96e", "מועד": "#7db87d", "נשים": "#c47eb5",
  "נזיקין": "#7bafc4", "קדשים": "#c47e7e", "טהרות": "#9b8ec4",
};

function getStreakData(completedDates) {
  const dates = Object.values(completedDates).flat().filter(Boolean).map(d => d.split("T")[0]);
  const unique = [...new Set(dates)].sort();
  if (!unique.length) return { current: 0, longest: 0 };
  let longest = 1, cur = 1;
  for (let i = 1; i < unique.length; i++) {
    const diff = (new Date(unique[i]) - new Date(unique[i-1])) / 86400000;
    if (diff === 1) { cur++; longest = Math.max(longest, cur); } else cur = 1;
  }
  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
  const last = unique[unique.length - 1];
  return { current: (last === today || last === yesterday) ? cur : 0, longest };
}




export default function TalmudTracker() {
  const [completed, setCompleted] = useState(() => {
    try { return JSON.parse(localStorage.getItem("talmud_completed") || "{}"); } catch { return {}; }
  });
  const [dates, setDates] = useState(() => {
    try { return JSON.parse(localStorage.getItem("talmud_dates") || "{}"); } catch { return {}; }
  });
  const [notes, setNotes] = useState(() => {
    try { return JSON.parse(localStorage.getItem("talmud_notes_v2") || "{}"); } catch { return {}; }
  });

  const [weekdayDaf, setWeekdayDaf] = useState(() => {
    const v = parseInt(localStorage.getItem("talmud_weekday_daf"));
    return (v >= 1 && v <= 5) ? v : 2;
  });
  const [sundayDaf, setSundayDaf] = useState(() => {
    const v = parseInt(localStorage.getItem("talmud_sunday_daf"));
    return (v >= 1 && v <= 5) ? v : 3;
  });
  const [shabbosDaf, setShabbosDaf] = useState(() => {
    const v = parseInt(localStorage.getItem("talmud_shabbos_daf"));
    return (v >= 1 && v <= 5) ? v : 3;
  });
  const [perakim, setPerakim] = useState(PERAKIM_STATIC);

  // Load accurate perek data from Sefaria API on mount
  useEffect(() => {
    const tractates = Object.entries(SEFARIA_API_NAMES);
    const loaded = {};
    let remaining = tractates.length;

    tractates.forEach(([heb, eng]) => {
      fetch(`https://www.sefaria.org/api/v2/index/${eng.replace(/_/g,' ')}`)
        .then(r => r.json())
        .then(data => {
          const nodes = data.schema?.nodes || [];
          const dafs = [];
          if (nodes.length) {
            nodes.forEach(node => {
              const ref = (node.refs || [])[0];
              if (ref) {
                const dafStr = ref.trim().split(' ').pop();
                const num = parseInt(dafStr);
                if (!isNaN(num) && num >= 2) dafs.push(num);
              }
            });
          } else {
            const refs = data.schema?.refs || [];
            refs.forEach(ref => {
              const dafStr = ref.trim().split(' ').pop();
              const num = parseInt(dafStr);
              if (!isNaN(num) && num >= 2) dafs.push(num);
            });
          }
          if (dafs.length > 0) loaded[heb] = [...new Set(dafs)].sort((a,b) => a-b);
        })
        .catch(() => {})
        .finally(() => {
          remaining--;
          if (remaining === 0) {
            setPerakim(prev => ({ ...prev, ...loaded }));
          }
        });
    });
  }, []);

  const [completedTosafot, setCompletedTosafot] = useState(() => {
    try { return JSON.parse(localStorage.getItem("talmud_tosafot") || "{}"); } catch { return {}; }
  });
  const [confirmClear, setConfirmClear] = useState(null); // { tractate, idx }
  const [confirmClearAll, setConfirmClearAll] = useState(null); // tractate
  const [confirmClearAllTosafot, setConfirmClearAllTosafot] = useState(null); // tractate
  const [expandedSeder, setExpandedSeder] = useState(null);
  const [view, setView] = useState("overview");
  const [activeTractate, setActiveTractate] = useState(null);
  const [noteModal, setNoteModal] = useState(null);
  const [noteInput, setNoteInput] = useState("");
  const textareaRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const [isRecording, setIsRecording] = useState(false);
  const [audioNotes, setAudioNotes] = useState(() => {
    try { return JSON.parse(localStorage.getItem("talmud_audio_notes") || "{}"); } catch { return {}; }
  });
  useEffect(() => { localStorage.setItem("talmud_completed", JSON.stringify(completed)); }, [completed]);
  useEffect(() => { localStorage.setItem("talmud_dates", JSON.stringify(dates)); }, [dates]);
  useEffect(() => { localStorage.setItem("talmud_notes_v2", JSON.stringify(notes)); }, [notes]);
  useEffect(() => { localStorage.setItem("talmud_audio_notes", JSON.stringify(audioNotes)); }, [audioNotes]);

  const [attachments, setAttachments] = useState(() => {
    try { return JSON.parse(localStorage.getItem("talmud_attachments") || "{}"); } catch { return {}; }
  });
  useEffect(() => { localStorage.setItem("talmud_attachments", JSON.stringify(attachments)); }, [attachments]);
  const fileInputRef = useRef(null);
  const importFileRef = useRef(null);
  const [importMsg, setImportMsg] = useState(null);
  useEffect(() => { localStorage.setItem("talmud_tosafot", JSON.stringify(completedTosafot)); }, [completedTosafot]);
  useEffect(() => { localStorage.setItem("talmud_weekday_daf", weekdayDaf); }, [weekdayDaf]);
  useEffect(() => { localStorage.setItem("talmud_sunday_daf", sundayDaf); }, [sundayDaf]);
  useEffect(() => { localStorage.setItem("talmud_shabbos_daf", shabbosDaf); }, [shabbosDaf]);
  useEffect(() => {
    if (noteModal && textareaRef.current) setTimeout(() => textareaRef.current?.focus(), 50);
  }, [noteModal]);

  const totalAmudimAll = TRACTATES.reduce((s, t) => s + totalAmudim(t), 0);
  const totalDafAll = TRACTATES.reduce((s, t) => s + (t.lastDaf - 1), 0);
  const totalDone = Object.values(completed).reduce((s, arr) => s + (arr?.filter(Boolean).length || 0), 0);
  const totalDafDone = Math.floor(totalDone / 2);
  const overallPct = Math.round((totalDone / totalAmudimAll) * 100);
  const streak = useMemo(() => getStreakData(dates), [dates]);

  // Last 5 days activity: { dateStr, dafCount }[]
  const recentActivity = useMemo(() => {
    const dayMap = {};
    Object.values(dates).forEach(arr => {
      if (!arr) return;
      arr.forEach(d => {
        if (!d) return;
        const local = new Date(d);
        const key = local.getFullYear() + "-" +
          String(local.getMonth() + 1).padStart(2, "0") + "-" +
          String(local.getDate()).padStart(2, "0");
        dayMap[key] = (dayMap[key] || 0) + 0.5; // each amud = 0.5 daf
      });
    });
    const sorted = Object.entries(dayMap)
      .sort((a, b) => b[0].localeCompare(a[0]))
      .slice(0, 5)
      .reverse();
    return sorted.map(([key, amudim]) => {
      const [y, m, d] = key.split("-").map(Number);
      const dateLabel = new Date(y, m - 1, d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
      return { dateLabel, daf: Math.floor(amudim), amudim: amudim * 2 };
    });
  }, [dates]);

  // Schedule: Sat/Sun = 3 daf (6 amudim), Mon-Fri = 2 daf (4 amudim)
  const SCHEDULE_START_DATE = new Date(new Date().toDateString()); // always today
  const SCHEDULE_START_TRACTATE = "שבת";
  const SCHEDULE_START_DAF = 117;

  // Returns amudim capacity for a given Date object
  function amudimForDate(d) {
    const day = d.getDay(); // 0=Sun, 6=Sat, 1-5=Mon-Fri
    if (day === 6) return shabbosDaf * 2;
    if (day === 0) return sundayDaf * 2;
    return weekdayDaf * 2;
  }

  const scheduleMap = useMemo(() => {
    const map = {};
    // Start from the very first incomplete amud across ALL tractates
    // Find first tractate + amud that is not done
    let startTractateIdx = 0;
    let globalStartIdx = 0;
    outer: for (let ti = 0; ti < TRACTATES.length; ti++) {
      const t = TRACTATES[ti];
      const size = totalAmudim(t);
      const completedArr = completed[t.name] || [];
      for (let i = 0; i < size; i++) {
        if (!completedArr[i]) {
          startTractateIdx = ti;
          globalStartIdx = i;
          break outer;
        }
      }
    }

    // Build ordered list of all amudim from first incomplete onwards
    const allAmudim = [];
    for (let ti = startTractateIdx; ti < TRACTATES.length; ti++) {
      const t = TRACTATES[ti];
      const size = totalAmudim(t);
      const startIdx = ti === startTractateIdx ? globalStartIdx : 0;
      const completedArr = completed[t.name] || [];
      for (let i = startIdx; i < size; i++) {
        allAmudim.push({ tractate: t.name, idx: i, done: !!completedArr[i] });
      }
    }

    // If anything was completed today (local date), start from tomorrow; otherwise start today.
    const todayLocal = new Date();
    const todayStr = todayLocal.getFullYear() + "-" +
      String(todayLocal.getMonth() + 1).padStart(2, "0") + "-" +
      String(todayLocal.getDate()).padStart(2, "0");
    const anyDoneToday = Object.values(dates).some(arr =>
      arr && arr.some(d => {
        if (!d) return false;
        const dLocal = new Date(d);
        const dStr = dLocal.getFullYear() + "-" +
          String(dLocal.getMonth() + 1).padStart(2, "0") + "-" +
          String(dLocal.getDate()).padStart(2, "0");
        return dStr === todayStr;
      })
    );
    let currentDate = new Date(SCHEDULE_START_DATE);
    if (anyDoneToday) {
      currentDate.setDate(currentDate.getDate() + 1);
    }
    let capacityLeft = amudimForDate(currentDate);

    // Assign dates to all incomplete amudim
    for (let q = 0; q < allAmudim.length; q++) {
      const { tractate, idx, done } = allAmudim[q];
      if (done) continue;
      if (capacityLeft === 0) {
        currentDate = new Date(currentDate);
        currentDate.setDate(currentDate.getDate() + 1);
        capacityLeft = amudimForDate(currentDate);
      }
      if (!map[tractate]) map[tractate] = {};
      map[tractate][idx] = currentDate.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
      capacityLeft--;
    }

    // currentDate is already pointing at the last day used — capture it
    map.__endDate__ = currentDate.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

    return map;
  }, [completed, dates, weekdayDaf, sundayDaf, shabbosDaf]);

  const projectedEndDate = scheduleMap.__endDate__ || null;

  function getProgress(t) { return completed[t.name]?.filter(Boolean).length || 0; }

  function cycleDaf(tractate, idx) {
    const key = tractate.name;
    const size = totalAmudim(tractate);
    const gArr = completed[key] ? [...completed[key]] : Array(size).fill(false);
    while (gArr.length < size) gArr.push(false);
    const tArr = completedTosafot[key] ? [...completedTosafot[key]] : Array(size).fill(false);
    while (tArr.length < size) tArr.push(false);

    const gemara = gArr[idx];
    const tosafot = tArr[idx];

    if (!gemara && !tosafot) {
      // State 0 → 1: mark gemara done
      gArr[idx] = true;
      const datesArr = dates[key] ? [...dates[key]] : Array(size).fill(null);
      while (datesArr.length < size) datesArr.push(null);
      datesArr[idx] = new Date().toISOString();
      setDates(p => ({ ...p, [key]: datesArr }));
    } else if (gemara && !tosafot) {
      // State 1 → 2: add tosafot
      tArr[idx] = true;
    } else {
      // State 2 → 0: ask confirmation before clearing
      setConfirmClear({ tractate, idx });
      return;
    }

    setCompleted(p => ({ ...p, [key]: gArr }));
    setCompletedTosafot(p => ({ ...p, [key]: tArr }));
  }

  function doClearDaf(tractate, idx) {
    const key = tractate.name;
    const size = totalAmudim(tractate);
    const gArr = completed[key] ? [...completed[key]] : Array(size).fill(false);
    while (gArr.length < size) gArr.push(false);
    const tArr = completedTosafot[key] ? [...completedTosafot[key]] : Array(size).fill(false);
    while (tArr.length < size) tArr.push(false);
    gArr[idx] = false;
    tArr[idx] = false;
    const datesArr = dates[key] ? [...dates[key]] : Array(size).fill(null);
    while (datesArr.length < size) datesArr.push(null);
    datesArr[idx] = null;
    setCompleted(p => ({ ...p, [key]: gArr }));
    setCompletedTosafot(p => ({ ...p, [key]: tArr }));
    setDates(p => ({ ...p, [key]: datesArr }));
    setConfirmClear(null);
  }

  function toggleTosafot(tractate, idx) {
    const key = tractate.name;
    const size = totalAmudim(tractate);
    const arr = completedTosafot[key] ? [...completedTosafot[key]] : Array(size).fill(false);
    while (arr.length < size) arr.push(false);
    arr[idx] = !arr[idx];
    setCompletedTosafot(p => ({ ...p, [key]: arr }));
  }

  function getTosafotProgress(t) { return completedTosafot[t.name]?.filter(Boolean).length || 0; }

  function markAllTosafot(tractate) {
    const key = tractate.name;
    const size = totalAmudim(tractate);
    setCompletedTosafot(p => ({ ...p, [key]: Array(size).fill(true) }));
  }

  function getAudioKey(tractate, idx) {
    return tractate.name + ":" + idx;
  }

  function startRecording() {
    if (!navigator.mediaDevices) return;
    navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
      audioChunksRef.current = [];
      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
      mr.ondataavailable = e => { if (e.data.size > 0) audioChunksRef.current.push(e.data); };
      mr.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const reader = new FileReader();
        reader.onloadend = () => {
          if (noteModal) {
            const key = getAudioKey(noteModal.tractate, noteModal.idx);
            setAudioNotes(p => ({ ...p, [key]: reader.result }));
          }
          stream.getTracks().forEach(t => t.stop());
        };
        reader.readAsDataURL(blob);
        setIsRecording(false);
      };
      mr.start();
      setIsRecording(true);
    }).catch(() => alert("Microphone access denied."));
  }

  function stopRecording() {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }
  }

  function deleteAudioNote(tractate, idx) {
    const key = getAudioKey(tractate, idx);
    setAudioNotes(p => { const n = { ...p }; delete n[key]; return n; });
  }

  function clearAllTosafot(tractate) {
    const key = tractate.name;
    const size = totalAmudim(tractate);
    setCompletedTosafot(p => ({ ...p, [key]: Array(size).fill(false) }));
  }

  function markAll(tractate) {
    const key = tractate.name; const size = totalAmudim(tractate);
    const now = new Date().toISOString();
    setCompleted(p => ({ ...p, [key]: Array(size).fill(true) }));
    const existing = dates[key] || [];
    setDates(p => ({ ...p, [key]: Array(size).fill(null).map((_, i) => existing[i] || now) }));
  }

  function clearAll(tractate) {
    const key = tractate.name; const size = totalAmudim(tractate);
    setCompleted(p => ({ ...p, [key]: Array(size).fill(false) }));
    setDates(p => ({ ...p, [key]: Array(size).fill(null) }));
    setCompletedTosafot(p => ({ ...p, [key]: Array(size).fill(false) }));
  }

  function getAttachmentKey(tractate, idx) {
    return tractate.name + ":" + idx;
  }

  function addAttachment(tractate, idx, file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const key = getAttachmentKey(tractate, idx);
      const existing = attachments[key] || [];
      const newItem = {
        id: Date.now(),
        name: file.name,
        type: file.type,
        size: file.size,
        data: e.target.result,
      };
      setAttachments(p => ({ ...p, [key]: [...existing, newItem] }));
    };
    reader.readAsDataURL(file);
  }

  function deleteAttachment(tractate, idx, id) {
    const key = getAttachmentKey(tractate, idx);
    setAttachments(p => ({ ...p, [key]: (p[key] || []).filter(a => a.id !== id) }));
  }

  function exportData() {
    const data = {
      version: 1,
      exported: new Date().toISOString(),
      completed, dates, notes, completedTosafot, audioNotes, attachments,
      weekdayDaf, sundayDaf, shabbosDaf,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "talmud-tracker-" + new Date().toISOString().split("T")[0] + ".json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function importData(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.completed) setCompleted(data.completed);
        if (data.dates) setDates(data.dates);
        if (data.notes) setNotes(data.notes);
        if (data.completedTosafot) setCompletedTosafot(data.completedTosafot);
        if (data.audioNotes) setAudioNotes(data.audioNotes);
        if (data.attachments) setAttachments(data.attachments);
        if (data.weekdayDaf) setWeekdayDaf(data.weekdayDaf);
        if (data.sundayDaf) setSundayDaf(data.sundayDaf);
        if (data.shabbosDaf) setShabbosDaf(data.shabbosDaf);
        setImportMsg("✓ Data imported successfully!");
        setTimeout(() => setImportMsg(null), 3000);
      } catch {
        setImportMsg("✗ Invalid file — please use a valid export file.");
        setTimeout(() => setImportMsg(null), 3000);
      }
    };
    reader.readAsText(file);
  }

  function openNoteModal(tractate, idx) {
    // Pre-fill date input with existing completion date if set
    const existingDate = dates[tractate.name]?.[idx];
    const dateVal = existingDate
      ? new Date(existingDate).toISOString().split("T")[0]
      : "";
    setNoteModal({ tractate, idx, dateVal });
    setNoteInput(notes[tractate.name]?.[idx] || "");
  }

  function saveNote() {
    if (!noteModal) return;
    const { tractate, idx, dateVal } = noteModal;
    setNotes(p => {
      const tn = { ...(p[tractate.name] || {}) };
      if (noteInput.trim()) tn[idx] = noteInput.trim();
      else delete tn[idx];
      return { ...p, [tractate.name]: tn };
    });
    // If a custom date is set, mark as complete on that date
    if (dateVal) {
      const key = tractate.name;
      const size = totalAmudim(tractate);
      const gArr = completed[key] ? [...completed[key]] : Array(size).fill(false);
      while (gArr.length < size) gArr.push(false);
      gArr[idx] = true;
      setCompleted(p => ({ ...p, [key]: gArr }));
      const datesArr = dates[key] ? [...dates[key]] : Array(size).fill(null);
      while (datesArr.length < size) datesArr.push(null);
      // Parse local date correctly — avoid UTC offset shifting the date
      const [y, m, d] = dateVal.split("-").map(Number);
      const localDate = new Date(y, m - 1, d, 12, 0, 0); // noon local time avoids any tz issues
      datesArr[idx] = localDate.toISOString();
      setDates(p => ({ ...p, [key]: datesArr }));
    }
    setNoteModal(null);
  }

  function updateNoteModalDate(val) {
    setNoteModal(p => ({ ...p, dateVal: val }));
  }

  function deleteNote(tractate, idx) {
    setNotes(p => {
      const tn = { ...(p[tractate.name] || {}) };
      delete tn[idx];
      return { ...p, [tractate.name]: tn };
    });
    setNoteModal(null);
  }

  function getTractateNoteCount(t) { return Object.keys(notes[t.name] || {}).length; }
  function openTractate(t) { setActiveTractate(t); setView("tractate"); }

  const groupedByOrder = SEDARIM_ORDER.map(seder => ({
    seder, tractates: TRACTATES.filter(t => t.seder === seder),
  }));

  return (
    <div style={{ minHeight: "100vh", background: "#2c1f0e", color: "#f2e8cc", fontFamily: "'Crimson Pro', 'Crimson Text', Georgia, serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Crimson+Pro:ital,wght@0,300;0,400;0,600;1,400&family=Cinzel:wght@400;600;700&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #3a2910; }
        ::-webkit-scrollbar-thumb { background: #8a5a20; border-radius: 3px; }
        .daf-btn {
          width: 58px; height: 58px; border-radius: 4px;
          border: 1px solid #6b4c1e; background: #3a2910;
          color: #a07840; font-family: 'Crimson Pro', Georgia, serif;
          font-size: 13px; cursor: pointer; transition: all 0.15s;
          display: flex; align-items: center; justify-content: center;
          flex-direction: column; line-height: 1.1; position: relative;
          letter-spacing: -0.5px;
        }
        .daf-btn:hover { border-color: #c8860a; color: #c8860a; }
        .daf-btn.done { background: #111111; border-color: #f2e8cc; color: #ffffff; font-weight: 700; box-shadow: 0 2px 6px rgba(0,0,0,0.35); }
        .daf-btn.scheduled { border-color: #b08840; }
        .daf-btn.has-note::after {
          content: ''; position: absolute; top: 3px; right: 3px;
          width: 5px; height: 5px; border-radius: 50%; background: #c47eb5;
        }
        .icon-btn {
          width: 22px; height: 18px; border-radius: 3px;
          border: 1px solid #7a5a30; background: #3a2410;
          color: #c8a060; font-size: 11px; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: all 0.15s; flex-shrink: 0;
        }
        .icon-btn:hover { border-color: #f2e8cc; color: #f2e8cc; background: #3a2910; }
        .icon-btn.note-active { border-color: #8a4a6a; color: #c47eb5; background: #3a1a2a; }
        .tractate-row {
          padding: 12px 16px; border-bottom: 1px solid #3e2c0e;
          cursor: pointer; transition: background 0.15s;
          display: flex; align-items: center; gap: 12px;
        }
        .tractate-row:hover { background: #3a2910; }
        .progress-bar { height: 4px; border-radius: 2px; background: #5a3c14; overflow: hidden; }
        .progress-fill { height: 100%; border-radius: 2px; background: linear-gradient(90deg, #111111, #5a3c14); transition: width 0.4s ease; }
        .seder-header {
          padding: 10px 16px 8px; font-family: 'Cinzel', serif; font-size: 11px;
          letter-spacing: 2px; color: #a07840; text-transform: uppercase;
          border-bottom: 1px solid #3e2c0e; cursor: pointer;
          display: flex; align-items: center; justify-content: space-between; user-select: none;
        }
        .seder-header:hover { color: #b08840; }
        .stat-box { background: #2e2008; border: 1px solid #5a3c14; border-radius: 8px; padding: 16px 20px; text-align: center; }
        .back-btn { background: none; border: 1px solid #6b4c1e; color: #f2e8cc; padding: 6px 14px; font-family: 'Cinzel', serif; font-size: 11px; letter-spacing: 1px; cursor: pointer; border-radius: 4px; transition: all 0.15s; }
        .back-btn:hover { background: #6b4c1e; }
        .action-btn { background: none; border: 1px solid #6b4c1e; color: #b08840; padding: 5px 12px; font-family: 'Crimson Pro', serif; font-size: 13px; cursor: pointer; border-radius: 4px; transition: all 0.15s; }
        .action-btn:hover { border-color: #f2e8cc; color: #f2e8cc; }
        .save-btn { background: #2a4a3a; border: 1px solid #4a7a5a; color: #c8e8d0; padding: 6px 16px; font-family: 'Cinzel', serif; font-size: 11px; letter-spacing: 1px; cursor: pointer; border-radius: 4px; }
        .save-btn:hover { opacity: 0.85; }
        .modal-overlay {
          position: fixed; inset: 0; background: rgba(15,8,2,0.92);
          display: flex; align-items: center; justify-content: center;
          z-index: 100; padding: 16px;
        }
        .modal-box {
          background: #111008; border: 1px solid #6b4c1e; border-radius: 10px;
          width: 100%; max-width: 480px; max-height: 90vh; overflow-y: auto; padding: 20px;
        }
        .note-area {
          width: 100%; background: #2c1f0e; border: 1px solid #6b4c1e;
          color: #f2e8cc; padding: 10px 12px; border-radius: 6px;
          font-family: 'Crimson Pro', serif; font-size: 15px;
          resize: vertical; min-height: 90px; line-height: 1.6; margin-top: 10px;
        }
        .note-area:focus { outline: none; border-color: #f2e8cc; }
        .note-card { background: #2e2008; border: 1px solid #5a3c14; border-radius: 6px; padding: 10px 12px; margin-bottom: 8px; }
        .delete-btn { background: none; border: none; color: #7a5030; cursor: pointer; font-size: 14px; padding: 0; transition: color 0.15s; }
        .delete-btn:hover { color: #f2e8cc; }
      `}</style>

      {/* Header */}
      <div style={{ borderBottom: "1px solid #3e2c0e", padding: "20px 24px 16px", background: "#2e2008" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontFamily: "'Cinzel', serif", fontSize: 22, fontWeight: 600, color: "#f2e8cc", letterSpacing: 1 }}>תלמוד — Talmud Tracker</div>
            <div style={{ fontSize: 13, color: "#8a6030", marginTop: 2 }}>Personal Study Log</div>
            <div style={{ fontSize: 20, color: "#c8860a", marginTop: 6, fontStyle: "italic", direction: "rtl", letterSpacing: 1, textShadow: "0 1px 6px rgba(200,134,10,0.3)" }}>וְהָגִיתָ בוֹ יוֹמָם וָלַיְלָה</div>
            {importMsg && (
              <div style={{ marginTop: 8, fontSize: 12, color: importMsg.startsWith("✓") ? "#6a9a5a" : "#c87a50", fontStyle: "italic" }}>
                {importMsg}
              </div>
            )}
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {view === "tractate" && (
              <button className="back-btn" onClick={() => setView("overview")}>← All Tractates</button>
            )}
            <button className="back-btn" onClick={exportData} title="Export your data as JSON">⬇ Export</button>
            <button className="back-btn" onClick={() => importFileRef.current && importFileRef.current.click()} title="Import data from JSON">⬆ Import</button>
            <input ref={importFileRef} type="file" accept=".json" style={{ display: "none" }}
              onChange={e => { if (e.target.files && e.target.files[0]) { importData(e.target.files[0]); e.target.value = ""; } }}
            />
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
          {/* DAF fraction box */}
          <div className="stat-box" style={{ flex: 1, minWidth: 70, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", borderBottom: "1px solid #f2e8cc", paddingBottom: 2, marginBottom: 2 }}>
              <span style={{ fontSize: 24, fontWeight: 300, color: "#f2e8cc", lineHeight: 1 }}>{totalDafDone}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 2 }}>
              <span style={{ fontSize: 18, fontWeight: 300, color: "#f2e8cc", lineHeight: 1 }}>{totalDafAll}</span>
            </div>
            <div style={{ fontSize: 10, color: "#8a6030", letterSpacing: 1, fontFamily: "'Cinzel', serif", marginTop: 6 }}>DAF</div>
          </div>
          {[
            { val: `${overallPct}%`, label: "SHAS" },

            { val: projectedEndDate || "—", label: "FINISH", finish: true },
          ].map(({ val, label, highlight, finish }) => (
            <div key={label} className="stat-box" style={{ flex: 1, minWidth: 70 }}>
              {finish ? (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", lineHeight: 1.2 }}>
                  <span style={{ fontSize: 15, fontWeight: 300, color: "#f2e8cc" }}>{val.split(" ").slice(0,2).join(" ")}</span>
                  <span style={{ fontSize: 13, fontWeight: 300, color: "#f2e8cc" }}>{val.split(" ")[2] || ""}</span>
                </div>
              ) : (
                <div style={{ fontSize: 24, fontWeight: 300, color: highlight ? "#e8a050" : "#f2e8cc", lineHeight: 1.2 }}>{val}</div>
              )}
              <div style={{ fontSize: 10, color: "#8a6030", letterSpacing: 1, fontFamily: "'Cinzel', serif", marginTop: 4 }}>{label}</div>
            </div>
          ))}
          {/* Last 5 days activity box */}
          <div className="stat-box" style={{ flex: 2, minWidth: 160, display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ fontSize: 10, color: "#8a6030", letterSpacing: 1, fontFamily: "'Cinzel', serif", marginBottom: 4 }}>RECENT ACTIVITY</div>
            {recentActivity.length === 0 ? (
              <div style={{ fontSize: 12, color: "#5a3c14", fontStyle: "italic" }}>No activity yet</div>
            ) : (
              <>
                {recentActivity.map(({ dateLabel, daf, amudim }) => (
                  <div key={dateLabel} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 11, color: "#8a6030" }}>{dateLabel}</span>
                    <span style={{ fontSize: 12, color: "#f2e8cc", fontWeight: 600 }}>{daf} daf</span>
                  </div>
                ))}
                {/* Mini line graph */}
                {recentActivity.length > 1 && (() => {
                  const vals = recentActivity.map(r => r.amudim);
                  const max = Math.max(...vals, 1);
                  const w = 140; const h = 28;
                  const pts = vals.map((v, i) => {
                    const x = (i / (vals.length - 1)) * w;
                    const y = h - (v / max) * h;
                    return `${x},${y}`;
                  }).join(" ");
                  return (
                    <svg width={w} height={h} style={{ marginTop: 4, overflow: "visible" }}>
                      <polyline points={pts} fill="none" stroke="#c8860a" strokeWidth="1.5" strokeLinejoin="round" />
                      {vals.map((v, i) => {
                        const x = (i / (vals.length - 1)) * w;
                        const y = h - (v / max) * h;
                        return <circle key={i} cx={x} cy={y} r="2.5" fill="#c8860a" />;
                      })}
                    </svg>
                  );
                })()}
              </>
            )}
          </div>

          {/* Combined Daf Goals box */}
          <div className="stat-box" style={{ flex: 2, minWidth: 140, display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ fontSize: 10, color: "#8a6030", letterSpacing: 1, fontFamily: "'Cinzel', serif", textAlign: "center" }}>DAF GOALS</div>
            {[
              { label: "Shabbos", val: shabbosDaf, set: setShabbosDaf },
              { label: "Sunday",  val: sundayDaf,  set: setSundayDaf  },
              { label: "Weekday", val: weekdayDaf, set: setWeekdayDaf },
            ].map(({ label, val, set }) => (
              <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 12, color: "#a07840", fontFamily: "'Cinzel', serif", letterSpacing: 0.5 }}>{label}</span>
                <select
                  value={val}
                  onChange={e => set(parseInt(e.target.value))}
                  style={{
                    background: "#1a1008", border: "1px solid #6b4c1e",
                    borderRadius: 4, color: "#f2e8cc",
                    fontSize: 16, fontFamily: "'Crimson Pro', serif",
                    padding: "1px 4px", outline: "none", cursor: "pointer",
                    width: 44, textAlign: "center",
                  }}
                >
                  {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
            ))}
          </div>
        </div>
        <div style={{ marginTop: 14 }}>
          <div className="progress-bar" style={{ height: 6 }}>
            <div className="progress-fill" style={{ width: `${overallPct}%` }} />
          </div>
        </div>
      </div>

      {/* Overview */}
      {view === "overview" && groupedByOrder.map(({ seder, tractates }) => {
        const sederDone = tractates.reduce((s, t) => s + getProgress(t), 0);
        const sederTotal = tractates.reduce((s, t) => s + totalAmudim(t), 0);
        const sederPct = Math.round((sederDone / sederTotal) * 100);
        const isOpen = expandedSeder === seder;
        return (
          <div key={seder}>
            <div className="seder-header" onClick={() => setExpandedSeder(isOpen ? null : seder)}>
              <span style={{ color: SEDER_COLORS[seder], display: "flex", alignItems: "center", gap: 8 }}>
                {isOpen ? "▾" : "▸"}
                <span>{SEDER_ICONS[seder]}</span>
                <span>{SEDER_ENG[seder]}</span>
                <span style={{ direction: "rtl" }}>{seder}</span>
              </span>
              <span style={{ color: "#7a5828", fontSize: 12 }}>{sederDone}/{sederTotal} · {sederPct}%</span>
            </div>
            {isOpen && tractates.map(t => {
              const done = getProgress(t); const total = totalAmudim(t);
              const pct = Math.round((done / total) * 100);
              const noteCount = getTractateNoteCount(t);
              return (
                <div key={t.name} className="tractate-row" onClick={() => openTractate(t)}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                      <span style={{ fontSize: 16, color: done === total ? "#c8a96e" : "#d8c8a8", display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: 18 }}>{t.icon}</span>
                        <span>{t.eng}</span>
                        <span style={{ direction: "rtl", color: done === total ? "#c8a96e" : "#9a8a6a" }}>{t.name}</span>
                        {done === total && <span style={{ fontSize: 13 }}>✓</span>}
                      </span>
                      <span style={{ fontSize: 13, color: "#8a6030" }}>{done}/{total}</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${SEDER_COLORS[t.seder]}88, ${SEDER_COLORS[t.seder]})` }} />
                    </div>
                  </div>
                  {noteCount > 0 && <div style={{ color: "#8a4a6a", fontSize: 12 }}>✏️ {noteCount}</div>}
                  <div style={{ color: "#6b4c1e", fontSize: 14 }}>›</div>
                </div>
              );
            })}
          </div>
        );
      })}

      {/* Tractate detail */}
      {view === "tractate" && activeTractate && (() => {
        const t = activeTractate;
        const size = totalAmudim(t);
        const done = getProgress(t);
        const pct = Math.round((done / size) * 100);
        const tractateNotes = notes[t.name] || {};
        const noteIndices = Object.keys(tractateNotes).map(Number).sort((a, b) => a - b);

        return (
          <div style={{ padding: "20px 20px 40px" }}>
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10 }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 24 }}>{t.icon}</span>
                    <div style={{ fontFamily: "'Cinzel', serif", fontSize: 20, color: SEDER_COLORS[t.seder] }}>{t.eng}</div>
                    <div style={{ fontSize: 18, color: SEDER_COLORS[t.seder], direction: "rtl" }}>{t.name}</div>
                  </div>
                  <div style={{ fontSize: 13, color: "#8a6030", marginTop: 2, display: "flex", gap: 6 }}>
                    <span>{SEDER_ENG[t.seder]}</span><span style={{direction:"rtl"}}>{t.seder}</span><span>· {toHebrew(2)}· – {toHebrew(t.lastDaf)}׃</span>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button className="action-btn" onClick={() => markAll(t)}>Mark All</button>
                  <button className="action-btn" style={{ color: "#c87a50" }} onClick={() => setConfirmClearAll(t)}>Clear All</button>
                  <button className="action-btn" style={{ color: "#8a6ac4", borderColor: "#5a4a8a" }} onClick={() => markAllTosafot(t)}>ת All</button>
                  <button className="action-btn" style={{ color: "#7a5828" }} onClick={() => setConfirmClearAllTosafot(t)}>Clear ת</button>
                </div>
              </div>
              <div style={{ marginTop: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#8a6030", marginBottom: 6 }}>
                  <span>{done} of {size} amudim</span><span>{pct}%</span>
                </div>
                <div className="progress-bar" style={{ height: 6 }}>
                  <div className="progress-fill" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${SEDER_COLORS[t.seder]}88, ${SEDER_COLORS[t.seder]})` }} />
                </div>
                {/* Tosafot progress */}
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#7a5828", marginTop: 8, marginBottom: 4 }}>
                  <span style={{ direction: "rtl" }}>תוספות</span>
                  <span>{getTosafotProgress(t)}/{size}</span>
                </div>
                <div className="progress-bar" style={{ height: 4 }}>
                  <div style={{ height: "100%", borderRadius: 2, background: "linear-gradient(90deg, #5a4a8a88, #8a6ac4)", width: `${Math.round((getTosafotProgress(t) / size) * 100)}%`, transition: "width 0.4s ease" }} />
                </div>
              </div>
            </div>

            <div style={{ fontSize: 11, marginBottom: 12, display: "flex", justifyContent: "flex-end", gap: 12, flexWrap: "wrap" }}>
              {[
                { label: "גמרא/רש״י", icon: "✓" },
                { label: "תוספות", icon: "ת" },
                { label: "Note", icon: "✏" },
                { label: "Daf", icon: "↗" },
              ].map(({ label, icon }) => (
                <span key={label} style={{
                  display: "inline-flex", alignItems: "center", gap: 5,
                  background: "#1e1408", border: "1px solid #5a3c14",
                  borderRadius: 4, padding: "3px 8px",
                  color: "#c8a060", fontStyle: "normal",
                }}>
                  <span style={{ color: "#f2e8cc", fontWeight: 600 }}>{icon}</span>
                  <span style={{ color: "#8a6030" }}>=</span>
                  <span>{label}</span>
                </span>
              ))}
            </div>

            {/* Daf grid */}
            {(() => {
              const perekStarts = perakim[t.name] || [];
              // Build a set of daf numbers that start a new perek
              const perekStartDafs = new Set(perekStarts);
              // Map daf number -> perek index (1-based)
              const dafToPerek = {};
              perekStarts.forEach((daf, idx) => { dafToPerek[daf] = idx; });

              return (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 28, direction: "rtl" }}>
              {Array.from({ length: size }, (_, i) => {
                const isDone = completed[t.name]?.[i] || false;
                const hasNote = !!tractateNotes[i];
                const schedDate = (scheduleMap[t.name] && scheduleMap[t.name][i]) || null;
                const dafNum = Math.floor(i / 2) + 2;
                const isPerekStart = i % 2 === 0 && perekStartDafs.has(dafNum);
                const perekIdx = isPerekStart ? dafToPerek[dafNum] : null;
                return (
                  <React.Fragment key={i}>
                    {isPerekStart && (
                      <div style={{
                        width: "100%", display: "flex", alignItems: "center", gap: 8,
                        marginTop: perekIdx === 0 ? 0 : 10, marginBottom: 6,
                      }}>
                        <div style={{ flex: 1, height: 1, background: "#5a3c14", opacity: 0.6 }} />
                        <span style={{
                          fontSize: 11, color: "#c8860a", fontFamily: "'Cinzel', serif",
                          letterSpacing: 1, whiteSpace: "nowrap", direction: "rtl",
                        }}>
                          פרק {PEREK_LABELS[perekIdx]}
                        </span>
                        <div style={{ flex: 1, height: 1, background: "#5a3c14", opacity: 0.6 }} />
                      </div>
                    )}
                    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 2, direction: "ltr" }}>
                      <button
                        className={`daf-btn${isDone ? " done" : ""}${completedTosafot[t.name]?.[i] ? " tosafot-done" : ""}${hasNote ? " has-note" : ""}${schedDate ? " scheduled" : ""}`}
                        onClick={() => cycleDaf(t, i)}
                        title={schedDate ? `${getDafPlain(i)} — ${schedDate}` : `${getDafPlain(i)}`}
                      >
                        <span style={{ fontSize: 18, direction: "rtl", fontWeight: 600, letterSpacing: 0.5, color: "#f2e8cc" }}>{getDafLabel(i)}</span>
                        <div style={{ display: "flex", gap: 3, alignItems: "center", minHeight: 10 }}>
                          {isDone && <span style={{ fontSize: 8, direction: "ltr" }}>✓</span>}
                          {completedTosafot[t.name]?.[i] && (
                            <span style={{ fontSize: 8, color: "#8a6ac4", direction: "rtl" }}>ת</span>
                          )}
                        </div>
                        {schedDate && !isDone && (
                          <span style={{ fontSize: 8, color: "#a07840", letterSpacing: 0, lineHeight: 1 }}>{schedDate}</span>
                        )}
                      </button>
                      <div style={{ display: "flex", gap: 2, direction: "ltr" }}>
                        <button className={`icon-btn${hasNote ? " note-active" : ""}`} onClick={() => openNoteModal(t, i)} title="Note">✏</button>
                        {sefariaDafUrl(t.name, i) && (
                          <a href={sefariaDafUrl(t.name, i)} target="_blank" rel="noopener noreferrer" title="Open on Sefaria"
                            style={{ width: 22, height: 18, borderRadius: 3, border: "1px solid #7a5a30", background: "#3a2410", color: "#c8860a", fontSize: 10, lineHeight: 1, textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}
                          >↗</a>
                        )}
                      </div>
                    </div>
                  </React.Fragment>
                );
              })}
              </div>
              );
            })()}

            {/* Notes */}
            {noteIndices.length > 0 && (
              <div style={{ borderTop: "1px solid #5a3c14", paddingTop: 20, marginBottom: 24 }}>
                <div style={{ fontFamily: "'Cinzel', serif", fontSize: 12, letterSpacing: 2, color: "#8a6030", marginBottom: 14, textTransform: "uppercase" }}>
                  Notes ({noteIndices.length})
                </div>
                {noteIndices.map(idx => (
                  <div key={idx} className="note-card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                      <span style={{ fontFamily: "'Cinzel', serif", fontSize: 12, color: SEDER_COLORS[t.seder], letterSpacing: 1, direction: "rtl" }}>
                        {t.eng} / <span style={{direction:"rtl"}}>{t.name}</span> {getDafLabel(idx)}
                      </span>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button className="action-btn" style={{ padding: "2px 8px", fontSize: 12 }} onClick={() => openNoteModal(t, idx)}>Edit</button>
                        <button className="delete-btn" onClick={() => deleteNote(t, idx)}>✕</button>
                      </div>
                    </div>
                    <div style={{ fontSize: 15, color: "#5a3c14", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{tractateNotes[idx]}</div>
                  </div>
                ))}
              </div>
            )}

            {/* History */}
            {dates[t.name]?.some(Boolean) && (
              <div style={{ borderTop: "1px solid #5a3c14", paddingTop: 16 }}>
                <div style={{ fontFamily: "'Cinzel', serif", fontSize: 12, letterSpacing: 2, color: "#8a6030", marginBottom: 10, textTransform: "uppercase" }}>Study History</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4, maxHeight: 200, overflowY: "auto" }}>
                  {dates[t.name].map((d, i) => d ? (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#a07840", padding: "3px 0", borderBottom: "1px solid #3a2910" }}>
                      <span style={{ direction: "rtl" }}>{getDafLabel(i)}</span>
                      <span>{new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                    </div>
                  ) : null)}
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* Note modal */}
      {/* Confirm clear modal */}
      {/* Confirm Clear All modal */}
      {confirmClearAll && (
        <div className="modal-overlay" onClick={() => setConfirmClearAll(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()} style={{ maxWidth: 360 }}>
            <div style={{ textAlign: "center", marginBottom: 16 }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>⚠️</div>
              <div style={{ fontFamily: "'Cinzel', serif", fontSize: 15, color: "#f2e8cc", marginBottom: 10 }}>
                Mark All Daf Incomplete?
              </div>
              <div style={{ fontSize: 14, color: "#c8a060", lineHeight: 1.7, marginBottom: 10 }}>
                Are you sure you wish to mark all daf in{" "}
                <span style={{ color: "#f2e8cc", fontWeight: 600 }}>
                  {confirmClearAll.eng} / {confirmClearAll.name}
                </span>{" "}
                as not yet completed?
              </div>
              <div style={{
                fontSize: 13, color: "#c87a50", lineHeight: 1.6,
                background: "#2a1408", border: "1px solid #6b3010",
                borderRadius: 6, padding: "8px 12px", marginBottom: 16,
              }}>
                ⚠ This cannot be undone.
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
              <button className="action-btn" onClick={() => setConfirmClearAll(null)}>Cancel</button>
              <button
                className="save-btn"
                style={{ background: "#3a2008", color: "#f2e8cc", border: "1px solid #6b4c1e" }}
                onClick={() => { clearAll(confirmClearAll); setConfirmClearAll(null); }}
              >
                Yes, Clear All
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Clear All Tosafot modal */}
      {confirmClearAllTosafot && (
        <div className="modal-overlay" onClick={() => setConfirmClearAllTosafot(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()} style={{ maxWidth: 360 }}>
            <div style={{ textAlign: "center", marginBottom: 16 }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>⚠️</div>
              <div style={{ fontFamily: "'Cinzel', serif", fontSize: 15, color: "#f2e8cc", marginBottom: 10 }}>
                Clear All תוספות?
              </div>
              <div style={{ fontSize: 14, color: "#c8a060", lineHeight: 1.7, marginBottom: 10 }}>
                Are you sure you wish to mark all תוספות in{" "}
                <span style={{ color: "#f2e8cc", fontWeight: 600 }}>
                  {confirmClearAllTosafot.eng} / {confirmClearAllTosafot.name}
                </span>{" "}
                as not yet completed?
              </div>
              <div style={{
                fontSize: 13, color: "#c87a50", lineHeight: 1.6,
                background: "#2a1408", border: "1px solid #6b3010",
                borderRadius: 6, padding: "8px 12px", marginBottom: 16,
              }}>
                ⚠ This cannot be undone.
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
              <button className="action-btn" onClick={() => setConfirmClearAllTosafot(null)}>Cancel</button>
              <button
                className="save-btn"
                style={{ background: "#3a2008", color: "#f2e8cc", border: "1px solid #6b4c1e" }}
                onClick={() => { clearAllTosafot(confirmClearAllTosafot); setConfirmClearAllTosafot(null); }}
              >
                Yes, Clear ת
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmClear && (
        <div className="modal-overlay" onClick={() => setConfirmClear(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()} style={{ maxWidth: 340 }}>
            <div style={{ fontFamily: "'Cinzel', serif", fontSize: 14, color: "#f2e8cc", marginBottom: 12, textAlign: "center" }}>
              Mark as Not Completed?
            </div>
            <div style={{ fontSize: 14, color: "#a07840", textAlign: "center", marginBottom: 20, lineHeight: 1.6 }}>
              Are you sure you would like to mark{" "}
              <span style={{ color: "#f2e8cc" }}>
                {confirmClear.tractate.eng} {getDafLabel(confirmClear.idx)}
              </span>{" "}
              as not yet completed?
            </div>
            <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
              <button className="action-btn" onClick={() => setConfirmClear(null)}>Cancel</button>
              <button
                className="save-btn"
                style={{ background: "#3a2008", color: "#f2e8cc", border: "1px solid #6b4c1e" }}
                onClick={() => doClearDaf(confirmClear.tractate, confirmClear.idx)}
              >
                Yes, Mark Incomplete
              </button>
            </div>
          </div>
        </div>
      )}

      {noteModal && (
        <div className="modal-overlay" onClick={() => setNoteModal(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontFamily: "'Cinzel', serif", fontSize: 14, color: SEDER_COLORS[noteModal.tractate.seder] }}>
                {noteModal.tractate.name}{" "}
                <span style={{ direction: "rtl", display: "inline-block" }}>{getDafLabel(noteModal.idx)}</span>
              </span>
              <button className="delete-btn" style={{ fontSize: 16 }} onClick={() => setNoteModal(null)}>✕</button>
            </div>
            {/* Completion date override */}
            <div style={{ marginTop: 14, marginBottom: 4 }}>
              <div style={{ fontSize: 11, color: "#8a6030", letterSpacing: 1, fontFamily: "'Cinzel', serif", marginBottom: 6, textTransform: "uppercase" }}>
                Mark Completed On
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <input
                  type="date"
                  value={noteModal.dateVal || ""}
                  max={new Date().toISOString().split("T")[0]}
                  onChange={e => updateNoteModalDate(e.target.value)}
                  style={{
                    background: "#1a1008", border: "1px solid #6b4c1e",
                    borderRadius: 4, color: "#f2e8cc", padding: "4px 8px",
                    fontFamily: "'Crimson Pro', serif", fontSize: 14,
                    outline: "none", cursor: "pointer", flex: 1,
                    colorScheme: "dark",
                  }}
                />
                {noteModal.dateVal && (
                  <button
                    className="action-btn"
                    style={{ padding: "3px 8px", fontSize: 12 }}
                    onClick={() => updateNoteModalDate("")}
                  >Clear</button>
                )}
              </div>
              <div style={{ fontSize: 11, color: "#6a5030", marginTop: 4, fontStyle: "italic" }}>
                {noteModal.dateVal
                  ? `Will mark as complete on ${new Date(noteModal.dateVal).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}`
                  : "Set a date to mark this daf as completed on a prior date"}
              </div>
            </div>
            {/* Audio recording section */}
            <div style={{ marginTop: 14, marginBottom: 4 }}>
              <div style={{ fontSize: 11, color: "#8a6030", letterSpacing: 1, fontFamily: "'Cinzel', serif", marginBottom: 8, textTransform: "uppercase" }}>
                Voice Note
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                {!isRecording ? (
                  <button
                    className="action-btn"
                    onClick={startRecording}
                    style={{ display: "flex", alignItems: "center", gap: 6, color: "#c8860a", borderColor: "#6b4c1e" }}
                  >
                    🎙 Record
                  </button>
                ) : (
                  <button
                    className="action-btn"
                    onClick={stopRecording}
                    style={{ display: "flex", alignItems: "center", gap: 6, color: "#c87a50", borderColor: "#6b3010", animation: "pulse 1s infinite" }}
                  >
                    ⏹ Stop
                  </button>
                )}
                {noteModal && audioNotes[getAudioKey(noteModal.tractate, noteModal.idx)] && (
                  <div style={{ display: "flex", alignItems: "center", gap: 6, flex: 1 }}>
                    <audio
                      controls
                      src={audioNotes[getAudioKey(noteModal.tractate, noteModal.idx)]}
                      style={{ height: 28, flex: 1, minWidth: 0 }}
                    />
                    <button
                      className="delete-btn"
                      onClick={() => deleteAudioNote(noteModal.tractate, noteModal.idx)}
                      title="Delete recording"
                      style={{ fontSize: 16 }}
                    >✕</button>
                  </div>
                )}
              </div>
              {isRecording && (
                <div style={{ fontSize: 11, color: "#c87a50", marginTop: 6, fontStyle: "italic" }}>
                  🔴 Recording… tap Stop when done
                </div>
              )}
            </div>
            {/* File attachments section */}
            <div style={{ marginTop: 14, marginBottom: 4 }}>
              <div style={{ fontSize: 11, color: "#8a6030", letterSpacing: 1, fontFamily: "'Cinzel', serif", marginBottom: 8, textTransform: "uppercase" }}>
                Attachments
              </div>
              {/* Existing attachments */}
              {noteModal && (attachments[getAttachmentKey(noteModal.tractate, noteModal.idx)] || []).map(att => (
                <div key={att.id} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, background: "#1a1008", border: "1px solid #5a3c14", borderRadius: 6, padding: "6px 10px" }}>
                  <span style={{ fontSize: 16 }}>
                    {att.type.startsWith("image/") ? "🖼️" : att.type.startsWith("audio/") ? "🎵" : "📄"}
                  </span>
                  <span style={{ flex: 1, fontSize: 12, color: "#c8a060", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{att.name}</span>
                  {att.type.startsWith("image/") && (
                    <a href={att.data} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11, color: "#c8860a", textDecoration: "none" }}>View</a>
                  )}
                  {att.type.startsWith("audio/") && (
                    <audio controls src={att.data} style={{ height: 24, maxWidth: 120 }} />
                  )}
                  {!att.type.startsWith("image/") && !att.type.startsWith("audio/") && (
                    <a href={att.data} download={att.name} style={{ fontSize: 11, color: "#c8860a", textDecoration: "none" }}>Download</a>
                  )}
                  <button className="delete-btn" style={{ fontSize: 14 }} onClick={() => deleteAttachment(noteModal.tractate, noteModal.idx, att.id)}>✕</button>
                </div>
              ))}
              {/* Upload button */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,audio/*,.pdf,.doc,.docx,.txt"
                style={{ display: "none" }}
                onChange={e => {
                  if (e.target.files && e.target.files[0]) {
                    addAttachment(noteModal.tractate, noteModal.idx, e.target.files[0]);
                    e.target.value = "";
                  }
                }}
              />
              <button
                className="action-btn"
                onClick={() => fileInputRef.current && fileInputRef.current.click()}
                style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}
              >
                📎 Attach File
              </button>
              <div style={{ fontSize: 10, color: "#5a3c14", marginTop: 4, fontStyle: "italic" }}>
                Images, audio, PDFs, Word docs, text files
              </div>
            </div>

            <textarea ref={textareaRef} className="note-area" value={noteInput}
              onChange={e => setNoteInput(e.target.value)}
              placeholder="Record your thoughts, chiddushim, questions…" />
            <div style={{ display: "flex", gap: 8, marginTop: 12, justifyContent: "flex-end" }}>
              {notes[noteModal.tractate.name]?.[noteModal.idx] && (
                <button className="action-btn" style={{ color: "#f2e8cc", borderColor: "#4a2020" }}
                  onClick={() => deleteNote(noteModal.tractate, noteModal.idx)}>Delete</button>
              )}
              <button className="action-btn" onClick={() => setNoteModal(null)}>Cancel</button>
              <button className="save-btn" onClick={saveNote}>Save Note</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
