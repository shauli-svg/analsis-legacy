const SESSIONS_KEY = "draffiq-sessions-v2";
const OLD_STORAGE_KEY = "draffiq-chat-v1";
const AUTH_TOKEN_KEY = 'draffiq-auth-token';

// Require login for the chat app
if (!localStorage.getItem(AUTH_TOKEN_KEY)) {
  window.location.href = '/login';
}

// Helper function to get auth headers
function getAuthHeaders() {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

const form = document.getElementById("chat-form");
const textarea = document.getElementById("query");
const messages = document.getElementById("messages");
const sendBtn = document.getElementById("send-btn");
const printBtn = document.getElementById("print-btn");
const shareBtn = document.getElementById("share-btn");
const newBtn = document.getElementById("new-btn");
const menuBtn = document.getElementById("menu-btn");
const landingOverlay = document.getElementById("landing-overlay");
const landingCta = document.getElementById("landing-cta");
const chatSection = document.getElementById("chat-section");
const homeLink = document.getElementById("home-link");
const sessionListEl = document.getElementById("session-list");
const sidebarNewBtn = document.getElementById("sidebar-new-btn");
const deepModeBtn = document.getElementById("deep-mode-btn");
const assetTypeSelect = document.getElementById("asset-type");
const researchDropdown = document.getElementById("research-dropdown");

// ===== Header Highlights Dropdown =====
let headerHighlightsDropdown = null;
let headerStarBtn = null;

const highlightsListEl = document.getElementById("highlights-list");
const highlightsEmptyEl = document.getElementById("highlights-empty");
const highlightsHintEl = document.getElementById("highlights-hint");
const highlightsFilterLevelEl = document.getElementById("highlights-filter-level");
const highlightsFilterSourceEl = document.getElementById("highlights-filter-source");

// הסתרת ה-highlights panel התחתון
if (highlightsListEl && highlightsListEl.parentElement) {
  const panel = highlightsListEl.closest('.highlights-panel');
  if (panel) panel.style.display = 'none';
}

const mobileSessionSelect = document.getElementById("mobile-session-select");
const mobileNewSessionBtn = document.getElementById("mobile-new-session-btn");
const menuDropdown = document.getElementById("menu-dropdown"); // Add missing definition

const paperPortfolioToggle = document.getElementById("paper-portfolio-toggle");
const paperPortfolioBody = document.getElementById("paper-portfolio-body");
const paperPortfolioInput = document.getElementById("paper-portfolio-input");
const paperPortfolioAddBtn = document.getElementById("paper-portfolio-add");
const paperPortfolioChipsEl = document.getElementById("paper-portfolio-chips");

let sessions = [];
let activeSessionId = null;
let currentMode = "normal";
let currentWorkMode = "stock";

let interactionCount = 0;
let messageCount = 0;

let paperPortfolioEnabled = false;
let paperPortfolioTickers = [];

let currentAbortController = null;

let highlightFilterLevel = "all";
let highlightFilterSource = "all";

// Insights data array
let insightsData = [];
let activeInsightsCategory = 'all';

const HIGHLIGHT_HINT_MESSAGES = [
  "טיפ: אפשר לסמן תשובה מעניינת ב-⭐ והיא תרד למטה עם צבע ותווית קצרה.",
  "כוכבים יוצרים לך מיני-ארכיון של נקודות חשובות בשיחה הזו.",
  "יש חלק שהיית רוצה לחזור אליו לקראת החלטה? סימון ב-⭐ משאיר אותו בקובייה למטה."
];
let lastHintIndex = -1;

const EXAMPLE_PROMPTS = [
  {
    label: "סביבת ריבית גבוהה",
    text: "נתח את ההשפעה של סביבת ריבית גבוהה על ______ בשנתיים הקרובות, כולל סיכונים והזדמנויות מרכזיים."
  },
  {
    label: "אינפלציה וצמיחה",
    text: "איך שילוב של אינפלציה גבוהה וצמיחה נמוכה עשוי להשפיע על ______ מבחינת תמחור, רווחיות ומינוף?"
  },
  {
    label: "רגולציה חדשה",
    text: "אילו תרחישים רגולטוריים סביב ______ יכולים להיות Game Changer, ומה המשמעות של כל תרחיש למשקיעים?"
  },
  {
    label: "גיאופוליטיקה",
    text: "כיצד סיכונים גיאופוליטיים הקשורים ל ______ עשויים להשפיע על תמחור, נזילות ויכולת גיוס הון?"
  },
  {
    label: "השוואת מגזרים",
    text: "השווה בין ביצועי מגזר ______ למגזר ______ בשנה האחרונה - מה מסביר את ההבדלים?"
  },
  {
    label: "ניתוח מאקרו",
    text: "מהי ההשפעה הצפויה של מדיניות הריבית של בנק ישראל על ______ ברבעון הקרוב?"
  },
  {
    label: "תזרים ומינוף",
    text: "נתח את יחס החוב להון ותזרים המזומנים החופשי של ______ - האם רמת המינוף בריאה?"
  },
  {
    label: "סיכוני מטבע",
    text: "כיצד תנודות בשער הדולר משפיעות על רווחיות ______ ומה החשיפה שלה למטבעות זרים?"
  },
  {
    label: "ניתוח דיבידנד",
    text: "מהו יחס החלוקה והיציבות של דיבידנד ______ בחמש השנים האחרונות? האם זה בר-קיימא?"
  },
  {
    label: "אירועי ESG",
    text: "כיצד שיקולי ESG ורגולציה סביבתית משפיעים על עלויות התפעול והערכת ______ בטווח הארוך?"
  },
  {
    label: "מתחרים מרכזיים",
    text: "השווה את המיצוב התחרותי של ______ מול 3 המתחרות המרכזיות שלה - מהם היתרונות והחולשות?"
  },
  {
    label: "M&A פוטנציאלי",
    text: "אילו עסקאות מיזוג או רכישה פוטנציאליות עשויות להשפיע על שווי ______ בשנתיים הקרובות?"
  },
  {
    label: "🔴 סיכונים חבויים",
    text: "מהם הסיכונים הלא-ברורים ב-______ שרוב האנליסטים מתעלמים מהם? התמקד בחוב, נזילות וריכוזיות."
  },
  {
    label: "⚡ לפני דוח רבעוני",
    text: "סקור את ______ לקראת הדוח הרבעוני הקרוב - מה הנקודות הקריטיות לבדוק בשיחת ההנהלה?"
  },
  {
    label: "📊 השוואת peers",
    text: "השווה את ______ ל-3 המתחרות המובילות שלה במדדים: צמיחה, רווחיות, מינוף, מכפילים - מי הכי אטרקטיבי?"
  },
  {
    label: "🎯 בניית תזה",
    text: "בנה תזת השקעה מלאה עבור ______ - מודל עסקי, פיננסים, סיכונים, וולואציה והמלצה."
  },
  {
    label: "📉 תרחיש downside",
    text: "מה התרחיש הגרוע ביותר עבור ______ ב-12 החודשים הקרובים? כמה היא יכולה לרדת?"
  },
  {
    label: "חדשנות טכנולוגית",
    text: "כיצד מגמות טכנולוגיות עשויות לשבש את מודל העסקי של ______ והאם החברה מוכנה לכך?"
  },
  {
    label: "ניתוח רב-שנתי",
    text: "נתח את מגמות הרווחיות, השוליים התפעוליים והצמיחה של ______ ב-5 השנים האחרונות."
  }
];

function setViewportHeight() {
  const vh = window.innerHeight * 0.01;
  document.documentElement.style.setProperty("--vh", vh + "px");
}
window.addEventListener("load", setViewportHeight);
window.addEventListener("resize", setViewportHeight);

function autoResizeTextarea(el) {
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 80) + 'px';
}

if (textarea) {
  textarea.addEventListener("input", () => autoResizeTextarea(textarea));
  textarea.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (form) form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
    }
  });
}

function updateScrollShadows() {
  if (!messages || !chatSection) return;
  const { scrollTop, scrollHeight, clientHeight } = messages;

  if (scrollTop > 0) {
    chatSection.classList.add("has-scroll-top");
  } else {
    chatSection.classList.remove("has-scroll-top");
  }

  if (scrollTop + clientHeight < scrollHeight - 1) {
    chatSection.classList.add("has-scroll-bottom");
  } else {
    chatSection.classList.remove("has-scroll-bottom");
  }
}

function renderTextWithLinks(text) {
  if (!text) return "";
  
  // ניקוי טקסט מסימנים מיותרים
  let cleaned = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\*\*/g, "") // הסרת ** (bold)
    .replace(/\*/g, "")   // הסרת * (italic)
    .replace(/###\s/g, "") // הסרת ### (כותרות)
    .replace(/##\s/g, "")  // הסרת ## (כותרות)
    .replace(/#\s/g, "");   // הסרת # (כותרות)

  // הסרת כל הקישורים לחלוטין
  const urlRegex = /(https?:\/\/[^\s)]+)/g;
  cleaned = cleaned.replace(urlRegex, '');
  
  // הסרת ציוני מקום (מסוגרים מרובעים) - לינקים פוטנציאליים
  cleaned = cleaned.replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1'); // [text](url) -> text
  cleaned = cleaned.replace(/\[([^\]]+)\]/g, ''); // [ref] -> remove
  
  // עיצוב טקסט בפורמט דוח מקצועי
  // זיהוי כותרות (שורות שמסתיימות ב:)
  cleaned = cleaned.replace(/^(.+):\s*$/gm, '<div class="report-header">$1</div>');
  
  // זיהוי נקודות/בולטים
  cleaned = cleaned.replace(/^[•\-]\s+(.+)$/gm, '<div class="report-bullet">$1</div>');
  
  // זיהוי פסקאות ריקות
  cleaned = cleaned.replace(/\n\n/g, '<div class="report-spacing"></div>');
  
  return cleaned;
}

function saveSessions() {
  try {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify({ sessions, activeSessionId }));
  } catch (e) { }
}

function getActiveSession() {
  return sessions.find((s) => s.id === activeSessionId) || null;
}

function getHighlightsForActiveSession() {
  const session = getActiveSession();
  if (!session) return [];
  if (!Array.isArray(session.highlights)) {
    session.highlights = [];
  }
  return session.highlights;
}

function getHighlightLevelLabel(level) {
  switch (level) {
    case "high":
      return "אדום – קריטי / סיכון";
    case "medium":
      return "צהוב – לשים לב";
    default:
      return "ירוק - מעניין / נמוך סיכון";
  }
}

function buildHighlightPreview(text) {
  if (!text) return "";
  let clean = text.replace(/\s+/g, " ").trim();
  if (clean.length > 180) {
    clean = clean.slice(0, 180) + "…";
  }
  return clean;
}

function addHighlight(text, role, level, tag) {
  const session = getActiveSession();
  if (!session) return;
  if (!Array.isArray(session.highlights)) {
    session.highlights = [];
  }

  const id = "h_" + Date.now() + "_" + Math.random().toString(16).slice(2);
  session.highlights.push({
    id,
    text,
    role,
    level: level || "low",
    tag: tag || "",
    createdAt: Date.now()
  });

  saveSessions();
  renderHighlights();
  renderHeaderHighlights();
  updateHighlightsHint(true);
}

function removeHighlight(id) {
  const session = getActiveSession();
  if (!session || !Array.isArray(session.highlights)) return;
  session.highlights = session.highlights.filter(h => h.id !== id);
  saveSessions();
  renderHighlights();
  renderHeaderHighlights();
  updateHighlightsHint(true);
}

function clearAllHighlights() {
  const session = getActiveSession();
  if (!session) return;
  session.highlights = [];
  saveSessions();
  renderHighlights();
  renderHeaderHighlights();
  updateHighlightsHint(true);
}

function renderHighlights() {
  if (!highlightsListEl || !highlightsEmptyEl) return;

  const highlights = getHighlightsForActiveSession();
  highlightsListEl.innerHTML = "";

  if (!highlights.length) {
    highlightsEmptyEl.textContent = "עדיין לא סימנת שום דבר. בלחיצה על ⭐ ליד תשובה מעניינת – היא תרד לכאן עם צבע ותווית קצרה.";
    highlightsEmptyEl.style.display = "block";
    return;
  }

  const filtered = highlights.filter(h => {
    const lvl = h.level || "low";
    if (highlightFilterLevel !== "all" && lvl !== highlightFilterLevel) return false;
    if (highlightFilterSource !== "all" && h.role !== highlightFilterSource) return false;
    return true;
  });

  if (!filtered.length) {
    highlightsEmptyEl.textContent = "אין נקודות שמתאימות למסנן הנוכחי.";
    highlightsEmptyEl.style.display = "block";
    return;
  }

  highlightsEmptyEl.style.display = "none";

  filtered.forEach((h) => {
    const item = document.createElement("div");
    item.className = "highlight-item level-" + (h.level || "low");
    item.dataset.expanded = "false";

    const meta = document.createElement("div");
    meta.className = "highlight-meta";

    if (h.tag) {
      const tagSpan = document.createElement("span");
      tagSpan.className = "highlight-tag";
      tagSpan.textContent = h.tag;
      meta.appendChild(tagSpan);
      meta.appendChild(document.createTextNode(" · "));
    }

    const levelSpan = document.createElement("span");
    levelSpan.textContent = getHighlightLevelLabel(h.level);

    const sourceSpan = document.createElement("span");
    sourceSpan.textContent = h.role === "user" ? "ממך" : "מהמערכת";

    meta.appendChild(levelSpan);
    meta.appendChild(document.createTextNode(" · "));
    meta.appendChild(sourceSpan);

    const textDiv = document.createElement("div");
    textDiv.className = "highlight-text";
    textDiv.textContent = buildHighlightPreview(h.text);
    textDiv.title = h.text;

    const expandBtn = document.createElement("button");
    expandBtn.type = "button";
    expandBtn.className = "highlight-expand-btn";
    expandBtn.textContent = "פתיחה";

    expandBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const expanded = item.dataset.expanded === "true";
      if (expanded) {
        item.dataset.expanded = "false";
        textDiv.textContent = buildHighlightPreview(h.text);
        expandBtn.textContent = "פתיחה";
      } else {
        item.dataset.expanded = "true";
        textDiv.textContent = h.text;
        expandBtn.textContent = "סגירה";
      }
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "highlight-delete-btn";
    deleteBtn.innerHTML = "✕";
    deleteBtn.title = "הסרת הנקודה מהרשימה";
    deleteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      removeHighlight(h.id);
    });

    item.appendChild(meta);
    item.appendChild(textDiv);
    item.appendChild(expandBtn);
    item.appendChild(deleteBtn);
    highlightsListEl.appendChild(item);
  });
}

function updateHighlightsHint(force = false) {
  if (!highlightsHintEl) return;
  const highlights = getHighlightsForActiveSession();

  if (highlights.length > 0) {
    highlightsHintEl.textContent = "כאן מרוכזות הנקודות שסימנת לאורך השיחה – אפשר לחזור אליהן גם בעוד כמה שעות.";
    return;
  }

  if (force || interactionCount % 3 === 0 || lastHintIndex === -1) {
    lastHintIndex = (lastHintIndex + 1) % HIGHLIGHT_HINT_MESSAGES.length;
    highlightsHintEl.textContent = HIGHLIGHT_HINT_MESSAGES[lastHintIndex];
  }
}

// ===== Header Highlights Dropdown =====
function createHeaderHighlightsDropdown() {
  // מוחק dropdown קיים אם יש
  if (headerHighlightsDropdown) {
    headerHighlightsDropdown.remove();
    headerHighlightsDropdown = null;
  }
  
  // יוצר כפתור כוכבית ב-Header
  if (!headerStarBtn) {
    const menuBtn = document.getElementById("menu-btn");
    if (!menuBtn || !menuBtn.parentElement) return;
    
    headerStarBtn = document.createElement("button");
    headerStarBtn.className = "icon-btn header-star-btn";
    headerStarBtn.innerHTML = "⭐";
    headerStarBtn.title = "נקודות שסימנתי";
    headerStarBtn.style.cssText = `
      position: relative;
      font-size: 1.1rem;
      margin-left: 4px;
      padding: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      animation: gentlePulse 3s ease-in-out infinite;
    `;
    
    // הוספת CSS animation להבהוב עדין
    if (!document.getElementById('star-animation-style')) {
      const style = document.createElement('style');
      style.id = 'star-animation-style';
      style.textContent = `
        @keyframes gentlePulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.05); }
        }
      `;
      document.head.appendChild(style);
    }
    
    // מוסיף לפני כפתור התפריט
    menuBtn.parentElement.insertBefore(headerStarBtn, menuBtn);
    
    // יוצר את ה-dropdown
    headerHighlightsDropdown = document.createElement("div");
    headerHighlightsDropdown.className = "header-highlights-dropdown";
    
    // Responsive: מובייל או דסקטופ
    const isMobile = window.innerWidth <= 768;
    headerHighlightsDropdown.style.cssText = `
      position: fixed;
      top: ${isMobile ? '60px' : '60px'};
      left: ${isMobile ? '50%' : '10px'};
      right: auto;
      transform: ${isMobile ? 'translateX(-50%)' : 'none'};
      width: ${isMobile ? 'calc(100vw - 20px)' : '420px'};
      max-width: ${isMobile ? 'calc(100vw - 20px)' : '420px'};
      max-height: ${isMobile ? '80vh' : '75vh'};
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.2);
      z-index: 9999;
      display: none;
      flex-direction: column;
      overflow: hidden;
    `;
    
    // Header של dropdown
    const dropdownHeader = document.createElement("div");
    dropdownHeader.style.cssText = `
      padding: 16px;
      border-bottom: 1px solid #e5e7eb;
      background: #f9fafb;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
    `;
    dropdownHeader.innerHTML = `
      <span style="font-weight: 600; color: #111827; flex: 1;">נקודות שסימנתי ⭐</span>
      <button class="summarize-insights-btn" style="background: #111827; color: white; border: none; padding: 6px 14px; border-radius: 20px; font-size: 0.8rem; cursor: pointer; font-weight: 500; transition: background 0.1s;" title="סכם את כל התובנות ל-action items" onmouseover="this.style.background='#4b5563'" onmouseout="this.style.background='#111827'">סיכום</button>
      <button class="share-insights-btn" style="background: transparent; border: 1px solid #d1d5db; color: #374151; padding: 6px 14px; border-radius: 20px; font-size: 0.8rem; cursor: pointer; font-weight: 500; transition: all 0.1s;" title="שתף סיכום תובנות" onmouseover="this.style.background='#e5e7eb'" onmouseout="this.style.background='transparent'">שתף</button>
      <button class="header-clear-all-btn" style="background: #dc2626; color: white; border: none; padding: 4px 12px; border-radius: 20px; font-size: 0.8rem; cursor: pointer; transition: background 0.1s;" onmouseover="this.style.background='#991b1b'" onmouseout="this.style.background='#dc2626'">נקה הכל</button>
      <button class="header-dropdown-close" style="background: none; border: none; font-size: 1.2rem; cursor: pointer; color: #6b7280; transition: color 0.1s;" onmouseover="this.style.color='#000000'" onmouseout="this.style.color='#6b7280'">✕</button>
    `;
    
    // פילטרים
    const filtersRow = document.createElement("div");
    filtersRow.style.cssText = `
      padding: 12px 16px;
      background: white;
      border-bottom: 1px solid #e5e7eb;
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    `;
    filtersRow.innerHTML = `
      <label style="display: flex; align-items: center; gap: 6px; font-size: 0.85rem;">
        <span>רמת סיכון:</span>
        <select id="header-filter-level" style="padding: 4px 8px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 0.85rem;">
          <option value="all">הכל</option>
          <option value="low">ירוק</option>
          <option value="medium">צהוב</option>
          <option value="high">אדום</option>
        </select>
      </label>
      <label style="display: flex; align-items: center; gap: 6px; font-size: 0.85rem;">
        <span>מקור:</span>
        <select id="header-filter-source" style="padding: 4px 8px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 0.85rem;">
          <option value="all">הכל</option>
          <option value="user">ממך</option>
          <option value="assistant">מהמערכת</option>
        </select>
      </label>
    `;
    
    // אזור התוכן
    const dropdownContent = document.createElement("div");
    dropdownContent.className = "header-highlights-content";
    dropdownContent.style.cssText = `
      flex: 1;
      overflow-y: auto;
      padding: 12px;
    `;
    
    headerHighlightsDropdown.appendChild(dropdownHeader);
    headerHighlightsDropdown.appendChild(filtersRow);
    headerHighlightsDropdown.appendChild(dropdownContent);
    document.body.appendChild(headerHighlightsDropdown);
    
    // Event listeners
    headerStarBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleHeaderHighlightsDropdown();
    });
    
    const closeBtn = dropdownHeader.querySelector(".header-dropdown-close");
    closeBtn.addEventListener("click", () => {
      headerHighlightsDropdown.style.display = "none";
    });
    
    // כפתור Clear All
    const clearAllBtn = dropdownHeader.querySelector(".header-clear-all-btn");
    clearAllBtn.addEventListener("click", () => {
      if (confirm('האם אתה בטוח שברצונך למחוק את כל הנקודות שסימנת?')) {
        clearAllHighlights();
      }
    });
    clearAllBtn.addEventListener("mouseenter", () => {
      clearAllBtn.style.background = "#CC0000";
    });
    clearAllBtn.addEventListener("mouseleave", () => {
      clearAllBtn.style.background = "#FF0000";
    });
    
    // סגירה בלחיצה מחוץ לדרופדאון
    document.addEventListener("click", (e) => {
      if (headerHighlightsDropdown && 
          headerHighlightsDropdown.style.display === "flex" &&
          !headerHighlightsDropdown.contains(e.target) && 
          e.target !== headerStarBtn) {
        headerHighlightsDropdown.style.display = "none";
      }
    });
    
    // פילטרים
    const levelFilter = document.getElementById("header-filter-level");
    const sourceFilter = document.getElementById("header-filter-source");
    
    if (levelFilter) {
      levelFilter.addEventListener("change", () => {
        highlightFilterLevel = levelFilter.value || "all";
        renderHeaderHighlights();
      });
    }
    
    if (sourceFilter) {
      sourceFilter.addEventListener("change", () => {
        highlightFilterSource = sourceFilter.value || "all";
        renderHeaderHighlights();
      });
    }
    
    // כפתור סיכום
    const summarizeBtn = dropdownHeader.querySelector(".summarize-insights-btn");
    if (summarizeBtn) {
      summarizeBtn.addEventListener("click", () => {
        summarizeInsights();
      });
    }
    
    // כפתור שיתוף
    const shareBtn = dropdownHeader.querySelector(".share-insights-btn");
    if (shareBtn) {
      shareBtn.addEventListener("click", () => {
        shareInsights();
      });
    }
  }
  
  renderHeaderHighlights();
}

function toggleHeaderHighlightsDropdown() {
  if (!headerHighlightsDropdown) {
    createHeaderHighlightsDropdown();
    return;
  }
  
  const isVisible = headerHighlightsDropdown.style.display === "flex";
  headerHighlightsDropdown.style.display = isVisible ? "none" : "flex";
  
  if (!isVisible) {
    renderHeaderHighlights();
  }
}

function renderHeaderHighlights() {
  if (!headerHighlightsDropdown) return;
  
  const content = headerHighlightsDropdown.querySelector(".header-highlights-content");
  if (!content) return;
  
  const highlights = getHighlightsForActiveSession();
  
  if (!highlights.length) {
    content.innerHTML = `
      <div style="text-align: center; padding: 40px 20px; color: #9ca3af; font-size: 0.9rem;">
        עדיין לא סימנת שום דבר.<br>
        לחץ על ⭐ ליד תשובה מעניינת והיא תופיע כאן.
      </div>
    `;
    return;
  }
  
  const filtered = highlights.filter(h => {
    const lvl = h.level || "low";
    if (highlightFilterLevel !== "all" && lvl !== highlightFilterLevel) return false;
    if (highlightFilterSource !== "all" && h.role !== highlightFilterSource) return false;
    return true;
  });
  
  if (!filtered.length) {
    content.innerHTML = `
      <div style="text-align: center; padding: 40px 20px; color: #9ca3af; font-size: 0.9rem;">
        אין נקודות שמתאימות למסנן הנוכחי.
      </div>
    `;
    return;
  }
  
  content.innerHTML = "";
  
  filtered.forEach((h) => {
    const item = document.createElement("div");
    item.style.cssText = `
      background: ${h.level === "high" ? "#fef2f2" : h.level === "medium" ? "#fffbeb" : "#f0fdf4"};
      border-right: 4px solid ${h.level === "high" ? "#ef4444" : h.level === "medium" ? "#f59e0b" : "#10b981"};
      border-radius: 8px;
      padding: 12px;
      margin-bottom: 10px;
      position: relative;
      cursor: pointer;
      transition: transform 0.2s;
    `;
    
    item.addEventListener("mouseenter", () => {
      item.style.transform = "translateX(-4px)";
    });
    
    item.addEventListener("mouseleave", () => {
      item.style.transform = "translateX(0)";
    });
    
    const meta = document.createElement("div");
    meta.style.cssText = `
      display: flex;
      gap: 8px;
      font-size: 0.75rem;
      color: #6b7280;
      margin-bottom: 8px;
      flex-wrap: wrap;
    `;
    
    const levelLabel = getHighlightLevelLabel(h.level);
    const sourceLabel = h.role === "user" ? "ממך" : "מהמערכת";
    const timeStr = h.createdAt ? new Date(h.createdAt).toLocaleString('he-IL', { 
      day: '2-digit', 
      month: '2-digit', 
      hour: '2-digit', 
      minute: '2-digit' 
    }) : "";
    
    meta.innerHTML = `
      ${h.tag ? `<span style="font-weight: 600; color: #111827;">${h.tag}</span> · ` : ""}
      <span>${levelLabel}</span> · 
      <span>${sourceLabel}</span>
      ${timeStr ? ` · <span>${timeStr}</span>` : ""}
    `;
    
    const textDiv = document.createElement("div");
    textDiv.style.cssText = `
      font-size: 0.9rem;
      line-height: 1.5;
      color: #111827;
      margin-bottom: 8px;
    `;
    // שימוש באותו עיבוד כמו בצ'אט
    const previewText = buildHighlightPreview(h.text);
    const renderedPreview = marked.parse(previewText);
    textDiv.innerHTML = DOMPurify.sanitize(renderedPreview);
    textDiv.title = h.text;
    
    const actions = document.createElement("div");
    actions.style.cssText = `
      display: flex;
      gap: 8px;
      justify-content: flex-end;
    `;
    
    const expandBtn = document.createElement("button");
    expandBtn.textContent = "פתיחה";
    expandBtn.style.cssText = `
      background: transparent;
      border: none;
      color: #2563eb;
      font-size: 0.8rem;
      cursor: pointer;
      padding: 4px 8px;
    `;
    
    let isExpanded = false;
    expandBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      isExpanded = !isExpanded;
      const displayText = isExpanded ? h.text : buildHighlightPreview(h.text);
      const renderedText = marked.parse(displayText);
      textDiv.innerHTML = DOMPurify.sanitize(renderedText);
      expandBtn.textContent = isExpanded ? "סגירה" : "פתיחה";
    });
    
    const deleteBtn = document.createElement("button");
    deleteBtn.innerHTML = "✕";
    deleteBtn.style.cssText = `
      background: transparent;
      border: none;
      color: #111827;
      font-size: 1rem;
      cursor: pointer;
      padding: 4px 8px;
    `;
    deleteBtn.title = "הסר";
    
    deleteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      removeHighlight(h.id);
      renderHeaderHighlights();
    });
    
    actions.appendChild(expandBtn);
    actions.appendChild(deleteBtn);
    
    item.appendChild(meta);
    item.appendChild(textDiv);
    item.appendChild(actions);
    
    content.appendChild(item);
  });
}

function getFilteredHighlights() {
  const highlights = getHighlightsForActiveSession();
  return highlights.filter(h => {
    const levelMatch = highlightFilterLevel === "all" || h.level === highlightFilterLevel;
    const sourceMatch = highlightFilterSource === "all" || h.role === highlightFilterSource;
    return levelMatch && sourceMatch;
  });
}

async function summarizeInsights() {
  const highlights = getFilteredHighlights();
  
  if (highlights.length === 0) {
    alert("אין תובנות לסכם. אנא סמן תובנות קודם.");
    return;
  }
  
  const summarizeBtn = document.querySelector(".summarize-insights-btn");
  if (summarizeBtn) {
    summarizeBtn.disabled = true;
    summarizeBtn.textContent = "מסכם...";
  }
  
  try {
    // בניית הפרומפט לסיכום
    const insightsText = highlights.map((h, i) => {
      const levelEmoji = h.level === "high" ? "🔴" : h.level === "medium" ? "🟡" : "🟢";
      const sourceLabel = h.role === "user" ? "שלי" : "מערכת";
      return `${i + 1}. [${levelEmoji} ${sourceLabel}] ${h.text}`;
    }).join("\n\n");
    
    const prompt = `אנא סכם את התובנות הבאות שסימנתי, וצור רשימת action items ברורה ומעשית:\n\n${insightsText}\n\nהסיכום צריך לכלול:\n1. נושאים מרכזיים\n2. פעולות מומלצות (action items)\n3. סדרי עדיפות`;
    
    // שליחת הבקשה לשרת
    const response = await fetch("/api/chat/stream", {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({
        message: prompt,
        sessionId: currentSessionId
      })
    });
    
    if (!response.ok) {
      throw new Error("שגיאה בקריאה לשרת");
    }
    
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let summary = "";
    
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      
      const chunk = decoder.decode(value);
      const lines = chunk.split("\n");
      
      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const data = line.slice(6);
          if (data === "[DONE]") break;
          try {
            const parsed = JSON.parse(data);
            if (parsed.content) {
              summary += parsed.content;
            }
          } catch (e) {}
        }
      }
    }
    
    // הצגת הסיכום בחלון modal
    showSummaryModal(summary, highlights.length);
    
  } catch (error) {
    console.error("שגיאה בסיכום:", error);
    alert("אירעה שגיאה בסיכום התובנות. אנא נסה שוב.");
  } finally {
    if (summarizeBtn) {
      summarizeBtn.disabled = false;
      summarizeBtn.textContent = "סיכום";
    }
  }
}

function showSummaryModal(summary, count) {
  // יצירת modal לסיכום
  const modal = document.createElement("div");
  modal.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
    padding: 20px;
  `;
  
  const modalContent = document.createElement("div");
  modalContent.style.cssText = `
    background: white;
    border-radius: 12px;
    max-width: 700px;
    width: 100%;
    max-height: 80vh;
    overflow-y: auto;
    box-shadow: 0 20px 50px rgba(0,0,0,0.3);
  `;
  
  const formattedSummary = marked.parse(summary);
  const sanitizedSummary = DOMPurify.sanitize(formattedSummary);
  
  modalContent.innerHTML = `
    <div style="padding: 24px; border-bottom: 1px solid #e5e7eb;">
      <h2 style="margin: 0 0 8px 0; font-size: 1.3rem; color: #111827;">סיכום תובנות</h2>
      <p style="margin: 0; color: #6b7280; font-size: 0.9rem;">${count} תובנות סומנו</p>
    </div>
    <div style="padding: 24px; line-height: 1.6;" class="markdown-content">
      ${sanitizedSummary}
    </div>
    <div style="padding: 16px 24px; border-top: 1px solid #e5e7eb; display: flex; gap: 12px; justify-content: flex-end;">
      <button class="copy-summary-btn" style="background: #111827; color: white; border: none; padding: 8px 20px; border-radius: 20px; font-size: 0.9rem; cursor: pointer; font-weight: 500; transition: background 0.1s;" onmouseover="this.style.background='#4b5563'" onmouseout="this.style.background='#111827'">העתק</button>
      <button class="close-modal-btn" style="background: #f3f4f6; color: #374151; border: none; padding: 8px 20px; border-radius: 20px; font-size: 0.9rem; cursor: pointer; font-weight: 500; transition: background 0.1s;" onmouseover="this.style.background='#d1d5db'" onmouseout="this.style.background='#f3f4f6'">סגור</button>
    </div>
  `;
  
  modal.appendChild(modalContent);
  document.body.appendChild(modal);
  
  // סגירת modal
  modal.querySelector(".close-modal-btn").addEventListener("click", () => {
    modal.remove();
  });
  
  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      modal.remove();
    }
  });
  
  // העתקה ללוח
  modal.querySelector(".copy-summary-btn").addEventListener("click", () => {
    navigator.clipboard.writeText(summary).then(() => {
      const btn = modal.querySelector(".copy-summary-btn");
      btn.textContent = "הועתק!";
      setTimeout(() => {
        btn.textContent = "העתק";
      }, 2000);
    });
  });
}

async function shareInsights() {
  const highlights = getFilteredHighlights();
  
  if (highlights.length === 0) {
    alert("אין תובנות לשתף. אנא סמן תובנות קודם.");
    return;
  }
  
  const shareBtn = document.querySelector(".share-insights-btn");
  if (shareBtn) {
    shareBtn.disabled = true;
    shareBtn.textContent = "מכין...";
  }
  
  try {
    // בניית טקסט לשיתוף
    const shareText = `📊 סיכום תובנות מניתוח פיננסי\n\n` +
      highlights.map((h, i) => {
        const levelEmoji = h.level === "high" ? "🔴" : h.level === "medium" ? "🟡" : "🟢";
        return `${i + 1}. ${levelEmoji} ${h.text}`;
      }).join("\n\n") +
      `\n\n--- \n${highlights.length} תובנות נבחרות`;
    
    // אם יש Web Share API - משתמשים בו
    if (navigator.share) {
      await navigator.share({
        title: "תובנות פיננסיות",
        text: shareText
      });
    } else {
      // אחרת - מעתיקים ללוח
      await navigator.clipboard.writeText(shareText);
      alert("התובנות הועתקו ללוח! אפשר להדביק בכל מקום.");
    }
    
  } catch (error) {
    console.error("שגיאה בשיתוף:", error);
    // ניסיון להעתיק ללוח בכל מקרה
    try {
      const shareText = highlights.map((h, i) => `${i + 1}. ${h.text}`).join("\n\n");
      await navigator.clipboard.writeText(shareText);
      alert("התובנות הועתקו ללוח!");
    } catch (e) {
      alert("אירעה שגיאה בשיתוף התובנות.");
    }
  } finally {
    if (shareBtn) {
      shareBtn.disabled = false;
      shareBtn.textContent = "שתף";
    }
  }
}

function attachStarControlsToMessage(contentEl, text, role) {
  if (!contentEl) return;

  const actions = document.createElement("div");
  actions.className = "message-actions";

  const starBtn = document.createElement("button");
  starBtn.type = "button";
  starBtn.className = "star-btn";
  starBtn.title = "סימון הנקודה הזו למעקב בקובייה למטה";

  const starIconSpan = document.createElement("span");
  starIconSpan.className = "icon";
  starIconSpan.textContent = "⭐";

  const starTextSpan = document.createElement("span");
  starTextSpan.textContent = "סימון";

  starBtn.appendChild(starIconSpan);
  starBtn.appendChild(starTextSpan);

  const picker = document.createElement("div");
  picker.className = "highlight-picker";

  const levels = [
    { key: "low", label: "ירוק – מעניין / נמוך סיכון" },
    { key: "medium", label: "צהוב – לשים לב" },
    { key: "high", label: "אדום – קריטי / סיכון" }
  ];

  levels.forEach((lvl) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "highlight-level-btn " + lvl.key;

    const dot = document.createElement("span");
    dot.className = "highlight-level-dot";

    const labelSpan = document.createElement("span");
    labelSpan.textContent = lvl.label;

    btn.appendChild(dot);
    btn.appendChild(labelSpan);

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const rawTag = window.prompt("תווית קצרה לנקודה הזו (לא חובה):", "");
      const tag = rawTag && rawTag.trim() ? rawTag.trim() : "";

      addHighlight(text, role, lvl.key, tag);
      picker.classList.remove("open");

      starBtn.classList.remove("star-low", "star-medium", "star-high");
      starBtn.classList.add("star-" + lvl.key);
      starTextSpan.textContent = "מסומן";
      
      // Track highlight created
      trackEvent('highlight_created', { level: lvl.key, hasTag: !!tag });
    });

    picker.appendChild(btn);
  });

  starBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    
    // אם כבר מסומן - ביטול הסימון
    if (starBtn.classList.contains("star-low") || starBtn.classList.contains("star-medium") || starBtn.classList.contains("star-high")) {
      const msgId = messageEl.dataset.msgId;
      const session = sessions.find(s => s.id === activeSessionId);
      if (session && msgId) {
        const msg = session.messages.find(m => m.id === msgId);
        if (msg) {
          delete msg.highlightLevel;
          delete msg.highlightTag;
          saveSessions();
          starBtn.className = "star-btn";
          renderHighlights();
          updateHighlightsHint();
        }
      }
      return;
    }
    
    const isOpen = picker.classList.contains("open");

    document.querySelectorAll(".highlight-picker.open").forEach(p => p.classList.remove("open"));

    if (!isOpen) {
      picker.classList.add("open");
    }
  });

  actions.appendChild(starBtn);
  actions.appendChild(picker);
  contentEl.appendChild(actions);
}

function generateFollowupSuggestions(answerText) {
  const suggestions = [];
  const text = (answerText || "").toString();

  if (currentWorkMode === "stock") {
    suggestions.push("השווה את החברה למתחרות המרכזיות בבורסה מבחינת צמיחה, רווחיות ומינוף.");
  } else if (currentWorkMode === "bond") {
    suggestions.push("נתח את פרופיל הסיכון של האג\"ח ביחס לאג\"ח חלופיות דומות בשוק.");
  } else if (currentWorkMode === "sector") {
    suggestions.push("שווה את הסקטור הזה לסקטורים קרובים מבחינת צמיחה, רווחיות וסיכון רגולטורי.");
  }

  if (/סיכון|סיכונים/.test(text)) {
    suggestions.push("תפרט את הסיכונים המרכזיים שהיית שם בראש סדר העדיפויות למשקיע.");
  }

  if (/תזרים|מזומנים/.test(text)) {
    suggestions.push("העמק בתזרים המזומנים: מה עלול להשתבש בתרחיש שמרני יותר?");
  }

  suggestions.push("מה היית בודק ידנית בדוחות / מצגות לפני החלטה בפועל?");

  const unique = Array.from(new Set(suggestions));
  return unique.slice(0, 3);
}

function attachFollowupSuggestions(contentEl, answerText) {
  if (!contentEl) return;
  const suggestions = generateFollowupSuggestions(answerText);
  if (!suggestions.length) return;

  const row = document.createElement("div");
  row.className = "followups-row";

  suggestions.forEach((q) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "followup-chip";
    btn.textContent = q;
    btn.addEventListener("click", () => {
      if (!textarea) return;
      textarea.value = q;
      autoResizeTextarea(textarea);
      textarea.focus();
    });
    row.appendChild(btn);
  });

  contentEl.appendChild(row);
}

function renderMessagesForSession(session, options = {}) {
  const { scroll = true } = options;
  if (!messages) return;

  const rows = messages.querySelectorAll(".message-row");
  rows.forEach(r => r.remove());

  if (!session || !Array.isArray(session.messages)) {
    if (scroll) {
      messages.scrollTop = 0;
      updateScrollShadows();
    }
    return;
  }

  session.messages.forEach(m =>
    appendMessage(m.text, m.role, { persist: false, scroll: false, timestamp: m.timestamp || Date.now() })
  );

  if (scroll) {
    messages.scrollTop = 0;
  }

  updateScrollShadows();
  renderHighlights();
  updateHighlightsHint(true);
}

function renderMobileSessionSelect() {
  if (!mobileSessionSelect) return;
  mobileSessionSelect.innerHTML = "";

  sessions.forEach(sess => {
    const opt = document.createElement("option");
    opt.value = sess.id;
    const dateStr = new Date(sess.createdAt).toLocaleString('he-IL', { 
      day: '2-digit', 
      month: '2-digit', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
    opt.textContent = sess.title + " · " + dateStr;
    mobileSessionSelect.appendChild(opt);
  });

  if (activeSessionId) {
    mobileSessionSelect.value = activeSessionId;
  }
}

function renderSessionList() {
  if (!sessionListEl) return;
  sessionListEl.innerHTML = "";

  sessions.forEach(sess => {
    const wrapper = document.createElement("div");
    wrapper.className = "session-item-wrapper" + (sess.id === activeSessionId ? " active" : "");
    wrapper.dataset.sessionId = sess.id;

    const mainBtn = document.createElement("button");
    mainBtn.type = "button";
    mainBtn.className = "session-item-main";
    
    const titleDiv = document.createElement("div");
    titleDiv.style.cssText = "font-weight: 500; margin-bottom: 2px;";
    titleDiv.textContent = sess.title || "שיחה חדשה";
    
    const dateDiv = document.createElement("div");
    dateDiv.style.cssText = "font-size: 0.7rem; color: #9ca3af; font-weight: 400;";
    const dateStr = new Date(sess.createdAt).toLocaleString('he-IL', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric',
      hour: '2-digit', 
      minute: '2-digit' 
    });
    dateDiv.textContent = dateStr;
    
    mainBtn.appendChild(titleDiv);
    mainBtn.appendChild(dateDiv);
    mainBtn.title = "פתיחת שיחה";

    mainBtn.addEventListener("click", () => {
      if (sess.id === activeSessionId) return;
      activeSessionId = sess.id;
      saveSessions();
      renderSessionList();
      renderMobileSessionSelect();
      renderMessagesForSession(sess);
    });

    const whatChangedBtn = document.createElement("button");
    whatChangedBtn.type = "button";
    whatChangedBtn.className = "session-item-menu-btn session-item-whatchanged-btn";
    whatChangedBtn.innerHTML = "⟲";
    whatChangedBtn.title = "עדכן את הניתוח הזה לפי מה שקרה מאז התשובה הקודמת";

    whatChangedBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      triggerWhatChangedForSession(sess.id);
    });

    const menuBtnSession = document.createElement("button");
    menuBtnSession.type = "button";
    menuBtnSession.className = "session-item-menu-btn";
    menuBtnSession.innerHTML = "⋮";

    const menu = document.createElement("div");
    menu.className = "session-item-menu";

    const renameItem = document.createElement("button");
    renameItem.type = "button";
    renameItem.className = "session-item-menu-item";
    renameItem.textContent = "שנה שם שיחה";

    renameItem.addEventListener("click", (e) => {
      e.stopPropagation();
      menu.classList.remove("open");
      const currentTitle = sess.title || "";
      const newTitle = prompt("שם חדש לשיחה:", currentTitle);
      if (newTitle && newTitle.trim()) {
        sess.title = newTitle.trim();
        saveSessions();
        renderSessionList();
        renderMobileSessionSelect();
      }
    });

    menu.appendChild(renameItem);

    menuBtnSession.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = menu.classList.contains("open");
      document.querySelectorAll(".session-item-menu.open").forEach(m => m.classList.remove("open"));
      if (!isOpen) {
        menu.classList.add("open");
      }
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "session-item-delete-btn";
    deleteBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.5 1.75V1H9.5V1.75H13V3H12.25V13.25C12.25 13.6642 11.9142 14 11.5 14H4.5C4.08579 14 3.75 13.6642 3.75 13.25V3H3V1.75H6.5ZM5 3V12.75H11V3H5ZM6.25 5H7.5V11.5H6.25V5ZM8.5 5H9.75V11.5H8.5V5Z" fill="currentColor"/></svg>';
    deleteBtn.title = "מחק שיחה";

    deleteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (confirm('למחוק שיחה זו?')) {
        deleteSession(sess.id);
        renderSessionList();
        
        // If deleting active session, switch to another
        if (activeSessionId === sess.id) {
          const sessions = loadSessions();
          if (sessions.length > 0) {
            activeSessionId = sessions[0].id;
            renderSessionList();
            renderMessagesForSession(sessions[0]);
          } else {
            createNewSession();
          }
        }
      }
    });

    wrapper.appendChild(mainBtn);
    wrapper.appendChild(whatChangedBtn);
    wrapper.appendChild(deleteBtn);
    wrapper.appendChild(menuBtnSession);
    wrapper.appendChild(menu);

    sessionListEl.appendChild(wrapper);
  });

  renderMobileSessionSelect();
}

function createNewSession() {
  const id = "s_" + Date.now();
  const session = { id, title: "שיחה חדשה", createdAt: Date.now(), messages: [], highlights: [] };
  sessions.unshift(session);
  activeSessionId = id;
  saveSessions();
  renderSessionList();
  renderMessagesForSession(session);
  renderHighlights();
  updateHighlightsHint(true);
  if (textarea) {
    textarea.value = "";
    autoResizeTextarea(textarea);
    textarea.focus();
  }
  
  // Track new session created
  trackEvent('session_created', { sessionCount: sessions.length });
}

function migrateOldHistoryIfNeeded() {
  try {
    const raw = localStorage.getItem(OLD_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.length) return;
    const id = "s_" + Date.now();
    sessions = [{
      id,
      title: "שיחה קודמת",
      createdAt: Date.now(),
      messages: parsed,
      highlights: []
    }];
    activeSessionId = id;
  } catch (e) { }
}

function loadSessions() {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.sessions)) {
        sessions = parsed.sessions;

        sessions.forEach(s => {
          if (!Array.isArray(s.highlights)) {
            s.highlights = [];
          }
        });

        activeSessionId = parsed.activeSessionId || (sessions[0] && sessions[0].id) || null;
      }
    }
    if (!sessions || !sessions.length) {
      migrateOldHistoryIfNeeded();
    }
    if (!sessions || !sessions.length) {
      const id = "s_" + Date.now();
      sessions = [{
        id,
        title: "שיחה חדשה",
        createdAt: Date.now(),
        messages: [],
        highlights: []
      }];
      activeSessionId = id;
    }
  } catch (e) {
    const id = "s_" + Date.now();
    sessions = [{
      id,
      title: "שיחה חדשה",
      createdAt: Date.now(),
      messages: [],
      highlights: []
    }];
    activeSessionId = id;
  }
}

function appendMessage(text, role, options = {}) {
  const { persist = true, scroll = true, timestamp = Date.now() } = options;
  if (!messages) return;

  const row = document.createElement("div");
  row.className = "message-row " + role;

  const content = document.createElement("div");
  content.className = "message-content";

  // הוספת תאריך ושעה
  const timeEl = document.createElement("div");
  timeEl.className = "message-time";
  const date = new Date(timestamp);
  timeEl.textContent = date.toLocaleString('he-IL', { 
    day: '2-digit', 
    month: '2-digit', 
    year: 'numeric',
    hour: '2-digit', 
    minute: '2-digit' 
  });
  timeEl.style.cssText = `
    font-size: 0.7rem;
    color: #9ca3af;
    margin-bottom: 6px;
  `;

  const textEl = document.createElement("div");
  textEl.className = "message-text";
  textEl.innerHTML = renderTextWithLinks(text);

  content.appendChild(timeEl);
  content.appendChild(textEl);
  row.appendChild(content);
  messages.appendChild(row);

  attachStarControlsToMessage(content, text, role);

  // Followup suggestions removed

  // אין גלילה אוטומטית - מציג רק את החלק העליון
  if (scroll && role === "user") {
    setTimeout(() => {
      messages.scrollTop = messages.scrollHeight;
    }, 10);
  }

  updateScrollShadows();
  
  // הצגת דיסקליימר 1 ל-10 הודעות
  messageCount++;
  const disclaimerEl = document.getElementById('disclaimer-message');
  if (disclaimerEl) {
    if (messageCount % 10 === 0) {
      disclaimerEl.style.display = 'block';
      setTimeout(() => {
        disclaimerEl.style.display = 'none';
      }, 5000); // מסתיר אחרי 5 שניות
    }
  }

  if (persist) {
    const session = getActiveSession();
    if (session) {
      if (role === "user" && Array.isArray(session.messages) && session.messages.length === 0) {
        let t = text.replace(/\s+/g, " ").trim();
        if (t.length > 28) t = t.slice(0, 28) + "…";
        session.title = t || "שיחה חדשה";
        renderSessionList();
      }
      if (!Array.isArray(session.messages)) session.messages = [];
      session.messages.push({ role, text, timestamp });
      saveSessions();
    }
  }
}

function appendThinking() {
  const row = document.createElement("div");
  row.className = "message-row assistant";
  const content = document.createElement("div");
  content.className = "message-content";
  content.innerHTML =
    '<div class="thinking-message">' +
    '<span>המערכת מנתחת את שאלתך</span>' +
    '<div class="thinking-dots">' +
    '<span class="thinking-dot"></span>' +
    '<span class="thinking-dot"></span>' +
    '<span class="thinking-dot"></span>' +
    '</div>' +
    '</div>';
  row.appendChild(content);
  messages.appendChild(row);
  messages.scrollTop = messages.scrollHeight;
  updateScrollShadows();
  return row;
}

async function callApi(query, abortController) {
  const startTime = Date.now();
  
  // NOTE: Context enrichment disabled - kept query pure to avoid limiting AI
  // const enrichedQuery = getContextEnrichedPrompt(query);
  
  // Track chat message sent with full query
  trackEvent('chat_message_sent', { 
    query: query,
    queryLength: query.length,
    hasNumbers: /\d/.test(query),
    hasHebrew: /[\u0590-\u05FF]/.test(query),
    mode: currentMode,
    workMode: currentWorkMode,
    userSegment: userContext?.segment || 'unknown'
  });
  
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ message: query }), // Changed to 'message' to match server
    signal: abortController ? abortController.signal : undefined
  });
  if (!response.ok) {
    let err;
    try {
      err = await response.json();
    } catch {
      err = {};
    }
    trackEvent('chat_error', { status: response.status });
    throw new Error(err.error || "שגיאה בצד השרת.");
  }
  const data = await response.json();
  // Server returns 'answer' field (old format maintained)
  const answer = data.answer;
  if (!data.ok || !answer) {
    trackEvent('chat_error', { reason: 'invalid_response', query: query });
    throw new Error(data.error || "שגיאה בצד השרת.");
  }
  
  const endTime = Date.now();
  const duration = endTime - startTime;
  
  // Track successful response with full details including tokens
  const session = getActiveSession();
  trackEvent('chat_response_received', {
    sessionId: session?.id || currentSessionId,
    query: query,
    answer: answer?.substring(0, 500) || '', // First 500 chars of answer
    responseLength: answer?.length || 0,
    duration: duration,
    mode: currentMode,
    workMode: currentWorkMode,
    prompt_tokens: data.tokens?.prompt || data.usage?.prompt_tokens || 0,
    completion_tokens: data.tokens?.completion || data.usage?.completion_tokens || 0,
    total_tokens: data.tokens?.total || data.usage?.total_tokens || 0
  });
  
  return answer ?? "";
}

function getConversationPlainText() {
  const session = getActiveSession();
  if (session && Array.isArray(session.messages) && session.messages.length > 0) {
    return session.messages
      .map((m) => (m.role === "user" ? "YOU" : "DRAFFIQ") + ":\n" + m.text)
      .join("\n\n");
  }
  const rows = messages.querySelectorAll(".message-row");
  const parts = [];
  rows.forEach((row) => {
    const isUser = row.classList.contains("user");
    const label = isUser ? "YOU" : "DRAFFIQ";

    const contentEl = row.querySelector(".message-text") || row.querySelector(".message-content");
    if (!contentEl) return;
    const text = contentEl.innerText.trim();
    if (!text) return;
    parts.push(label + ":\n" + text);
  });
  return parts.join("\n\n");
}

if (printBtn) {
  printBtn.addEventListener("click", () => {
    window.print();
  });
}

if (shareBtn) {
  shareBtn.addEventListener("click", async () => {
    const text = getConversationPlainText() || "DRAFFIQ – שיחה ריקה.";
    const title = "DRAFFIQ – שיחת מחקר";
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
      } catch (e) { }
    } else {
      try {
        await navigator.clipboard.writeText(text + "\n\n" + url);
        alert("הטקסט והקישור הועתקו ללוח. ניתן להדביק בכל אפליקציה.");
      } catch {
        alert("שיתוף אוטומטי לא נתמך בדפדפן זה. נסה להעתיק ידנית.");
      }
    }
  });
}

if (landingCta) {
  landingCta.addEventListener("click", () => {
    landingOverlay.classList.add("hidden");
    if (chatSection && chatSection.scrollIntoView) {
      chatSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
}

function handleNewChatClick() {
  createNewSession();
  if (menuDropdown) menuDropdown.classList.remove("open");
}

if (newBtn) newBtn.addEventListener("click", handleNewChatClick);
if (sidebarNewBtn) sidebarNewBtn.addEventListener("click", handleNewChatClick);
if (mobileNewSessionBtn) mobileNewSessionBtn.addEventListener("click", handleNewChatClick);

// כפתורים נוספים בתפריט הצדדי
const sideNewBtn = document.getElementById("side-new-btn");
const sideHomeLink = document.getElementById("side-home-link");
if (sideNewBtn) sideNewBtn.addEventListener("click", handleNewChatClick);
if (sideHomeLink) {
  sideHomeLink.addEventListener("click", () => {
    if (landingOverlay) landingOverlay.classList.remove("hidden");
    const sidePanel = document.getElementById("side-panel");
    if (sidePanel) sidePanel.classList.remove("open");
  });
}

const sidePanel = document.getElementById("side-panel");
const closeSidePanel = document.getElementById("close-side-panel");
const sideNewChatBtn = document.getElementById("side-new-chat-btn");

if (menuBtn && sidePanel) {
  menuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    sidePanel.classList.toggle("open");
  });
}

if (sideNewChatBtn) {
  sideNewChatBtn.addEventListener("click", () => {
    createNewSession();
    sidePanel.classList.remove("open");
  });
}

// History toggle in side panel
const sideHistoryToggle = document.getElementById("side-history-toggle");
const sideHistoryDropdown = document.getElementById("side-history-dropdown");

if (sideHistoryToggle && sideHistoryDropdown) {
  sideHistoryToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = sideHistoryDropdown.style.display === 'block';
    sideHistoryDropdown.style.display = isOpen ? 'none' : 'block';
    
    // Update arrow
    const arrow = sideHistoryToggle.querySelector('span:last-child');
    if (arrow) {
      arrow.textContent = isOpen ? '▼' : '▲';
    }
    
    if (!isOpen) {
      renderSideHistoryDropdown();
    }
  });
}

if (closeSidePanel && sidePanel) {
  closeSidePanel.addEventListener("click", () => {
    sidePanel.classList.remove("open");
  });
}

document.addEventListener("click", (e) => {
  // Close side history menus when clicking outside
  if (!e.target.closest('.side-history-item-menu-btn')) {
    document.querySelectorAll('.side-history-item-menu.open').forEach(m => m.classList.remove('open'));
  }
  
  if (sidePanel && sidePanel.classList.contains("open")) {
    if (!sidePanel.contains(e.target) && e.target !== menuBtn) {
      sidePanel.classList.remove("open");
    }
  }
});

// Render side history dropdown with sessions
function renderSideHistoryDropdown() {
  if (!sideHistoryDropdown) return;
  
  sideHistoryDropdown.innerHTML = '';
  
  if (sessions.length === 0) {
    sideHistoryDropdown.innerHTML = '<div style="padding: 12px; text-align: center; color: #6b7280; font-size: 0.85rem;">אין עדיין היסטוריה</div>';
    return;
  }
  
  sessions.forEach(session => {
    const item = document.createElement('div');
    item.className = 'side-history-item';
    
    const content = document.createElement('div');
    content.className = 'side-history-item-content';
    
    const title = document.createElement('div');
    title.className = 'side-history-item-title';
    title.textContent = session.title || 'שיחה חדשה';
    
    const date = document.createElement('div');
    date.className = 'side-history-item-date';
    const sessionDate = new Date(session.createdAt);
    date.textContent = sessionDate.toLocaleDateString('he-IL', { 
      day: 'numeric', 
      month: 'numeric', 
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
    
    content.appendChild(title);
    content.appendChild(date);
    
    content.addEventListener('click', () => {
      activeSessionId = session.id;
      renderSessionList();
      renderMessagesForSession(session);
      sidePanel.classList.remove('open');
      
      // Track session switch
      trackEvent('session_switched', { from: 'side_history' });
    });
    
    // Menu button
    const menuBtn = document.createElement('button');
    menuBtn.className = 'side-history-item-menu-btn';
    menuBtn.innerHTML = '⋮';
    menuBtn.title = 'אפשרויות';
    
    // Menu
    const menu = document.createElement('div');
    menu.className = 'side-history-item-menu';
    
    const renameItem = document.createElement('button');
    renameItem.className = 'side-history-item-menu-item';
    renameItem.textContent = 'שנה שם';
    
    renameItem.addEventListener('click', (e) => {
      e.stopPropagation();
      menu.classList.remove('open');
      const currentTitle = session.title || 'שיחה חדשה';
      const newTitle = prompt('שם חדש לשיחה:', currentTitle);
      if (newTitle && newTitle.trim()) {
        session.title = newTitle.trim();
        saveSessions();
        renderSideHistoryDropdown();
        renderSessionList();
      }
    });
    
    const deleteItem = document.createElement('button');
    deleteItem.className = 'side-history-item-menu-item side-history-item-menu-delete';
    deleteItem.innerHTML = '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" style="display:inline-block; vertical-align: middle; margin-left: 6px;"><path d="M6.5 1.75V1H9.5V1.75H13V3H12.25V13.25C12.25 13.6642 11.9142 14 11.5 14H4.5C4.08579 14 3.75 13.6642 3.75 13.25V3H3V1.75H6.5ZM5 3V12.75H11V3H5ZM6.25 5H7.5V11.5H6.25V5ZM8.5 5H9.75V11.5H8.5V5Z" fill="currentColor"/></svg> מחק שיחה';
    
    deleteItem.addEventListener('click', (e) => {
      e.stopPropagation();
      menu.classList.remove('open');
      if (confirm('למחוק שיחה זו?')) {
        deleteSession(session.id);
        renderSideHistoryDropdown();
        
        // If deleting active session, switch to another
        if (activeSessionId === session.id) {
          const sessions = loadSessions();
          if (sessions.length > 0) {
            activeSessionId = sessions[0].id;
            renderSessionList();
            renderMessagesForSession(sessions[0]);
          } else {
            createNewSession();
          }
        }
      }
    });
    
    menu.appendChild(renameItem);
    menu.appendChild(deleteItem);
    
    menuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = menu.classList.contains('open');
      document.querySelectorAll('.side-history-item-menu.open').forEach(m => m.classList.remove('open'));
      if (!isOpen) {
        menu.classList.add('open');
      }
    });
    
    item.appendChild(content);
    item.appendChild(menuBtn);
    item.appendChild(menu);
    
    sideHistoryDropdown.appendChild(item);
  });
}

if (homeLink) {
  homeLink.addEventListener("click", () => {
    window.location.href = "/";
  });
}

// קישורים ללוגו ואייקון לדף נחיתה
function setupLogoLinks() {
  // מחפש את הלוגו/כותרת בהeader
  const appName = document.querySelector('.app-name');
  const headerTitle = document.querySelector('h1');
  
  [appName, headerTitle].forEach(el => {
    if (el && !el.querySelector('a')) {
      el.style.cursor = 'pointer';
      el.addEventListener('click', () => {
        window.location.href = '/';
      });
    }
  });
  
  // אם יש לוגו בתור תמונה
  const logoImg = document.querySelector('img[alt*="logo"], img[alt*="Logo"]');
  if (logoImg) {
    logoImg.style.cursor = 'pointer';
    logoImg.addEventListener('click', () => {
      window.location.href = '/';
    });
  }
}

document.addEventListener("click", (e) => {
  const target = e.target;

  if (!target.closest(".session-item-wrapper")) {
    document.querySelectorAll(".session-item-menu.open").forEach(m => m.classList.remove("open"));
  }

  if (!target.closest(".message-actions")) {
    document.querySelectorAll(".highlight-picker.open").forEach(p => p.classList.remove("open"));
  }
});

if (mobileSessionSelect) {
  mobileSessionSelect.addEventListener("change", () => {
    const newId = mobileSessionSelect.value;
    if (!newId || newId === activeSessionId) return;
    activeSessionId = newId;
    saveSessions();
    renderSessionList();
    const sess = getActiveSession();
    renderMessagesForSession(sess);
  });
}

function renderPromptExamples() {
  const container = document.getElementById("promptExamplesContainer");
  if (!container || !textarea) return;
  container.innerHTML = EXAMPLE_PROMPTS.map((ex, i) =>
    `<button type="button" class="example-chip" data-idx="${i}">${ex.label}</button>`
  ).join("");

  container.addEventListener("click", (e) => {
    const btn = e.target.closest(".example-chip");
    if (!btn) return;
    const idx = btn.getAttribute("data-idx");
    const ex = EXAMPLE_PROMPTS[idx];
    if (!ex) return;
    textarea.value = ex.text;
    autoResizeTextarea(textarea);
    textarea.focus();
    
    // סגירה אוטומטית של האקורדיון
    const examplesToggle = document.getElementById('examples-toggle');
    const examplesIcon = document.getElementById('examples-toggle-icon');
    if (container.classList.contains('open')) {
      container.classList.remove('open');
      if (examplesToggle) examplesToggle.classList.remove('open');
      if (examplesIcon) examplesIcon.textContent = '▼';
    }
  });
}

function setupModeToggle() {
  // כפתור Deep Dive בתפריט הצדדי
  const menuDeepBtn = document.getElementById("deep-mode-btn");
  if (menuDeepBtn) {
    menuDeepBtn.addEventListener("click", () => {
      // מחפש את כפתורי המצב באזור האינפוט
      const quickBtn = document.querySelector('.mode-btn[data-mode="quick"]');
      const deepBtn = document.querySelector('.mode-btn[data-mode="deep"]');
      
      if (quickBtn && deepBtn) {
        // מעביר למצב Deep
        quickBtn.classList.remove("active");
        deepBtn.classList.add("active");
        currentMode = "deep";
      }
      
      // סוגר את התפריט
      const sidePanel = document.getElementById("side-panel");
      if (sidePanel) sidePanel.classList.remove("open");
    });
  }
}

function setupWorkModes() {
  const buttons = document.querySelectorAll(".work-mode-option");
  if (!buttons.length) return;
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const mode = btn.getAttribute("data-mode");
      currentWorkMode = mode || "stock";
    });
  });
}

function normalizeTicker(value) {
  return (value || "").trim().toUpperCase().replace(/\s+/g, "");
}

function renderPaperPortfolioChips() {
  if (!paperPortfolioChipsEl) return;
  if (!paperPortfolioTickers.length) {
    paperPortfolioChipsEl.innerHTML = '<span class="paper-portfolio-empty">לא נבחרו עדיין ניירות.</span>';
    return;
  }
  paperPortfolioChipsEl.innerHTML = paperPortfolioTickers
    .map(ticker =>
      `<div class="paper-portfolio-chip" data-ticker="${ticker}">
         <span>${ticker}</span>
         <button type="button" class="paper-portfolio-chip-remove" title="הסרה">✕</button>
       </div>`
    )
    .join("");
}

function setupPaperPortfolioControls() {
  if (!paperPortfolioToggle || !paperPortfolioBody || !paperPortfolioInput || !paperPortfolioChipsEl) return;

  paperPortfolioToggle.addEventListener("click", () => {
    paperPortfolioEnabled = !paperPortfolioEnabled;
    if (paperPortfolioEnabled) {
      paperPortfolioToggle.classList.add("active");
      paperPortfolioBody.classList.add("open");
      paperPortfolioInput.focus();
    } else {
      paperPortfolioToggle.classList.remove("active");
      paperPortfolioBody.classList.remove("open");
    }
  });

  function addTickerFromInput() {
    const raw = paperPortfolioInput.value;
    const ticker = normalizeTicker(raw);
    if (!ticker) return;
    if (!paperPortfolioTickers.includes(ticker)) {
      paperPortfolioTickers.push(ticker);
      renderPaperPortfolioChips();
    }
    paperPortfolioInput.value = "";
  }

  if (paperPortfolioAddBtn) {
    paperPortfolioAddBtn.addEventListener("click", addTickerFromInput);
  }

  paperPortfolioInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addTickerFromInput();
    }
  });

  paperPortfolioChipsEl.addEventListener("click", (e) => {
    const removeBtn = e.target.closest(".paper-portfolio-chip-remove");
    if (!removeBtn) return;
    const chip = removeBtn.closest(".paper-portfolio-chip");
    if (!chip) return;
    const ticker = chip.getAttribute("data-ticker");
    paperPortfolioTickers = paperPortfolioTickers.filter(t => t !== ticker);
    renderPaperPortfolioChips();
  });

  renderPaperPortfolioChips();
}

async function triggerWhatChangedForSession(sessionId) {
  const session = sessions.find(s => s.id === sessionId);
  if (!session) return;

  activeSessionId = sessionId;
  saveSessions();
  renderSessionList();
  renderMessagesForSession(session);

  if (!session.messages || !session.messages.length) {
    alert("אין עדיין תוכן בשיחה הזו לעדכן.");
    return;
  }

  const userLabel = "עדכן את הניתוח הזה לפי מה שקרה מאז התשובה הקודמת.";
  appendMessage(userLabel, "user");

  interactionCount++;
  updateHighlightsHint(false);

  const historyText = session.messages
    .map(m => (m.role === "user" ? "USER" : "ASSISTANT") + ":\n" + m.text)
    .join("\n\n");

  const metaParts = [];
  if (currentWorkMode) metaParts.push(`WORK_MODE=${currentWorkMode}`);
  if (assetTypeSelect && assetTypeSelect.value) metaParts.push(`ASSET_TYPE=${assetTypeSelect.value}`);
  if (paperPortfolioEnabled && paperPortfolioTickers.length > 0) {
    metaParts.push(`PAPER_PORTFOLIO=${paperPortfolioTickers.join(",")}`);
  }
  metaParts.push("WHAT_CHANGED=1");

  const metaPrefix = metaParts.length ? "[" + metaParts.join("; ") + "] " : "";

  const queryForApi =
    metaPrefix +
    "WHAT_CHANGED_SINCE_LAST_ANSWER:\n\n" +
    "CONTEXT (FULL_CONVERSATION_HISTORY):\n" +
    historyText;

  if (sendBtn) sendBtn.disabled = true;
  const thinking = appendThinking();

  try {
    const ans = await callApi(queryForApi);
    thinking.remove();
    const safeAnswer = ans || "לא התקבלה תשובה מהשרת.";
    appendMessage(safeAnswer, "assistant");
  } catch (err) {
    thinking.remove();
    appendMessage("שגיאה בתקשורת עם השרת: " + (err.message || "שגיאה לא ידועה."), "assistant");
  } finally {
    if (sendBtn) sendBtn.disabled = false;
  }
}

// Analytics helper
function trackEvent(eventName, context = {}) {
  // Send analytics event to server
  const session = getActiveSession();
  const sessionId = session?.id || (typeof currentSessionId !== 'undefined' ? currentSessionId : null);
  const enrichedContext = {
    ...context,
    sessionId: sessionId,
    timestamp: new Date().toISOString(),
    url: window.location.href,
    userAgent: navigator.userAgent
  };
  
  fetch('/analytics/event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      eventName,
      context: enrichedContext,
      source: 'web'
    })
  }).catch(err => {
    console.warn('Analytics tracking failed:', err);
  });
}

// User Context & Personalization
let userContext = null;

async function loadUserContext() {
  // User context disabled - will be implemented in Phase 3
}

function showSmartSuggestions(context) {
  // Create suggestion container if it doesn't exist
  let container = document.getElementById('smartSuggestions');
  if (!container) {
    container = document.createElement('div');
    container.id = 'smartSuggestions';
    container.style.cssText = `
      margin: 16px 0;
      padding: 12px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    `;
    
    const chatInput = document.getElementById('userQuestion');
    if (chatInput && chatInput.parentElement) {
      chatInput.parentElement.insertBefore(container, chatInput);
    }
  }
  
  const filtered = context.recurring_topics.filter(t => t.frequency >= 2);
  if (filtered.length === 0) {
    container.style.display = 'none';
    return;
  }
  
  container.style.display = 'block';
  container.innerHTML = `
    <div style="color: white; font-size: 0.9rem; margin-bottom: 8px; font-weight: 600;">
      💡 שאלות שחזרת אליהן (${context.total_interactions} שיחות בסך הכל)
    </div>
    <div style="display: flex; flex-wrap: wrap; gap: 6px;">
      ${filtered.slice(0, 3).map(topic => `
        <button 
          onclick="document.getElementById('userQuestion').value = '${topic.query.replace(/'/g, "\\'")}';
                   this.style.background = '#10b981';
                   setTimeout(() => this.style.background = 'rgba(255,255,255,0.2)', 300);"
          style="
            background: rgba(255,255,255,0.2);
            border: 1px solid rgba(255,255,255,0.4);
            color: white;
            border-radius: 16px;
            padding: 6px 12px;
            cursor: pointer;
            font-size: 0.85rem;
            transition: all 0.2s;
            backdrop-filter: blur(10px);
          "
          onmouseover="this.style.background = 'rgba(255,255,255,0.3)';"
          onmouseout="this.style.background = 'rgba(255,255,255,0.2)';"
        >
          ${topic.query} (${topic.frequency}×)
        </button>
      `).join('')}
    </div>
  `;
}

// Enrich query with user context before sending to AI
function getContextEnrichedPrompt(userQuery) {
  if (!userContext) return userQuery;
  
  // Build context prefix for AI
  let contextPrefix = '';
  
  // Add user segment info
  if (userContext.segment === 'Power User') {
    contextPrefix = '[USER_CONTEXT: Power User עם ' + userContext.total_interactions + ' אינטראקציות. דלג על הסברים בסיסיים, עומק טכני מתקדם מתאים] ';
  } else if (userContext.segment === 'Regular') {
    contextPrefix = '[USER_CONTEXT: משתמש קבוע עם ' + userContext.total_interactions + ' אינטראקציות. איזון בין עומק למובנות] ';
  } else if (userContext.segment === 'One-Time' || userContext.segment === 'Casual') {
    contextPrefix = '[USER_CONTEXT: משתמש חדש/מזדמן. הסבר יסודות, השתמש בדוגמאות] ';
  }
  
  // Check if user asked about same topic before
  const prevQueries = userContext.previous_queries || [];
  const keywords = userQuery.split(' ').filter(w => w.length > 3);
  const relatedPrev = prevQueries.filter(pq => 
    keywords.some(word => pq.query.toLowerCase().includes(word.toLowerCase()))
  );
  
  if (relatedPrev.length > 0) {
    contextPrefix += `[שאל בעבר ${relatedPrev.length} פעמים על נושא דומה, אפשר להתייחס לשאלות קודמות] `;
  }
  
  return contextPrefix + userQuery;
}

window.addEventListener("DOMContentLoaded", () => {
  setViewportHeight();

  // Track page view
  trackEvent('page_view', { page: window.location.pathname });
  
  // NOTE: Auto context loading disabled - prevents limiting AI responses
  // loadUserContext();

  // המנורה הוסרה לחלוטין מהקוד
  
  loadSessions();
  renderSessionList();
  renderMessagesForSession(getActiveSession(), { scroll: false });

  renderPromptExamples();
  setupWorkModes();
  setupPaperPortfolioControls();
  setupModeToggle();
  
  // הסתרה/הצגה של ההדר בגלילה
  let lastScrollTop = 0;
  let isScrolling = false;
  const topBar = document.querySelector('.top-bar');
  const appShell = document.querySelector('.app-shell');
  const messagesDiv = document.getElementById('messages');
  
  if (messagesDiv && topBar && appShell) {
    messagesDiv.addEventListener('scroll', () => {
      if (isScrolling) return; // מונע ריצוד
      
      const scrollTop = messagesDiv.scrollTop;
      const scrollDiff = scrollTop - lastScrollTop;
      
      // רק אם יש גלילה משמעותית של 30px לפחות
      if (Math.abs(scrollDiff) > 30) {
        isScrolling = true;
        
        if (scrollDiff > 0 && scrollTop > 100) {
          // גלילה למטה - הסתרת ההדר
          topBar.style.transform = 'translateY(-100%)';
          appShell.style.paddingTop = '20px';
        } else if (scrollDiff < 0) {
          // גלילה למעלה - הצגת ההדר
          topBar.style.transform = 'translateY(0)';
          appShell.style.paddingTop = '84px';
        }
        
        lastScrollTop = scrollTop;
        
        // מאפשר שינוי הבא אחרי 150ms
        setTimeout(() => {
          isScrolling = false;
        }, 150);
      }
    });
  }
  
  // אקורדיון של דוגמאות
  const examplesToggle = document.getElementById('examples-toggle');
  const examplesContainer = document.getElementById('promptExamplesContainer');
  const examplesIcon = document.getElementById('examples-toggle-icon');
  
  if (examplesToggle && examplesContainer) {
    examplesToggle.addEventListener('click', () => {
      const isOpen = examplesContainer.classList.contains('open');
      if (isOpen) {
        examplesContainer.classList.remove('open');
        examplesToggle.classList.remove('open');
        if (examplesIcon) examplesIcon.textContent = '▼';
      } else {
        examplesContainer.classList.add('open');
        examplesToggle.classList.add('open');
        if (examplesIcon) examplesIcon.textContent = '▲';
        
        // גלילה חלקה למטה לאזור הדוגמאות
        setTimeout(() => {
          examplesContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);
      }
    });
  }
  
  // הגדרת מצבי Quick/Deep - לוגיקה מאוחדת
  const modeBtns = document.querySelectorAll('.mode-btn');
  modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      modeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const mode = btn.dataset.mode;
      currentMode = mode === 'deep' ? 'deep' : 'normal';
      console.log('Mode changed to:', currentMode);
    });
  });

  renderHighlights();
  updateHighlightsHint(true);
  
  // יצירת כפתור כוכבית ב-Header
  createHeaderHighlightsDropdown();
  
  // הוספת קישורים ללוגו
  setupLogoLinks();

  if (messages) {
    messages.addEventListener("scroll", updateScrollShadows);
    updateScrollShadows();
  }

  if (highlightsFilterLevelEl) {
    highlightsFilterLevelEl.addEventListener("change", () => {
      highlightFilterLevel = highlightsFilterLevelEl.value || "all";
      renderHighlights();
    });
  }

  if (highlightsFilterSourceEl) {
    highlightsFilterSourceEl.addEventListener("change", () => {
      highlightFilterSource = highlightsFilterSourceEl.value || "all";
      renderHighlights();
    });
  }
  
  // כפתור תובנות מסווגות בתפריט הצדדי
  const toggleInsightsMobile = document.getElementById('toggle-insights-mobile');
  const sidePanelForInsights = document.getElementById('side-panel');
  if (toggleInsightsMobile) {
    toggleInsightsMobile.addEventListener('click', () => {
      // סוגר את התפריט
      if (sidePanelForInsights) {
        sidePanelForInsights.classList.remove('open');
      }
      // מחפש את כפתור הכוכבית בהדר ולוחץ עליו
      setTimeout(() => {
        const starButton = document.querySelector('.header-star-btn');
        if (starButton) {
          starButton.click();
        }
      }, 100);
    });
  }
});

if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const raw = textarea ? textarea.value.trim() : "";
    if (!raw) return;

    appendMessage(raw, "user");

    interactionCount++;
    updateHighlightsHint(false);

    const metaParts = [];
    if (currentWorkMode) {
      metaParts.push(`WORK_MODE=${currentWorkMode}`);
    }
    if (assetTypeSelect && assetTypeSelect.value) {
      metaParts.push(`ASSET_TYPE=${assetTypeSelect.value}`);
    }
    if (paperPortfolioEnabled && paperPortfolioTickers.length > 0) {
      metaParts.push(`PAPER_PORTFOLIO=${paperPortfolioTickers.join(",")}`);
    }

    const modeMarker = currentMode === "deep" ? "DEEP_DIVE" : (currentMode === "quick" ? "QUICK" : "NORMAL");
    metaParts.push(`MODE=${modeMarker}`);

    const metaPrefix = metaParts.length ? "[" + metaParts.join("; ") + "] " : "";

    const queryForApi = metaPrefix + raw;

    if (textarea) {
      textarea.value = "";
      autoResizeTextarea(textarea);
      textarea.blur(); // סגירת המקלדת במובייל
    }

    // יצירת AbortController חדש
    currentAbortController = new AbortController();
    
    if (sendBtn) {
      sendBtn.disabled = false;
      sendBtn.innerHTML = "×"; // סימן X לביטול
      sendBtn.title = "ביטול שליחה";
    }
    
    const thinking = appendThinking();

    try {
      const ans = await callApi(queryForApi, currentAbortController);
      thinking.remove();

      const safeAnswer = ans || "לא התקבלה תשובה מהשרת.";
      appendMessage(safeAnswer, "assistant");
    } catch (err) {
      thinking.remove();
      if (err.name === 'AbortError') {
        appendMessage("השאילתה בוטלה.", "assistant");
      } else {
        appendMessage("שגיאה בתקשורת עם השרת: " + (err.message || "שגיאה לא ידועה."), "assistant");
      }
    } finally {
      currentAbortController = null;
      if (sendBtn) {
        sendBtn.disabled = false;
        sendBtn.innerHTML = "➤"; // חזרה לחץ שליחה
        sendBtn.title = "שלח";
      }
    }
  });
}

// טיפול בלחיצה על כפתור השליחה לביטול
if (sendBtn) {
  sendBtn.addEventListener("click", (e) => {
    if (currentAbortController && sendBtn.innerHTML === "×") {
      e.preventDefault();
      currentAbortController.abort();
    }
  });
}

// הלוגיקה של המנורה הוסרה

const insightsPanel = document.getElementById('insights-panel');
const insightsTrigger = document.getElementById('toggle-insights');
const insightsTabs = document.querySelectorAll('.insight-tab');

if (insightsPanel && insightsTrigger) {
  document.addEventListener('click', (e) => {
    if (insightsPanel && !insightsPanel.classList.contains('collapsed')) {
      if (!insightsPanel.contains(e.target) && !insightsTrigger.contains(e.target)) {
        insightsPanel.classList.add('collapsed');
      }
    }
  });
}

if (insightsTabs && insightsTabs.length > 0) {
  insightsTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      insightsTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeInsightsCategory = tab.dataset.category;
      renderInsights();
    });
  });
}

function classifyMessage(text) {
  const lower = text.toLowerCase();
  
  if (lower.match(/(מניה|טיקר|מחיר|שער|נייר|ת"א-|tase:|₪\s*\d+|\$\s*\d+)/)) {
    return 'stocks';
  }
  
  if (lower.match(/(ממליץ|המלצ|קניה|מכירה|עליה|ירידה|פוטנציאל|אטרקטיבי|מעניין|הזדמנות)/)) {
    return 'recommendations';
  }
  
  if (lower.match(/(סיכון|חוב|הפסד|נזילות|קושי|אזהר|זהיר|שלילי|ירידה|נפילה)/)) {
    return 'risks';
  }
  
  if (lower.match(/(\d+%|\d+\.\d+|רווח|הכנס|רווחיות|מרווח|ebitda|p\/e|מכפיל)/)) {
    return 'data';
  }
  
  return 'neutral';
}

function addInsight(text, category, role = 'assistant') {
  const insight = {
    id: Date.now() + Math.random(),
    text: text.substring(0, 200) + (text.length > 200 ? '...' : ''),
    category: category,
    role: role,
    timestamp: new Date().toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })
  };
  
  insightsData.unshift(insight);
  if (insightsData.length > 50) {
    insightsData = insightsData.slice(0, 50);
  }
  
  renderInsights();
}

function renderInsights() {
  const insightsContent = document.getElementById('insights-content');
  if (!insightsContent) return;
  if (!insightsContent) return;
  
  const filtered = activeInsightsCategory === 'all' 
    ? insightsData 
    : insightsData.filter(i => i.category === activeInsightsCategory);
  
  if (filtered.length === 0) {
    insightsContent.innerHTML = '<div class="insights-empty">אין הודעות בקטגוריה זו.</div>';
    return;
  }
  
  insightsContent.innerHTML = filtered.map(insight => `
    <div class="insight-card ${insight.category}" data-id="${insight.id}">
      <div class="insight-card-header">
        <span class="insight-category ${insight.category}">${getCategoryLabel(insight.category)}</span>
        <span class="insight-time">${insight.timestamp}</span>
      </div>
      <p class="insight-text">${insight.text}</p>
      <div class="insight-actions">
        <button class="insight-action-btn" onclick="scrollToInsight('${insight.id}')">קפוץ להודעה</button>
        <button class="insight-action-btn" onclick="copyInsight('${insight.id}')">העתק</button>
      </div>
    </div>
  `).join('');
}

function getCategoryLabel(category) {
  const labels = {
    'stocks': 'מניה',
    'recommendations': 'המלצה',
    'risks': 'סיכון',
    'data': 'נתונים',
    'neutral': 'כללי'
  };
  return labels[category] || 'כללי';
}

function scrollToInsight(id) {
  console.log('Scroll to insight:', id);
}

function copyInsight(id) {
  const insight = insightsData.find(i => i.id == id);
  if (insight) {
    navigator.clipboard.writeText(insight.text).then(() => {
      alert('הועתק ללוח');
    });
  }
}

const originalAppendMessage = window.appendMessage;
window.appendMessage = function(text, role, scroll = true, persist = true) {
  if (originalAppendMessage) {
    originalAppendMessage(text, role, scroll, persist);
  }
  
  if (role === 'assistant' && text.length > 20) {
    const category = classifyMessage(text);
    addInsight(text, category, role);
  }
};
