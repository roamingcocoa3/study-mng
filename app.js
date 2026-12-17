// =====================================
// 学習チャレンジアプリ
// app.js
// =====================================

// ---------------------------
// データ読み込み
// ---------------------------

let currentTask = null;

let lectureMaster =
  JSON.parse(
    localStorage.getItem(
      "lectureMaster"
    )
  ) || [];

let currentChallenge =
  JSON.parse(
    localStorage.getItem(
      "currentChallenge"
    )
  ) || [];

let records =
  JSON.parse(
    localStorage.getItem(
      "records"
    )
  ) || {};


// ---------------------------
// 初期表示
// ---------------------------

function initializePage() {

  document.getElementById(
    "title"
  ).textContent =
    settings.challengeTitle;

  document.getElementById(
    "deadline"
  ).textContent =
    "期限 : " +
    settings.deadline;

  document.getElementById(
    "reward"
  ).textContent =
    "ごほうび : " +
    settings.reward;

  showRandomMessage();

  renderTasks();
}


// ---------------------------
// 応援メッセージ
// ---------------------------

function showRandomMessage() {

  const msg =
    settings.encouragements[
      Math.floor(
        Math.random() *
        settings.encouragements.length
      )
    ];

  document.getElementById(
    "encouragement"
  ).textContent = msg;
}


// ---------------------------
// 今週のチャレンジ表示
// ---------------------------

function renderTasks() {

  const taskList =
    document.getElementById(
      "taskList"
    );

  let html = "";

  currentChallenge.forEach(key => {

    const lecture =
      lectureMaster.find(
        item =>
          item.key === key
      );

    if (!lecture) {
      return;
    }

    const done =
      records[key];

    html += `
      <div
        class="task ${done ? 'completed' : ''}"
        onclick="openTask('${key}')">

        ${done ? '✅' : '⬜'}
        ${lecture.title}

      </div>
    `;
  });

  taskList.innerHTML = html;

  updateProgress();
  renderReview();
}


// ---------------------------
// 学習開始
// ---------------------------

function openTask(key) {

  currentTask =
    lectureMaster.find(
      x => x.key === key
    );

  if (!currentTask) {
    return;
  }

  document.getElementById(
    "taskTitle"
  ).textContent =
    currentTask.title;

  document.getElementById(
    "understood"
  ).value = "";

  document.getElementById(
    "help"
  ).value = "";

  document.getElementById(
    "reactionMessage"
  ).textContent = "";

  document.getElementById(
    "recordModal"
  ).classList.remove(
    "hidden"
  );
}


// ---------------------------
// 学習記録保存
// ---------------------------

function saveRecord(level) {

  const key =
    currentTask.key;

  if (!records[key]) {

    records[key] = {

      title:
        currentTask.title,

      firstDate:
        new Date()
          .toLocaleDateString(),

      history: []

    };
  }

  records[key].title =
    currentTask.title;

  records[key].history.push({

    date:
      new Date()
        .toLocaleDateString(),

    level:

      level,

    understood:
      document.getElementById(
        "understood"
      ).value,

    help:
      document.getElementById(
        "help"
      ).value

  });

  localStorage.setItem(
    "records",
    JSON.stringify(
      records
    )
  );

  document.getElementById(
    "reactionMessage"
  ).textContent =
    settings.reactions[
      level
    ].message;

  renderTasks();
}


// ---------------------------
// モーダル閉じる
// ---------------------------

function closeModal() {

  document.getElementById(
    "recordModal"
  ).classList.add(
    "hidden"
  );
}


// ---------------------------
// 達成率
// ---------------------------

function updateProgress() {

  let completed = 0;

  currentChallenge.forEach(
    key => {

      if (records[key]) {
        completed++;
      }

    }
  );

  const total =
    currentChallenge.length;

  const percent =
    total === 0
      ? 0
      : Math.round(
          completed /
            total *
            100
        );

  document.getElementById(
    "progressBar"
  ).style.width =
    percent + "%";

  document.getElementById(
    "progressText"
  ).textContent =
    `${completed}/${total} 完了 (${percent}%)`;

}


// ---------------------------
// 一緒にやろうリスト
// ---------------------------

function renderReview() {

  let html = "";

  currentChallenge.forEach(
    key => {

      const data =
        records[key];

      if (!data) {
        return;
      }

      const latest =
        data.history[
          data.history.length - 1
        ];

      if (
        latest &&
        latest.level ===
          "hard"
      ) {

        html += `
          <div class="task">
            🌱 ${data.title}
          </div>
        `;
      }
    }
  );

  if (html === "") {

    html =
      "<p>今はありません✨</p>";
  }

  document.getElementById(
    "reviewList"
  ).innerHTML = html;
}


// ---------------------------
// 履歴表示
// ---------------------------

function showHistory() {

  let html = "";

  Object.keys(records)
    .sort()
    .forEach(key => {

      const data =
        records[key];

      html += `
        <div class="card">

        <h3>
          ${data.title}
        </h3>

        <small>
        初回記録:
        ${data.firstDate}
        </small>

        <hr>
      `;

      data.history.forEach(
        h => {

          let icon =
            "";

          let label =
            "";

          switch (
            h.level
          ) {

            case "good":
              icon = "😊";
              label =
                "わかった！";
              break;

            case "normal":
              icon = "😐";
              label =
             "もう一回見たい";
              break;

            case "hard":
              icon = "😖";
              label =
             "一緒にやりたい";
              break;
          }

          html += `

          <div
            style="
              margin-bottom:18px;
            ">

            <strong>
            ${h.date}
            </strong>

            <br>

            ${icon}
            ${label}

            <br><br>

            わかったこと

            <br>

            ${h.understood || "-"}

            <br><br>

            一緒にやりたいこと

            <br>

            ${h.help || "-"}

            <hr>

          </div>
          `;
        }
      );

      html +=
        "</div>";
    });

  if (html === "") {

    html =
      "<p>まだ記録はありません</p>";
  }

  document.getElementById(
    "historyList"
  ).innerHTML = html;

  document.getElementById(
    "historyModal"
  ).classList.remove(
    "hidden"
  );
}


// ---------------------------
// 履歴閉じる
// ---------------------------

function closeHistory() {

  document.getElementById(
    "historyModal"
  ).classList.add(
    "hidden"
  );
}


// ---------------------------
// 管理画面
// ---------------------------

function showManageModal() {

  renderManageList();

  document.getElementById(
    "manageModal"
  ).classList.remove(
    "hidden"
  );
}

function closeManageModal() {

  document.getElementById(
    "manageModal"
  ).classList.add(
    "hidden"
  );
}


// ---------------------------
// 講義追加
// ---------------------------

function addLecture() {

  const title =
    document
      .getElementById(
        "newLecture"
      )
      .value
      .trim();

  if (!title) {
    return;
  }

  const key =
    "lecture_" +
    Date.now();

  lectureMaster.push({

    key: key,

    title: title

  });

  localStorage.setItem(
    "lectureMaster",
    JSON.stringify(
      lectureMaster
    )
  );

  document.getElementById(
    "newLecture"
  ).value = "";

  renderManageList();
}


// ---------------------------
// チャレンジ選択
// ---------------------------

function toggleChallenge(
  key
) {

  if (
    currentChallenge.includes(
      key
    )
  ) {

    currentChallenge =
      currentChallenge.filter(
        item =>
          item !== key
      );

  } else {

    currentChallenge.push(
      key
    );
  }

  localStorage.setItem(
    "currentChallenge",
    JSON.stringify(
      currentChallenge
    )
  );

  renderManageList();
  renderTasks();
}


// ---------------------------
// 管理リスト
// ---------------------------

function renderManageList() {

  let html = "";

  lectureMaster.forEach(
    lecture => {

      const checked =
        currentChallenge.includes(
          lecture.key
        );

      html += `
        <div class="manage-item">

          <input
            type="checkbox"

            ${
              checked
                ? "checked"
                : ""
            }

            onchange="
            toggleChallenge(
            '${lecture.key}'
            )
            ">

          <label>
            ${lecture.title}
          </label>

        </div>
      `;
    }
  );

  document.getElementById(
    "manageList"
  ).innerHTML = html;
}

function clearWeeklyChallenge() {

    if (
        !confirm(
            "今週のチャレンジをすべて解除しますか？"
        )
    ) {
        return;
    }

    currentChallenge = [];

    localStorage.setItem(
        "currentChallenge",
        JSON.stringify(currentChallenge)
    );

    renderManageList();
    renderTasks();
}

// ---------------------------
// 起動
// ---------------------------

initializePage();