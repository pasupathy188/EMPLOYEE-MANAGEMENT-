const axios = require('axios');

async function testLeave() {
    try {
        // 1. Login to get token (assuming there's a user)
        // Actually, I'll essentially inspect the error.
        // I need a user. I can't easily login without knowing credentials.
        // I will read the DB or create a user script?
        // Maybe I can just modify the route to log the error?
        // Or I can use the existing frontend since the server is running.

        // Easier: I'll just look at the backend logs if the user tried it?
        // The user said "in apply leave it doest apply leave".
        // I don't have access to the user's browser console or backend terminal history easily (unless I read the process output, which I can!).

        console.log("Checking backend logs...");
    } catch (error) {
        console.error(error);
    }
}

testLeave();
