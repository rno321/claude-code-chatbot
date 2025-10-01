# Contributing to Prefect Workflow Generator

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/YOUR_USERNAME/claude-code-chatbot.git`
3. Create a branch: `git checkout -b feature/your-feature-name`
4. Make your changes
5. Test your changes
6. Commit: `git commit -m "Add your feature"`
7. Push: `git push origin feature/your-feature-name`
8. Create a Pull Request

## Development Setup

See [SETUP.md](./SETUP.md) for detailed setup instructions.

Quick start:

```bash
npm install
cp .env.example .env.local
# Edit .env.local with your API keys
npm run dev
```

## Code Style

- Use TypeScript for all new code
- Follow the existing code style
- Use meaningful variable and function names
- Add comments for complex logic
- Keep functions small and focused

### TypeScript Guidelines

```typescript
// Good: Explicit types
function processWorkflow(
  name: string,
  config: WorkflowConfig
): Promise<Deployment> {
  // ...
}

// Avoid: Any types
function processWorkflow(name: any, config: any): any {
  // ...
}
```

### React Guidelines

```typescript
// Good: Functional components with TypeScript
interface ChatMessageProps {
  message: Message;
  onReply: (text: string) => void;
}

export function ChatMessage({ message, onReply }: ChatMessageProps) {
  // ...
}
```

## Project Structure

- `app/` - Next.js pages and API routes
- `components/` - React components
- `lib/` - Core business logic
  - `chatbot/` - AI chatbot logic
  - `mcp/` - MCP tool clients
  - `sandbox/` - Sandbox orchestration
  - `integrations/` - External service integrations
  - `communication/` - Bidirectional communication
  - `deployment/` - Deployment orchestration

## Commit Messages

Use clear, descriptive commit messages:

```
Good:
- "Add support for scheduled workflows"
- "Fix sandbox cleanup race condition"
- "Improve error handling in GitHub client"

Avoid:
- "Update code"
- "Fix bug"
- "Changes"
```

### Commit Message Format

```
type(scope): description

[optional body]

[optional footer]
```

Types:

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Code style changes
- `refactor`: Code refactoring
- `test`: Tests
- `chore`: Maintenance

Examples:

```
feat(chatbot): add support for workflow templates

fix(sandbox): prevent race condition in cleanup
Closes #123

docs(readme): update installation instructions
```

## Testing

### Before Submitting

1. Run the linter: `npm run lint`
2. Test manually:
   - Create a simple workflow
   - Create a complex workflow
   - Test error scenarios
3. Check that all features still work

### Writing Tests

```typescript
// Example test structure
describe("ChatbotAgent", () => {
  it("should process user messages", async () => {
    const agent = new ChatbotAgent();
    const result = await agent.processMessage("Create a workflow", []);
    expect(result.response).toBeDefined();
  });

  it("should detect when ready for sandbox", async () => {
    // Test implementation
  });
});
```

## Pull Request Process

1. **Update Documentation**: If you add features, update README.md
2. **Test Thoroughly**: Ensure your changes don't break existing functionality
3. **Keep PRs Focused**: One feature/fix per PR
4. **Describe Changes**: Write a clear PR description explaining what and why

### PR Checklist

- [ ] Code follows project style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No new warnings or errors
- [ ] Tested manually
- [ ] Related issues referenced

## Feature Requests

Have an idea? Open an issue with:

- Clear description of the feature
- Use case / problem it solves
- Proposed implementation (optional)
- Examples (optional)

## Bug Reports

Found a bug? Open an issue with:

- Clear description
- Steps to reproduce
- Expected behavior
- Actual behavior
- Environment details (OS, Node version, etc.)
- Screenshots (if applicable)

## Code Review

All submissions require review. We review for:

- Code quality
- Functionality
- Security
- Performance
- Documentation

## Areas for Contribution

### Easy (Good First Issues)

- Documentation improvements
- UI/UX enhancements
- Error message improvements
- Test coverage

### Medium

- New MCP tool integrations
- Additional workflow templates
- Enhanced error handling
- Performance optimizations

### Advanced

- Multi-tenancy support
- Visual workflow designer
- Advanced monitoring
- Scaling improvements

## Questions?

- Open a GitHub Discussion
- Check existing issues
- Review documentation

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Code of Conduct

- Be respectful and inclusive
- Focus on constructive feedback
- Help others learn and grow
- Assume good intentions

Thank you for contributing! 🎉
