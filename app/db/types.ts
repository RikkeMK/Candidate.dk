import type { Types, Schema, InferRawDocTypeFromSchema } from "mongoose";

/**
 * Recursively converts Types.ObjectId to string in a type.
 */
export type StringifyObjectIds<T> = T extends Types.ObjectId
  ? string
  : T extends Array<infer U>
    ? StringifyObjectIds<U>[]
    : T extends Date
      ? Date
      : T extends Record<string, any>
        ? { [K in keyof T]: StringifyObjectIds<T[K]> }
        : T;

/**
 * Derives a clean, client-friendly type from a Mongoose schema.
 * - Uses InferRawDocTypeFromSchema for plain arrays (not DocumentArray)
 * - Converts all ObjectId fields to string via StringifyObjectIds
 * - Adds _id: string (not included by InferRawDocTypeFromSchema)
 *
 * @example
 * const skillSchema = new Schema({ title: String }, { timestamps: true });
 * export type SkillType = ModelType<typeof skillSchema>;
 * // Result: { _id: string; title?: string | null; createdAt: Date; updatedAt: Date; }
 */
export type ModelType<TSchema extends Schema> = StringifyObjectIds<
  InferRawDocTypeFromSchema<TSchema>
> & { _id: string };
