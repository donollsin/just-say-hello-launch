# Fix Day 2 Content Restoration Implementation Plan

## Issue Identified
User reports that Day 2 content was accidentally changed when only Day 1 should have been modified. Need to restore Day 2 to its original "Lived Cognition (Varela)" content.

## Objective
Restore the original Day 2 content while ensuring Day 1 keeps the new morning ritual text that was correctly implemented.

## Current State Analysis
- File: `client/src/pages/challenge-simple.tsx`
- Day 1: Should have new morning ritual text (appears to be correct)
- Day 2: May have been accidentally modified - needs verification and restoration
- Day 3: Should remain unchanged

## Expected Content for Each Day

### Day 1 (CORRECT - should remain as is)
Title: "Attuning with a dear friend (almost 40 years later)"
Content: Morning ritual text about making coffee, greeting plants, etc.

### Day 2 (NEEDS RESTORATION)
Title: "Lived Cognition (Varela)"
Expected content:
```
Knowing is not abstract, detached, or representational.

Cognition is not just in the head. It emerges in the lived body, in the way we move, sense, and respond. We don't just "perceive" a tree. We stand before it. We breathe with it. We meet it with our whole body.

Living is knowing. And knowing is doing. This is lived cognition.
```

### Day 3 (SHOULD BE UNCHANGED)
Title: "The Circle Completes"
Content: About final day, carrying wisdom of connection, etc.

## Implementation Steps

1. **Examine current state** of all three day sections
2. **Identify what went wrong** with Day 2 content
3. **Restore Day 2** to original "Lived Cognition" content
4. **Verify Day 1** still has correct morning ritual text
5. **Verify Day 3** remains unchanged
6. **Test all three days** display correctly

## Technical Considerations

- Changes are within conditional rendering blocks (progress.currentDay === 1, 2, 3)
- Each day has its own section with title and content paragraphs
- Must preserve all styling and CSS classes
- No structural changes to the component
- Only content restoration needed

## Files to Modify
- `client/src/pages/challenge-simple.tsx` (Day 2 section only)

## Files to Preserve
- Day 1 and Day 3 sections should remain exactly as they are
- All other components and pages unchanged