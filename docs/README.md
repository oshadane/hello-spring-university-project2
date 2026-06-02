# Hello Spring - Agent Documentation Pack

This folder contains the starting Markdown files for using Codex or any AI development agent safely on the **Hello Spring - AI Integrated Smart Fashion E-Commerce Platform**.

The project direction is:

- **Frontend web:** Next.js + Tailwind CSS
- **Backend:** Spring Boot modular monolith
- **Database:** PostgreSQL
- **Mobile app:** React Native Expo
- **AI image classifier:** Separate Python microservice
- **AI chatbot:** Spring Boot integration with Groq/DeepSeek API
- **Roles:** Owner, Stock Manager, Customer, Guest

## How to use with Codex

Before asking Codex to generate code, paste or attach these docs into the project workspace.

Recommended order:

1. `01-project-overview.md`
2. `02-architecture.md`
3. `03-modules-and-boundaries.md`
4. `04-role-permissions.md`
5. `05-database-schema.md`
6. `06-api-contract.md`
7. `07-coding-standards.md`
8. `08-codex-agent-rules.md`
9. `09-sprint-tasks.md`

## Important rule

Do not ask the agent to build the full project at once.

Use small prompts like:

> Implement only the product module according to `05-database-schema.md` and `06-api-contract.md`. Do not modify auth, appointment, or inventory modules.

