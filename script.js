const STOP_WORDS = new Set([
  "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are", "as", "at",
  "be", "because", "been", "before", "being", "below", "between", "both", "but", "by", "can", "did", "do",
  "does", "doing", "down", "during", "each", "few", "for", "from", "further", "had", "has", "have", "having",
  "he", "her", "here", "hers", "herself", "him", "himself", "his", "how", "i", "if", "in", "into", "is", "it",
  "its", "itself", "just", "me", "more", "most", "my", "myself", "no", "nor", "not", "now", "of", "off", "on",
  "once", "only", "or", "other", "our", "ours", "ourselves", "out", "over", "own", "same", "she", "should",
  "so", "some", "such", "than", "that", "the", "their", "theirs", "them", "themselves", "then", "there",
  "these", "they", "this", "those", "through", "to", "too", "under", "until", "up", "very", "was", "we",
  "were", "what", "when", "where", "which", "while", "who", "whom", "why", "will", "with", "you", "your",
  "yours", "yourself", "yourselves", "role", "work", "working", "team", "experience", "years", "using",
  "skills", "required", "preferred", "ability", "strong", "knowledge", "looking", "join", "help", "build",
  "job", "description", "qualifications", "background", "familiarity", "like", "plus", "combining",
  "systems", "candidate", "responsibilities", "requirements", "ideal", "must", "good", "great", "new",
  "well", "also", "including", "within", "across", "based", "related", "field", "degree", "etc"
]);

const resumeInput = document.getElementById("resumeInput");
const jdInput = document.getElementById("jdInput");
const analyzeBtn = document.getElementById("analyzeBtn");
const sampleBtn = document.getElementById("sampleBtn");
const clearBtn = document.getElementById("clearBtn");
const resultsSection = document.getElementById("resultsSection");

function extractKeywords(text) {
  const cleaned = text
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .split(/\s+/)
    .map(word => word.replace(/^[.-]+|[.-]+$/g, ""))
    .filter(word => word.length > 1 && !STOP_WORDS.has(word) && !/^\d+$/.test(word));

  const freq = {};
  for (const word of cleaned) {
    freq[word] = (freq[word] || 0) + 1;
  }
  return freq;
}

function analyzeMatch() {
  const resumeText = resumeInput.value.trim();
  const jdText = jdInput.value.trim();

  if (!resumeText || !jdText) {
    alert("Please paste both your resume and a job description first.");
    return;
  }

  const resumeWords = new Set(Object.keys(extractKeywords(resumeText)));
  const jdFreq = extractKeywords(jdText);
  const jdKeywords = Object.keys(jdFreq).sort((a, b) => jdFreq[b] - jdFreq[a]);

  if (jdKeywords.length === 0) {
    alert("Could not extract enough keywords from the job description.");
    return;
  }

  const matched = [];
  const missing = [];

  for (const kw of jdKeywords) {
    if (resumeWords.has(kw)) {
      matched.push(kw);
    } else {
      missing.push(kw);
    }
  }

  const score = Math.round((matched.length / jdKeywords.length) * 100);
  renderResults(score, matched, missing);
}

function renderResults(score, matched, missing) {
  resultsSection.classList.remove("hidden");

  const scoreValue = document.getElementById("scoreValue");
  const scoreCircle = document.getElementById("scoreCircle");
  const matchVerdict = document.getElementById("matchVerdict");
  const matchSummary = document.getElementById("matchSummary");

  scoreValue.textContent = `${score}%`;

  if (score >= 70) {
    scoreCircle.style.borderColor = "#4ade80";
    matchVerdict.textContent = "Strong Match!";
    matchSummary.textContent = "Your resume aligns well with the key terms in this job description.";
  } else if (score >= 45) {
    scoreCircle.style.borderColor = "#fbbf24";
    matchVerdict.textContent = "Moderate Match";
    matchSummary.textContent = "Consider adding some of the missing keywords below to improve ATS alignment.";
  } else {
    scoreCircle.style.borderColor = "#f87171";
    matchVerdict.textContent = "Low Match";
    matchSummary.textContent = "Tailor your resume by incorporating relevant tools and skills from the missing list.";
  }

  document.getElementById("matchedCount").textContent = matched.length;
  document.getElementById("missingCount").textContent = missing.length;

  const matchedTags = document.getElementById("matchedTags");
  const missingTags = document.getElementById("missingTags");

  matchedTags.innerHTML = matched.length
    ? matched.map(w => `<span class="tag tag-match">${w}</span>`).join("")
    : `<span style="color: var(--muted)">No matching keywords found.</span>`;

  missingTags.innerHTML = missing.length
    ? missing.slice(0, 35).map(w => `<span class="tag tag-miss">${w}</span>`).join("")
    : `<span style="color: var(--muted)">None — great coverage!</span>`;
}

sampleBtn.addEventListener("click", () => {
  resumeInput.value = `Machine Learning Engineer skilled in Python, PyTorch, TensorFlow, SQL, Docker, Git, and REST APIs. Built computer vision and NLP pipelines, deployed deep learning models on Linux servers, and collaborated in Agile sprints.`;
  jdInput.value = `We are hiring an AI / Machine Learning Engineer with strong Python, PyTorch, Docker, Kubernetes, AWS, SQL, and CI/CD experience. Familiarity with NLP, computer vision, Git, and MLOps pipelines is a plus.`;
  analyzeMatch();
});

clearBtn.addEventListener("click", () => {
  resumeInput.value = "";
  jdInput.value = "";
  resultsSection.classList.add("hidden");
});

analyzeBtn.addEventListener("click", analyzeMatch);
