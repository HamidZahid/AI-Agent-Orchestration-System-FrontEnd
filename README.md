# AI Agent Orchestration System - Frontend

A modern, production-ready Next.js frontend for the AI Agent Orchestration System. This application allows users to process and analyze text using multiple AI agents in sequential or parallel mode.

## Features

- 🚀 **Text Processing**: Process text with AI agents (Summarizer, Sentiment Analysis, Entity Extraction)
- 📊 **Result Management**: View, filter, and paginate through results
- 🎨 **Modern UI**: Built with shadcn/ui and Tailwind CSS
- 📱 **Responsive Design**: Mobile-first, works on all screen sizes
- ⚡ **Fast Performance**: Optimized with Next.js 14 App Router
- 🎯 **Type Safety**: Full TypeScript support
- 🔔 **Toast Notifications**: User feedback for all actions
- 📋 **Export & Copy**: Export results as JSON or copy to clipboard

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **HTTP Client**: Axios
- **Date Formatting**: date-fns
- **Icons**: Lucide React
- **Syntax Highlighting**: react-syntax-highlighter

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

OR

- Docker and Docker Compose (for containerized deployment)

### Installation

#### Option 1: Local Development

1. Clone the repository
```bash
git clone <repository-url>
cd frontend
```

2. Install dependencies
```bash
npm install
# or
yarn install
```

3. Create environment file
```bash
cp .env.local.example .env.local
```

4. Update `.env.local` with your API base URL:
```
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

5. Run the development server
```bash
npm run dev
# or
yarn dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

#### Option 2: Docker (Recommended for Production)

See [README.docker.md](./README.docker.md) for detailed Docker instructions.

Quick start:

```bash
# Build and run
docker-compose up -d
```

The application will be available at [http://localhost:3000](http://localhost:3000)

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
frontend/
├── app/
│   ├── layout.tsx              # Root layout with providers
│   ├── page.tsx                # Home page
│   ├── results/
│   │   ├── page.tsx            # Results list page
│   │   └── [id]/page.tsx       # Individual result detail page
│   └── api/
│       └── config.ts           # API configuration
├── components/
│   ├── ui/                     # shadcn/ui components
│   ├── ProcessingForm.tsx      # Main text input form
│   ├── ResultCard.tsx          # Display single result
│   ├── ResultsList.tsx         # Display results list with pagination
│   ├── AgentResultViewer.tsx   # Show individual agent results
│   ├── LoadingSpinner.tsx      # Loading states
│   └── ErrorBoundary.tsx       # Error handling component
├── hooks/
│   ├── useProcessText.ts       # Custom hook for text processing
│   └── useResults.ts           # Custom hook for fetching results
├── lib/
│   ├── api.ts                  # API client functions
│   ├── utils.ts                # Utility functions
│   └── types.ts                # TypeScript types/interfaces
└── styles/
    └── globals.css             # Global styles with Tailwind
```

## Usage

### Processing Text

1. Navigate to the home page
2. Enter text in the textarea (minimum 10 characters, maximum 5000 characters)
3. Select orchestration mode (Sequential or Parallel)
4. Click "Process Text"
5. You'll be redirected to the result detail page upon success

### Viewing Results

- **Recent Results**: View the last 5 results on the home page
- **All Results**: Navigate to `/results` to see all results with pagination
- **Result Details**: Click on any result to view full details including:
  - Summary
  - Sentiment analysis
  - Extracted entities
  - Individual agent results with JSON output
  - Metadata (request ID, timestamps, execution times)

### Exporting Results

From the result detail page:
- **Copy JSON**: Copy the result data to clipboard
- **Export JSON**: Download the result as a JSON file

## API Endpoints

The frontend expects the following API endpoints:

- `POST /process` - Process text
- `GET /results/:id` - Get a single result by ID
- `GET /results?page=1&limit=10` - Get paginated results

## Development

### Linting

```bash
npm run lint
```

### Type Checking

TypeScript will automatically check types during development and build.

## Contributing

1. Follow the existing code style
2. Use TypeScript for all new code
3. Follow React best practices
4. Ensure accessibility (ARIA labels, keyboard navigation)
5. Test on multiple screen sizes

## License

[Your License Here]

