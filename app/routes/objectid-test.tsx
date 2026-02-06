
import { model, Schema, type InferSchemaType } from "mongoose";
import type { Route } from "./+types/objectid-test";
import mongoose from "mongoose";

const testSchema = new Schema({
    testData: { type: String, required: true },
    // NOTE: Foreign keys using ObjectId also fail, so the solution w/
    // using the 'id' virtual property instead of '_id' is not enough.
    someForeignKey: { type: mongoose.SchemaTypes.ObjectId, required: true }
});


type TestType = InferSchemaType<typeof testSchema> & {
    // Source of the type issues
    _id: mongoose.Types.ObjectId
};

const Test = model<TestType>("Test", testSchema);

export async function loader({ request }: Route.LoaderArgs) {

    const testObj = await Test.findOne().lean();

    return { testObj };
}

export default function MyProfileRoute({ loaderData }: Route.ComponentProps) {

    // NOTE: Assigning to TestType is what 'breaks' type checking, due
    // to how react-router generates a new anonymous decomposed type for ObjectIds
    const testObj: TestType | null = loaderData.testObj;

    const data = JSON.stringify(testObj, null, 2);

    return (
        <code>
            {data}
        </code>
    );
}

export async function action({ request }: Route.ActionArgs) {
}
