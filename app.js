const taskInput = document.getElementById("task-input");
const form = document.getElementById("agent-form");
const trace = document.getElementById("trace");
const memoryList = document.getElementById("memory-list");
const promptButtons = document.querySelectorAll(".prompt-chip");

const memory = [];

promptButtons.forEach((button) => {
  button.addEventListener("click", () => {
    taskInput.value = button.dataset.prompt || "";
    taskInput.focus();
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const task = taskInput.value.trim();
  if (!task) {
    renderTrace([
      buildStep("system", "Missing task", "Give the agent a goal first so it has something to plan."),
    ]);
    return;
  }

  const result = runAgent(task);
  renderTrace(result.steps);
  renderMemory();
});

function runAgent(task) {
  const steps = [];

  steps.push(buildStep("planner", "Read the goal", `The agent received: "${task}"`));

  const tool = chooseTool(task);
  steps.push(buildStep("planner", "Choose a tool", `Best tool selected: ${tool.name}`));

  const observation = tool.run(task);
  steps.push(buildStep("tool", `Use ${tool.name}`, observation.details));

  const memoryFact = remember(task, observation.summary);
  if (memoryFact) {
    steps.push(buildStep("memory", "Store a memory", memoryFact));
  }

  steps.push(buildStep("answer", "Final response", observation.answer));

  return { steps };
}

function chooseTool(task) {
  const lowerTask = task.toLowerCase();

  if (containsMath(lowerTask)) {
    return {
      name: "Calculator",
      run: runCalculator,
    };
  }

  if (lowerTask.includes("study") || lowerTask.includes("learn") || lowerTask.includes("plan")) {
    return {
      name: "Study Planner",
      run: runStudyPlanner,
    };
  }

  return {
    name: "Summarizer",
    run: runSummarizer,
  };
}

function containsMath(task) {
  return /[\d+\-*/()]/.test(task) || task.includes("calculate") || task.includes("math");
}

function runCalculator(task) {
  const expression = extractExpression(task);

  if (!expression) {
    return {
      details: "The calculator tool could not find a clean arithmetic expression, so it asked for a clearer math question.",
      summary: "Needs a clearer expression for math.",
      answer: "I noticed this looks like a math task, but I need a clearer expression such as `18 * 7 + 44 / 2`.",
    };
  }

  try {
    const result = Function(`"use strict"; return (${expression})`)();
    return {
      details: `The calculator evaluated the expression \`${expression}\` and got \`${result}\`.`,
      summary: `Solved math expression ${expression} = ${result}.`,
      answer: `Result: ${result}\n\nWhy this matters: an agent can decide that a task needs a tool instead of guessing mentally.`,
    };
  } catch (error) {
    return {
      details: `The calculator rejected the expression \`${expression}\` because it was not safe or valid.`,
      summary: "Math expression was invalid.",
      answer: "I picked the calculator tool, but the expression was not valid enough to evaluate safely.",
    };
  }
}

function extractExpression(task) {
  const match = task.match(/[-+/*()\d.\s]+/g);
  if (!match) {
    return "";
  }

  const expression = match.join("").trim().replace(/\s+/g, " ");
  return /^[\d+\-*/().\s]+$/.test(expression) ? expression : "";
}

function runStudyPlanner(task) {
  const daysMatch = task.match(/(\d+)\s*-?\s*day/);
  const hoursMatch = task.match(/(\d+)\s*hour/);
  const days = daysMatch ? Number(daysMatch[1]) : 5;
  const hours = hoursMatch ? Number(hoursMatch[1]) : 2;
  const topic = extractTopic(task);
  const sessions = [];

  for (let index = 0; index < days; index += 1) {
    const dayNumber = index + 1;
    const focus = getStudyFocus(index, days, topic);
    sessions.push(`Day ${dayNumber}: ${hours} hour(s) on ${focus}.`);
  }

  return {
    details: `The study planner inferred a ${days}-day plan around "${topic}" with ${hours} hour(s) available per day.`,
    summary: `Built a ${days}-day study plan for ${topic}.`,
    answer: `Study plan for ${topic}:\n\n${sessions.join("\n")}\n\nThis shows how agents can turn vague goals into structured actions.`,
  };
}

function extractTopic(task) {
  const cleaned = task
    .replace(/make|build|create|give me|for|a|an/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  return cleaned.length > 80 ? `${cleaned.slice(0, 80)}...` : cleaned;
}

function getStudyFocus(index, totalDays, topic) {
  if (index === 0) {
    return `foundations and key concepts in ${topic}`;
  }

  if (index < totalDays - 2) {
    return `guided practice and short notes for ${topic}`;
  }

  if (index === totalDays - 2) {
    return `timed review and weak spots in ${topic}`;
  }

  return `final recap, flashcards, and confidence check for ${topic}`;
}

function runSummarizer(task) {
  const text = task.replace(/^summarize\s*(this)?\s*:?\s*/i, "").trim();
  const summary = summarizeText(text || task);

  return {
    details: "The summarizer split the text into key ideas and rewrote them into a shorter explanation.",
    summary: `Summarized text about: ${summary}`,
    answer: `Summary: ${summary}\n\nThis is the simplest form of an AI workflow: take input, transform it, and return a useful result.`,
  };
}

function summarizeText(text) {
  const cleaned = text.replace(/\s+/g, " ").trim();
  const sentences = cleaned.split(/[.!?]+/).map((sentence) => sentence.trim()).filter(Boolean);
  const firstTwo = sentences.slice(0, 2).join(". ");

  if (firstTwo) {
    return `${firstTwo}.`;
  }

  return cleaned.length > 120 ? `${cleaned.slice(0, 117)}...` : cleaned;
}

function remember(task, summary) {
  const fact = {
    task,
    summary,
    timestamp: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
  };

  memory.unshift(fact);
  if (memory.length > 5) {
    memory.pop();
  }

  return `Saved a short memory: "${summary}"`;
}

function renderTrace(steps) {
  trace.innerHTML = "";
  steps.forEach((step, index) => {
    const article = document.createElement("article");
    article.className = "trace-item";
    article.style.animationDelay = `${index * 80}ms`;
    article.innerHTML = `
      <span class="trace-label">${step.stage}</span>
      <h3 class="trace-title">${step.title}</h3>
      <p class="trace-body">${escapeHtml(step.body).replace(/\n/g, "<br>")}</p>
    `;
    trace.appendChild(article);
  });
}

function renderMemory() {
  if (!memory.length) {
    memoryList.innerHTML = '<p class="memory-empty">No memory yet. Run a task to populate it.</p>';
    return;
  }

  memoryList.innerHTML = memory
    .map(
      (item) => `
        <article class="memory-item">
          <h3>${escapeHtml(item.timestamp)}</h3>
          <p><strong>Task:</strong> ${escapeHtml(item.task)}</p>
          <p><strong>Memory:</strong> ${escapeHtml(item.summary)}</p>
        </article>
      `
    )
    .join("");
}

function buildStep(stage, title, body) {
  return { stage, title, body };
}

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
