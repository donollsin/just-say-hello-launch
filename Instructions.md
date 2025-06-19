# Text Content Update Implementation Plan

## Objective
Update the text content in the Day 1 section of the challenge-simple.tsx file to replace the coffee shop story with a new morning ritual narrative.

## Current State Analysis
- File: `client/src/pages/challenge-simple.tsx`
- Target location: Lines 313-316 (within the Day 1 conditional block)
- Current content: Story about coffee with Stan and attuning to a plum tree
- Elements to preserve: 
  - "Plant Connection Experience" title
  - Progress circle showing completion percentage
  - "Begin Plant Connection" button
  - Overall page structure and styling

## Changes Required

### Text Content Replacement
**Current text to replace:**
```
Recently I was having coffee with Stan outside of our local coffee shop. We were attuning to the plum tree growing in the concrete patio. It was a deeply nourishing and satisfying experience to share our reflections with each other. Try it with a friend sometime. Also tune into plants that grow in your favourite hangouts like a coffee shop.

Remember too, that coffee is a plant, so say "hello" to the coffee tree that provided it's beans and say "thank you". I do this every morning with my 1st cup of coffee. Yes, you can attune and communicate from a distance.
```

**New text to implement:**
```
Each morning, I start by making my coffee. Then I walk slowly through the house, saying hello to the plants that live with us. I look out the window and say hello to the trees nearby. I don't always speak out loud—but I pause, feel, and make sure my heart is in it. Then I sit down with my coffee. And that's when I thank the mother coffee trees in Ethiopia. I've never been there, but I know the connection is real. Spirit moves across distance. A sincere thank you, even from far away, carries meaning. This quiet ritual helps me begin the day in relationship—with the plants, with the trees, and with something greater. This is how the EarthSong "Just Say Hello" Movement begins: One heartfelt hello at a time.
```

## Implementation Steps

1. **Locate target paragraph** in the Day 1 section (progress.currentDay === 1)
2. **Preserve the section title** "Attuning with a dear friend (almost 40 years later)"
3. **Replace paragraph content** with the new morning ritual text
4. **Maintain existing styling** and CSS classes
5. **Verify proper formatting** and line breaks

## Technical Considerations

- The change is within a conditional rendering block for Day 1
- Text should maintain existing className="mb-3" styling
- No structural changes to the component
- No changes to other days (Day 2 and Day 3 sections remain unchanged)
- Preserve all other page functionality and components

## Testing Validation

After implementation:
- Verify Day 1 displays the new text content
- Confirm styling remains consistent
- Check that other days are unaffected
- Ensure page functionality remains intact
- Test hot module reloading works correctly

## Files to Modify
- `client/src/pages/challenge-simple.tsx` (lines 313-316)

## Files to Preserve
- All other components and pages remain unchanged
- No changes to styling files or configuration