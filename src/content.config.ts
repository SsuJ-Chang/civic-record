import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { politicianSchema, achievementSchema } from './lib/schema';
export const collections = {
  politicians: defineCollection({loader:glob({base:'./src/content/politicians',pattern:'**/*.md'}),schema:politicianSchema}),
  achievements: defineCollection({loader:glob({base:'./src/content/achievements',pattern:'**/*.md'}),schema:achievementSchema}),
};

