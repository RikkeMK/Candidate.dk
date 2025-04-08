import { Types } from 'mongoose';

/**
 * Represents how ObjectId appears when serialized over the network
 */
export interface SerializedObjectId {
  buffer: {
    [key: string]: number;
  };
}

/**
 * Creates a union type for a field that might be an ObjectId, a serialized ObjectId, or a string
 */
export type ObjectIdType = Types.ObjectId | SerializedObjectId | string;

/**
 * Type for document fields that can be populated
 * TPopulated is the type of the populated field
 * TId is the type of the ID field (usually Types.ObjectId)
 */
export type Ref<TPopulated, TId = Types.ObjectId> = TId | TPopulated;

/**
 * Type for an array of references that might be populated
 */
export type ArrayRef<TPopulated, TId = Types.ObjectId> = Array<TId | TPopulated>;

/**
 * Creates a type for a document as it appears in the database
 * T is the base document type without _id
 */
export type WithId<T> = T & { _id: Types.ObjectId };

/**
 * Creates a type for a document as it appears after being serialized
 * T is the base document type without _id
 */
export type SerializedDoc<T> = Omit<T, '_id'> & { _id: SerializedObjectId | string };

/**
 * Creates both database and serialized types for a model
 * T is the base document type without _id and without references
 */
export interface ModelTypes<T> {
  /** The type as it exists in the database with ObjectId values */
  DBType: WithId<T>;
  /** The type as it exists after being sent to the client with serialized IDs */
  SerializedType: SerializedDoc<T>;
  /** The type when specified fields have been populated */
  PopulatedType: WithId<T>;
}

/**
 * Helper to create model types with specified populated fields
 * TBase is the base document type without _id and without populated fields
 * TPopulated is the type with populated fields
 */
export type CreateModelTypes<TBase, TPopulated = TBase> = {
  DBType: WithId<TBase>;
  SerializedType: SerializedDoc<TBase>;
  PopulatedType: WithId<TPopulated>;
};