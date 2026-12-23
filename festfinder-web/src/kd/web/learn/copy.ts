/** The course's text (owner, 2026-12-23): on /blog, on a stage's page, on a lesson. The lessons' own words come from the API (GET /learn). */
import type { Dict } from '../../copy';

/** What the server writes. */
export const LEARN = {
  title: { en: 'Learn the genres', vi: 'Học các dòng nhạc' },
  stageTitle: { en: '{s}: learn EDM genres, stage {n} | FeestFinder', vi: '{s}: học các dòng nhạc EDM, chặng {n} | FeestFinder' },
  stage: { en: 'Stage {n}', vi: 'Chặng {n}' },
  goals: { en: 'By the end you can', vi: 'Học xong bạn làm được' },
  lessons: { en: 'Lessons', vi: 'Bài học' },
  words: { en: 'Words to know', vi: 'Từ cần biết' },
  reading: { en: 'Read and listen on', vi: 'Đọc và nghe thêm' },
  tell: { en: 'Know it in ten seconds', vi: 'Nhận ra trong mười giây' },
  story: { en: 'Where it came from', vi: 'Nó từ đâu tới' },
  rivals: { en: 'Easily mistaken for', vi: 'Dễ nhầm với' },
  floor: { en: 'On the floor', vi: 'Trên sàn' },
  first: { en: 'Hear these first', vi: 'Nghe ai trước' },
  sources: { en: 'Sources', vi: 'Nguồn tham khảo' },
  quiz: { en: 'Check yourself', vi: 'Kiểm tra nhanh' },
  nextLesson: { en: 'Next: {t}', vi: 'Tiếp theo: {t}' },
} satisfies Dict;

/** What the parts with a script say: every page of the course sends these. */
export const LEARN_UI = {
  start: { en: 'Start learning', vi: 'Bắt đầu học' },
  resume: { en: 'Continue: {t}', vi: 'Học tiếp: {t}' },
  progress: { en: '{n} of {m} lessons', vi: '{n}/{m} bài' },
  learnt: { en: 'Learnt', vi: 'Đã học' },
  passed: { en: 'Stage passed', vi: 'Đã qua chặng' },
  test: { en: 'Stage test', vi: 'Kiểm tra chặng' },
  layers: { en: 'Layers', vi: 'Các lớp' },
  hear: { en: 'Play the beat of {b}', vi: 'Phát nhịp {b}' },
  which: { en: 'Which beat is {b}?', vi: 'Nhịp nào là {b}?' },
  beat: { en: 'Beat {x}', vi: 'Nhịp {x}' },
  choose: { en: 'Choose {x}', vi: 'Chọn {x}' },
  right: { en: 'Right', vi: 'Đúng' },
  wrong: { en: 'Not this one', vi: 'Chưa đúng' },
  done: { en: 'Lesson learnt', vi: 'Đã học xong bài này' },
  guess: { en: 'Guess the beat', vi: 'Đoán nhịp' },
  playing: { en: 'Which genre is playing?', vi: 'Đang phát dòng nào?' },
  look: { en: 'See the beat', vi: 'Xem nhịp' },
  review: { en: 'Review {n}', vi: 'Ôn lại {n} câu' },
  reviewTitle: { en: 'Review', vi: 'Ôn lại' },
  next: { en: 'Next', vi: 'Tiếp' },
  score: { en: '{n} of {m} right', vi: 'Đúng {n}/{m} câu' },
  need: { en: 'You need {n} to pass', vi: 'Cần đúng {n} câu để qua' },
  best: { en: 'Best {n} of {m}', vi: 'Kỷ lục {n}/{m}' },
  again: { en: 'Try again', vi: 'Thử lại' },
  close: { en: 'Close', vi: 'Đóng' },
} satisfies Dict;
