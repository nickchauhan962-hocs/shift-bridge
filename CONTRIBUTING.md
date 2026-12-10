# Contributing to ShiftBridge

Thank you for your interest in contributing to **ShiftBridge**.

## Development Principles

1. **Solve real operational problems** — keep workflows grounded in frontline clarity and accountability.
2. **Maintain clean separation of concerns** — keep domain logic (`src/lib/domain-service.ts`), persistence (`src/lib/repository.ts`), and UI (`src/components/`, `src/app/`) decoupled.
3. **Preserve brand consistency** — use the approved white-first Cobalt (`#244BD7`) & Royal Violet (`#7656D6`) palette and reserve amber (`#D9952B`) for actual warning states.
4. **Never commit secrets or real customer/employee data** — use fictional demonstration data only.

## Local Setup

```bash
npm ci
npm run dev
```

On Windows PowerShell where `.ps1` execution is restricted, use `npm.cmd`:

```powershell
npm.cmd ci
npm.cmd run dev
```

## Verification Before Opening a Pull Request

Run all checks locally and ensure they pass:

```bash
npm run typecheck
npm test
npm run build
```

## Pull Request Guidelines

- Keep changes focused and incremental.
- Add or update Vitest tests in `src/lib/` when modifying issue or handover business logic.
- Update relevant documentation in `docs/` if architectural or scope decisions change.
