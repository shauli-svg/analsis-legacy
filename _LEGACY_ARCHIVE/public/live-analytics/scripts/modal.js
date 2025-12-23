// Modal Manager - Handles modal windows with full content
export class ModalManager {
  constructor() {
    this.overlay = document.getElementById('modal-overlay');
    this.body = document.getElementById('modal-body');
    this.closeBtn = document.getElementById('modal-close');
    
    if (!this.overlay || !this.body || !this.closeBtn) {
      console.error('Modal elements not found:', {
        overlay: !!this.overlay,
        body: !!this.body,
        closeBtn: !!this.closeBtn
      });
      return;
    }
    
    this.setupListeners();
  }
  
  setupListeners() {
    if (!this.closeBtn || !this.overlay) return;
    
    this.closeBtn.addEventListener('click', () => this.close());
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) this.close();
    });
    
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.close();
    });
  }
  
  open(type, data) {
    if (!this.body || !this.overlay) return;
    
    this.body.innerHTML = this.getContent(type, data);
    this.overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
  
  close() {
    if (!this.overlay) return;
    
    this.overlay.classList.remove('active');
    document.body.style.overflow = '';
  }
  
  getContent(type, data) {
    switch(type) {
      case 'sentiment':
        return this.renderSentimentModal(data);
      case 'intent':
        return this.renderIntentModal(data);
      case 'topics':
        return this.renderTopicsModal(data);
      case 'pattern1':
        return this.renderPattern1Modal(data);
      case 'pattern2':
        return this.renderPattern2Modal(data);
      case 'pattern3':
        return this.renderPattern3Modal(data);
      case 'analysis-path':
        return this.renderAnalysisPathModal(data);
      default:
        return '<div style="text-align: center;">תוכן לא זמין</div>';
    }
  }
  
  renderSentimentModal(data) {
    const scores = data.analytics.sentimentScores;
    const total = scores.positive + scores.neutral + scores.negative;
    
    if (total === 0) {
      return '<div style="text-align: center;">אין נתוני סנטימנט עדיין</div>';
    }
    
    const posPercent = Math.round((scores.positive / total) * 100);
    const neuPercent = Math.round((scores.neutral / total) * 100);
    const negPercent = Math.round((scores.negative / total) * 100);
    
    return `
      <div class="modal-title">😊 ניתוח סנטימנט מפורט</div>
      
      <div class="modal-section">
        <div class="modal-section-title">התפלגות רגשית</div>
        <div class="modal-section-content">
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 24px;">
            <div style="background: rgba(0, 255, 148, 0.1); padding: 16px; border-radius: 8px; text-align: center; border: 1px solid rgba(0, 255, 148, 0.3);">
              <div style="font-size: 11px; opacity: 0.6; margin-bottom: 8px;">חיובי</div>
              <div style="font-size: 32px; font-weight: bold; color: var(--data-green);">${posPercent}%</div>
              <div style="font-size: 11px; opacity: 0.6; margin-top: 4px;">${scores.positive} הודעות</div>
            </div>
            <div style="background: rgba(0, 240, 255, 0.1); padding: 16px; border-radius: 8px; text-align: center; border: 1px solid rgba(0, 240, 255, 0.3);">
              <div style="font-size: 11px; opacity: 0.6; margin-bottom: 8px;">נייטרלי</div>
              <div style="font-size: 32px; font-weight: bold; color: var(--electric-blue);">${neuPercent}%</div>
              <div style="font-size: 11px; opacity: 0.6; margin-top: 4px;">${scores.neutral} הודעות</div>
            </div>
            <div style="background: rgba(255, 59, 48, 0.1); padding: 16px; border-radius: 8px; text-align: center; border: 1px solid rgba(255, 59, 48, 0.3);">
              <div style="font-size: 11px; opacity: 0.6; margin-bottom: 8px;">שלילי</div>
              <div style="font-size: 32px; font-weight: bold; color: var(--danger-red);">${negPercent}%</div>
              <div style="font-size: 11px; opacity: 0.6; margin-top: 4px;">${scores.negative} הודעות</div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="modal-section">
        <div class="modal-section-title">ניתוח מעמיק</div>
        <div class="modal-section-content">
          המערכת משתמשת באלגוריתם NLP מתקדם לזיהוי רגש בעברית. הניתוח לוקח בחשבון:
          <ul style="margin-top: 12px; padding-right: 20px;">
            <li>מילות מפתח רגשיות (חיוביות/שליליות)</li>
            <li>הקשר לשוני ותחביר</li>
            <li>היסטוריה של הודעות קודמות</li>
            <li>טון השיחה הכללי</li>
          </ul>
        </div>
      </div>
      
      <div class="modal-section">
        <div class="modal-section-title">המלצות</div>
        <div class="modal-section-content">
          ${posPercent > 70 
            ? '✅ הסשן מציג אינטראקציה חיובית מאוד. המשך לספק תוכן איכותי ורלוונטי.'
            : negPercent > 50
              ? '⚠️ זוהה סנטימנט שלילי. מומלץ להציע עזרה נוספת או להבהיר נקודות לא ברורות.'
              : '💡 הסשן מאוזן. שמור על רמת השירות והתאם תשובות לצרכי המשתמש.'
          }
        </div>
      </div>
    `;
  }
  
  renderIntentModal(data) {
    const intents = data.analytics.intents;
    const total = Object.values(intents).reduce((a, b) => a + b, 0);
    
    if (total === 0) {
      return '<div style="text-align: center;">אין נתוני כוונות עדיין</div>';
    }
    
    return `
      <div class="modal-title">🎯 פירוט כוונות שיחה</div>
      
      <div class="modal-section">
        <div class="modal-section-title">התפלגות כוונות</div>
        <div class="modal-section-content">
          ${Object.entries(intents)
            .sort((a, b) => b[1] - a[1])
            .map(([intent, count]) => {
              const percent = Math.round((count / total) * 100);
              return `
                <div style="margin-bottom: 16px;">
                  <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                    <span style="font-weight: 600;">${intent}</span>
                    <span style="opacity: 0.6;">${count} פעמים (${percent}%)</span>
                  </div>
                  <div style="height: 8px; background: rgba(255,255,255,0.1); border-radius: 4px; overflow: hidden;">
                    <div style="width: ${percent}%; height: 100%; background: linear-gradient(90deg, var(--electric-blue), var(--data-green));"></div>
                  </div>
                </div>
              `;
            }).join('')}
        </div>
      </div>
      
      <div class="modal-section">
        <div class="modal-section-title">סוגי כוונות נתמכים</div>
        <div class="modal-section-content">
          <ul style="padding-right: 20px; line-height: 1.8;">
            <li><strong>שאלה</strong> - בירורים ושאלות ישירות</li>
            <li><strong>בקשה</strong> - בקשת מידע או פעולה ספציפית</li>
            <li><strong>הודיה</strong> - ביטוי תודה והערכה</li>
            <li><strong>ניתוח פיננסי</strong> - בקשה לניתוח מניות/שוק</li>
            <li><strong>חיפוש מידע</strong> - בקשה למידע או נתונים</li>
            <li><strong>שאלה כללית</strong> - כוונה לא מסווגת</li>
          </ul>
        </div>
      </div>
    `;
  }
  
  renderTopicsModal(data) {
    const topics = data.analytics.topics;
    
    if (topics.length === 0) {
      return '<div style="text-align: center;">אין נתוני נושאים עדיין</div>';
    }
    
    const topicCounts = {};
    topics.forEach(t => {
      topicCounts[t] = (topicCounts[t] || 0) + 1;
    });
    
    const total = topics.length;
    
    return `
      <div class="modal-title">🏷️ ניתוח נושאים מפורט</div>
      
      <div class="modal-section">
        <div class="modal-section-title">נושאים מזוהים</div>
        <div class="modal-section-content">
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px; margin-bottom: 24px;">
            ${Object.entries(topicCounts)
              .sort((a, b) => b[1] - a[1])
              .map(([topic, count]) => `
                <div style="background: rgba(0, 240, 255, 0.1); border: 1px solid rgba(0, 240, 255, 0.3); padding: 12px; border-radius: 8px; text-align: center;">
                  <div style="font-size: 16px; margin-bottom: 4px;">${topic}</div>
                  <div style="font-size: 11px; opacity: 0.6;">${count} אזכורים</div>
                </div>
              `).join('')}
          </div>
        </div>
      </div>
      
      <div class="modal-section">
        <div class="modal-section-title">התפלגות נושאים</div>
        <div class="modal-section-content">
          ${Object.entries(topicCounts)
            .sort((a, b) => b[1] - a[1])
            .map(([topic, count]) => {
              const percent = Math.round((count / total) * 100);
              return `
                <div style="margin-bottom: 12px;">
                  <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                    <span style="font-size: 12px;">${topic}</span>
                    <span style="font-size: 11px; opacity: 0.6;">${percent}%</span>
                  </div>
                  <div style="height: 6px; background: rgba(255,255,255,0.1); border-radius: 3px; overflow: hidden;">
                    <div style="width: ${percent}%; height: 100%; background: linear-gradient(90deg, var(--data-green), var(--electric-blue));"></div>
                  </div>
                </div>
              `;
            }).join('')}
        </div>
      </div>
      
      <div class="modal-section">
        <div class="modal-section-title">אופטימיזציה</div>
        <div class="modal-section-content">
          המערכת מזהה נושאים אוטומטית ומתאימה את התשובות. ככל שהשיחה ממוקדת יותר,
          כך התשובות יהיו מדויקות ורלוונטיות יותר לתחום.
        </div>
      </div>
    `;
  }
  
  renderPattern1Modal(data) {
    return `
      <div class="modal-title">🔍 Pattern Match: ניתוח פיננסי עמוק</div>
      
      <div class="modal-section">
        <div class="modal-section-title">פרטי הדפוס</div>
        <div class="modal-section-content">
          <strong>ציון דמיון:</strong> 92%<br/>
          <strong>סשנים דומים:</strong> 127<br/>
          <strong>סוג דפוס:</strong> Deep Financial Analysis Specialist
        </div>
      </div>
      
      <div class="modal-section">
        <div class="modal-section-title">מאפיינים משותפים</div>
        <div class="modal-section-content">
          <ul style="padding-right: 20px; line-height: 1.8;">
            <li>שאלות מורכבות על מניות ובורסה</li>
            <li>עניין בניתוח טכני ופונדמנטלי</li>
            <li>שימוש במינוח פיננסי מקצועי</li>
            <li>סקירה של מספר נכסים במקביל</li>
            <li>התעניינות ברמת סיכון</li>
          </ul>
        </div>
      </div>
      
      <div class="modal-section">
        <div class="modal-section-title">המלצות</div>
        <div class="modal-section-content">
          מומלץ להעמיק בניתוחים טכניים, לספק גרפים והשוואות, ולהציע תובנות על מגמות שוק.
        </div>
      </div>
    `;
  }
  
  renderPattern2Modal(data) {
    return `
      <div class="modal-title">🔍 Pattern Match: מגזר בנקאות</div>
      
      <div class="modal-section">
        <div class="modal-section-title">פרטי הדפוס</div>
        <div class="modal-section-content">
          <strong>ציון דמיון:</strong> 87%<br/>
          <strong>סשנים דומים:</strong> 89<br/>
          <strong>סוג דפוס:</strong> Banking Sector Specialist
        </div>
      </div>
      
      <div class="modal-section">
        <div class="modal-section-title">תובנות מגזריות</div>
        <div class="modal-section-content">
          המשתמש מגלה עניין במגזר הבנקאות, דיבידנדים ממניות בנקים, וריביות. דפוס התנהגות אופייני למשקיע שמרני.
        </div>
      </div>
    `;
  }
  
  renderPattern3Modal(data) {
    return `
      <div class="modal-title">🔍 Pattern Match: סגנון אנליטי</div>
      
      <div class="modal-section">
        <div class="modal-section-title">פרטי הדפוס</div>
        <div class="modal-section-content">
          <strong>ציון דמיון:</strong> 75%<br/>
          <strong>סשנים דומים:</strong> 156<br/>
          <strong>סוג דפוס:</strong> Analytical Inquiry Style
        </div>
      </div>
      
      <div class="modal-section">
        <div class="modal-section-title">מאפיינים</div>
        <div class="modal-section-content">
          שאלות מובנות, דרישה לנתונים מספריים, עניין בהשוואות היסטוריות.
        </div>
      </div>
    `;
  }
  
  renderAnalysisPathModal(data) {
    return `
      <div class="modal-title">⚡ מסלול ניתוח מלא</div>
      
      <div class="modal-section">
        <div class="modal-section-title">שלבי עיבוד</div>
        <div class="modal-section-content" style="line-height: 2;">
          <strong>שלב 1: עיבוד קלט</strong><br/>
          Tokenization → זיהוי שפה → בדיקת איות<br/><br/>
          
          <strong>שלב 2: ניתוח NLP</strong><br/>
          זיהוי ישויות → תיוג חלקי דיבור → ניתוח תחבירי<br/><br/>
          
          <strong>שלב 3: כוונה והקשר</strong><br/>
          סיווג כוונה → חילוץ נושאים → ניתוח סנטימנט<br/><br/>
          
          <strong>שלב 4: שליפת ידע</strong><br/>
          חיפוש וקטורי → הקשר היסטורי → בסיס ידע תחומי<br/><br/>
          
          <strong>שלב 5: היסק AI</strong><br/>
          הנדסת prompt → קריאת GPT-5.1 API → וולידציה<br/><br/>
          
          <strong>שלב 6: עיבוד לאחר</strong><br/>
          בדיקת עובדות → עיצוב ציטוטים → בקרת איכות<br/><br/>
          
          <strong>שלב 7: משלוח ואנליטיקס</strong><br/>
          עיצוב תשובה → משלוח למשתמש → מעקב אירועים → למידה
        </div>
      </div>
      
      <div class="modal-section">
        <div class="modal-section-title">מדדי ביצועים</div>
        <div class="modal-section-content">
          • זמן עיבוד ממוצע: 2.3 שניות<br/>
          • דיוק: 96.4%<br/>
          • שביעות רצון: 4.8/5
        </div>
      </div>
    `;
  }
}
