
# 🛡️ Incident Tracker Pro

A world-class engineering operations hub designed for high-performance DevOps and SRE teams. This dashboard provides real-time visibility into production incidents, featuring AI-powered remediation suggestions.

## 🚀 Features

- **Executive Dashboard**: Instant metrics on SEV1 counts, open incidents, and system health.
- **AI-Powered Insights (Gemini 3 Flash)**: Integrated with **Google Search Grounding** to provide real-time, context-aware troubleshooting steps and verified documentation links.
- **Advanced Filtering**: Slice and dice incident data by service, severity, or status.
- **Live Search**: High-performance search across titles, owners, and services.
- **Modern UI**: Built with React, Tailwind CSS, and Lucide Icons for a premium developer experience.

## 🛠️ Tech Stack

- **React 19** (via ESM)
- **Tailwind CSS** (Utility-first styling)
- **Google GenAI SDK** (Gemini 3 Flash + Search Grounding)
- **Lucide React** (Iconography)

## 📦 Local Setup

Since this project uses modern browser-native ES modules, it requires a local web server to run.

1. **Clone the repository:**
   ```bash
   git clone https://github.com/YOUR_USERNAME/incident-tracker-pro.git
   cd incident-tracker-pro
   ```

2. **Serve the application:**
   - **Using VS Code**: Install the "Live Server" extension, right-click `index.html`, and select "Open with Live Server".
   - **Using Node.js**: Run `npx serve .` in the root directory.

## 🤖 AI Integration

The "Smart Fix" feature utilizes Google Search grounding to ensure remediation steps are based on current technical documentation. Ensure your environment provides a valid `API_KEY`.

---
*Built for excellence in Engineering Operations.*
