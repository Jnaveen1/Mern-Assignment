const axios = require('axios');
const fs = require('fs');
const path = require('path');
const FormData = require('form-data');

const API_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log('=== STARTING AUTOMATED END-TO-END API TESTS ===');

  try {
    // 1. Health Check
    const health = await axios.get(`${API_URL}/health`);
    console.log('1. Health Check Passed:', health.data);

    // 2. User Registration
    const testUser = {
      name: 'Alice Developer',
      email: `alice_${Date.now()}@example.com`,
      password: 'Password123!',
    };

    const registerRes = await axios.post(`${API_URL}/auth/register`, testUser);
    console.log('2. User Registration Passed:', {
      _id: registerRes.data._id,
      name: registerRes.data.name,
      email: registerRes.data.email,
      hasToken: !!registerRes.data.token,
    });

    const token = registerRes.data.token;
    const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

    // 3. Login
    const loginRes = await axios.post(`${API_URL}/auth/login`, {
      email: testUser.email,
      password: testUser.password,
    });
    console.log('3. User Login Passed:', { name: loginRes.data.name, tokenReceived: !!loginRes.data.token });

    // 4. Fetch Me Profile
    const meRes = await axios.get(`${API_URL}/auth/me`, authHeaders);
    console.log('4. GET /auth/me Passed:', meRes.data);

    // Create a dummy attachment file
    const sampleFilePath = path.join(__dirname, 'sample_attachment.txt');
    fs.writeFileSync(sampleFilePath, 'Task attachment sample content for testing Cloudinary / Multer.');

    // 5. Create Task (with Location & File attachment)
    const form1 = new FormData();
    form1.append('title', 'Finalize MERN Deployment');
    form1.append('description', 'Configure production environment variables and verify deployment.');
    form1.append('status', 'PENDING');
    form1.append('priority', 'HIGH');
    form1.append('dueDate', new Date(Date.now() + 86400000 * 2).toISOString());
    form1.append('location', 'London');
    form1.append('file', fs.createReadStream(sampleFilePath));

    const createRes1 = await axios.post(`${API_URL}/tasks`, form1, {
      headers: { ...authHeaders.headers, ...form1.getHeaders() },
    });

    console.log('5. Create Task 1 Passed:', {
      _id: createRes1.data._id,
      title: createRes1.data.title,
      fileUrl: createRes1.data.fileUrl,
      weather: createRes1.data.weather,
    });

    // Create Task 2 (Tokyo location)
    const form2 = new FormData();
    form2.append('title', 'Review OpenWeather API Integration');
    form2.append('description', 'Test live weather badges across multiple locations.');
    form2.append('status', 'IN_PROGRESS');
    form2.append('priority', 'MEDIUM');
    form2.append('location', 'Tokyo');

    const createRes2 = await axios.post(`${API_URL}/tasks`, form2, {
      headers: { ...authHeaders.headers, ...form2.getHeaders() },
    });
    console.log('6. Create Task 2 Passed:', {
      _id: createRes2.data._id,
      title: createRes2.data.title,
      weather: createRes2.data.weather,
    });

    // 7. GET Tasks with Filtering & Pagination
    const getTasksRes = await axios.get(`${API_URL}/tasks?page=1&limit=5&priority=HIGH`, authHeaders);
    console.log('7. GET /tasks with Priority Filter & Pagination Passed:', {
      dataLength: getTasksRes.data.data.length,
      meta: getTasksRes.data.meta,
    });

    // 8. Search Tasks
    const searchRes = await axios.get(`${API_URL}/tasks?search=MERN`, authHeaders);
    console.log('8. GET /tasks with Search Passed:', {
      matched: searchRes.data.data.map((t) => t.title),
    });

    // 9. Update Task to DONE (Triggers completion email)
    const updateRes = await axios.put(
      `${API_URL}/tasks/${createRes1.data._id}`,
      { status: 'DONE' },
      authHeaders
    );
    console.log('9. Update Task to DONE Passed:', {
      id: updateRes.data._id,
      newStatus: updateRes.data.status,
    });

    // 10. Delete Task 2
    const deleteRes = await axios.delete(`${API_URL}/tasks/${createRes2.data._id}`, authHeaders);
    console.log('10. Delete Task Passed:', deleteRes.data);

    // Cleanup sample file
    if (fs.existsSync(sampleFilePath)) fs.unlinkSync(sampleFilePath);

    console.log('=== ALL E2E API VERIFICATION TESTS COMPLETED SUCCESSFULLY ===');
  } catch (error) {
    console.error('API Verification Test Failed:', error.response?.data || error.message);
    if (error.stack) console.error(error.stack);
  }
}

runTests();
