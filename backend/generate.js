const bcrypt = require('bcryptjs');

async function hashMyPassword() {
    const password = "admin123";
    
    // Add 'await' here to wait for the actual string result
    const hashedPassword = await bcrypt.hash(password, 10); 

    console.log("Password:" + password + " Hashed Password: " + hashedPassword); 
}

hashMyPassword();