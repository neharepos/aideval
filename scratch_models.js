const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config({ path: '.env.local' });
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
async function run() {
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);
    const data = await res.json();
    const fs = require('fs');
    fs.writeFileSync('models.json', JSON.stringify(data, null, 2));
    console.log('done');
  } catch (e) {
    console.error(e);
  }
}
run();
