# Day 2 Content Restoration Implementation Plan

## Issue Identified
User reports that Day 2 content was accidentally changed when only Day 1 should have been modified. Need to restore Day 2 to its original "Attuning with a dear friend (almost 40 years later)" content.

## Objective
Restore Day 2 to its original content while preserving:
- Day 1 with "Begin your day by saying hello" title and morning ritual content
- "Plant Connection Experience" main page title
- Progress circle showing completion percentage
- "Begin Plant Connection" button
- All existing functionality
- Day 3 section unchanged

## Current State Analysis
- File: `client/src/pages/challenge-simple.tsx`
- Day 1: "Begin your day by saying hello" title with morning ritual content (correct - should remain unchanged)
- Day 2: Currently has wrong content - needs restoration to original
- Day 3: "The Circle Completes" (should remain unchanged)

## Change Required

### Day 2 Content Restoration
**Current Day 2 (incorrect):**
```
Title: "Lived Cognition (Varela)"
Content: About cognition and lived body experience
```

**Required Day 2 (original):**
```
Title: "Attuning with a dear friend (almost 40 years later)"
Content: Recently I was having coffee with Stan outside of our local coffee shop. We were attuning to the plum tree growing in the concrete patio. It was a deeply nourishing and satisfying experience to share our reflections with each other. Try it with a friend sometime. Also tune into plants that grow in your favourite hangouts like a coffee shop.

Remember too, that coffee is a plant, so say "hello" to the coffee tree that provided it's beans and say "thank you". I do this every morning with my 1st cup of coffee. Yes, you can attune and communicate from a distance.
```

### Content to Preserve (No Changes)
- Day 1: "Begin your day by saying hello" title with morning ritual content
- Day 3: "The Circle Completes" content
- All other page elements (progress circle, buttons, navigation)

## Implementation Steps

1. **Locate Day 2 section** in the conditional block (progress.currentDay === 2)
2. **Replace Day 2 title** from "Lived Cognition (Varela)" to "Attuning with a dear friend (almost 40 years later)"
3. **Replace Day 2 content** with original coffee shop story about Stan and the plum tree
4. **Preserve all styling** and HTML structure
5. **Verify Day 1 and Day 3** remain unchanged

## Technical Considerations

- Change is within the Day 2 conditional rendering block only
- Title is wrapped in `<strong>` tags within a paragraph with `className="mb-3"`
- Content should be split into appropriate paragraphs with `className="mb-3"`
- No structural changes to the component
- No changes to styling or CSS classes

## Expected Result

After implementation:
- Day 1: "Begin your day by saying hello" with morning ritual content (preserved)
- Day 2: "Attuning with a dear friend (almost 40 years later)" with coffee shop story (restored)
- Day 3: "The Circle Completes" with completion content (preserved)

## Files to Modify
- `client/src/pages/challenge-simple.tsx` (Day 2 section only, lines ~320-328)

## Files to Preserve
- Day 1 and Day 3 sections remain unchanged
- All other components and functionality untouched
- No changes to styling files or other components