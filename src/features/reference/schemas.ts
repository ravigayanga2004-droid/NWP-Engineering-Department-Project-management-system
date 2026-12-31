import { z } from "zod";

const referenceNameSchema = z.string().trim().min(1).max(160);

export const sectionSchema = z.object({
  code: z.enum(["E", "H", "O"]),
  name: referenceNameSchema,
});

export const instituteSchema = z.object({
  code: z.string().trim().regex(/^[A-Za-z]{2,16}$/),
  name: referenceNameSchema,
});

export const programSchema = z.object({
  name: referenceNameSchema,
});

export const districtSecretariatSchema = z.object({
  name: referenceNameSchema,
  divisionId: z.uuid(),
});

export type SectionInput = z.infer<typeof sectionSchema>;
export type InstituteInput = z.infer<typeof instituteSchema>;
export type ProgramInput = z.infer<typeof programSchema>;
export type DistrictSecretariatInput = z.infer<
  typeof districtSecretariatSchema
>;
