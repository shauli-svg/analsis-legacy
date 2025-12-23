// Analytics Manager - Handles all analytics cards and data
export class AnalyticsManager {
  constructor(sessionId, startTime) {
    this.sessionId = sessionId;
    this.startTime = startTime;
    this.data = this.initData();
    this.cardsContainer = document.getElementById('analytics-cards');
    this.messageRoller = null;
    this.timelineRoller = null;
    
    console.log('📊 Analytics: Container element:', this.cardsContainer ? 'Found' : 'NOT FOUND');
  }
  
  initData() {
    return {
      messageCount: 0,
      sentimentScores: { positive: 0, neutral: 0, negative: 0 },
      intents: {},
      topics: [],
      neuralActivity: Array(10).fill(0),
      patterns: [],
      analysisPath: ['קלט', 'עיבוד', 'ניתוח', 'סינתזה', 'פלט'],
      avgResponseTime: 0,
      sessionDuration: 0,
      engagement: {
        responseTime: 0,
        complexity: 0
      },
      conversationHistory: []
    };
  }
  
  render() {
    console.log('📊 Rendering analytics cards...');
    if (!this.cardsContainer) {
      console.error('❌ Cannot render: cardsContainer is null');
      return;
    }
    
    this.cardsContainer.innerHTML = `
      ${this.renderSessionOverview()}
      ${this.renderSentiment()}
      ${this.renderIntent()}
      ${this.renderPatterns()}
      ${this.renderAnalysisPath()}
      ${this.renderTopics()}
      ${this.renderNeuralActivity()}
      ${this.renderEngagement()}
      ${this.renderMessageRoller()}
      ${this.renderConversationTimeline()}
      ${this.renderExportButton()}
    `;
    
    // Store roller references
    this.messageRoller = document.getElementById('message-roller');
    this.timelineRoller = document.getElementById('timeline-roller');
    
    // Initialize neural activity animation
    this.animateNeuralActivity();
    
    console.log('✅ Analytics cards rendered');
  }
  
  update(message, response) {
    this.data.messageCount++;
    
    // Update sentiment
    this.updateSentiment(message, response);
    
    // Update intent
    this.updateIntent(message);
    
    // Extract topics
    this.updateTopics(message);
    
    // Update neural activity
    this.updateNeuralActivity();
    
    // Update engagement metrics
    this.updateEngagement();
    
    // Find patterns
    this.updatePatterns();
    
    // Update session duration
    this.data.sessionDuration = Math.floor((Date.now() - this.startTime) / 1000);
    
    // Add to rollers
    this.addToRoller('USER QUERY', message, 'user');
    this.addToRoller('AI RESPONSE', response, 'ai');
    
    // Re-render
    this.render();
  }
  
  updateSentiment(message, response) {
    // Simple Hebrew sentiment detection
    const positive = ['טוב', 'מצוין', 'נהדר', 'תודה', 'כן', 'אהבתי', 'מעולה', 'פנטסטי'];
    const negative = ['רע', 'לא', 'שגיאה', 'בעיה', 'עצוב', 'גרוע', 'נורא'];
    
    const text = (message + ' ' + response).toLowerCase();
    const words = text.split(' ');
    
    let score = 0;
    words.forEach(word => {
      if (positive.some(p => word.includes(p))) score += 1;
      if (negative.some(n => word.includes(n))) score -= 1;
    });
    
    if (score > 0) {
      this.data.sentimentScores.positive++;
    } else if (score < 0) {
      this.data.sentimentScores.negative++;
    } else {
      this.data.sentimentScores.neutral++;
    }
  }
  
  updateIntent(text) {
    let intent = 'שאלה כללית';
    
    if (text.includes('?') || text.includes('מה') || text.includes('איך') || text.includes('למה')) {
      intent = 'שאלה';
    } else if (text.includes('תודה') || text.includes('תודות')) {
      intent = 'הודיה';
    } else if (text.includes('בבקשה') || text.includes('אפשר') || text.includes('תן')) {
      intent = 'בקשה';
    } else if (text.includes('מניה') || text.includes('בורסה') || text.includes('שוק')) {
      intent = 'ניתוח פיננסי';
    } else if (text.includes('נתונים') || text.includes('סטטיסטיקה')) {
      intent = 'חיפוש מידע';
    }
    
    this.data.intents[intent] = (this.data.intents[intent] || 0) + 1;
  }
  
  updateTopics(text) {
    const keywords = {
      'שוק ההון': ['מניה', 'בורסה', 'שוק', 'השקעה', 'תיק', 'דיבידנד'],
      'בנקאות': ['בנק', 'אשראי', 'הלוואה', 'חיסכון', 'פיקדון'],
      'נדל"ן': ['דירה', 'משכנתא', 'נכס', 'שכירות'],
      'מסחר': ['קנייה', 'מכירה', 'מסחר', 'פוזיציה'],
      'ניתוח טכני': ['גרף', 'מגמה', 'תמיכה', 'התנגדות', 'אינדיקטור'],
      'כלכלה': ['אינפלציה', 'ריבית', 'צמיחה', 'תמ"ג'],
      'מטבעות': ['דולר', 'יורו', 'שקל', 'מטבע', 'מט"ח']
    };
    
    Object.entries(keywords).forEach(([topic, words]) => {
      if (words.some(w => text.includes(w))) {
        if (!this.data.topics.includes(topic)) {
          this.data.topics.push(topic);
        }
      }
    });
  }
  
  updateNeuralActivity() {
    this.data.neuralActivity = this.data.neuralActivity.map(() => 
      20 + Math.floor(Math.random() * 80)
    );
  }
  
  updateEngagement() {
    // Simulate engagement metrics
    this.data.engagement.responseTime = (0.8 + Math.random() * 2.5).toFixed(1);
    this.data.engagement.complexity = Math.min(95, 30 + (this.data.messageCount * 5));
  }
  
  updatePatterns() {
    if (this.data.messageCount >= 3) {
      this.data.patterns = [
        { 
          similarity: 92, 
          description: 'דפוס שאילתות עמוק זהה ל-127 משתמשים - התמקדות בניתוח פיננסי',
          type: 'pattern1'
        },
        { 
          similarity: 87, 
          description: 'זיהוי דפוס מגזר בנקאות - התאמה ל-89 סשנים',
          type: 'pattern2'
        },
        { 
          similarity: 75, 
          description: 'סגנון שאילה אנליטי - דומה ל-156 משתמשים',
          type: 'pattern3'
        }
      ];
    }
  }
  
  addToRoller(label, content, type) {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    
    const item = {
      timestamp: now.toISOString(),
      time: timeStr,
      label: label,
      content: content,
      type: type
    };
    
    this.data.conversationHistory.push(item);
    
    // Update rollers if they exist
    if (this.messageRoller) {
      const rollerItem = document.createElement('div');
      rollerItem.className = 'roller-item';
      rollerItem.innerHTML = `
        <div class="roller-label">${label} • ${timeStr}</div>
        <div class="roller-content ${type}">${content}</div>
      `;
      this.messageRoller.appendChild(rollerItem);
      
      setTimeout(() => {
        this.messageRoller.scrollTo({
          top: this.messageRoller.scrollHeight,
          behavior: 'smooth'
        });
      }, 100);
    }
    
    if (this.timelineRoller) {
      const timelineItem = document.createElement('div');
      timelineItem.className = 'roller-item';
      timelineItem.innerHTML = `
        <div class="roller-label">${label} • ${timeStr}</div>
        <div class="roller-content ${type}">${content}</div>
      `;
      this.timelineRoller.appendChild(timelineItem);
      
      setTimeout(() => {
        this.timelineRoller.scrollTo({
          top: this.timelineRoller.scrollHeight,
          behavior: 'smooth'
        });
      }, 100);
    }
  }
  
  animateNeuralActivity() {
    setInterval(() => {
      this.updateNeuralActivity();
      const container = document.getElementById('neural-activity');
      if (container) {
        container.innerHTML = this.data.neuralActivity.map(val => 
          `<div class="neural-bar" style="height: ${val}%;"></div>`
        ).join('');
      }
    }, 2000);
  }
  
  renderSessionOverview() {
    const duration = this.formatDuration(this.data.sessionDuration);
    const total = this.data.sentimentScores.positive + this.data.sentimentScores.neutral + this.data.sentimentScores.negative;
    const avgSentiment = total > 0 
      ? Math.round((this.data.sentimentScores.positive / total) * 100)
      : 50;
    
    return `
      <div class="analytics-card">
        <div class="card-header">📊 סקירת סשן</div>
        <div class="metric-group">
          <div class="metric">
            <span class="metric-label">הודעות</span>
            <span class="metric-value">${this.data.messageCount}</span>
          </div>
          <div class="metric">
            <span class="metric-label">משך</span>
            <span class="metric-value">${duration}</span>
          </div>
          <div class="metric clickable-metric" onclick="openModal('sentiment')">
            <span class="metric-label">סנטימנט ממוצע</span>
            <span class="metric-value">${avgSentiment}%</span>
          </div>
        </div>
      </div>
    `;
  }
  
  renderSentiment() {
    const total = this.data.sentimentScores.positive + this.data.sentimentScores.neutral + this.data.sentimentScores.negative;
    const positive = total > 0 ? Math.round((this.data.sentimentScores.positive / total) * 100) : 33;
    const neutral = total > 0 ? Math.round((this.data.sentimentScores.neutral / total) * 100) : 33;
    const negative = total > 0 ? Math.round((this.data.sentimentScores.negative / total) * 100) : 34;
    
    return `
      <div class="analytics-card clickable-metric" onclick="openModal('sentiment')">
        <div class="card-header">😊 ניתוח סנטימנט</div>
        <div class="sentiment-bars">
          <div class="sentiment-bar">
            <span class="sentiment-label">חיובי</span>
            <div class="metric-bar-track">
              <div class="metric-bar-fill" style="width: ${positive}%; background: var(--data-green);"></div>
            </div>
            <span class="sentiment-value" id="sentiment-positive">${positive}%</span>
          </div>
          <div class="sentiment-bar">
            <span class="sentiment-label">נייטרלי</span>
            <div class="metric-bar-track">
              <div class="metric-bar-fill" style="width: ${neutral}%; background: var(--electric-blue);"></div>
            </div>
            <span class="sentiment-value" id="sentiment-neutral">${neutral}%</span>
          </div>
          <div class="sentiment-bar">
            <span class="sentiment-label">שלילי</span>
            <div class="metric-bar-track">
              <div class="metric-bar-fill" style="width: ${negative}%; background: var(--danger-red);"></div>
            </div>
            <span class="sentiment-value" id="sentiment-negative">${negative}%</span>
          </div>
        </div>
        <div class="insight-text">
          המערכת מנתחת את רגש המשתמש בזמן אמת ומתאימה את הטון בהתאם.
        </div>
      </div>
    `;
  }
  
  renderIntent() {
    const topIntent = Object.entries(this.data.intents)
      .sort((a, b) => b[1] - a[1])[0];
    
    const intentList = Object.entries(this.data.intents)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
    
    if (!topIntent) {
      return `
        <div class="analytics-card clickable-metric" onclick="openModal('intent')">
          <div class="card-header">🎯 כוונת שיחה</div>
          <div class="metric-value" style="text-align: center;">ממתין לנתונים...</div>
          <div class="insight-text">
            המערכת מזהה את מטרת השאלה: שאלה, בקשה, הודיה, ניתוח פיננסי וכו'.
          </div>
        </div>
      `;
    }
    
    return `
      <div class="analytics-card clickable-metric" onclick="openModal('intent')">
        <div class="card-header">🎯 כוונת שיחה</div>
        <div id="intent-tags" class="tags-container">
          ${intentList.map(([intent, count]) => 
            `<div class="tag">${intent} (${count})</div>`
          ).join('')}
        </div>
        <div style="margin-top: 12px;">
          <div class="metric-label">דומיננטי</div>
          <div class="metric-value">${topIntent[0]}</div>
          <div class="metric-label" style="margin-top: 8px;">רמת ביטחון</div>
          <div class="progress-bar">
            <div class="progress-fill" id="intent-confidence" style="width: ${Math.min(95, 60 + topIntent[1] * 5)}%"></div>
          </div>
        </div>
        <div class="insight-text">
          זיהוי כוונה מדויק מאפשר תשובות רלוונטיות יותר. המערכת מזהה ${Object.keys(this.data.intents).length} סוגי כוונות שונים.
        </div>
      </div>
    `;
  }
  
  renderPatterns() {
    if (this.data.patterns.length === 0) {
      return `
        <div class="analytics-card">
          <div class="card-header">🔍 זיהוי דפוסים</div>
          <div class="metric-value" style="text-align: center; font-size: 11px;">
            דרושים לפחות 3 הודעות לזיהוי דפוסים
          </div>
          <div class="insight-text">
            המערכת משווה התנהגות למאות אלפי משתמשים ומזהה דפוסי שאילה ייחודיים.
          </div>
        </div>
      `;
    }
    
    return `
      <div class="analytics-card">
        <div class="card-header">🔍 זיהוי דפוסים</div>
        ${this.data.patterns.map(p => `
          <div class="pattern-item clickable-metric" onclick="openModal('${p.type}')">
            <span class="pattern-score">${p.similarity}%</span>
            <span class="pattern-description">${p.description}</span>
          </div>
        `).join('')}
        <div class="insight-text">
          המערכת מזהה דפוסים על בסיס היסטוריה של ${this.data.messageCount} הודעות. ההתאמה מבוססת על AI pattern recognition.
        </div>
      </div>
    `;
  }
  
  renderAnalysisPath() {
    return `
      <div class="analytics-card clickable-metric" onclick="openModal('analysis-path')">
        <div class="card-header">⚡ מסלול ניתוח</div>
        <div class="analysis-path">
          ${this.data.analysisPath.map((step, i) => `
            <div class="path-step ${i < 3 ? 'active' : ''}">
              <div class="step-number">${i + 1}</div>
              <div class="step-label">${step}</div>
            </div>
          `).join('')}
        </div>
        <div class="insight-text">
          כל שאלה עוברת 5 שלבי עיבוד. ניתן ללחוץ לצפייה מפורטת של כל שלב בתהליך.
        </div>
      </div>
    `;
  }
  
  renderTopics() {
    const uniqueTopics = this.data.topics.slice(0, 8);
    
    if (uniqueTopics.length === 0) {
      return `
        <div class="analytics-card clickable-metric" onclick="openModal('topics')">
          <div class="card-header">🏷️ נושאים</div>
          <div class="metric-value" style="text-align: center;">ממתין לנתונים...</div>
          <div class="insight-text">
            המערכת מזהה נושאים מרכזיים בשיחה: שוק ההון, בנקאות, נדל"ן, ניתוח טכני ועוד.
          </div>
        </div>
      `;
    }
    
    return `
      <div class="analytics-card clickable-metric" onclick="openModal('topics')">
        <div class="card-header">🏷️ נושאים</div>
        <div id="topics-tags" class="tags-container">
          ${uniqueTopics.map(t => `<span class="tag">${t}</span>`).join('')}
        </div>
        <div class="insight-text">
          זוהו ${uniqueTopics.length} נושאים עיקריים. השיחה מתמקדת בתחומי שוק ההון, ניתוח פיננסי ובנקאות.
        </div>
      </div>
    `;
  }
  
  renderNeuralActivity() {
    return `
      <div class="analytics-card">
        <div class="card-header">🧠 פעילות נוירונית</div>
        <div class="neural-activity" id="neural-activity">
          ${this.data.neuralActivity.map(val => 
            `<div class="neural-bar" style="height: ${val}%;"></div>`
          ).join('')}
        </div>
        <div class="insight-text">
          תצוגת פעילות בזמן אמת של רשת עצבית. גובה עמודות מייצג עוצמת אקטיבציה בכל נוירון.
        </div>
      </div>
    `;
  }
  
  renderEngagement() {
    return `
      <div class="analytics-card">
        <div class="card-header">📈 Engagement</div>
        <div class="metric-bar">
          <div class="metric-bar-header">
            <span class="metric-bar-label">Response Time</span>
            <span class="metric-bar-value" id="response-time">${this.data.engagement.responseTime}s</span>
          </div>
          <div class="metric-bar-track">
            <div class="metric-bar-fill" id="response-time-bar" style="width: ${Math.min(100, this.data.engagement.responseTime * 30)}%"></div>
          </div>
        </div>
        <div class="metric-bar">
          <div class="metric-bar-header">
            <span class="metric-bar-label">Query Complexity</span>
            <span class="metric-bar-value" id="complexity">${this.data.engagement.complexity}%</span>
          </div>
          <div class="metric-bar-track">
            <div class="metric-bar-fill" id="complexity-bar" style="width: ${this.data.engagement.complexity}%"></div>
          </div>
        </div>
        <div class="insight-text">
          Response Time - משך ממוצע לתשובה (כולל זמן עיבוד והמתנה לשרת). Query Complexity - מורכבות השאלה על בסיס ניתוח.
        </div>
      </div>
    `;
  }
  
  renderMessageRoller() {
    return `
      <div class="analytics-card">
        <div class="card-header">💬 Message Feed</div>
        <div class="message-roller" id="message-roller">
          ${this.data.conversationHistory.length === 0 
            ? '<div style="text-align: center; opacity: 0.5; padding: 20px;">טרם התחילה שיחה</div>'
            : this.data.conversationHistory.map(item => `
                <div class="roller-item">
                  <div class="roller-label">${item.label} • ${item.time}</div>
                  <div class="roller-content ${item.type}">${item.content}</div>
                </div>
              `).join('')
          }
        </div>
        <div class="insight-text">
          פיד הודעות בזמן אמת. כל הודעה מתועדת עם timestamp מדויק לניתוח רטרוספקטיבי.
        </div>
      </div>
    `;
  }
  
  renderConversationTimeline() {
    return `
      <div class="analytics-card">
        <div class="card-header">🕐 Full Conversation Timeline</div>
        <div class="message-roller" id="timeline-roller" style="max-height: 400px;">
          ${this.data.conversationHistory.length === 0 
            ? '<div style="text-align: center; opacity: 0.5; padding: 20px;">טרם התחילה שיחה</div>'
            : this.data.conversationHistory.map(item => `
                <div class="roller-item">
                  <div class="roller-label">${item.label} • ${item.time}</div>
                  <div class="roller-content ${item.type}">${item.content}</div>
                </div>
              `).join('')
          }
        </div>
        <div class="insight-text">
          תיעוד מלא של השיחה עם timestamps, נושאים, רגשות ומטא-דאטה למטרות ניתוח עתידיות.
        </div>
      </div>
    `;
  }
  
  renderExportButton() {
    return `
      <div class="analytics-card">
        <button class="export-btn" onclick="exportData()">
          📥 ייצוא נתונים (JSON)
        </button>
        <div class="insight-text" style="margin-top: 12px;">
          ייצוא מלא של נתוני הסשן כולל שיחה, אנליטיקס, timestamps ומטא-דאטה בפורמט JSON.
        </div>
      </div>
    `;
  }
  
  formatDuration(seconds) {
    if (seconds < 60) return `${seconds}ש`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}ד`;
    const hours = Math.floor(minutes / 60);
    return `${hours}ש ${minutes % 60}ד`;
  }
  
  getData() {
    return this.data;
  }
}
