// =================== COURSE DATA ===================
const baseCourses = [
  {
    id: 1,
    title: "HTML Basics",
    description: "Learn the structure of web pages with HTML.",
    lessons: ["Introduction to HTML", "Tags & Attributes", "Building Your First Page"],
  },
  {
    id: 2,
    title: "CSS Fundamentals",
    description: "Style your web pages with CSS.",
    lessons: ["Selectors & Properties", "Box Model", "Flexbox & Grid"],
  },
  {
    id: 3,
    title: "JavaScript Essentials",
    description: "Make your web pages interactive with JavaScript.",
    lessons: ["Variables & Data Types", "Functions & Events", "DOM Manipulation"],
  }
];

// =================== AUTH & STORAGE ===================
let currentUser = null;

function saveUserData(userData) {
  localStorage.setItem(userData.username, JSON.stringify(userData));
}

function getUserData(username) {
  const data = localStorage.getItem(username);
  return data ? JSON.parse(data) : null;
}

function setCurrentUser(user) {
  currentUser = user;
  localStorage.setItem("currentUser", user.username); // store session
  updateNav();
}

function logout() {
  currentUser = null;
  localStorage.removeItem("currentUser");
  updateNav();
  renderLogin();
}

// =================== NAV BAR ===================
function updateNav() {
  const loginLink = document.getElementById("login-link");
  const registerLink = document.getElementById("register-link");
  const logoutLink = document.getElementById("logout-link");

  if (currentUser) {
    loginLink.style.display = "none";
    registerLink.style.display = "none";
    logoutLink.style.display = "inline";
  } else {
    loginLink.style.display = "inline";
    registerLink.style.display = "inline";
    logoutLink.style.display = "none";
  }
}

// =================== HOME ===================
function renderHome() {
  app.innerHTML = `
    <section>
      <h2>Welcome to the Mini E-Learning Platform</h2>
      <p>${currentUser ? `Hello, <strong>${currentUser.username}</strong>!` : "Please login or register to access courses."}</p>
    </section>
  `;
}

// =================== COURSE LIST ===================
function renderCourses() {
  if (!currentUser) {
    renderLogin();
    return;
  }

  app.innerHTML = `
    <section class="course-list">
      ${currentUser.courses.map(course => `
        <div class="course-card" onclick="renderCourseDetail(${course.id})">
          <h3>${course.title}</h3>
          <p>${course.description}</p>
          <p>Status: <strong>${course.completed ? "✅ Completed" : "In Progress"}</strong></p>
        </div>
      `).join("")}
    </section>
  `;
}

// =================== COURSE DETAIL ===================
function renderCourseDetail(courseId) {
  const course = currentUser.courses.find(c => c.id === courseId);
  if (!course) return;

  app.innerHTML = `
    <section class="course-detail">
      <h2>${course.title}</h2>
      <p>${course.description}</p>
      <h3>Lessons</h3>
      <ul class="lesson-list">
        ${course.lessons.map(lesson => `<li>${lesson}</li>`).join("")}
      </ul>
      <button class="${course.completed ? "completed" : ""}" 
        onclick="markCompleted(${course.id})">
        ${course.completed ? "Completed ✅" : "Mark as Completed"}
      </button>
      <br><br>
      <button onclick="renderCourses()">⬅ Back to Courses</button>
    </section>
  `;
}

function markCompleted(courseId) {
  const course = currentUser.courses.find(c => c.id === courseId);
  if (course) {
    course.completed = true;
    saveUserData(currentUser);
    renderCourseDetail(courseId);
  }
}

// =================== PROFILE ===================
function renderProfile() {
  if (!currentUser) {
    renderLogin();
    return;
  }

  const completedCount = currentUser.courses.filter(c => c.completed).length;
  const totalCourses = currentUser.courses.length;

  app.innerHTML = `
    <section class="profile">
      <h2>User Profile</h2>
      <p><strong>Username:</strong> ${currentUser.username}</p>
      <p><strong>Progress:</strong> ${completedCount} / ${totalCourses} courses completed</p>
    </section>
  `;
}

// =================== LOGIN / SIGNUP ===================
function renderLogin() {
  app.innerHTML = `
    <form class="auth-form" onsubmit="handleLogin(event)">
      <h2>Login</h2>
      <input type="text" id="login-username" placeholder="Username" required>
      <input type="password" id="login-password" placeholder="Password" required>
      <button type="submit">Login</button>
    </form>
  `;
}

function renderSignup() {
  app.innerHTML = `
    <form class="auth-form" onsubmit="handleSignup(event)">
      <h2>Sign Up</h2>
      <input type="text" id="signup-username" placeholder="Username" required>
      <input type="password" id="signup-password" placeholder="Password" required>
      <button type="submit">Sign Up</button>
    </form>
  `;
}

function handleSignup(event) {
  event.preventDefault();
  const username = document.getElementById("signup-username").value.trim();
  const password = document.getElementById("signup-password").value;

  if (getUserData(username)) {
    alert("Username already exists. Choose another.");
    return;
  }

  const newUser = {
    username,
    password,
    courses: baseCourses.map(c => ({ ...c, completed: false }))
  };

  saveUserData(newUser);
  setCurrentUser(newUser);
  renderCourses();
}

function handleLogin(event) {
  event.preventDefault();
  const username = document.getElementById("login-username").value.trim();
  const password = document.getElementById("login-password").value;

  const user = getUserData(username);

  if (!user) {
    alert("User not found. Please register first.");
    return;
  }

  if (user.password !== password) {
    alert("Incorrect password.");
    return;
  }

  setCurrentUser(user);
  renderCourses();
}

// =================== EVENT LISTENERS ===================
document.getElementById("home-link").addEventListener("click", e => { e.preventDefault(); renderHome(); });
document.getElementById("courses-link").addEventListener("click", e => { e.preventDefault(); renderCourses(); });
document.getElementById("profile-link").addEventListener("click", e => { e.preventDefault(); renderProfile(); });
document.getElementById("login-link").addEventListener("click", e => { e.preventDefault(); renderLogin(); });
document.getElementById("register-link").addEventListener("click", e => { e.preventDefault(); renderSignup(); });
document.getElementById("logout-link").addEventListener("click", e => { e.preventDefault(); logout(); });

// =================== INIT ===================
const app = document.getElementById("app");

// Auto-login last session if available
const lastUser = localStorage.getItem("currentUser");
if (lastUser) {
  const user = getUserData(lastUser);
  if (user) setCurrentUser(user);
}

renderHome();
updateNav();
