import { z } from 'zod';

export const createBookmarkSchema = z.object({
  name: z.string().min(1, 'Campo obrigatório'),
});

export type CreateBookmarkSchema = z.infer<typeof createBookmarkSchema>;
