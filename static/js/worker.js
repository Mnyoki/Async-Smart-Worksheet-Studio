// static/js/worker.js
// This Web Worker runs in a separate background thread.
// It performs heavy computation (simulated) and returns creative activity suggestions based on topic/content.

self.onmessage = function(e) {
    const { topic, content, skills, attitudes } = e.data;
    
    // Simulate a CPU-intensive task (non-blocking for main UI)
    // This heavy loop demonstrates that UI stays fully responsive.
    let total = 0;
    for (let i = 0; i < 6000000; i++) {
        total += i * 0.000001;
    }
    // After heavy calculation, generate smart suggestions.
    
    let recommendations = [];
    const combinedText = (topic + " " + content + " " + skills).toLowerCase();
    
    // Use keyword analysis to create engaging activities
    if (combinedText.includes("experiment") || combinedText.includes("lab")) {
        recommendations.push("🔬 Design a hands-on lab experiment where students predict outcomes before testing.");
    }
    if (combinedText.includes("group") || combinedText.includes("collaboration")) {
        recommendations.push("👥 Implement a 'Jigsaw' method: each group becomes expert on one subtopic and teaches others.");
    }
    if (combinedText.includes("critical")) {
        recommendations.push("🧩 Use a 'Case Study Analysis' to enhance critical thinking and real-world application.");
    }
    if (combinedText.includes("history") || combinedText.includes("timeline")) {
        recommendations.push("📅 Create an interactive timeline with key events and student annotations.");
    }
    if (combinedText.includes("math") || combinedText.includes("equation")) {
        recommendations.push("🧮 Gamify problem-solving: Math relay race or digital escape room.");
    }
    if (combinedText.includes("writing") || combinedText.includes("essay")) {
        recommendations.push("✍️ Peer review workshop with structured rubrics to improve writing skills.");
    }
    
    // Fallback dynamic suggestions if none match
    if (recommendations.length === 0) {
        recommendations = [
            "🎭 Role-play: Students act out key concepts to deepen understanding.",
            "🗺️ Concept mapping: Use collaborative boards to visualize connections.",
            "📝 Exit ticket: 3-2-1 strategy (3 things learned, 2 questions, 1 insight)."
        ];
    }
    
    // Additional custom based on attitudes/values if provided
    if (attitudes && attitudes.toLowerCase().includes("curiosity")) {
        recommendations.push("🔍 'Wonder Wall' activity: Post anonymous questions and explore answers over the week.");
    }
    
    // Build nice HTML output
    let resultHtml = `<strong>🧠 Web Worker Analysis (background heavy computation done):</strong><br>
                      <div style="margin-top:8px;"><span class="badge">Heavy loop processed</span> → Smart suggestions based on topic '${topic || "general"}'</div>
                      <ul style="margin-top:10px;">`;
    recommendations.forEach(rec => {
        resultHtml += `<li>${rec}</li>`;
    });
    resultHtml += `</ul><small>✅ Worker task completed without blocking UI — try typing in form while worker runs!</small>`;
    
    // Send result back to main thread
    self.postMessage({ result: resultHtml });
};