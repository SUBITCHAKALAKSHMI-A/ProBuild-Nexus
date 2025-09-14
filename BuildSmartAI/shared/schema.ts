import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, jsonb, boolean } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  role: text("role").notNull().default("owner"), // owner, contractor, professional, admin
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  company: text("company"),
  phone: text("phone"),
  avatar: text("avatar"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const projects = pgTable("projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ownerId: varchar("owner_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description"),
  budget: decimal("budget", { precision: 12, scale: 2 }),
  status: text("status").notNull().default("draft"), // draft, bidding, active, completed, cancelled
  tenderDocument: text("tender_document"), // file path or URL
  tenderDocumentText: text("tender_document_text"), // extracted text content
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  location: text("location"),
  category: text("category"), // commercial, residential, infrastructure
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const bidders = pgTable("bidders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  company: text("company").notNull(),
  specialties: text("specialties").array(),
  experience: integer("experience"), // years
  completedProjects: integer("completed_projects").default(0),
  averageRating: decimal("average_rating", { precision: 3, scale: 2 }).default("0"),
  safetyRating: text("safety_rating"), // A+, A, B+, B, C
  certifications: text("certifications").array(),
  insuranceAmount: decimal("insurance_amount", { precision: 12, scale: 2 }),
  bondAmount: decimal("bond_amount", { precision: 12, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const bids = pgTable("bids", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull().references(() => projects.id),
  bidderId: varchar("bidder_id").notNull().references(() => bidders.id),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  timeline: integer("timeline"), // months
  proposal: text("proposal"),
  status: text("status").notNull().default("submitted"), // submitted, reviewed, accepted, rejected
  aiScore: decimal("ai_score", { precision: 5, scale: 2 }),
  aiReasoning: text("ai_reasoning"),
  submittedAt: timestamp("submitted_at").defaultNow(),
});

export const professionals = pgTable("professionals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  profession: text("profession").notNull(), // architect, engineer, project_manager, contractor
  experience: integer("experience"), // years
  specialties: text("specialties").array(),
  completedProjects: integer("completed_projects").default(0),
  averageRating: decimal("average_rating", { precision: 3, scale: 2 }).default("0"),
  hourlyRate: decimal("hourly_rate", { precision: 8, scale: 2 }),
  availability: text("availability").default("available"), // available, busy, unavailable
  certifications: text("certifications").array(),
  portfolio: text("portfolio").array(), // URLs to work samples
  createdAt: timestamp("created_at").defaultNow(),
});

export const teams = pgTable("teams", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull().references(() => projects.id),
  name: text("name").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const teamMembers = pgTable("team_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  teamId: varchar("team_id").notNull().references(() => teams.id),
  professionalId: varchar("professional_id").notNull().references(() => professionals.id),
  role: text("role"), // lead, member, consultant
  addedAt: timestamp("added_at").defaultNow(),
});

export const schedules = pgTable("schedules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull().references(() => projects.id),
  tasks: jsonb("tasks"), // Array of task objects with dependencies
  generatedBy: text("generated_by").default("ai"), // ai, manual
  version: integer("version").default(1),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const reputationScores = pgTable("reputation_scores", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  projectId: varchar("project_id").notNull().references(() => projects.id),
  deliveryScore: decimal("delivery_score", { precision: 3, scale: 2 }),
  communicationScore: decimal("communication_score", { precision: 3, scale: 2 }),
  budgetScore: decimal("budget_score", { precision: 3, scale: 2 }),
  safetyScore: decimal("safety_score", { precision: 3, scale: 2 }),
  overallScore: decimal("overall_score", { precision: 3, scale: 2 }),
  feedback: text("feedback"),
  reviewerId: varchar("reviewer_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  message: text("message").notNull(),
  response: text("response"),
  messageType: text("message_type").default("text"), // text, voice
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  projects: many(projects),
  bidders: many(bidders),
  professionals: many(professionals),
  reputationScores: many(reputationScores),
  chatMessages: many(chatMessages),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  owner: one(users, { fields: [projects.ownerId], references: [users.id] }),
  bids: many(bids),
  teams: many(teams),
  schedules: many(schedules),
  reputationScores: many(reputationScores),
}));

export const biddersRelations = relations(bidders, ({ one, many }) => ({
  user: one(users, { fields: [bidders.userId], references: [users.id] }),
  bids: many(bids),
}));

export const bidsRelations = relations(bids, ({ one }) => ({
  project: one(projects, { fields: [bids.projectId], references: [projects.id] }),
  bidder: one(bidders, { fields: [bids.bidderId], references: [bidders.id] }),
}));

export const professionalsRelations = relations(professionals, ({ one, many }) => ({
  user: one(users, { fields: [professionals.userId], references: [users.id] }),
  teamMembers: many(teamMembers),
}));

export const teamsRelations = relations(teams, ({ one, many }) => ({
  project: one(projects, { fields: [teams.projectId], references: [projects.id] }),
  members: many(teamMembers),
}));

export const teamMembersRelations = relations(teamMembers, ({ one }) => ({
  team: one(teams, { fields: [teamMembers.teamId], references: [teams.id] }),
  professional: one(professionals, { fields: [teamMembers.professionalId], references: [professionals.id] }),
}));

export const schedulesRelations = relations(schedules, ({ one }) => ({
  project: one(projects, { fields: [schedules.projectId], references: [projects.id] }),
}));

export const reputationScoresRelations = relations(reputationScores, ({ one }) => ({
  user: one(users, { fields: [reputationScores.userId], references: [users.id] }),
  project: one(projects, { fields: [reputationScores.projectId], references: [projects.id] }),
  reviewer: one(users, { fields: [reputationScores.reviewerId], references: [users.id] }),
}));

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  user: one(users, { fields: [chatMessages.userId], references: [users.id] }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBidderSchema = createInsertSchema(bidders).omit({
  id: true,
  createdAt: true,
});

export const insertBidSchema = createInsertSchema(bids).omit({
  id: true,
  submittedAt: true,
});

export const insertProfessionalSchema = createInsertSchema(professionals).omit({
  id: true,
  createdAt: true,
});

export const insertTeamSchema = createInsertSchema(teams).omit({
  id: true,
  createdAt: true,
});

export const insertScheduleSchema = createInsertSchema(schedules).omit({
  id: true,
  createdAt: true,
});

export const insertReputationScoreSchema = createInsertSchema(reputationScores).omit({
  id: true,
  createdAt: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Project = typeof projects.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Bidder = typeof bidders.$inferSelect;
export type InsertBidder = z.infer<typeof insertBidderSchema>;
export type Bid = typeof bids.$inferSelect;
export type InsertBid = z.infer<typeof insertBidSchema>;
export type Professional = typeof professionals.$inferSelect;
export type InsertProfessional = z.infer<typeof insertProfessionalSchema>;
export type Team = typeof teams.$inferSelect;
export type InsertTeam = z.infer<typeof insertTeamSchema>;
export type Schedule = typeof schedules.$inferSelect;
export type InsertSchedule = z.infer<typeof insertScheduleSchema>;
export type ReputationScore = typeof reputationScores.$inferSelect;
export type InsertReputationScore = z.infer<typeof insertReputationScoreSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
