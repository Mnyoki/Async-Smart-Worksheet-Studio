// static/js/script.js
// DOM Elements
const form = document.getElementById('worksheetForm');
const saveBtn = document.getElementById('saveServerBtn');
const workerBtn = document.getElementById('workerAnalyzeBtn');
const serverSuggestBtn = document.getElementById('serverSuggestBtn');
const resetBtn = document.getElementById('resetBtn');

// Result display elements
const workerResultDiv = document.getElementById('workerResult');
const serverResultDiv = document.getElementById('serverResult');
const saveResultDiv = document.getElementById('saveResult');

// Loading indicators
const workerLoading = document.getElementById('workerLoading');
const serverLoading = document.getElementById('serverLoading');
const saveLoading = document.getElementById('saveLoading');

// Helper: collect form data as JSON (matching backend model)
function getFormData() {
    return {
        name: document.getElementById('name').value,
        date: document.getElementById('date').value,
        class: document.getElementById('class').value,
        teacher: document.getElementById('teacher').value,
        subject: document.getElementById('subject').value,
        grade: document.getElementById('grade').value,
        unit: document.getElementById('unit').value,
        lesson: document.getElementById('lesson').value,
        topic: document.getElementById('topic').value,
        content: document.getElementById('content').value,
        skills: document.getElementById('skills').value,
        attitudes: document.getElementById('attitudes').value,
        values: document.getElementById('values').value,
        activities: document.getElementById('activities').value,
        materials: document.getElementById('materials').value,
        assessment: document.getElementById('assessment').value
    };
}

// Helper: show result with HTML formatting
function setResult(element, content, isError = false) {
    element.innerHTML = isError ? `<span style="color:#dc2626;">❌ ${content}</span>` : content;
}

// ======================= 1. AJAX Save to Server (Async FastAPI) =======================
saveBtn.addEventListener('click', async () => {
    const formData = getFormData();
    // Basic validation
    if (!formData.name || !formData.topic) {
        setResult(saveResultDiv, '⚠️ Please fill at least Name and Topic fields.', true);
        return;
    }
    
    saveLoading.style.display = 'flex';
    setResult(saveResultDiv, '⏳ Sending data to FastAPI server...');
    
    try {
        const response = await fetch('/api/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        
        if (!response.ok) throw new Error(`Server error: ${response.status}`);
        const data = await response.json();
        
        setResult(saveResultDiv, `
            ✅ <strong>${data.message}</strong><br>
            📍 Worksheet ID: ${data.worksheet_id}<br>
            🕒 Timestamp: ${data.timestamp}
        `);
    } catch (error) {
        setResult(saveResultDiv, `Failed to save: ${error.message}`, true);
    } finally {
        saveLoading.style.display = 'none';
    }
});

// ======================= 2. Web Worker Analysis (background heavy task) =======================
// Initialize Web Worker
let worker;
if (window.Worker) {
    worker = new Worker('/static/js/worker.js');
    worker.onmessage = function(e) {
        // Hide loading, display result from worker
        workerLoading.style.display = 'none';
        if (e.data.error) {
            setResult(workerResultDiv, `Worker error: ${e.data.error}`, true);
        } else {
            setResult(workerResultDiv, e.data.result);
        }
    };
    worker.onerror = function(err) {
        workerLoading.style.display = 'none';
        setResult(workerResultDiv, `Worker error: ${err.message}`, true);
    };
} else {
    console.warn("Web Workers not supported in this browser");
}

workerBtn.addEventListener('click', () => {
    if (!worker) {
        setResult(workerResultDiv, "❌ Web Workers not supported in your browser.", true);
        return;
    }
    
    // Gather fields needed for worker analysis (topic, content, skills)
    const topic = document.getElementById('topic').value.trim();
    const content = document.getElementById('content').value.trim();
    const skills = document.getElementById('skills').value.trim();
    const attitudes = document.getElementById('attitudes').value.trim();
    
    if (!topic && !content) {
        setResult(workerResultDiv, "⚠️ Please provide at least Topic or Content for worker analysis.", true);
        return;
    }
    
    // Show loading and clear previous results
    workerLoading.style.display = 'flex';
    setResult(workerResultDiv, "🧠 Web Worker is processing data in background (simulated heavy loop). UI remains responsive!");
    
    // Send data to worker
    worker.postMessage({ topic, content, skills, attitudes });
});

// ======================= 3. Server Async Recommendations (AJAX) =======================
serverSuggestBtn.addEventListener('click', async () => {
    const topic = document.getElementById('topic').value.trim();
    const content = document.getElementById('content').value.trim();
    const skills = document.getElementById('skills').value.trim();
    
    if (!topic && !content) {
        setResult(serverResultDiv, "⚠️ Please enter Topic or Content to get recommendations.", true);
        return;
    }
    
    serverLoading.style.display = 'flex';
    setResult(serverResultDiv, "⏳ Contacting async FastAPI endpoint...");
    
    try {
        const response = await fetch('/api/server-recommend', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ topic, content, skills })
        });
        
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        
        let recHtml = `<strong>✨ Server AI Tips (async):</strong><br><ul>`;
        data.recommendations.forEach(rec => {
            recHtml += `<li>${rec}</li>`;
        });
        recHtml += `</ul><small>Analyzed topic: "${data.analyzed_topic}"</small>`;
        setResult(serverResultDiv, recHtml);
    } catch (error) {
        setResult(serverResultDiv, `Server error: ${error.message}`, true);
    } finally {
        serverLoading.style.display = 'none';
    }
});

// Reset form and clear results (optional)
resetBtn.addEventListener('click', () => {
    form.reset();
    // Set default date for convenience
    document.getElementById('date').value = new Date().toISOString().split('T')[0];
    setResult(workerResultDiv, '<p class="placeholder">⚡ Click "Run Web Worker Analysis" to offload heavy computation to a background worker. UI remains fully responsive!</p>');
    setResult(serverResultDiv, '<p class="placeholder">✨ Click "Get Server AI Tips" — async endpoint with intelligent suggestions.</p>');
    setResult(saveResultDiv, '<p class="placeholder">📌 Save your worksheet to the FastAPI backend. Data stored in memory.</p>');
});

// Set default date on load
document.getElementById('date').value = new Date().toISOString().split('T')[0];