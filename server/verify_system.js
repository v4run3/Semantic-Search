const axios = require('axios');

const BACKEND_URL = 'http://localhost:5000/api';

async function runVerification() {
  console.log('🚀 Starting System Verification...');

  try {
    // 1. Upload a Code Snippet
    console.log('\n1. Uploading Snippet...');
    const snippet = {
      title: "Email Validation Regex",
      language: "python",
      code: `import re

email = "my.ownsite@our-earth.org"
pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$'
valid = re.match(pattern, email)

print("Valid email." if valid else "Invalid email.")`
    };

    const uploadRes = await axios.post(`${BACKEND_URL}/upload`, snippet);
    console.log('✅ Upload Success:', uploadRes.data.title);

    // 2. Wait a bit
    await new Promise(r => setTimeout(r, 1000));

    // 3. Search for the Snippet
    console.log('\n2. Searching for "validate email address"...');
    const searchRes = await axios.post(`${BACKEND_URL}/search`, {
        query: "validate email address",
        k: 1
    });

    console.log('🔍 Search Results:');
    if (searchRes.data.length > 0) {
        searchRes.data.forEach((item, i) => {
            console.log(`\n[Result ${i+1}]`);
            console.log(`Title: ${item.title}`);
            console.log(`Score: ${(item.score * 100).toFixed(2)}%`);
            console.log(`Snippet Preview: ${item.code.substring(0, 50)}...`);
        });
        console.log('\n✅ System Verification Passed!');
    } else {
        console.log('⚠️ No results found. Something might be wrong.');
    }

  } catch (error) {
    console.error('\n❌ Verification Failed:', error.message);
    if (error.response) {
      console.error('Data:', error.response.data);
    }
  }
}

runVerification();
