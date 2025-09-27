// reportProcessor.js (No AI Version)

// The "Knowledge Base" with all rules and suggestions built-in.
const MEDICAL_TESTS_KB = {
    "wbc": {
        name: "WBC",
        unit: "10⁹/L",
        ref_range: { low: 4, high: 11 },
        suggestions: {
            high: [
                "Ensure you are getting adequate rest to support your immune system.",
                "Stay hydrated by drinking plenty of water.",
                "Consult your doctor, as high WBC can be a sign of infection."
            ],
            low: [
                "Focus on a balanced diet rich in vitamins and minerals.",
                "Practice good hygiene to minimize infection risk.",
                "Discuss your results with your doctor to understand the cause."
            ]
        }
    },
    "hemoglobin": {
        name: "Hemoglobin",
        aliases: ["hb"],
        unit: "g/dl",
        ref_range: { low: 12, high: 18 },
        suggestions: {
            low: [
                "Incorporate iron-rich foods like spinach, lentils, and red meat into your diet.",
                "Include sources of Vitamin C (like oranges) to improve iron absorption.",
                "Avoid drinking tea or coffee with meals as they can hinder iron absorption."
            ]
        }
    },
    "rbc": {
        name: "RBC",
        aliases: ["rbc"],
        unit: "10¹²/L",
        ref_range: { low: 3.9, high: 6.5 },
        suggestions: {
            high: [
                "Stay well-hydrated by drinking plenty of water throughout the day.",
                "Avoid smoking, as it can contribute to a high red blood cell count.",
                "Consult your doctor to investigate the cause of the high count."
            ],
            low: [
                "Eat foods rich in iron, Vitamin B12, and folate to support red blood cell production.",
                "Leafy greens, red meat, fish, and legumes are excellent choices.",
                "Discuss potential causes like nutritional deficiencies with your doctor."
            ]
        }
    },
    "hdl": {
        name: "HDL",
        unit: "mg/dl",
        ref_range: { min: 50 },
        suggestions: {
            low: [
                "Engage in regular aerobic exercise like brisk walking, jogging, or cycling.",
                "Incorporate healthy fats from sources like avocados, nuts, and olive oil.",
                "Consider increasing your intake of soluble fiber from oats and fruits."
            ]
        }
    },
    "ldl": {
        name: "LDL",
        unit: "mg/dl",
        ref_range: { max: 100 },
        suggestions: {
            high: [
                "Reduce your intake of saturated and trans fats found in fried foods and processed snacks.",
                "Increase your fiber intake to help manage cholesterol levels.",
                "Regular physical activity can help lower LDL levels."
            ]
        }
    },
    "bg": {
        name: "BG",
        aliases: ["blood glucose"],
        unit: "mg/dl",
        ref_range: { low: 65, high: 100 },
        suggestions: {
            high: [
                "Limit your intake of sugary drinks, refined carbohydrates, and processed foods.",
                "Incorporate regular physical activity into your routine, as approved by your doctor.",
                "Monitor your carbohydrate portions and focus on whole grains and vegetables."
            ],
            low: [
                "Avoid skipping meals and aim for consistent meal timing.",
                "Include a source of protein and healthy fat with your meals to stabilize blood sugar.",
                "Discuss your results with your doctor to understand the cause and management."
            ]
        }
    }
};

// This function is no longer 'async' as it does not call an API
function processMedicalReport(rawText) {
    // Step 1: Extract and Normalize Tests (same as before)
    const normalizedTests = [];
    const lines = rawText.split('\n');
    const knownTestKeys = Object.keys(MEDICAL_TESTS_KB);

    lines.forEach(line => {
        const lowerLine = line.toLowerCase();
        
        knownTestKeys.forEach(key => {
            const testInfo = MEDICAL_TESTS_KB[key];
            const identifiers = [key, ...(testInfo.aliases || [])];
            if (identifiers.some(id => lowerLine.includes(id))) {
                const match = line.match(/(\d+(\.\d+)?)/);
                if (match) {
                    const value = parseFloat(match[0]);
                    let status = "normal";
                    const range = testInfo.ref_range;
                    if (range.low && range.high) {
                        if (value < range.low) status = "low";
                        if (value > range.high) status = "high";
                    } else if (range.min) {
                        if (value < range.min) status = "low";
                    } else if (range.max) {
                        if (value > range.max) status = "high";
                    }
                    normalizedTests.push({ name: testInfo.name, value, unit: testInfo.unit, status, ref_range: range });
                }
            }
        });
    });
    
    if (normalizedTests.length === 0) {
        return { status: "unprocessed", reason: "No known tests found in the input." };
    }

    // Step 2: Generate Summary and Suggestions from the Knowledge Base
    const summaryParts = [];
    const suggestions = [];

    normalizedTests.forEach(test => {
        if (test.status !== 'normal') {
            summaryParts.push(`${test.status} ${test.name}`);

            const testKey = Object.keys(MEDICAL_TESTS_KB).find(k => MEDICAL_TESTS_KB[k].name === test.name);
            if (testKey) {
                const suggestionList = MEDICAL_TESTS_KB[testKey].suggestions?.[test.status];
                if (suggestionList) {
                    suggestions.push(...suggestionList);
                }
            }
        }
    });

    let summary;
    if (summaryParts.length > 0) {
        summary = `Your results show ${summaryParts.join(' and ')}. Based on this, here are some general health suggestions.`;
        suggestions.push("Important: These are general tips, not medical advice. Please discuss your results with your doctor.");
    } else {
        summary = "All your results are within the normal range.";
        suggestions.push("Great job! Continue maintaining your healthy lifestyle.");
    }
    
    // Step 3: Final Output
    return {
        tests: normalizedTests,
        summary: summary,
        suggestions: suggestions,
        status: "ok"
    };
}

module.exports = { processMedicalReport };