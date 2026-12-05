<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture
- Keep task rules and the deterministic Spanish task analyzer in browser-safe modules; use the requested offline fallback without external AI calls.
- Keep the legacy offline LocalStorage provider for recovery; authenticated workspaces use owner-scoped Cloud persistence and never silently import browser data into an account. This prevents cross-account leakage.
- Use independent urgency and importance flags for Eisenhower placement and derive progress from subtask checkboxes.
- Use dnd-kit for accessible desktop dragging and a status selector for mobile movement.
- Use a shared task workspace across separately addressable content routes, so navigation and presentation remain consistent.
- Define all visual roles in src/styles.css and use the existing Button and Dialog primitives for actions.

- Keep account forms validated with shared Zod schemas and all private server functions behind requireSupabaseAuth; RLS scopes each profile and task workspace to its owner.
- Derive delivery reminders from optional calendar dates (next three local days and overdue), excluding completed tasks; no periodic database mutation is needed.
- Store private avatar data with the profile after validating supported image signatures and size; never accept arbitrary remote avatar URLs.
- Keep signed-in content under the managed client-only authenticated layout; the public root is the entry screen and the named dashboard avoids duplicate root routes.
- Keep the managed app at the origin root, without a GitHub Pages asset prefix; prefixed server-function requests otherwise miss the Cloud handler. Redirect legacy prefixed page URLs to their matching root routes.

- Use a dedicated task creation dialog and browser-safe validated draft builder for all manual entry points; stage attachments locally until submission so cancelling never uploads files.
