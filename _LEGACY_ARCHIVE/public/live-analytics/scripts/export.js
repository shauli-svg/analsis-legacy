// Export Manager - Handles data export
export class ExportManager {
  constructor(sessionId, startTime) {
    this.sessionId = sessionId;
    this.startTime = startTime;
  }
  
  export(data) {
    const exportData = {
      session: {
        id: data.sessionId,
        startTime: new Date(this.startTime).toISOString(),
        endTime: new Date().toISOString(),
        duration: Math.floor((Date.now() - this.startTime) / 1000)
      },
      conversation: data.chat.map(msg => ({
        message: msg.message,
        response: msg.response,
        timestamp: new Date(msg.timestamp).toISOString()
      })),
      analytics: {
        messageCount: data.analytics.messageCount,
        sentiment: {
          scores: data.analytics.sentimentScores,
          average: data.analytics.sentimentScores.length > 0
            ? (data.analytics.sentimentScores.reduce((a, b) => a + b, 0) / data.analytics.sentimentScores.length).toFixed(2)
            : null,
          max: data.analytics.sentimentScores.length > 0 ? Math.max(...data.analytics.sentimentScores) : null,
          min: data.analytics.sentimentScores.length > 0 ? Math.min(...data.analytics.sentimentScores) : null
        },
        intents: data.analytics.intents,
        topics: this.getTopicDistribution(data.analytics.topics),
        patterns: data.analytics.patterns,
        neuralActivity: data.analytics.neuralActivity
      },
      export: {
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        source: 'DRAFFIQ Live Analytics'
      }
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `draffiq-session-${this.sessionId}-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    console.log('✅ Data exported successfully');
  }
  
  getTopicDistribution(topics) {
    const distribution = {};
    topics.forEach(t => {
      distribution[t] = (distribution[t] || 0) + 1;
    });
    return distribution;
  }
}
