const bcrypt = require("bcryptjs");
const db = require("./config/database");
require("dotenv").config();

async function updateAdmin() {
  try {
    const newUsername = "Ridix";
    const newPassword = "Ridix96265023";

    // Hash le nouveau mot de passe
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    // Met à jour en base de données
    await db.query(
      "UPDATE admins SET username = ?, password_hash = ? WHERE id = 1",
      [newUsername, passwordHash],
    );

    console.log("✅ Admin mis à jour avec succès!");
    console.log("Nouvel identifiant:", newUsername);
    console.log("Nouveau mot de passe:", newPassword);

    process.exit(0);
  } catch (error) {
    console.error("❌ Erreur:", error.message);
    process.exit(1);
  }
}

updateAdmin();
