# Implementation Plan: Update Plant Connection Experience Page Content

## Current Analysis

Based on the search results, this is a React-based SPA using Wouter for routing. The "Plant Connection Experience" page appears to be the challenge page located at `client/src/pages/challenge-simple.tsx`.

### Current Structure Found:
- File: `client/src/pages/challenge-simple.tsx`
- Contains "Today's Story" section with Day 1 content
- Has progress tracking with percentage complete
- Contains "Begin Plant Connection" button functionality
- Uses shadcn/ui components and Tailwind CSS

### Current Day 1 Content (lines 308-323):
- Title: "Attuning with a dear friend (almost 40 years later)"
- Content about coffee with Stan and plum tree
- Link to "Meeting a Deva story"

## Implementation Plan

### Objective:
Replace the current Day 1 story content while preserving:
1. "Plant Connection Experience" title (main page header)
2. Progress circle showing "0% Complete" 
3. "Begin Plant Connection" button functionality
4. Overall page structure and styling

### Specific Changes Required:

#### 1. Update Day 1 Story Content
**Location**: `client/src/pages/challenge-simple.tsx` lines 310-322
**Action**: Replace the existing content in the Day 1 conditional block

**Current Content to Replace:**
```
<strong>Attuning with a dear friend (almost 40 years later)</strong>
Recently I was having coffee with Stan outside of our local coffee shop...
Meeting a Deva story → [button]
```

**New Content to Insert:**
```
<strong>Begin your day by saying hello.</strong>
Each morning, I start by making my coffee. Then I walk slowly through the house, saying hello to the plants that live with us. I look out the window and say hello to the trees nearby. I don't always speak out loud—but I pause, feel, and make sure my heart is in it. Then I sit down with my coffee. And that's when I thank the mother coffee trees in Ethiopia. I've never been there, but I know the connection is real. Spirit moves across distance. A sincere thank you, even from far away, carries meaning. This quiet ritual helps me begin the day in relationship—with the plants, with the trees, and with something greater. This is how the EarthSong "Just Say Hello" Movement begins: One heartfelt hello at a time.
```

#### 2. Remove Deva Story Link
**Action**: Remove the button that opens the Oak Tree Deva story modal
**Lines to Remove**: 315-322 (the paragraph containing the button)

#### 3. Preserve Existing Elements
**Keep Unchanged:**
- Main page title structure
- Progress ring component showing completion percentage
- "Begin Plant Connection" button and its functionality
- Navigation and other UI elements
- Day 2 and Day 3 content blocks
- Oak Tree Deva story modal code (in case it's used elsewhere)

### Technical Implementation Steps:

1. **Locate Target Content**: Find the Day 1 conditional block in the "Today's Story" section
2. **Update Title**: Change from "Attuning with a dear friend..." to "Begin your day by saying hello."
3. **Replace Body Text**: Replace Stan/coffee shop story with morning ritual story
4. **Remove Link**: Remove the "Meeting a Deva story" button and paragraph
5. **Verify Formatting**: Ensure proper paragraph structure and CSS classes are maintained
6. **Test Functionality**: Confirm page still loads correctly and other features work

### Expected Result:
- Day 1 story section will show the new morning ritual content
- Page title, progress indicator, and main button remain unchanged
- No Deva story link in Day 1 content
- All other functionality preserved

### Files to Modify:
- `client/src/pages/challenge-simple.tsx` (primary change)

### Files to Keep Unchanged:
- All other page components
- Main navigation structure
- Progress tracking logic
- Button functionality and routing

## Validation Checklist:
- [ ] New content displays correctly on Day 1
- [ ] Page title "Plant Connection Experience" unchanged
- [ ] Progress circle shows correct percentage
- [ ] "Begin Plant Connection" button functions properly
- [ ] No broken functionality or styling issues
- [ ] Day 2 and Day 3 content unchanged