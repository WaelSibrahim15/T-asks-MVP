# Action Plan Generator

An AI-powered project planning tool that decomposes high-level goals into structured, scheduled roadmaps with dependency-based timelines and deadline compression.

## Features

- 🧠 **AI-Powered Decomposition**: Uses OpenAI GPT-4o-mini to break down project topics into logical phases and actionable tasks.
- 📅 **Smart Scheduling**: Automatically calculates start and end dates for all tasks based on durations and dependencies.
- 📉 **Deadline Compression**: Flexibly scales task durations to fit your projects into a specified hard deadline.
- ⏲️ **Availability-Aware**: Accounts for your total available hours and project duration.
- 🛠️ **Detailed Tasks**: Every task includes clear outcomes and specific subtasks with definitions of done.
- ⚠️ **Risk Management**: Automatically identifies potential risks and proposes mitigation strategies.

## Getting Started

### Prerequisites

- Node.js (v18+)
- npm or yarn
- An OpenAI API Key

### Installation

1. Clone the repository or download the source code.
2. Navigate to the `plan-gen` directory:
   ```bash
   cd plan-gen
   ```
3. Install dependencies:
   ```bash
   npm install
   ```

### Configuration

Create a `.env.local` file in the `plan-gen` directory and add your OpenAI API key:

```env
OPENAI_API_KEY=your_openai_api_key_here
```

### Running the App

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to start generating plans.

## Tech Stack

- **Framework**: [Next.js 15+](https://nextjs.org/)
- **AI**: [OpenAI SDK](https://github.com/openai/openai-node) (Structured Outputs)
- **Validation**: [Zod](https://zod.dev/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Date Handling**: Native JS UTC Dates
