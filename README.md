# Agent Lab

Agent Lab is a small beginner-friendly project that helps you understand how AI agents work.

Instead of jumping straight into a backend setup, this project teaches the core agent pattern in the browser:

- read a goal
- choose a tool
- use the tool
- store memory
- return a final answer

## Why this is a good first AI project

If you are just starting, "agents" can feel abstract. This project makes the pattern visible.

You can:

- type in a task
- watch the agent trace step-by-step
- see which tool it selected
- understand how memory fits into the workflow

This is not a full LLM-powered production agent yet. It is a clean learning project that gives you the right mental model first.

## Features

- Browser-based interface with no install required
- Agent trace panel showing planner, tool use, memory, and final answer
- Built-in tools:
  - calculator
  - study planner
  - summarizer
- Lightweight memory across recent tasks
- Responsive design for desktop and mobile

## Run it

Because this project is plain HTML, CSS, and JavaScript, you can run it by opening `index.html` in your browser.

## Files

- `index.html` - app structure
- `styles.css` - layout and visual design
- `app.js` - agent loop, tool selection, memory, and rendering

## What an agent is

A simple way to think about an AI agent:

1. It receives a goal.
2. It decides what action is useful.
3. It uses a tool or workflow.
4. It observes the result.
5. It returns an answer.

Large language models become more useful when you connect them to tools, memory, and structured decision-making.

## Next upgrade ideas

When you install Python or Node later, you can upgrade this project into a real OpenAI-powered agent by:

- adding an API-backed chat endpoint
- sending the user goal to an OpenAI model
- letting the model choose tools through function calling
- replacing the simulated planner with live model output
- saving memory to a file or database

## GitHub portfolio tip

This is a good first repo because it is:

- understandable
- visual
- easy to demo
- related to modern AI workflows

You can improve it over time as you learn more.
