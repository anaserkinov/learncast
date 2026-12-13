# Learncast Admin - AI Coding Guidelines

## Project Overview
**Learncast Admin Hub** is a React+TypeScript admin dashboard for managing educational topics and lessons with audio playback. Built with Vite, shadcn-ui, and Tailwind CSS. This is a Lovable-generated project designed for rapid iteration.

### Tech Stack
- **Framework**: Vite + React 18 + TypeScript
- **UI Library**: shadcn-ui (Radix UI primitives + Tailwind CSS)
- **Routing**: React Router v6
- **State Management**: React Context (Auth, Audio), React Query v5
- **Forms**: React Hook Form + Zod validation
- **HTTP Client**: Custom ApiClient (in `src/lib/api.ts`)
- **i18n**: i18next (currently English only)
- **Dev Server**: Runs on `http://127.0.0.1` port 80 (Vite config)

---

## Architecture Patterns

### API Communication & Token Management
**File**: `src/lib/api.ts` - Custom `ApiClient` singleton with automatic token refresh

**Key behaviors**:
- Expects backend responses in `BaseResponse` format: `{ code: 0|non-zero, message?: string, data: T }`
- `code === 0` = success, anything else = error (throws with message)
- Tokens stored in localStorage (`access_token`, `refresh_token`)
- **Auto-refresh**: On 401 status, client automatically calls `/admin/auth/refresh-token` and retries request
- All requests include `Authorization: Bearer {accessToken}` header
- FormData bodies skip `Content-Type` header; JSON bodies get `application/json`

**Usage pattern** (see Dashboard.tsx):
```typescript
const response = await apiClient.request<ResponseType>(
  `/admin/endpoint?query=params`
);
```

### Authentication & Protected Routes
**Files**: `src/contexts/AuthContext.tsx`, `src/App.tsx`

- Auth state persisted in localStorage (`user` object + tokens)
- `ProtectedRoute` wrapper checks `useAuth()` hook; redirects unauthenticated users to `/` (login)
- Login endpoint: `POST /admin/auth/signin` with `telegram_data` (Telegram bot integration)
- Logout calls `POST /admin/auth/logout` then clears tokens even if request fails

### Audio Playback System
**File**: `src/contexts/AudioContext.tsx` - Global audio state with HTML5 Audio API

- Singleton HTML5 `<audio>` element managed in context
- Tracks: `currentAudio` (URL, title, topicTitle, duration), `isPlaying`, `currentTime`
- Used by AudioPlayer component to display player UI
- **Key insight**: Audio player in App.tsx runs globally outside page routes

### Page Routing
**File**: `src/App.tsx` - All routes defined here

Routes follow pattern:
- `/` - Login (public)
- `/dashboard` - Topic list (protected)
- `/topics/create` - New topic form (protected)
- `/topics/:topicId/edit` - Topic edit form (protected)
- `/topics/:topicId` - Topic detail view (protected)
- `/topics/:topicId/lessons/create` - Lesson creation (protected)
- `/topics/:topicId/lessons/:lessonId/edit` - Lesson edit (protected)

**Important**: Add ALL custom routes ABOVE the catch-all `*` route (see comment in App.tsx).

### UI Component Strategy
- All shadcn-ui components in `src/components/ui/` (don't edit—regenerate with shadcn CLI if needed)
- Custom components in `src/components/` (Layout.tsx, AudioPlayer.tsx, NavLink.tsx)
- Use `@` alias for absolute imports (resolved to `src/` via Vite config)
- Tailwind + class-variance-authority for variant-based styling

### Data Fetching & Pagination
**Pattern** (see Dashboard.tsx, TopicDetail.tsx):
- Use `usePagination()` hook to access persistent pagination state stored in context
- Pagination state is automatically maintained per page:
  - Dashboard: `dashboardPagination` (page, limit) - persists when navigating away and back
  - Topic Lessons: `topicLessonsPagination[topicId]` (page, limit) - persists per topic
- Update pagination with `setDashboardPagination()` or `setTopicLessonsPagination(topicId, state)`
- Backend returns paginated responses: `{ items: T[], total: number, has_next: boolean }`
- **No longer use `useSearchParams()`** for pagination state (use context instead)

---

## Key File Locations & Responsibilities

| File | Purpose |
|------|---------|
| `src/lib/api.ts` | ApiClient singleton, token management, auto-refresh logic |
| `src/lib/config.ts` | `API_BASE_URL` environment config |
| `src/contexts/AuthContext.tsx` | Auth state, login/logout, `useAuth()` hook |
| `src/contexts/AudioContext.tsx` | Audio player state, `useAudio()` hook |
| `src/contexts/PaginationContext.tsx` | Persistent pagination state, `usePagination()` hook |
| `src/components/Layout.tsx` | Shared header + sidebar layout wrapper |
| `src/pages/Dashboard.tsx` | Topic list with pagination & search example |
| `src/i18n/config.ts` | i18next initialization (extensible for locales) |
| `tailwind.config.ts` | Tailwind theme (includes `gradient-primary` custom class) |
| `vite.config.ts` | Dev server (port 80), `@` alias, component tagger plugin |

---

## Developer Workflows

### Local Development
```bash
npm ci               # Install dependencies (package-lock.json; npm only)
npm run dev          # Start Vite dev server on http://127.0.0.1
npm run build        # Production build (outputs to dist/)
npm run build:dev    # Dev-mode build with source maps
npm run lint         # Run ESLint
npm run preview      # Serve production build locally
```

### Adding New Pages
1. Create component in `src/pages/YourPage.tsx`
2. Import in `src/App.tsx` and add route above `*` catch-all
3. Wrap in `<ProtectedRoute>` if auth required
4. Use `useNavigate()` for programmatic navigation

### Adding UI Components
- Existing shadcn-ui components in `src/components/ui/` (don't edit)
- To add new shadcn component: Use shadcn-ui CLI (project has Tailwind + React setup)
- Compose using existing shadcn components; avoid reinventing UI patterns

### Environment Configuration
- API endpoint in `src/lib/config.ts` - set `API_BASE_URL` before build
- Currently hardcoded to `http://127.0.0.1:3000` (local backend)

---

## Code Style & Conventions

- **Naming**: camelCase for variables/functions, PascalCase for React components/types
- **Imports**: Use `@/` alias for src-relative imports (absolute, not relative paths)
- **Type Safety**: Always type API responses, component props, context values
- **Error Handling**: Use `toast()` from `useToast()` hook for user-facing errors (see Dashboard.tsx example)
- **Forms**: Use React Hook Form + Zod for validation (components exist, examples in codebase)
- **Async**: Use async/await; wrap API calls in try/catch with fallback toast notifications
- **Lovable Tag Integration**: Dev server includes `lovable-tagger` plugin for component tracking (don't remove)

---

## Important Constraints & Gotchas

1. **Token Refresh Coordination**: Multiple simultaneous 401 responses are handled by `isRefreshing` flag + `refreshPromise` queue—don't bypass this in new API utilities
2. **Audio Context Global Scope**: Audio player component is outside Routes; ensure audio state persists across page navigation
3. **Protected Route Loading State**: `ProtectedRoute` shows "Loading..." during auth check—avoid race conditions by checking `isLoading` in components
4. **Port 80 Dev Server**: Vite configured to run on port 80 (not 3000)—requires appropriate permissions or adjustment for local dev
5. **Lovable Sync**: Project syncs with Lovable platform; direct GitHub edits should use PR workflow for integration
6. **FormData Requests**: If sending file uploads, use FormData body and apiClient will skip `Content-Type` header automatically

---

## Quick Reference: Common Tasks

### Fetch data with error handling
```typescript
const { toast } = useToast();
try {
  const data = await apiClient.request<MyType>('/admin/endpoint');
} catch (error) {
  toast({ title: 'Error', description: error instanceof Error ? error.message : 'Failed', variant: 'destructive' });
}
```

### Use auth state
```typescript
const { user, logout, isLoading } = useAuth();
```

### Play audio
```typescript
const { play } = useAudio();
play(audioUrl, 'Lesson Title', 'Topic Title', durationInSeconds);
```

### Navigate with pagination state
```typescript
const { dashboardPagination, setDashboardPagination, topicLessonsPagination, setTopicLessonsPagination } = usePagination();

// Update dashboard pagination
setDashboardPagination({ page: 2, limit: 50 });

// Update topic lessons pagination
setTopicLessonsPagination(topicId, { page: 3, limit: 20 });

// Access saved pagination
const currentPage = dashboardPagination.page;
const topicPage = topicLessonsPagination[topicId]?.page || 1;
```
