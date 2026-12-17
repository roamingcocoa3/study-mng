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
        localStorage.getItem("lectureMaster")
    ) || [];

let currentChallenge =
    JSON.parse(
        localStorage.getItem("currentChallenge")
    ) || [];

let records =
    JSON.parse(
        localStorage.getItem("records")
    ) || {};


// ---------------------------
// チャレンジ設定
// ---------------------------

// settings.js の値を初期値として使用する
// 管理画面で変更した値があればそちらを優先

let challengeSettings =
    JSON.parse(
        localStorage.getItem("challengeSettings")
    ) || {
        title: settings.challengeTitle,
        deadline: settings.deadline,
        reward: settings.reward
    };


// ---------------------------
// HTML表示用の文字列変換
// ---------------------------

function escapeHTML(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}


// ---------------------------
// 初期表示
// ---------------------------

function initializePage() {

    renderChallengeSettings();

    showRandomMessage();

    renderTasks();
}


// ---------------------------
// チャレンジ設定表示
// ---------------------------

function renderChallengeSettings() {

    document.getElementById("title")
        .textContent =
        challengeSettings.title;

    document.getElementById("deadline")
        .textContent =
        "期限 : " + challengeSettings.deadline;

    document.getElementById("reward")
        .textContent =
        "ごほうび : " + challengeSettings.reward;
}


// ---------------------------
// チャレンジ設定保存
// ---------------------------

function saveChallengeSettings() {

    const title =
        document.getElementById("editTitle")
        .value.trim();

    const deadline =
        document.getElementById("editDeadline")
        .value;

    const reward =
        document.getElementById("editReward")
        .value.trim();

    // 入力チェック
    if (!title || !deadline || !reward) {

        alert("すべての項目を入力してください");

        return;
    }

    // 設定変更
    challengeSettings = {
        title: title,
        deadline: deadline,
        reward: reward
    };

    // 端末に保存
    localStorage.setItem(
        "challengeSettings",
        JSON.stringify(challengeSettings)
    );

    // ホーム画面を更新
    renderChallengeSettings();

    alert("設定を保存しました！");
}


// ---------------------------
// 応援メッセージ
// ---------------------------

function showRandomMessage() {

    const messages = settings.encouragements;

    if (!messages || messages.length === 0) {
        return;
    }

    const msg =
        messages[
            Math.floor(
                Math.random() * messages.length
            )
        ];

    document.getElementById("encouragement")
        .textContent = msg;
}


// ---------------------------
// 今週のチャレンジ表示
// ---------------------------

function renderTasks() {

    let html = "";

    currentChallenge.forEach(key => {

        const lecture =
            lectureMaster.find(
                item => item.key === key
            );

        if (!lecture) {
            return;
        }

        const done =
            records[key] &&
            records[key].history &&
            records[key].history.length > 0;

        html += `
            <div
                class="task ${done ? "completed" : ""}"
                data-key="${escapeHTML(key)}"
                onclick="openTask(this.dataset.key)">

                ${done ? "✅" : "⬜"}
                ${escapeHTML(lecture.title)}

            </div>
        `;
    });

    document.getElementById("taskList")
        .innerHTML =
        html || "<p>まだ講義が登録されていません</p>";

    updateProgress();

    renderReview();
}


// ---------------------------
// 学習記録画面
// ---------------------------

function openTask(key) {

    currentTask =
        lectureMaster.find(
            item => item.key === key
        );

    if (!currentTask) {
        return;
    }

    document.getElementById("taskTitle")
        .textContent = currentTask.title;

    document.getElementById("understood")
        .value = "";

    document.getElementById("help")
        .value = "";

    document.getElementById("reactionMessage")
        .textContent = "";

    document.getElementById("recordModal")
        .classList.remove("hidden");
}


// ---------------------------
// 学習記録保存
// ---------------------------

function saveRecord(level) {

    if (!currentTask) {
        return;
    }

    if (!settings.reactions[level]) {
        return;
    }

    const key = currentTask.key;

    if (!records[key]) {

        records[key] = {

            title: currentTask.title,

            firstDate:
                new Date().toLocaleDateString("ja-JP"),

            history: []

        };
    }

    records[key].title =
        currentTask.title;

    records[key].history.push({

        date:
            new Date().toLocaleDateString("ja-JP"),

        level: level,

        understood:
            document.getElementById("understood")
            .value,

        help:
            document.getElementById("help")
            .value
    });

    localStorage.setItem(
        "records",
        JSON.stringify(records)
    );

    document.getElementById("reactionMessage")
        .textContent =
        settings.reactions[level].message;

    renderTasks();
}


// ---------------------------
// 学習記録を閉じる
// ---------------------------

function closeModal() {

    document.getElementById("recordModal")
        .classList.add("hidden");
}


// ---------------------------
// 達成率
// ---------------------------

function updateProgress() {

    let completed = 0;

    currentChallenge.forEach(key => {

        const data = records[key];

        if (
            data &&
            data.history &&
            data.history.length > 0
        ) {
            completed++;
        }
    });

    const total = currentChallenge.length;

    const percent =
        total === 0
            ? 0
            : Math.round(
                completed / total * 100
            );

    document.getElementById("progressBar")
        .style.width = percent + "%";

    const text =
        document.getElementById("progressText");

    if (total > 0 && completed === total) {

        text.textContent =
            "🎉 チャレンジ達成！ ごほうび：" +
            challengeSettings.reward;

    } else {

        text.textContent =
            `${completed}/${total} 完了 (${percent}%)`;
    }
}


// ---------------------------
// 今度は一緒にやろう
// ---------------------------

function renderReview() {

    let html = "";

    currentChallenge.forEach(key => {

        const data = records[key];

        if (
            !data ||
            !data.history ||
            data.history.length === 0
        ) {
            return;
        }

        const latest =
            data.history[
                data.history.length - 1
            ];

        if (latest.level === "hard") {

            html += `
                <div class="task">
                    🌱 ${escapeHTML(data.title)}
                </div>
            `;
        }
    });

    document.getElementById("reviewList")
        .innerHTML =
        html || "<p>今はありません✨</p>";
}


// ---------------------------
// 学習履歴表示
// ---------------------------

function showHistory() {

    let html = "";

    Object.keys(records)
        .sort()
        .forEach(key => {

            const data = records[key];

            if (
                !data ||
                !Array.isArray(data.history)
            ) {
                return;
            }

            html += `
                <div class="card">

                    <h3>
                        ${escapeHTML(data.title || key)}
                    </h3>

                    <small>
                        初回記録:
                        ${escapeHTML(data.firstDate || "-")}
                    </small>

                    <hr>
            `;

            data.history.forEach(h => {

                let label = "";

                switch (h.level) {

                    case "good":
                        label = "😊 わかった！";
                        break;

                    case "normal":
                        label = "😐 もう一回見たい";
                        break;

                    case "hard":
                        label = "😖 一緒にやりたい";
                        break;
                }

                html += `
                    <div style="margin-bottom:18px;">

                        <strong>
                            ${escapeHTML(h.date)}
                        </strong>

                        <p>${label}</p>

                        <strong>わかったこと</strong>

                        <p>
                            ${escapeHTML(h.understood || "-")}
                        </p>

                        <strong>一緒にやりたいこと</strong>

                        <p>
                            ${escapeHTML(h.help || "-")}
                        </p>

                        <hr>

                    </div>
                `;
            });

            html += "</div>";
        });

    document.getElementById("historyList")
        .innerHTML =
        html || "<p>まだ記録はありません</p>";

    document.getElementById("historyModal")
        .classList.remove("hidden");
}


// ---------------------------
// 学習履歴を閉じる
// ---------------------------

function closeHistory() {

    document.getElementById("historyModal")
        .classList.add("hidden");
}


// ---------------------------
// 管理画面を開く
// ---------------------------

function showManageModal() {

    // 保存済み設定を入力欄に表示

    document.getElementById("editTitle")
        .value = challengeSettings.title;

    document.getElementById("editDeadline")
        .value = challengeSettings.deadline;

    document.getElementById("editReward")
        .value = challengeSettings.reward;

    renderManageList();

    document.getElementById("manageModal")
        .classList.remove("hidden");
}


// ---------------------------
// 管理画面を閉じる
// ---------------------------

function closeManageModal() {

    document.getElementById("manageModal")
        .classList.add("hidden");
}


// ---------------------------
// 講義追加
// ---------------------------

function addLecture() {

    const input =
        document.getElementById("newLecture");

    const title = input.value.trim();

    if (!title) {
        alert("講義名を入力してください");
        return;
    }

    const key =
        "lecture_" +
        Date.now() +
        "_" +
        Math.random().toString(36).slice(2, 8);

    lectureMaster.push({
        key: key,
        title: title
    });

    localStorage.setItem(
        "lectureMaster",
        JSON.stringify(lectureMaster)
    );

    input.value = "";

    renderManageList();
}


// ---------------------------
// 今週のチャレンジ選択
// ---------------------------

function toggleChallenge(key) {

    if (currentChallenge.includes(key)) {

        currentChallenge =
            currentChallenge.filter(
                item => item !== key
            );

    } else {

        currentChallenge.push(key);
    }

    localStorage.setItem(
        "currentChallenge",
        JSON.stringify(currentChallenge)
    );

    renderManageList();

    renderTasks();
}


// ---------------------------
// 管理リスト表示
// ---------------------------

function renderManageList() {

    const container =
        document.getElementById("manageList");

    container.innerHTML = "";

    lectureMaster.forEach(lecture => {

        const row =
            document.createElement("div");

        row.className = "manage-item";

        const checkbox =
            document.createElement("input");

        checkbox.type = "checkbox";

        checkbox.checked =
            currentChallenge.includes(lecture.key);

        const label =
            document.createElement("label");

        label.textContent = lecture.title;

        checkbox.addEventListener("change", () => {
            toggleChallenge(lecture.key);
        });

        row.appendChild(checkbox);
        row.appendChild(label);

        container.appendChild(row);
    });
}


// ---------------------------
// 今週のチャレンジをクリア
// ---------------------------

function clearWeeklyChallenge() {

    const result = confirm(
        "今週のチャレンジをすべて解除しますか？\n" +
        "学習履歴は削除されません。"
    );

    if (!result) {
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