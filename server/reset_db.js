require('dotenv').config();
const mongoose = require('mongoose');

// Connect and drop collection to reset indexes
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
    console.error("MONGO_URI missing in .env");
    process.exit(1);
}

mongoose.connect(MONGO_URI)
.then(async () => {
    console.log('Connected to MongoDB.');
    try {
        // Drop the snippets collection
        await mongoose.connection.db.dropCollection('snippets');
        console.log('✅ Successfully dropped "snippets" collection.');
        console.log('This forces the text index to be recreated with the correct settings on next server start.');
    } catch (error) {
        if (error.code === 26) {
           console.log('Collection "snippets" does not exist. Nothing to drop.');
        } else {
           console.error('Error dropping collection:', error);
        }
    }
    process.exit(0);
})
.catch(err => {
    console.error('Connection Error:', err);
    process.exit(1);
});
