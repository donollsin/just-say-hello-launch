# Day 1 Title Update Implementation Plan

## Issue Identified
User wants to update the title for Day 1 content from "Attuning with a dear friend (almost 40 years later)" to "Begin your day by saying hello" while keeping all other elements unchanged.

## Objective
Update only the Day 1 title to match the content theme, while preserving:
- "Plant Connection Experience" main page title
- Progress circle showing completion percentage
- "Begin Plant Connection" button
- All existing content and functionality
- Day 2 and Day 3 sections unchanged

## Current State Analysis
- File: `client/src/pages/challenge-simple.tsx`
- Day 1 current title: "Attuning with a dear friend (almost 40 years later)"
- Day 1 content: Morning ritual text (correct - should remain unchanged)
- Day 2: "Lived Cognition (Varela)" (should remain unchanged)
- Day 3: "The Circle Completes" (should remain unchanged)

## Change Required

### Day 1 Title Update
**Current title:**
```
<strong>Attuning with a dear friend (almost 40 years later)</strong>
```

**New title:**
```
<strong>Begin your day by saying hello</strong>
```

### Content to Preserve (No Changes)
- The morning ritual paragraph content should remain exactly as is
- All other page elements (progress circle, buttons, navigation)
- Day 2 and Day 3 sections completely unchanged

## Implementation Steps

1. **Locate Day 1 title** in the conditional block (progress.currentDay === 1)
2. **Replace title text** from "Attuning with a dear friend..." to "Begin your day by saying hello"
3. **Preserve all styling** and HTML structure
4. **Verify content paragraph** remains unchanged
5. **Confirm other days** are not affected

## Technical Considerations

- Change is within the Day 1 conditional rendering block only
- Title is wrapped in `<strong>` tags within a paragraph with `className="mb-3"`
- No structural changes to the component
- No changes to styling or CSS classes
- Content paragraph immediately following the title remains unchanged

## Expected Result

After implementation, Day 1 will display:
- Title: "Begin your day by saying hello"
- Content: Existing morning ritual text about making coffee, greeting plants, thanking coffee trees in Ethiopia
- All other page functionality preserved

## Files to Modify
- `client/src/pages/challenge-simple.tsx` (Day 1 title only, lines ~311)

## Files to Preserve
- All other sections and components remain unchanged
- Day 2 and Day 3 content completely untouched
- No changes to styling files or other components