require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("./models/User");

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const existing = await User.findOne({ email: "admin@example.com" });

    if (existing) {
      console.log("Admin  already exists");
      process.exit();    
    }
        
    const hash = await bcrypt.hash("12345678", 10);
    
    await User.create({
      name: "Admin",             
      email: "admin@example.com",  
      passwordHash: hash,                  
      role: "admin",               
      isVerified: true,               
    });

    console.log("Admin created successfully (auto-verified)"); 
    process.exit();                                                 
  } catch (err) {
    console.error("❌ Error:", err.message);
    process.exit(1); 
  }
};

createAdmin();