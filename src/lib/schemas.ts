import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  message: z.string().min(10, "Message must be at least 10 characters"),
  subject: z.string().optional(),
});

export const companyRatingSchema = z.object({
  company_id: z.string().uuid("Invalid company ID"),
  rating: z.number().min(1).max(5),
  review: z.string().optional(),
  user_id: z.string().optional(),
});

export const techRatingSchema = z.object({
  technology_id: z.string().uuid("Invalid technology ID"),
  rating: z.number().min(1).max(5),
  review: z.string().optional(),
  user_id: z.string().optional(),
});

export const commentSchema = z.object({
  article_id: z.string().uuid("Invalid article ID"),
  message: z.string().min(1, "Comment cannot be empty").max(1000, "Comment too long"),
  user_id: z.string().uuid("Invalid user ID"),
});

export const opportunitySchema = z.object({
  title: z.string().min(1, "Title is required"),
  organization: z.string().min(1, "Organization is required"),
  location: z.string().min(1, "Location is required"),
  type: z.enum(["job", "internship", "scholarship", "grant", "other"]),
  description: z.string().min(1, "Description is required"),
  apply_url: z.string().url("Invalid URL").optional(),
  deadline: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

export const eventSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  location: z.string().min(1, "Location is required"),
  start_date: z.string().datetime(),
  end_date: z.string().datetime().optional(),
  organizer_name: z.string().min(1, "Organizer name is required"),
  organizer_email: z.string().email("Invalid organizer email"),
  registration_url: z.string().url().optional(),
  tags: z.array(z.string()).optional(),
});