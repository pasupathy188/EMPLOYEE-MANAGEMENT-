const mongoose = require('mongoose');
const User = require('./models/User');
const dotenv = require('dotenv');

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/employee_management';

console.log('Testing DB Connection...');
console.log('URI:', MONGODB_URI);

mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
    .then(async () => {
        console.log('✅ Connected to MongoDB');

        try {
            // Try to find a user
            const count = await User.countDocuments();
            console.log(`Current User Count: ${count}`);

            // Try to construct a user (tests Schema/bcrypt)
            const testUser = new User({
                name: 'Test Test',
                email: 'test_' + Date.now() + '@example.com',
                password: 'password123'
            });

            console.log('Attempting to save test user...');
            await testUser.save();
            console.log('✅ Test user saved successfully');

            console.log('Attempting to compare password...');
            const isMatch = await testUser.comparePassword('password123');
            console.log(`✅ Password match result: ${isMatch}`);

            // Clean up
            await User.deleteOne({ _id: testUser._id });
            console.log('Test user deleted');

            process.exit(0);
        } catch (err) {
            console.error('❌ Logic Error:', err);
            process.exit(1);
        }
    })
    .catch((err) => {
        console.error('❌ Connection Error:', err);
        process.exit(1);
    });
