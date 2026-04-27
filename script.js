const firebaseConfig = {
  apiKey: "AIzaSyA7io-wPG3t9z_i0-I1UGa1rpNuYAwRB6s",
  authDomain: "wasco-8b130.firebaseapp.com",
  projectId: "wasco-8b130",
  storageBucket: "wasco-8b130.firebasestorage.app",
  messagingSenderId: "562131754359",
  appId: "1:562131754359:web:abb271e6abc1708e4a5572",
  measurementId: "G-EFCV4QFRX1"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

const objectives = [
  {
    title: "Objective 1: Types of training and development programmes provided",
    manager: [
      { type: "checkbox", q: "From the below, which types of training and development programs are offered to the employees in the ministry?", options: ["Career development training", "Orientation training", "On the job training", "Workshops and seminars training"] },
      { type: "text", q: "How do you decide which training programmes employees should attend?" },
      { type: "radio", q: "Do the training programmes focus more on technical skills, administrative skills, or both?", options: ["Technical skills", "Administrative", "Both"] }
    ],
    employee: [
      { type: "text", q: "What type of training programmes have you attended in this Ministry?" },
      { type: "radio", q: "How frequently do you receive training opportunities?", options: ["Weekly", "Monthly", "Quarterly", "Yearly"] },
      { type: "radio", q: "Are the training programmes relevant to your job responsibilities?", options: ["Strongly Agree", "Agree", "Disagree", "Strongly Disagree"] }
    ]
  },
  {
    title: "Objective 2: Impact on productivity, quality of work and efficiency",
    manager: [
      { type: "text", q: "In your opinion, how do training programmes improve employee productivity?" },
      { type: "radio", q: "Have you noticed any improvement in employee’s quality of work after attending training?", options: ["Yes greatly improved", "Yes slightly improved", "No improvement", "Not sure"] },
      { type: "radio", q: "Do training programmes help employees complete tasks more efficiently?", options: ["Yes", "No"] }
    ],
    employee: [
      { type: "radio", q: "Has the training you attended improved your ability to perform your job?", options: ["Strongly agree", "Agree", "Disagree", "Strongly disagree"] },
      { type: "radio", q: "Has training improved the quality of your work?", options: ["Yes", "No"] },
      { type: "radio", q: "After attending training, do you feel more confident in performing your duties?", options: ["Yes", "No"] }
    ]
  },
  {
    title: "Objective 3: Challenges and limitations in training programmes",
    manager: [
      { type: "checkbox", q: "What challenges does the Ministry face when organising training programmes?", options: ["Limited budget", "Shortage of trainers", "Lack of time", "Low employee participation"] },
      { type: "radio", q: "Are there any difficulties in releasing employees from work to attend training?", options: ["Strongly agree", "Agree", "Disagree", "Strongly disagree"] },
      { type: "checkbox", q: "What improvements do you think are needed to make training programmes more effective?", options: ["Increase training budget", "Improve training schedule", "Use qualified trainers", "Provide relevant training material"] }
    ],
    employee: [
      { type: "text", q: "What challenges do employees face when attending training programmes?" },
      { type: "radio", q: "Do you think all employees are given equal opportunities to attend training?", options: ["Strongly agree", "Agree", "Disagree", "Neutral"] },
      { type: "radio", q: "Are there enough training programmes available for employees?", options: ["Yes", "No"] }
    ]
  },
  {
    title: "Objective 4: Whether training helps employees perform better",
    manager: [
      { type: "radio", q: "Do you believe training programmes help employees perform better in their jobs?", options: ["Yes definitely", "Yes somewhat", "No", "Not sure"] },
      { type: "text", q: "How do training programmes contribute to employee skill development?" },
      { type: "radio", q: "Have you observed changes in employee behaviour or performance after training?", options: ["Yes significant changes", "Yes some changes", "No changes", "Not sure"] }
    ],
    employee: [
      { type: "radio", q: "Do you think training helps you perform your job better?", options: ["Yes", "No"] },
      { type: "radio", q: "Have training programmes helped you develop new skills?", options: ["Yes", "No"] },
      { type: "text", q: "In your opinion, how important is training for improving employee performance?" }
    ]
  }
];

const questionsArea = document.getElementById("questionsArea");
const form = document.getElementById("questionnaireForm");
const statusText = document.getElementById("status");

function safeName(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}

function renderQuestions(role) {
  questionsArea.innerHTML = "";

  objectives.forEach((objective, objIndex) => {
    const heading = document.createElement("div");
    heading.className = "objective-title";
    heading.textContent = objective.title;
    questionsArea.appendChild(heading);

    objective[role].forEach((item) => {
      const card = document.createElement("section");
      card.className = "form-card";
      const fieldName = `obj${objIndex + 1}_${safeName(item.q)}`;

      const title = document.createElement("label");
      title.className = "question-title";
      title.innerHTML = `${item.q} <span>*</span>`;
      card.appendChild(title);

      if (item.type === "text") {
        const textarea = document.createElement("textarea");
        textarea.name = fieldName;
        textarea.dataset.question = item.q;
        textarea.required = true;
        textarea.placeholder = "Type your answer here";
        card.appendChild(textarea);
      } else {
        item.options.forEach((option) => {
          const label = document.createElement("label");
          label.className = "option";
          const input = document.createElement("input");
          input.type = item.type;
          input.name = fieldName;
          input.value = option;
          input.dataset.question = item.q;
          if (item.type === "radio") input.required = true;
          label.appendChild(input);
          label.appendChild(document.createTextNode(option));
          card.appendChild(label);
        });
      }

      questionsArea.appendChild(card);
    });
  });
}

document.querySelectorAll('input[name="role"]').forEach((input) => {
  input.addEventListener("change", function () {
    renderQuestions(this.value);
  });
});

form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const selectedRole = document.querySelector('input[name="role"]:checked');
  if (!selectedRole) {
    alert("Please select Employee or Employer / Manager.");
    return;
  }

  const checkboxGroups = [...new Set([...document.querySelectorAll('#questionsArea input[type="checkbox"]')].map(cb => cb.name))];
  for (const group of checkboxGroups) {
    if (document.querySelectorAll(`input[name="${group}"]:checked`).length === 0) {
      alert("Please answer all checkbox questions.");
      return;
    }
  }

  const responsePairs = [];
  const fields = [...new Set([...document.querySelectorAll('#questionsArea textarea, #questionsArea input[type="radio"], #questionsArea input[type="checkbox"]')].map(el => el.name))];

  fields.forEach((name) => {
    const elements = [...document.querySelectorAll(`[name="${name}"]`)];
    const question = elements[0].dataset.question;
    let answer = "";

    if (elements[0].type === "checkbox") {
      answer = elements.filter(el => el.checked).map(el => el.value);
    } else if (elements[0].type === "radio") {
      const selected = elements.find(el => el.checked);
      answer = selected ? selected.value : "";
    } else {
      answer = elements[0].value.trim();
    }

    responsePairs.push({ question, answer });
  });

  try {
    statusText.style.color = "#188038";
    statusText.textContent = "Submitting...";

    await db.collection("questionnaire_responses").add({
      participantName: document.getElementById("participantName").value.trim(),
      role: selectedRole.value === "manager" ? "Employer / Manager" : "Employee",
      responses: responsePairs,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    statusText.textContent = "Response submitted successfully.";
    form.reset();
    questionsArea.innerHTML = '<section class="form-card empty-card"><p>Please select Employee or Employer / Manager above to load the questions.</p></section>';
  } catch (error) {
    console.error(error);
    statusText.style.color = "#d93025";
    statusText.textContent = "Failed to submit. Check Firestore rules or internet connection.";
  }
});
