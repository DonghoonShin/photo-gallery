import { z } from "zod";

export const setActiveGalleryPathSchema = z.object({
  activeGalleryPath: z.string(),
});

export const createTagSchema = z.object({
  name: z.string().trim().min(1).max(60),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional()
    .default("#64748b"),
});

export const updateTagSchema = z.object({
  name: z.string().trim().min(1).max(60).optional(),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional(),
});

export const photoTagMutationSchema = z.object({
  paths: z.array(z.string().min(1)).min(1).max(2000),
  tagId: z.string().min(1),
});
