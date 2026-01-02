// PlastiVerify India - Demo JavaScript

// Demo Data
const DEMO_DATA = {
    pickers: [
        { id: 1, name: "Ramesh", city: "Pune", trust: 78, earnings: 1247 },
        { id: 2, name: "Sunita", city: "Mumbai", trust: 92, earnings: 2840 },
        { id: 3, name: "Amit", city: "Delhi", trust: 45, earnings: 560 }
    ],
    
    submissions: [
        { id: "PV7821", pickerId: 1, type: "PET", weight: 3.5, status: "pending", 
          confidence: 92, aiSuggestion: "approve", reason: "clean_PET", image: "plastic-bottle.jpg" },
        { id: "PV7822", pickerId: 2, type: "Mixed", weight: 2.1, status: "pending", 
          confidence: 65, aiSuggestion: "review", reason: "dark_photo", image: "plastic-bag.jpg" },
        { id: "PV7823", pickerId: 3, type: "PET", weight: 4.0, status: "pending", 
          confidence: 30, aiSuggestion: "fraud", reason: "duplicate_image", image: "plastic-bottle.jpg" }
    ],
    
    stats: {
        plastic: 3700,
        pickers: 192,
        money: 74000,
        credits: 1250,
        co2: 2.1,
        aiProcessed: 1247
    },
    
    aiDecisions: {
        normal: {
            confidence: 92,
            decision: "approve",
            breakdown: {
                image_quality: 95,
                material_match: 88,
                pattern_normal: 94,
                location_valid: 96
            }
        },
        suspicious: {
            confidence: 65,
            decision: "review",
            breakdown: {
                image_quality: 45,
                material_match: 75,
                pattern_normal: 92,
                location_valid: 98
            }
        },
        fraud: {
            confidence: 30,
            decision: "fraud",
            breakdown: {
                image_quality: 85,
                material_match: 90,
                pattern_normal: 15,
                location_valid: 95
            }
        }
    }
};

// Current state
let currentDemoMode = null;
let approvedSubmissions = [];
let pendingSubmissions = [...DEMO_DATA.submissions];

// DOM Elements
const pickerScreen = document.getElementById('pickerScreen');
const trustScore = document.getElementById('trustScore');
const trustFill = document.getElementById('trustFill');
const todayEarnings = document.getElementById('todayEarnings');
const submissionTable = document.getElementById('submissionTable');
const aiReport = document.getElementById('aiReport');
const reportContent = document.getElementById('reportContent');
const pendingCount = document.getElementById('pendingCount');
const approvedCount = document.getElementById('approvedCount');
const totalPlastic = document.getElementById('totalPlastic');
const totalPickers = document.getElementById('totalPickers');
const totalMoney = document.getElementById('totalMoney');
const aiProcessed = document.getElementById('aiProcessed');
const plasticOffset = document.getElementById('plasticOffset');
const moneyToPickers = document.getElementById('moneyToPickers');
const creditsPurchased = document.getElementById('creditsPurchased');
const co2Saved = document.getElementById('co2Saved');
const verifyResult = document.getElementById('verifyResult');

// Initialize
function initDemo() {
    updateStats();
    renderSubmissionTable();
    updateCounters();
}

// Update all stats
function updateStats() {
    totalPlastic.textContent = DEMO_DATA.stats.plastic.toLocaleString();
    totalPickers.textContent = DEMO_DATA.stats.pickers;
    totalMoney.textContent = `₹${DEMO_DATA.stats.money.toLocaleString()}`;
    aiProcessed.textContent = DEMO_DATA.stats.aiProcessed.toLocaleString();
    plasticOffset.textContent = DEMO_DATA.stats.plastic.toLocaleString();
    moneyToPickers.textContent = `₹${DEMO_DATA.stats.money.toLocaleString()}`;
    creditsPurchased.textContent = DEMO_DATA.stats.credits;
    co2Saved.textContent = DEMO_DATA.stats.co2;
}

// Update counters
function updateCounters() {
    pendingCount.textContent = pendingSubmissions.length;
    approvedCount.textContent = approvedSubmissions.length;
}

// Render submission table
function renderSubmissionTable() {
    submissionTable.innerHTML = '';
    
    pendingSubmissions.forEach(sub => {
        const picker = DEMO_DATA.pickers.find(p => p.id === sub.pickerId);
        const row = document.createElement('tr');
        row.id = `row-${sub.id}`;
        
        let aiBadge = '';
        let aiClass = '';
        
        switch(sub.aiSuggestion) {
            case 'approve':
                aiBadge = '<span class="status-badge status-approved">Approve (92%)</span>';
                aiClass = 'table-success';
                break;
            case 'review':
                aiBadge = '<span class="status-badge status-review">Review (65%)</span>';
                aiClass = 'table-warning';
                break;
            case 'fraud':
                aiBadge = '<span class="status-badge status-fraud">⚠️ Fraud (30%)</span>';
                aiClass = 'table-danger';
                break;
        }
        
        row.className = aiClass;
        row.innerHTML = `
            <td>${sub.id}</td>
            <td>${picker.name}</td>
            <td>${sub.type}</td>
            <td>${sub.weight} kg</td>
            <td>${aiBadge}</td>
            <td>
                <button class="btn btn-sm btn-success me-1" onclick="approveSubmission('${sub.id}')">
                    <i class="fas fa-check"></i>
                </button>
                <button class="btn btn-sm btn-danger me-1" onclick="rejectSubmission('${sub.id}')">
                    <i class="fas fa-times"></i>
                </button>
                <button class="btn btn-sm btn-info" onclick="showAIAnalysis('${sub.id}')">
                    <i class="fas fa-robot"></i>
                </button>
            </td>
        `;
        
        submissionTable.appendChild(row);
    });
}

// Start picker submission
function startPickerSubmission() {
    pickerScreen.innerHTML = `
        <h5 class="text-center mb-4">Submit Plastic Collection</h5>
        
        <div class="text-center mb-3">
            <div class="photo-box" style="background: #f3f4f6; padding: 20px; border-radius: 10px;">
                <i class="fas fa-camera fa-3x text-muted mb-2"></i>
                <p class="small text-muted">Click to capture plastic photo</p>
                <button class="btn btn-outline-primary btn-sm" onclick="useSampleImage()">
                    Use Sample Image
                </button>
            </div>
        </div>
        
        <div class="mb-3">
            <label class="form-label">Weight (kg):</label>
            <input type="range" class="form-range" min="1" max="20" value="3.5" id="weightSlider" oninput="updateWeightValue()">
            <div class="text-center">
                <span class="h4" id="weightValue">3.5</span> kg
            </div>
        </div>
        
        <div class="mb-3">
            <label class="form-label">Plastic Type:</label>
            <select class="form-select" id="plasticType">
                <option value="PET">PET Bottles (₹22/kg)</option>
                <option value="HDPE">HDPE Containers (₹20/kg)</option>
                <option value="LDPE">LDPE Bags (₹12/kg)</option>
                <option value="Mixed">Mixed Plastic (₹15/kg)</option>
            </select>
        </div>
        
        <button class="btn btn-success w-100" onclick="submitCollection()">
            <i class="fas fa-paper-plane"></i> Submit for AI Verification
        </button>
        
        <div class="text-center mt-3">
            <small class="text-muted">
                <i class="fas fa-qrcode"></i> No smartphone? Use QR code at collection center
            </small>
        </div>
    `;
}

function updateWeightValue() {
    document.getElementById('weightValue').textContent = document.getElementById('weightSlider').value;
}

function useSampleImage() {
    const photoBox = document.querySelector('.photo-box');
    photoBox.innerHTML = `
        <img src="https://images.unsplash.com/photo-1579338559194-a162d19bf842?w=200&h=200&fit=crop&crop=center" 
             class="img-fluid rounded" style="max-height: 150px;">
        <p class="small text-muted mt-2">Sample: PET Bottles</p>
    `;
}

function submitCollection() {
    const weight = document.getElementById('weightSlider').value;
    const type = document.getElementById('plasticType').value;
    
    // Update picker earnings
    const earnings = weight * (type === 'PET' ? 22 : type === 'HDPE' ? 20 : type === 'LDPE' ? 12 : 15);
    todayEarnings.textContent = `₹${earnings}`;
    
    // Show AI analysis
    pickerScreen.innerHTML = `
        <div class="text-center">
            <h5 class="mb-4">🤖 AI Verification in Progress</h5>
            
            <div class="ai-analysis-step" id="step1">
                <i class="fas fa-search me-2"></i> Checking image quality...
            </div>
            
            <div class="ai-analysis-step" id="step2" style="display: none;">
                <i class="fas fa-vial me-2"></i> Detecting plastic type...
            </div>
            
            <div class="ai-analysis-step" id="step3" style="display: none;">
                <i class="fas fa-chart-line me-2"></i> Comparing with past submissions...
            </div>
            
            <div class="ai-analysis-step" id="step4" style="display: none;">
                <i class="fas fa-balance-scale me-2"></i> Calculating trust score...
            </div>
            
            <div class="mt-4" id="result" style="display: none;">
                <div class="alert alert-success">
                    <h4><i class="fas fa-check-circle"></i> Accepted!</h4>
                    <p>AI Confidence: <strong>92%</strong></p>
                    <p>Estimated Value: <strong>₹${earnings}</strong></p>
                    <p>Submission ID: <strong>#PV7821</strong></p>
                </div>
                <button class="btn btn-outline-primary w-100" onclick="startPickerSubmission()">
                    Submit Another Collection
                </button>
            </div>
        </div>
    `;
    
    // Animate AI analysis steps
    setTimeout(() => {
        document.getElementById('step1').style.display = 'block';
        setTimeout(() => {
            document.getElementById('step2').style.display = 'block';
            setTimeout(() => {
                document.getElementById('step3').style.display = 'block';
                setTimeout(() => {
                    document.getElementById('step4').style.display = 'block';
                    setTimeout(() => {
                        document.getElementById('result').style.display = 'block';
                        
                        // Update trust score
                        trustScore.textContent = '78';
                        trustFill.style.width = '78%';
                        
                        // Add to pending submissions if not already there
                        if (!pendingSubmissions.find(s => s.id === 'PV7821')) {
                            pendingSubmissions.push(DEMO_DATA.submissions[0]);
                            renderSubmissionTable();
                            updateCounters();
                        }
                    }, 400);
                }, 500);
            }, 500);
        }, 400);
    }, 100);
}

// Run demo scenarios
function runDemo(scenario) {
    currentDemoMode = scenario;
    
    switch(scenario) {
        case 'normal':
            alert('Demo: Normal submission flow started.\nClick "Start Demo Submission" in Waste Picker View.');
            break;
            
        case 'suspicious':
            alert('Demo: Suspicious case highlighted.\nLook at submission #PV7822 in Admin Panel.');
            showAIAnalysis('PV7822');
            break;
            
        case 'fraud':
            alert('Demo: Fraud detection activated.\nLook at submission #PV7823 marked as fraud.');
            showAIAnalysis('PV7823');
            break;
            
        case 'override':
            alert('Demo: Human override scenario.\nTry approving submission #PV7822 despite AI suggestion.');
            break;
    }
}

// Show AI analysis
function showAIAnalysis(submissionId) {
    const submission = DEMO_DATA.submissions.find(s => s.id === submissionId);
    const picker = DEMO_DATA.pickers.find(p => p.id === submission.pickerId);
    
    let decisionType = 'normal';
    if (submissionId === 'PV7822') decisionType = 'suspicious';
    if (submissionId === 'PV7823') decisionType = 'fraud';
    
    const aiData = DEMO_DATA.aiDecisions[decisionType];
    
    reportContent.innerHTML = `
        <h6>AI Analysis for ${submissionId}</h6>
        <p class="small text-muted">Picker: ${picker.name} | Type: ${submission.type} | Weight: ${submission.weight}kg</p>
        
        <div class="mb-3">
            <div class="d-flex justify-content-between">
                <span>Overall Confidence:</span>
                <strong>${aiData.confidence}%</strong>
            </div>
            <div class="confidence-meter">
                <div class="confidence-fill" style="width: ${aiData.confidence}%; 
                     background: ${aiData.confidence > 80 ? '#10B981' : aiData.confidence > 60 ? '#F59E0B' : '#EF4444'}"></div>
            </div>
        </div>
        
        <h6>Breakdown:</h6>
        <div class="mb-2">
            <span>Image Quality:</span>
            <div class="d-flex align-items-center">
                <div class="progress flex-grow-1 me-2" style="height: 8px;">
                    <div class="progress-bar" style="width: ${aiData.breakdown.image_quality}%"></div>
                </div>
                <span>${aiData.breakdown.image_quality}%</span>
            </div>
        </div>
        
        <div class="mb-2">
            <span>Material Match:</span>
            <div class="d-flex align-items-center">
                <div class="progress flex-grow-1 me-2" style="height: 8px;">
                    <div class="progress-bar" style="width: ${aiData.breakdown.material_match}%"></div>
                </div>
                <span>${aiData.breakdown.material_match}%</span>
            </div>
        </div>
        
        <div class="mb-2">
            <span>Pattern Normalcy:</span>
            <div class="d-flex align-items-center">
                <div class="progress flex-grow-1 me-2" style="height: 8px;">
                    <div class="progress-bar" style="width: ${aiData.breakdown.pattern_normal}%"></div>
                </div>
                <span>${aiData.breakdown.pattern_normal}%</span>
            </div>
        </div>
        
        <div class="mb-3">
            <span>Location Validity:</span>
            <div class="d-flex align-items-center">
                <div class="progress flex-grow-1 me-2" style="height: 8px;">
                    <div class="progress-bar" style="width: ${aiData.breakdown.location_valid}%"></div>
                </div>
                <span>${aiData.breakdown.location_valid}%</span>
            </div>
        </div>
        
        <div class="alert ${aiData.confidence > 80 ? 'alert-success' : aiData.confidence > 60 ? 'alert-warning' : 'alert-danger'}">
            <i class="fas fa-robot"></i>
            <strong>AI Suggestion:</strong> ${aiData.decision === 'approve' ? 'Auto-Approve' : 
                                            aiData.decision === 'review' ? 'Needs Human Review' : 
                                            '⚠️ Possible Fraud - Investigate'}
        </div>
        
        ${submissionId === 'PV7823' ? `
        <div class="alert alert-danger">
            <i class="fas fa-exclamation-triangle"></i>
            <strong>Fraud Alert:</strong> Image 98% match with submission #PV7821
        </div>
        ` : ''}
    `;
    
    aiReport.style.display = 'block';
}

function closeAIReport() {
    aiReport.style.display = 'none';
}

// Approve submission
function approveSubmission(submissionId) {
    const submission = pendingSubmissions.find(s => s.id === submissionId);
    const picker = DEMO_DATA.pickers.find(p => p.id === submission.pickerId);
    
    // Move to approved
    approvedSubmissions.push(submission);
    pendingSubmissions = pendingSubmissions.filter(s => s.id !== submissionId);
    
    // Update stats
    DEMO_DATA.stats.plastic += submission.weight;
    DEMO_DATA.stats.money += submission.weight * 20; // Approx ₹20/kg
    DEMO_DATA.stats.aiProcessed += 1;
    
    updateStats();
    renderSubmissionTable();
    updateCounters();
    
    // Show notification
    showNotification(`✅ Approved ${submissionId} (${picker.name})`, 'success');
    
    // If this was a human override scenario
    if (currentDemoMode === 'override' && submissionId === 'PV7822') {
        setTimeout(() => {
            alert('Human Override Example:\n\nAI suggested "Review needed (65% confidence)"\nHuman: "Photo is dark but material looks valid. Overriding to Approve."\n\nThis feedback helps AI learn for next time.');
        }, 500);
    }
}

// Reject submission
function rejectSubmission(submissionId) {
    const submission = pendingSubmissions.find(s => s.id === submissionId);
    const picker = DEMO_DATA.pickers.find(p => p.id === submission.pickerId);
    
    pendingSubmissions = pendingSubmissions.filter(s => s.id !== submissionId);
    
    renderSubmissionTable();
    updateCounters();
    
    showNotification(`❌ Rejected ${submissionId} (${picker.name})`, 'danger');
}

// Buy credits
function buyCredits() {
    const packageSelect = document.getElementById('creditPackage');
    const credits = parseInt(packageSelect.value);
    
    // Update stats
    DEMO_DATA.stats.credits += credits;
    updateStats();
    
    // Show result
    const resultDiv = document.getElementById('purchaseResult');
    resultDiv.style.display = 'block';
    
    showNotification(`✅ Purchased ${credits} credits`, 'success');
}

// Download certificate
function downloadCertificate() {
    // In real demo, this would download a PDF
    alert('In production, this would download a CSR certificate PDF.\n\nCertificate includes:\n• Company name\n• Credits purchased\n• Impact statement\n• Swachh Bharat alignment\n• GST-compliant invoice');
    
    // Create a simple certificate for demo
    const certContent = `
        PLASTIVERIFY INDIA
        CSR CERTIFICATE
        
        Date: ${new Date().toLocaleDateString()}
        Certificate ID: PVC-${Date.now()}
        
        This certifies that the company has offset
        ${DEMO_DATA.stats.plastic} kg of plastic waste
        through verified collection.
        
        Impact Created:
        • ${DEMO_DATA.stats.pickers} waste pickers supported
        • ₹${DEMO_DATA.stats.money} distributed to pickers
        • ${DEMO_DATA.stats.co2} tons CO₂ equivalent saved
        
        Aligned with:
        ✓ Swachh Bharat Mission
        ✓ CSR 2% requirements
        ✓ Plastic Waste Management Rules
        
        Verified by PlastiVerify AI System
        www.plastiverify.in
    `;
    
    // Create download
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(certContent));
    element.setAttribute('download', 'PlastiVerify_Certificate.txt');
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}

// Verify transaction
function verifyTransaction() {
    const verifyId = document.getElementById('verifyId').value.toUpperCase();
    
    if (verifyId === 'PV7821' || verifyId === 'PV7822' || verifyId === 'PV7823') {
        const submission = DEMO_DATA.submissions.find(s => s.id === verifyId);
        const picker = DEMO_DATA.pickers.find(p => p.id === submission.pickerId);
        
        verifyResult.innerHTML = `
            <div class="alert alert-info">
                <h6>Transaction ${verifyId}</h6>
                <p><strong>Picker:</strong> ${picker.name}</p>
                <p><strong>Type:</strong> ${submission.type}</p>
                <p><strong>Weight:</strong> ${submission.weight} kg</p>
                <p><strong>Status:</strong> ${submission.status}</p>
                <p><strong>AI Confidence:</strong> ${submission.confidence}%</p>
                <hr>
                <p class="small text-muted">
                    <i class="fas fa-shield-alt"></i> This transaction is publicly verifiable on blockchain
                </p>
            </div>
        `;
        verifyResult.style.display = 'block';
    } else {
        verifyResult.innerHTML = `
            <div class="alert alert-warning">
                <i class="fas fa-search"></i>
                No transaction found with ID: ${verifyId}
                <br><small>Try: PV7821, PV7822, or PV7823</small>
            </div>
        `;
        verifyResult.style.display = 'block';
    }
}

// Toggle language
function toggleLanguage() {
    const btn = document.querySelector('[onclick="toggleLanguage()"]');
    const isHindi = btn.innerHTML.includes('हिन्दी');
    
    if (isHindi) {
        btn.innerHTML = '<i class="fas fa-language"></i> English';
        showNotification('Switched to English interface', 'info');
    } else {
        btn.innerHTML = '<i class="fas fa-language"></i> हिन्दी';
        showNotification('हिन्दी इंटरफेस में स्विच किया', 'info');
    }
}

// Reset demo
function resetDemo() {
    pendingSubmissions = [...DEMO_DATA.submissions];
    approvedSubmissions = [];
    currentDemoMode = null;
    
    // Reset picker view
    pickerScreen.innerHTML = `
        <div class="text-center py-5">
            <i class="fas fa-mobile-alt fa-3x text-muted mb-3"></i>
            <p>Waste Picker App</p>
            <button class="btn btn-success" onclick="startPickerSubmission()">
                Start Demo Submission
            </button>
        </div>
    `;
    
    // Reset earnings and trust
    todayEarnings.textContent = '₹0';
    trustScore.textContent = '0';
    trustFill.style.width = '0%';
    
    // Reset purchase result
    document.getElementById('purchaseResult').style.display = 'none';
    
    renderSubmissionTable();
    updateCounters();
    
    showNotification('Demo reset to initial state', 'info');
}

// Show notification
function showNotification(message, type) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show`;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        z-index: 9999;
        min-width: 300px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 3000);
}

// Show about info
function showAbout() {
    alert(`PlastiVerify India Demo v1.0

This demo simulates an AI-powered plastic credit verification system.

Key Features Shown:
✓ Waste Picker mobile interface
✓ AI verification with confidence scoring
✓ Fraud detection algorithms
✓ Corporate credit purchasing
✓ Public transparency dashboard
✓ Human-AI hybrid workflow

Real System Would Include:
• Computer vision models (50,000+ images)
• UPI/SMS/WhatsApp integration
• 10,000+ picker database
• Live fraud pattern detection

Built for: India's informal waste economy
Tech: AI-assisted verification for scale with fairness`);
}

// Initialize when page loads
window.onload = function() {
    initDemo();
    
    // Add Bootstrap JS for alerts
    if (typeof bootstrap !== 'undefined') {
        // Enable all tooltips
        var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
        var tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
            return new bootstrap.Tooltip(tooltipTriggerEl);
        });
    }
};