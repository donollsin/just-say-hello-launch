# Gift Field Two Pathways - Planning Document

## 🌿🍄 Concept Overview

The **Gift Field** is a free initiation flow where new users complete three daily posts (the "Three Hellos"). Users choose between two experiential paths:

- **🌿 Plant Path** - The green, photosynthetic world (above-ground)
- **🍄 Fungal Path (Wood Wide Web)** - The underground, mycelial world (below-ground)

Both flows are structurally identical but use different imagery and language.

---

## 🎯 User Journey Flow

1. Enter App (First Time User)
2. Gift Field Welcome Screen
3. Pathway Selection: Choose Your Journey
   - 🌿 Plant Path OR 🍄 Fungal Path
4. Complete 3 Hellos (Path-Specific Prompts)
   - Day 1, 2, 3
5. Completion Celebration
6. Community Membership Choice
   - General Support Member (lighter)
   - Committed Student/Apprentice (deeper)
7. Optional: Experience the Other Path?

---

## 🗄️ Database Schema Requirements

### New User Profile Fields

```typescript
giftFieldStatus: 'incomplete' | 'plant_complete' | 'fungal_complete' | 'both_complete'
chosenPath: 'plant' | 'fungal' | null
completedPaths: string[] // ['plant'] or ['fungal'] or ['plant', 'fungal']
threeHellosCount: number // 0, 1, 2, or 3
membershipLevel: 'support' | 'student' | null
giftFieldStartedAt: DateTime?
giftFieldCompletedAt: DateTime?
```

---

## 🎨 Visual Design Framework

### 🌿 Plant Path Theme
- **Colors:** Fresh greens, golden yellows, sky blues
- **Language:** "Reaching," "Growing," "Blooming," "Photosynthesis"
- **Icons:** 🌿 Leaves, ☀️ Sun, 🌱 Sprouts
- **Mood:** Light, airy, upward, expansive

### 🍄 Fungal Path Theme
- **Colors:** Deep earth tones, rich browns, mycelial whites
- **Language:** "Weaving," "Connecting," "Networking," "Mycelium"
- **Icons:** 🍄 Mushrooms, 🕸️ Networks, 🌰 Roots
- **Mood:** Deep, underground, intimate, interconnected

---

## 📱 Pages to Build

1. `/gift-field-welcome` - Introduction page
2. `/gift-field-pathways` - Choose your path
3. `/gift-field/plant/hello-1` (2, 3) - Daily greeting pages
4. `/gift-field/fungal/hello-1` (2, 3) - Daily greeting pages
5. `/gift-field-complete` - Celebration page
6. `/gift-field-membership` - Membership choice

---

## 🔧 Technical Implementation Phases

### Phase 1: Database & Schema
- Update Prisma schema with new fields
- Run migration
- Update TypeScript types

### Phase 2: Core Pages
- Create Gift Field welcome page
- Create pathway selection page
- Create daily hello template (reusable)
- Create completion celebration page
- Create membership choice page

### Phase 3: Routing & Flow
- Add routes to App.tsx
- Implement navigation logic
- Add route guards (prevent skipping steps)
- Handle progress tracking

### Phase 4: UI Components
- PathwayCard component
- ProgressIndicator component
- PathTheme wrapper component
- CompletionBadge component

### Phase 5: State Management
- Track chosen path
- Track hello completion count
- Handle path switching
- Persist progress to database

### Phase 6: Conditional Rendering
- Path-specific prompts
- Path-specific imagery
- Path-specific color schemes
- Path-specific language

### Phase 7: Integration
- Connect to existing daily greeting functionality
- Link to membership/subscription system
- Integrate with world map
- Analytics tracking

---

## 📝 Example Prompts

### Plant Path Day 1:
**"First Hello: Choose Your Plant Teacher"**

Find a plant that calls to you today. It might be:
- A houseplant reaching toward light
- A tree standing in your neighborhood
- A flowering plant in full bloom

What plant has captured your attention?

### Fungal Path Day 1:
**"First Hello: Sense the Underground"**

Find evidence of the fungal kingdom. It might be:
- Mushrooms fruiting from wood or soil
- Moss and lichen partnerships
- The base of a tree with mycorrhizal connections

What fungal presence can you sense today?

---

## 🎯 Design Decisions

### Pathway Lock-in
- Users commit to chosen path for 3 hellos
- After completion, can experience other path
- No penalty or hierarchy between paths

### Membership Levels
- Same options regardless of path chosen
- General Support Member (free/low tier)
- Committed Student/Apprentice (paid tier)

### Progress Tracking
- Count toward 3 hellos
- Can complete over multiple days
- Progress persists in database

---

## 💡 Key Principles

- Keep both paths truly equal in value
- Neither path feels "lesser"
- Allow users to experience both
- Celebrate completion of either/both
- Make choice meaningful but not permanent
- Different perspectives, not different levels

---

*This is a living document and will evolve as we build.*
