exports = async function (changeEvent) {
  // Get the full document from the change event
  const doc = changeEvent.fullDocument;

  // Access the database and collections
  const db = context.services.get("Cluster0").db("candidate-dk");
  const candidatesCollection = db.collection("candidates");
  const skillsCollection = db.collection("skills");
  const programsCollection = db.collection("programs");
  const competencesCollection = db.collection("personalcompetences");

  // Capture updated fields from the change event for readability
  const updatedFields = changeEvent.updateDescription?.updatedFields || {};

  // Prevent infinite loops - skip if this update was triggered by our own embeddings update
  if (changeEvent.operationType === "update" && updatedFields.embeddings) {
    console.log(
      `Skipping - this update was triggered by embeddings field update for document: ${doc._id}`,
    );
    return;
  }

  // Save updated prompts in const for readability
  const updatedPrompt =
    updatedFields.prompts ||
    Object.keys(updatedFields).some((field) => field.startsWith("prompts."));

  // Check if the update was due to relevant fields
  if (
    !updatedFields.description &&
    !updatedFields.seeking &&
    !updatedPrompt &&
    !updatedFields.skills &&
    !updatedFields.programs &&
    !updatedFields.personalCompetences
  ) {
    console.log(
      `Skipping - this update was not triggered by description, seeking, skills, programs, personalCompetences, or prompt fields: ${doc._id}`,
    );
    return;
  }

  // Save prompt answers in a single string
  const promptAnswers = doc.prompts?.map((p) => p.answer).join(" ") || "";

  // Get skills for the candidate
  let skillTitles = [];
  if (Array.isArray(doc.skills) && doc.skills.length > 0) {
    const fetchedSkills = await skillsCollection
      .find({ _id: { $in: doc.skills } })
      .toArray();
    skillTitles = fetchedSkills.map((skill) => skill.title);
  }

  const skillsText = skillTitles.join(" ");

  // Get programs for the candidate
  let programTitles = [];
  if (Array.isArray(doc.programs) && doc.programs.length > 0) {
    const fetchedPrograms = await programsCollection
      .find({ _id: { $in: doc.programs } })
      .toArray();
    programTitles = fetchedPrograms.map((program) => program.title);
  }

  const programsText = programTitles.join(" ");

  // Get competencies for the candidate
  let competenceTitles = [];
  if (
    Array.isArray(doc.personalCompetences) &&
    doc.personalCompetences.length > 0
  ) {
    const fetchedCompetences = await competencesCollection
      .find({ _id: { $in: doc.personalCompetences } })
      .toArray();
    competenceTitles = fetchedCompetences.map((c) => c.title);
  }

  const competenceText = competenceTitles.join(" ");

  // Save all text to embed in a single string
  const textToEmbed = [
    doc.description,
    doc.seeking,
    promptAnswers,
    skillsText,
    programsText,
    competenceText,
  ].join(" ");

  if (textToEmbed.length < 400) {
    console.log(
      `Combined text to embed is too short. Unsetting embeddings for document if it exists: ${doc._id}`,
    );

    await candidatesCollection.updateOne(
      { _id: doc._id },
      { $unset: { embeddings: "" } },
    );

    return;
  }

  // Define the Mistral API url and key
  const url = "https://api.mistral.ai/v1/embeddings";

  // Use the name you gave the value of your API key in the "values" utility inside of app services
  const mistral_key = context.values.get("mistral-value");

  try {
    console.log(`Processing document with id: ${doc._id}`);

    // Call Mistral API to get the embeddings.
    let response = await context.http.post({
      url: url,
      headers: {
        Authorization: [`Bearer ${mistral_key}`],
        "Content-Type": ["application/json"],
      },
      body: JSON.stringify({
        // The fields inside your document that contains the data to embed
        input: [textToEmbed],
        model: "mistral-embed",
      }),
    });

    // Parse the JSON response
    let responseData = EJSON.parse(response.body.text());

    // Check the response status
    if (response.statusCode === 200) {
      console.log("Successfully received embedding.");

      // Get the embedding
      const embedding = responseData.data[0].embedding;

      // Update the document in MongoDB
      const result = await candidatesCollection.updateOne(
        { _id: doc._id },
        // The name of the new field you'd like to contain your embeddings
        { $set: { embeddings: embedding } },
      );

      if (result.modifiedCount === 1) {
        console.log("Successfully updated the document");
      } else {
        console.log("Failed to update the document");
      }
    } else {
      console.log(
        `Failed to receive embedding. Status code: ${response.statusCode}`,
      );
    }
  } catch (error) {
    console.error(error);
  }
};
