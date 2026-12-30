// HTML の中から、読み取ったり操作したりする部品を取得する
const jar = document.querySelector("#jar");
const diaryInput = document.querySelector("#diary");
const randomDiary = document.querySelector("#random-diary");
const moodButtons = document.querySelectorAll(".mood-button");
const addStarButton = document.querySelector("#add-star");

// localStorage では、この名前で日記の一覧を読み書きする
const storageKey = "hoshitsumi-diaries";
const moodColors = ["yellow", "blue", "pink"];

// ページを開いた直後は、まだ気分の色が選ばれていない
let selectedColor = "";

function loadDiaries() {
  try {
    // localStorage には文字列で保存されているので、日記の配列に戻す
    // まだ保存していなければ、空の配列から始める
    const savedText = localStorage.getItem(storageKey);
    const savedDiaries = JSON.parse(savedText ?? "[]");

    if (!Array.isArray(savedDiaries)) {
      return [];
    }

    // 空でない日記の文と、使える気分の色がそろった項目を読み込む
    return savedDiaries.filter((diary) =>
      diary &&
      typeof diary.text === "string" &&
      diary.text.trim() !== "" &&
      moodColors.includes(diary.color)
    );
  } catch {
    // 保存内容を読み込めない場合は、空の瓶を表示する
    return [];
  }
}

function addStar(color) {
  // 星を表す span を作り、色に対応する CSS クラスを付ける
  const star = document.createElement("span");
  star.classList.add("star", color);
  star.textContent = "★";
  star.setAttribute("aria-hidden", "true");

  // 星の大きさと両側の余白を引いて、星を動かせる範囲を求める
  const starSize = 48;
  const padding = 24;
  const availableWidth = jar.clientWidth - starSize - padding * 2;
  const availableHeight = jar.clientHeight - starSize - padding * 2;

  // 丸い角を避けるための余白を残し、横と縦の位置を別々に選ぶ
  star.style.left = `${padding + Math.random() * availableWidth}px`;
  star.style.top = `${padding + Math.random() * availableHeight}px`;

  // 瓶に星を飾り、読み上げ用のラベルも実際の星の数に合わせる
  jar.append(star);
  jar.setAttribute(
    "aria-label",
    `星が${jar.childElementCount}個入った瓶。日記をランダムに表示`
  );
}

// ページを開いたら、保存した日記1件につき星を1個表示する
const diaries = loadDiaries();
diaries.forEach((diary) => addStar(diary.color));

moodButtons.forEach((button) => {
  button.addEventListener("click", () => {
    // 押したボタンの data-color から、次に作る星の色を取得する
    selectedColor = button.dataset.color;

    // 押したボタンだけを選択状態にし、ほかのボタンの選択を外す
    moodButtons.forEach((moodButton) => {
      moodButton.setAttribute("aria-pressed", moodButton === button);
    });

    addStarButton.disabled = false;
  });
});

addStarButton.addEventListener("click", () => {
  // 空白や改行だけの日記も空として扱う。保存する文の改行はそのまま残す
  const diaryText = diaryInput.value;
  if (!diaryText.trim() || !selectedColor) {
    return;
  }

  const newDiary = { text: diaryText, color: selectedColor };

  try {
    // 新しい日記を加えた一覧を作り、文字列に変えて localStorage に保存する
    const updatedDiaries = [...diaries, newDiary];
    localStorage.setItem(storageKey, JSON.stringify(updatedDiaries));
  } catch {
    // 保存できなかったときは処理を止め、書いた文を入力欄に残す
    alert("日記を保存できませんでした。");
    return;
  }

  // 保存できてから、画面で使う一覧と瓶を更新し、日記欄を空にする
  diaries.push(newDiary);
  addStar(newDiary.color);
  diaryInput.value = "";
});

jar.addEventListener("click", () => {
  // 保存した日記がなければ、表示欄は空のままにする
  if (diaries.length === 0) {
    return;
  }

  // 日記の件数に合わせて、0 から最後の番号までの中から1つ選ぶ
  const randomIndex = Math.floor(Math.random() * diaries.length);

  // 選んだ日記を、HTML として解釈せず文字として表示する
  randomDiary.textContent = diaries[randomIndex].text;
});