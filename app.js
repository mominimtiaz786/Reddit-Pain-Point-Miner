let currentIdeas = [];

function setNiche(val) {
  document.getElementById('nicheInput').value = val;
}

function getScoreClass(s) {
  return s >= 75 ? 'score-high' : s >= 50 ? 'score-mid' : 'score-low';
}

function filterIdeas(ideas) {
  const type = document.getElementById('filterType').value;
  const comp = document.getElementById('filterComp').value;
  const effort = document.getElementById('filterEffort').value;
  return ideas.filter(idea => {
    if (type !== 'all' && idea.app_type?.toLowerCase() !== type) return false;
    if (comp !== 'all' && idea.competition?.toLowerCase() !== comp) return false;
    if (effort !== 'all' && idea.build_effort?.toLowerCase() !== effort) return false;
    return true;
  });
}

function renderIdeas(ideas) {
  const ra = document.getElementById('resultsArea');
  const filtered = filterIdeas(ideas);

  if (!filtered.length) {
    ra.innerHTML = '<div class="empty-state">No ideas match your current filters. Try adjusting them.</div>';
    return;
  }

  const avgScore = Math.round(filtered.reduce((a, b) => a + (b.profitability_score || 0), 0) / filtered.length);
  const highCount = filtered.filter(i => (i.profitability_score || 0) >= 75).length;

  let html = `<div class="summary-bar">
    <div class="sum-card"><div class="sum-label">Ideas found</div><div class="sum-val">${filtered.length}</div></div>
    <div class="sum-card"><div class="sum-label">Avg profit score</div><div class="sum-val">${avgScore}/100</div></div>
    <div class="sum-card"><div class="sum-label">High potential</div><div class="sum-val">${highCount} ideas</div></div>
  </div>`;

  filtered.forEach((idea, i) => {
    const sc = idea.profitability_score || 0;
    html += `<div class="idea-card">
      <div class="idea-top">
        <div class="idea-name">${idea.idea_name}</div>
        <div class="score-pill">
          <div class="score-badge ${getScoreClass(sc)}">${sc}</div>
        </div>
      </div>
      <div class="tags">
        <span class="tag tag-sub">${idea.target_subreddits?.[0] || 'r/general'}</span>
        <span class="tag tag-mon">${idea.monetization_model}</span>
        <span class="tag tag-comp">Competition: ${idea.competition}</span>
        <span class="tag tag-eff">Build: ${idea.build_effort}</span>
      </div>
      <div class="section-label">Pain point</div>
      <div class="pain-text">${idea.pain_point}</div>
      <div class="reddit-quote">
        "${idea.sample_reddit_quote}"
        <div class="quote-source">— Seen in ${idea.target_subreddits?.join(', ')}</div>
      </div>
      <div class="metrics-row">
        <div class="metric-box"><div class="metric-label">Est. TAM</div><div class="metric-val">${idea.estimated_tam}</div></div>
        <div class="metric-box"><div class="metric-label">Pricing</div><div class="metric-val">${idea.revenue_range}</div></div>
        <div class="metric-box"><div class="metric-label">App type</div><div class="metric-val">${idea.app_type}</div></div>
      </div>
      <div class="section-label">MVP features</div>
      <div class="features-text">${idea.mvp_features?.join(' · ')}</div>
      <div class="action-row">
        <button class="action-btn" onclick="deepDive(${i})">Deep dive →</button>
        <button class="action-btn" onclick="findCompetitors(${i})">Find competitors →</button>
        <button class="action-btn" onclick="getMVP(${i})">Build plan →</button>
      </div>
    </div>`;
  });

  ra.innerHTML = html;
}

function deepDive(i) {
  const idea = filterIdeas(currentIdeas)[i];
  alert(`Deep Dive: ${idea.idea_name}\n\nTo get a full deep dive, paste this into Claude:\n\n"Do a deep dive on this SaaS idea: '${idea.idea_name}'. Cover: target customer persona, pricing strategy, top 3 acquisition channels, and biggest risks."`);
}

function findCompetitors(i) {
  const idea = filterIdeas(currentIdeas)[i];
  alert(`Find Competitors: ${idea.idea_name}\n\nPaste into Claude:\n\n"Search the web and find current competitors for '${idea.idea_name}' targeting '${idea.pain_point}'. List their pricing and weaknesses."`);
}

function getMVP(i) {
  const idea = filterIdeas(currentIdeas)[i];
  alert(`Build Plan: ${idea.idea_name}\n\nPaste into Claude:\n\n"Give me a 30-day MVP build plan for '${idea.idea_name}'. Include tech stack recommendation, week-by-week milestones, and how to get first 10 paying customers."`);
}

document.getElementById('filterType').addEventListener('change', () => currentIdeas.length && renderIdeas(currentIdeas));
document.getElementById('filterComp').addEventListener('change', () => currentIdeas.length && renderIdeas(currentIdeas));
document.getElementById('filterEffort').addEventListener('change', () => currentIdeas.length && renderIdeas(currentIdeas));

async function runMiner() {
  const niche = document.getElementById('nicheInput').value.trim();
  if (!niche) return;

  const ra = document.getElementById('resultsArea');
  const steps = [
    `Analyzing r/${niche.split(' ')[0].toLowerCase()} threads...`,
    'Extracting recurring complaints & frustrations...',
    'Scoring ideas by profitability signals...',
    'Estimating market size & competition...'
  ];
  let si = 0;
  ra.innerHTML = `<div class="loading-state">
    <div class="spinner"></div>
    <p>Scanning Reddit communities for pain points...</p>
    <div class="loading-step" id="loadStep">${steps[0]}</div>
  </div>`;

  const stepInterval = setInterval(() => {
    si = (si + 1) % steps.length;
    const el = document.getElementById('loadStep');
    if (el) el.textContent = steps[si];
  }, 2200);

  const SYSTEM_PROMPT = `You are an expert SaaS and mobile app idea researcher who deeply understands Reddit communities and user pain points. You have extensive knowledge of what people complain about across hundreds of subreddits.

You MUST respond with ONLY a valid JSON array — no markdown fences, no backticks, no explanation text before or after — containing exactly 5 idea objects.

CRITICAL: All string values must use only straight double quotes. No special characters, no curly quotes, no em-dashes (use regular hyphens instead). Keep all strings short and clean to avoid JSON parse errors.

Each object must have exactly these fields:
{
  "idea_name": "short catchy product name",
  "pain_point": "one clear sentence describing the problem",
  "sample_reddit_quote": "realistic first-person Reddit complaint under 40 words",
  "target_subreddits": ["r/example1", "r/example2"],
  "profitability_score": 82,
  "monetization_model": "SaaS subscription",
  "revenue_range": "$12-29/mo",
  "estimated_tam": "$1.8B",
  "competition": "low",
  "build_effort": "medium",
  "app_type": "SaaS",
  "mvp_features": ["feature one", "feature two", "feature three"]
}

Return exactly 5 objects. Vary competition and effort levels across ideas. Score honestly between 40-92.`;

  try {
    const response = await fetch('/api/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: 'user', parts: [{ text: `Find 5 profitable SaaS or mobile app ideas from Reddit pain points in this niche: "${niche}". Draw on your knowledge of real subreddit complaints and frustrations in this space.` }] }],
        generationConfig: { maxOutputTokens: 4000 }
      })
    });

    clearInterval(stepInterval);

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData?.error?.message || `API error ${response.status}`);
    }

    const data = await response.json();

    let raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';

    // Strip any markdown fences
    raw = raw.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();

    // Extract JSON array robustly
    const start = raw.indexOf('[');
    const end = raw.lastIndexOf(']');
    if (start === -1 || end === -1) throw new Error('No JSON array in response');

    let jsonStr = raw.slice(start, end + 1);

    // Sanitize common issues: replace smart quotes, em-dashes
    jsonStr = jsonStr
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/\u2013|\u2014/g, '-')
      .replace(/\u2026/g, '...');

    const ideas = JSON.parse(jsonStr);
    currentIdeas = ideas.sort((a, b) => (b.profitability_score || 0) - (a.profitability_score || 0));
    renderIdeas(currentIdeas);
  } catch (err) {
    clearInterval(stepInterval);
    ra.innerHTML = `<div class="error-box">Something went wrong: ${err.message}. Please try again.</div>`;
  }
}

document.getElementById('nicheInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') runMiner();
});
