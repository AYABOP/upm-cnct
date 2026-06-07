// Script to create Student and Teacher classes in Parse
const { Parse, initializeParseClient } = require("./src/config/parse-client");

initializeParseClient();

async function createClass(className, fields) {
  try {
    // Check if class exists by querying
    const query = new Parse.Query(className);
    await query.first({ useMasterKey: true });
    console.log(`Class ${className} already exists`);
    return true;
  } catch (err) {
    if (err.message.includes("Object not found") || err.message.includes("does not exist")) {
      try {
        // Create a dummy object to create the class
        const obj = new Parse.Object(className);
        for (const [key, value] of Object.entries(fields)) {
          obj.set(key, value);
        }
        await obj.save(null, { useMasterKey: true });
        console.log(`Class ${className} created successfully`);
        
        // Delete the dummy object
        await obj.destroy({ useMasterKey: true });
        return true;
      } catch (saveErr) {
        console.error(`Error creating ${className}:`, saveErr.message);
        return false;
      }
    }
    console.error(`Error checking ${className}:`, err.message);
    return false;
  }
}

async function initClasses() {
  console.log("Initializing Student and Teacher classes...\n");
  
  // Create Student class with sample fields
  const studentFields = {
    firstName: "Test",
    lastName: "Student",
    pole: "Informatique",
    niveau: "L3",
    moyenne: 15.5,
    absences: 0,
  };
  
  // Create Teacher class with sample fields
  const teacherFields = {
    firstName: "Test",
    lastName: "Teacher",
    specialite: "Informatique",
    departement: "Sciences",
    grade: "Professeur",
  };
  
  await createClass("Student", studentFields);
  await createClass("Teacher", teacherFields);
  
  console.log("\nDone!");
  process.exit(0);
}

initClasses().catch(err => {
  console.error("Fatal error:", err);
  process.exit(1);
});
