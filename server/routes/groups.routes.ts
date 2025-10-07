import { Router } from "express";
import { storage } from "../storage";
import { requireAuth } from "../auth";
import { z } from "zod";

// Create a simple Zod schema for group creation
const insertGroupSchema = z.object({
  name: z.string().min(1, "Group name is required"),
  description: z.string().optional(),
  groupType: z.enum(["community", "educational", "local", "specialized"]).default("community"),
  privacyLevel: z.enum(["public", "private"]).default("private"),
  createdBy: z.number()
});

const router = Router();

// Create a new group
router.post("/", requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId!; // requireAuth middleware ensures this exists
    
    console.log("Creating group with data:", {
      body: req.body,
      userId: userId,
      session: req.session
    });

    const dataToValidate = {
      ...req.body,
      createdBy: userId
    };
    
    console.log("Data to validate:", dataToValidate);

    const validatedData = insertGroupSchema.parse(dataToValidate);
    
    console.log("Validated data:", validatedData);

    const group = await storage.createGroup({
      ...validatedData,
      isActive: true,
      inviteCode: null,
      settings: {}
    });
    res.status(201).json(group);
  } catch (error) {
    console.error("Error creating group:", error);
    if (error instanceof z.ZodError) {
      console.error("Zod validation errors:", error.errors);
      res.status(400).json({ error: "Invalid group data", details: error.errors });
    } else {
      console.error("Other error:", error);
      res.status(400).json({ error: "Invalid group data", details: error.message });
    }
  }
});

// Get all groups (public groups only, unless user is a member)
router.get("/", requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId!; // requireAuth middleware ensures this exists

    // Get user's groups
    const userGroups = await storage.getUserGroups(userId);
    
    // Get all public groups
    const allGroups = await storage.getAllGroups();
    const publicGroups = allGroups.filter(g => g.privacyLevel === "public");
    
    // Combine and deduplicate
    const groupsMap = new Map();
    userGroups.forEach(g => groupsMap.set(g.id, { ...g, isMember: true }));
    publicGroups.forEach(g => {
      if (!groupsMap.has(g.id)) {
        groupsMap.set(g.id, { ...g, isMember: false });
      }
    });

    res.json(Array.from(groupsMap.values()));
  } catch (error) {
    console.error("Error fetching groups:", error);
    res.status(500).json({ error: "Failed to fetch groups" });
  }
});

// Get group by ID
router.get("/:id", requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId!; // requireAuth middleware ensures this exists
    const groupId = parseInt(req.params.id);
    
    if (isNaN(groupId)) {
      return res.status(400).json({ error: "Invalid request" });
    }

    const group = await storage.getGroupById(groupId);
    if (!group) {
      return res.status(404).json({ error: "Group not found" });
    }

    // Check if user is a member or if group is public
    const isMember = await storage.isMember(groupId, userId);
    if (!isMember && group.privacyLevel === "private") {
      return res.status(403).json({ error: "Access denied" });
    }

    // Get group members if user is a member
    let members: any[] = [];
    if (isMember) {
      members = await storage.getGroupMembers(groupId);
    }

    res.json({ ...group, members, isMember });
  } catch (error) {
    console.error("Error fetching group:", error);
    res.status(500).json({ error: "Failed to fetch group" });
  }
});

// Join group by invite code
router.post("/join", requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId!; // requireAuth middleware ensures this exists
    const { inviteCode } = req.body;
    
    if (!inviteCode) {
      return res.status(400).json({ error: "Invite code required" });
    }

    // Find group by invite code
    const group = await storage.getGroupByInviteCode(inviteCode);
    if (!group) {
      return res.status(404).json({ error: "Invalid invite code" });
    }

    // Check if already a member
    const isMember = await storage.isMember(group.id, userId);
    if (isMember) {
      return res.status(400).json({ error: "Already a member of this group" });
    }

      // Join the group
      const membership = await storage.joinGroup({
        groupId: group.id,
        userId: userId,
        role: "member",
        status: "active",
        joinedAt: new Date(),
        invitedBy: null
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
    const userId = req.session.userId!; // requireAuth middleware ensures this exists
    const groupId = parseInt(req.params.id);
    
    if (isNaN(groupId)) {
      return res.status(400).json({ error: "Invalid request" });
    }

    await storage.leaveGroup(groupId, userId);
    res.json({ success: true });
  } catch (error) {
    console.error("Error leaving group:", error);
    res.status(500).json({ error: "Failed to leave group" });
  }
});

// Update group settings
router.put("/:id", requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId!; // requireAuth middleware ensures this exists
    const groupId = parseInt(req.params.id);
    
    if (isNaN(groupId)) {
      return res.status(400).json({ error: "Invalid request" });
    }

    // Check if user is the creator or a leader
    const group = await storage.getGroupById(groupId);
    if (!group) {
      return res.status(404).json({ error: "Group not found" });
    }

    if (group.createdBy !== userId) {
      // Check if user is a leader
      const memberships = await storage.getGroupMembers(groupId);
      const userMembership = memberships.find(m => m.userId === userId);
      if (!userMembership || userMembership.role !== "leader") {
        return res.status(403).json({ error: "Access denied" });
      }
    }

    const updatedGroup = await storage.updateGroup(groupId, req.body);
    res.json(updatedGroup);
  } catch (error) {
    console.error("Error updating group:", error);
    res.status(500).json({ error: "Failed to update group" });
  }
});

// Get group members
router.get("/:id/members", requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId!; // requireAuth middleware ensures this exists
    const groupId = parseInt(req.params.id);
    
    if (isNaN(groupId)) {
      return res.status(400).json({ error: "Invalid request" });
    }

    // Check if user is a member
    const isMember = await storage.isMember(groupId, userId);
    if (!isMember) {
      return res.status(403).json({ error: "Access denied" });
    }

    const members = await storage.getGroupMembers(groupId);
    res.json(members);
  } catch (error) {
    console.error("Error fetching group members:", error);
    res.status(500).json({ error: "Failed to fetch group members" });
  }
});

// Share plant greeting to group
router.post("/:id/posts", requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId!; // requireAuth middleware ensures this exists
    const groupId = parseInt(req.params.id);
    const { plantGreetingId } = req.body;

    if (isNaN(groupId)) {
      return res.status(400).json({ error: "Invalid request" });
    }

    if (!plantGreetingId) {
      return res.status(400).json({ error: "Plant greeting ID required" });
    }

    // Check if user is a member
    const isMember = await storage.isMember(groupId, userId);
    if (!isMember) {
      return res.status(403).json({ error: "Access denied" });
    }

    // Check if plant greeting belongs to user
    const greeting = await storage.getPlantGreeting(plantGreetingId);
    if (!greeting || greeting.userId !== userId) {
      return res.status(403).json({ error: "Access denied" });
    }

      const post = await storage.sharePostToGroup({
        groupId,
        plantGreetingId,
        approvalStatus: "pending",
        sharedGlobally: false,
        moderatedBy: null,
        moderatedAt: null
      });

    res.status(201).json(post);
  } catch (error) {
    console.error("Error sharing post to group:", error);
    res.status(500).json({ error: "Failed to share post" });
  }
});

// Get group posts
router.get("/:id/posts", requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId!; // requireAuth middleware ensures this exists
    const groupId = parseInt(req.params.id);
    const status = req.query.status as string;
    
    if (isNaN(groupId)) {
      return res.status(400).json({ error: "Invalid request" });
    }

    // Check if user is a member
    const isMember = await storage.isMember(groupId, userId);
    if (!isMember) {
      return res.status(403).json({ error: "Access denied" });
    }

    const posts = await storage.getGroupPosts(groupId, status);
    res.json(posts);
  } catch (error) {
    console.error("Error fetching group posts:", error);
    res.status(500).json({ error: "Failed to fetch group posts" });
  }
});

// Moderate group post
router.put("/:groupId/posts/:postId/moderate", requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId!; // requireAuth middleware ensures this exists
    const groupId = parseInt(req.params.groupId);
    const postId = parseInt(req.params.postId);
    const { status } = req.body;

    if (isNaN(groupId) || isNaN(postId)) {
      return res.status(400).json({ error: "Invalid request" });
    }

    if (!status || !["approved", "rejected"].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    // Check if user is a leader
    const memberships = await storage.getGroupMembers(groupId);
    const userMembership = memberships.find(m => m.userId === userId);
    if (!userMembership || userMembership.role !== "leader") {
      return res.status(403).json({ error: "Access denied" });
    }

    const post = await storage.moderateGroupPost(postId, status, userId);
    res.json(post);
  } catch (error) {
    console.error("Error moderating post:", error);
    res.status(500).json({ error: "Failed to moderate post" });
  }
});

// Get pending posts for moderation
router.get("/:id/posts/pending", requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId!; // requireAuth middleware ensures this exists
    const groupId = parseInt(req.params.id);
    
    if (isNaN(groupId)) {
      return res.status(400).json({ error: "Invalid request" });
    }

    // Check if user is a leader
    const memberships = await storage.getGroupMembers(groupId);
    const userMembership = memberships.find(m => m.userId === userId);
    if (!userMembership || userMembership.role !== "leader") {
      return res.status(403).json({ error: "Access denied" });
    }

    const posts = await storage.getPostsAwaitingModeration(groupId);
    res.json(posts);
  } catch (error) {
    console.error("Error fetching pending posts:", error);
    res.status(500).json({ error: "Failed to fetch pending posts" });
  }
});

// Update member role
router.put("/:groupId/members/:memberId/role", requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId!; // requireAuth middleware ensures this exists
    const groupId = parseInt(req.params.groupId);
    const memberId = parseInt(req.params.memberId);
    const { role } = req.body;

    if (isNaN(groupId) || isNaN(memberId)) {
      return res.status(400).json({ error: "Invalid request" });
    }

    if (!role || !["member", "leader"].includes(role)) {
      return res.status(400).json({ error: "Invalid role" });
    }

    // Check if user is the creator or a leader
    const group = await storage.getGroupById(groupId);
    if (!group) {
      return res.status(404).json({ error: "Group not found" });
    }

    if (group.createdBy !== userId) {
      const memberships = await storage.getGroupMembers(groupId);
      const userMembership = memberships.find(m => m.userId === userId);
      if (!userMembership || userMembership.role !== "leader") {
        return res.status(403).json({ error: "Access denied" });
      }
    }

    const memberships = await storage.getGroupMembers(groupId);
    const targetMembership = memberships.find(m => m.userId === memberId);
    if (!targetMembership) {
      return res.status(404).json({ error: "Member not found" });
    }

    const updatedMembership = await storage.updateMembershipRole(targetMembership.id, role);
    res.json(updatedMembership);
  } catch (error) {
    console.error("Error updating member role:", error);
    res.status(500).json({ error: "Failed to update member role" });
  }
});

// Remove member from group
router.delete("/:groupId/members/:memberId/remove", requireAuth, async (req, res) => {
  try {
    const userId = req.session.userId!; // requireAuth middleware ensures this exists
    const groupId = parseInt(req.params.groupId);
    const memberId = parseInt(req.params.memberId);

    if (isNaN(groupId) || isNaN(memberId)) {
      return res.status(400).json({ error: "Invalid request" });
    }

    // Check if user is the creator or a leader
    const group = await storage.getGroupById(groupId);
    if (!group) {
      return res.status(404).json({ error: "Group not found" });
    }

    if (group.createdBy !== userId) {
      const memberships = await storage.getGroupMembers(groupId);
      const userMembership = memberships.find(m => m.userId === userId);
      if (!userMembership || userMembership.role !== "leader") {
        return res.status(403).json({ error: "Access denied" });
      }
    }

    await storage.leaveGroup(groupId, memberId);
    res.json({ success: true });
  } catch (error) {
    console.error("Error removing member:", error);
    res.status(500).json({ error: "Failed to remove member" });
  }
});

export default router;
