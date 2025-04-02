import User from "~/db/models/User";

export async function loader() {
  const admins = await User.find({role: "admin"}).lean();
  console.log(admins);
  return admins;
}

export default function Admin() {
  return (
    <div className="h-full w-full p-6">

      <h1>Hello there</h1>
    </div>
  );
}
