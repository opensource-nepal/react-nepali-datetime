# Contributing Guide

Thank you for your interest in contributing to the **react-nepali-datetime** project!
Your contributions will help improve and enhance this library.
Please take a moment to review the following guidelines before getting started.

## Prerequisites

Before contributing, ensure that you have the following:

- **Node.js** (latest 22, 24 or 26 for tests). Download it from the [official Node.js website](https://nodejs.org/)
  or use `nvm` to manage multiple Node.js versions. CI also checks builds on Node 18 and 20.
- **npm** installed (comes with Node.js).

## Getting Started

To set up the project on your local machine, follow these steps:

1. **Fork** the repository on GitHub.
2. **Clone** the forked repository to your local machine:

   ```bash
   git clone https://github.com/<your-username>/react-nepali-datetime.git
   cd react-nepali-datetime
   ```

3. **Install dependencies**:

   ```bash
   npm install
   ```

4. **Verify your setup**:

   - Start the development server:

     ```bash
     npm run dev
     ```

   - Run lint checks:

     ```bash
     npm run lint
     ```

   - Run the component tests with Vitest:

     ```bash
     npm test
     ```

     Use `npm run coverage` to run the same tests with coverage for all library
     files, including files the tests never import. Open `coverage/index.html`
     to see uncovered lines. The demo app is excluded.

     CI tests the latest React 19 on Node 24 and React 18 on Node 22. Node 26
     and Bun test the version in `package-lock.json`. All builds use the lockfile.

   - Build the project for production:

     ```bash
     npm run build
     ```

5. **Start contributing** by making the necessary changes to the codebase.

### Checking Bun compatibility

CI also runs the component tests in Nepal time with the latest stable
[Bun](https://bun.sh/). To reproduce that job in a clean checkout:

```bash
bun install --frozen-lockfile --no-save --ignore-scripts
bun --bun run build
TZ=Asia/Kathmandu bun --bun run test
```

This uses `package-lock.json` and skips the npm `prepare` hook. The `--bun`
flag runs the build tools and Vitest with Bun.

## Pull Requests

We welcome and appreciate pull requests from the community. To contribute:

1. **Fork** the repository and create a new branch based on the `main` branch:

   ```bash
   git checkout -b <your-branch-name>
   ```

2. **Write tests** for your changes if applicable.
3. **Follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/)** for commit messages.  
   Examples:

   - `feat: add JSON parser`
   - `fix(parser): resolve parsing issue`

4. **Push** your branch to your forked repository:

   ```bash
   git push origin <your-branch-name>
   ```

5. **Create a Pull Request**:

   - Open a pull request from your branch to the `main` branch of the original repository.
   - Provide a clear and concise description of the changes, along with relevant context.

6. **Review & Feedback**:

   - Participate in the code review process and address any feedback promptly.

## License

By contributing to this project, you agree that your contributions will be licensed under the **GPL-3.0 License**.  
Refer to the [LICENSE](./LICENSE) file for more details.

## Other Ways to Contribute

Even if you don’t contribute code, you can still help:

- **Spread the word** about this library.
- Write a blog or article about how you use this project.
- Share your best practices, examples, or ideas with us.

Thank you for contributing to **react-nepali-datetime**! 🎉
