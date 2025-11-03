import { Router } from "express";
import { storage } from "../storage";
import { requireAuth } from "../auth";
import { z } from "zod";

// Zod schema for group creation
const insertGroupSchema = z.object({
  slug: z.string().min(1, "Group slug is required").regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens"),
  name: z.string().min(1, "Group name is required"),
  kind: z.enum(["GENERAL", "PLANT_ELDER", "OAK", "MUSHROOM", "COFFEE"]).default("GENERAL"),
  description: z.string().optional(),
  imageUrl: z.string().url().optional().nullable()
});

const router = Router();

// Create a new group
router.post("/", requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId!;
    
    const validatedData = insertGroupSchema.parse(req.body);

    const group = await storage.createGroup(validatedData);
    
    // Auto-add creator as OWNER
    await storage.joinGroup({
      groupId: group.id,
      userId: userId,
      role: "OWNER"
    });
    
    res.status(201).json(group);
  } catch (error) {
    console.error("Error creating group:", error);
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: "Invalid group data", details: error.errors });
    } else {
      res.status(400).json({ error: "Invalid group data", details: error.message });
    }
  }
});

// Get all groups
router.get("/", requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId!;

    // Get user's groups
    const userGroups = await storage.getUserGroups(userId);
    
    // Get all groups
    const allGroups = await storage.getAllGroups();
    
    // Mark which groups user is a member of
    const userGroupIds = new Set(userGroups.map(g => g.id));
    const groupsWithMembership = allGroups.map(g => ({
      ...g,
      isMember: userGroupIds.has(g.id)
    }));

    res.json(groupsWithMembership);
  } catch (error) {
    console.error("Error fetching groups:", error);
    res.status(500).json({ error: "Failed to fetch groups" });
  }
});

// Get group by ID or slug
router.get("/:id", requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId!;
    const identifier = req.params.id;
    
    // Try to get by ID first, then by slug
    let group = await storage.getGroupById(identifier);
    if (!group) {
      group = await storage.getGroupBySlug(identifier);
    }
    
    if (!group) {
      return res.status(404).json({ error: "Group not found" });
    }

    const isMember = await storage.isMember(group.id, userId);
    
    // Get group members if user is a member
    let members: any[] = [];
    if (isMember) {
      members = await storage.getGroupMembers(group.id);
    }

    res.json({ ...group, members, isMember });
  } catch (error) {
    console.error("Error fetching group:", error);
    res.status(500).json({ error: "Failed to fetch group" });
  }
});

// Join group by ID or slug
router.post("/:id/join", requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId!;
    const identifier = req.params.id;
    
    // Try to get by ID first, then by slug
    let group = await storage.getGroupById(identifier);
    if (!group) {
      group = await storage.getGroupBySlug(identifier);
    }
    
    if (!group) {
      return res.status(404).json({ error: "Group not found" });
    }

    // Check if already a member
    const isMember = await storage.isMember(group.id, userId);
    if (isMember) {
      return res.status(400).json({ error: "Already a member of this group" });
    }

    // Join the group as MEMBER
    const membership = await storage.joinGroup({
      groupId: group.id,
      userId: userId,
      role: "MEMBER"
    });

    res.json({ group, membership });
  } catch (error) {
    console.error("Error joining group:", error);
    res.status(500).json({ error: "Failed to join group" });
  }
});

// Leave a group
router.delete("/:id/leave", requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId!;
    const identifier = req.params.id;
    
    // Try to get by ID first, then by slug
    let group = await storage.getGroupById(identifier);
    if (!group) {
      group = await storage.getGroupBySlug(identifier);
    }
    
    if (!group) {
      return res.status(404).json({ error: "Group not found" });
    }

    await storage.leaveGroup(group.id, userId);
    res.json({ success: true });
  } catch (error) {
    console.error("Error leaving group:", error);
    res.status(500).json({ error: "Failed to leave group" });
  }
});

// Update group
router.put("/:id", requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId!;
    const identifier = req.params.id;
    
    // Try to get by ID first, then by slug
    let group = await storage.getGroupById(identifier);
    if (!group) {
      group = await storage.getGroupBySlug(identifier);
    }
    
    if (!group) {
      return res.status(404).json({ error: "Group not found" });
    }

    // Check if user is OWNER or MODERATOR
    const members = await storage.getGroupMembers(group.id);
    const userMembership = members.find(m => m.userId === userId);
    if (!userMembership || (userMembership.role !== "OWNER" && userMembership.role !== "MODERATOR")) {
      return res.status(403).json({ error: "Access denied" });
    }

    const updatedGroup = await storage.updateGroup(group.id, req.body);
    res.json(updatedGroup);
  } catch (error) {
    console.error("Error updating group:", error);
    res.status(500).json({ error: "Failed to update group" });
  }
});

// Get group members
router.get("/:id/members", requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId!;
    const identifier = req.params.id;
    
    // Try to get by ID first, then by slug
    let group = await storage.getGroupById(identifier);
    if (!group) {
      group = await storage.getGroupBySlug(identifier);
    }
    
    if (!group) {
      return res.status(404).json({ error: "Group not found" });
    }

    // Check if user is a member
    const isMember = await storage.isMember(group.id, userId);
    if (!isMember) {
      return res.status(403).json({ error: "Access denied" });
    }

    const members = await storage.getGroupMembers(group.id);
    res.json(members);
  } catch (error) {
    console.error("Error fetching group members:", error);
    res.status(500).json({ error: "Failed to fetch group members" });
  }
});

// Create a group post
router.post("/:id/posts", requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId!;
    const identifier = req.params.id;
    const { title, body } = req.body;

    // Try to get by ID first, then by slug
    let group = await storage.getGroupById(identifier);
    if (!group) {
      group = await storage.getGroupBySlug(identifier);
    }
    
    if (!group) {
      return res.status(404).json({ error: "Group not found" });
    }

    if (!title || !body) {
      return res.status(400).json({ error: "Title and body are required" });
    }

    // Check if user is a member
    const isMember = await storage.isMember(group.id, userId);
    if (!isMember) {
      return res.status(403).json({ error: "Access denied" });
    }

    const post = await storage.createGroupPost({
      groupId: group.id,
      authorId: userId,
      title,
      body
    });

    res.status(201).json(post);
  } catch (error) {
    console.error("Error creating post:", error);
    res.status(500).json({ error: "Failed to create post" });
  }
});

// Get group posts
router.get("/:id/posts", requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId!;
    const identifier = req.params.id;
    
    // Try to get by ID first, then by slug
    let group = await storage.getGroupById(identifier);
    if (!group) {
      group = await storage.getGroupBySlug(identifier);
    }
    
    if (!group) {
      return res.status(404).json({ error: "Group not found" });
    }

    // Check if user is a member
    const isMember = await storage.isMember(group.id, userId);
    if (!isMember) {
      return res.status(403).json({ error: "Access denied" });
    }

    const posts = await storage.getGroupPosts(group.id);
    res.json(posts);
  } catch (error) {
    console.error("Error fetching group posts:", error);
    res.status(500).json({ error: "Failed to fetch group posts" });
  }
});

// Update member role
router.put("/:groupId/members/:memberId/role", requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId!;
    const groupIdentifier = req.params.groupId;
    const memberId = req.params.memberId;
    const { role } = req.body;

    if (!role || !["OWNER", "MODERATOR", "MEMBER"].includes(role)) {
      return res.status(400).json({ error: "Invalid role. Must be OWNER, MODERATOR, or MEMBER" });
    }

    // Get group by ID or slug
    let group = await storage.getGroupById(groupIdentifier);
    if (!group) {
      group = await storage.getGroupBySlug(groupIdentifier);
    }
    
    if (!group) {
      return res.status(404).json({ error: "Group not found" });
    }

    // Check if user is OWNER or MODERATOR
    const members = await storage.getGroupMembers(group.id);
    const userMembership = members.find(m => m.userId === userId);
    if (!userMembership || (userMembership.role !== "OWNER" && userMembership.role !== "MODERATOR")) {
      return res.status(403).json({ error: "Access denied" });
    }

    const targetMembership = members.find(m => m.id === memberId);
    if (!targetMembership) {
      return res.status(404).json({ error: "Member not found" });
    }

    const updatedMembership = await storage.updateMembershipRole(memberId, role as any);
    res.json(updatedMembership);
  } catch (error) {
    console.error("Error updating member role:", error);
    res.status(500).json({ error: "Failed to update member role" });
  }
});

// Remove member from group
router.delete("/:groupId/members/:memberId/remove", requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId!;
    const groupIdentifier = req.params.groupId;
    const memberId = req.params.memberId;

    // Get group by ID or slug
    let group = await storage.getGroupById(groupIdentifier);
    if (!group) {
      group = await storage.getGroupBySlug(groupIdentifier);
    }
    
    if (!group) {
      return res.status(404).json({ error: "Group not found" });
    }

    // Check if user is OWNER or MODERATOR
    const members = await storage.getGroupMembers(group.id);
    const userMembership = members.find(m => m.userId === userId);
    if (!userMembership || (userMembership.role !== "OWNER" && userMembership.role !== "MODERATOR")) {
      return res.status(403).json({ error: "Access denied" });
    }

    const targetMembership = members.find(m => m.id === memberId);
    if (!targetMembership) {
      return res.status(404).json({ error: "Member not found" });
    }

    await storage.leaveGroup(group.id, targetMembership.userId);
    res.json({ success: true });
  } catch (error) {
    console.error("Error removing member:", error);
    res.status(500).json({ error: "Failed to remove member" });
  }
});

export default router;
