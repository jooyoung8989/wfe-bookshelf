/* 기적의 영어리딩 — 유닛 데이터
 * 새 유닛을 추가할 때는 이 배열에 항목 하나만 덧붙이고
 * images/<id>/ , audio/<id>/ , pdf/<id>-worksheet.pdf 를 넣으면 됩니다.
 */
window.MR_UNITS = [
  {
    id: "u4",
    no: 4,
    emoji: "⏱️",
    title: "How Long Is a Second?",
    subtitle: "Unit 4 · How Long Is a Second?",
    book: "with 파닉스 기적의 영어리딩 1-A",
    cover: "images/u4/cover.jpg",
    video: { id: "SPKSyIKHDuc", label: "단어챈트 영상" },
    tracks: [
      { key: "kw", label: "38. 단어", src: "audio/u4/kw.mp3" },
      { key: "chant", label: "39. 단어챈트", src: "audio/u4/chant.mp3" },
      { key: "story", label: "40. 스토리", src: "audio/u4/story.mp3" },
      { key: "focus", label: "41. 집중 듣기", src: "audio/u4/focus.mp3" },
      { key: "line", label: "42. 한 줄씩 따라 읽기", src: "audio/u4/line.mp3" }
    ],
    words: [
      { word: "second", ko: "(시간 단위인) 초", card: "images/u4/kw_second.jpg", pic: "images/u4/pic_second.jpg", audio: "audio/u4/word_second.mp3" },
      { word: "wink", ko: "윙크하다", card: "images/u4/kw_wink.jpg", pic: "images/u4/pic_wink.jpg", audio: "audio/u4/word_wink.mp3" },
      { word: "stomp", ko: "발을 구르다", card: "images/u4/kw_stomp.jpg", pic: "images/u4/pic_stomp.jpg", audio: "audio/u4/word_stomp.mp3" },
      { word: "drink", ko: "마시다", card: "images/u4/kw_drink.jpg", pic: "images/u4/pic_drink.jpg", audio: "audio/u4/word_drink.mp3" },
      { word: "fart", ko: "방귀를 뀌다", card: "images/u4/kw_fart.jpg", pic: "images/u4/pic_fart.jpg", audio: "audio/u4/word_fart.mp3" },
      { word: "smile", ko: "웃다, 미소 짓다", card: "images/u4/kw_smile.jpg", pic: "images/u4/pic_smile.jpg", audio: "audio/u4/word_smile.mp3" }
    ],
    scenes: [
      {
        no: 1, page: 66, img: "images/u4/p66.jpg", hint: "Hi! · Bye!",
        sentences: [
          { id: "s01", speaker: "Piggy", text: "In a second, I can say, \"Hi!\"", ko: "1초 만에 나는 “안녕!”이라고 말할 수 있어요.", audio: "audio/u4/s01.mp3", tokens: ["In", "a", "second,", "I", "can", "say,", "\"Hi!\""] },
          { id: "s02", speaker: "Bunny", text: "Then, I can say, \"Bye!\"", ko: "그러고 나서 “잘 가!”라고 말할 수 있어요.", audio: "audio/u4/s02.mp3", tokens: ["Then,", "I", "can", "say,", "\"Bye!\""] }
        ]
      },
      {
        no: 2, page: 67, img: "images/u4/p67.jpg", hint: "wink · smile",
        sentences: [
          { id: "s03", speaker: "Piggy", text: "I can wink.", ko: "나는 윙크할 수 있어요.", audio: "audio/u4/s03.mp3", tokens: ["I", "can", "wink."] },
          { id: "s04", speaker: "Bunny", text: "I can smile.", ko: "나는 웃을 수 있어요.", audio: "audio/u4/s04.mp3", tokens: ["I", "can", "smile."] }
        ]
      },
      {
        no: 3, page: 68, img: "images/u4/p68.jpg", hint: "stomp twice · jump high",
        sentences: [
          { id: "s05", speaker: "Piggy", text: "In a second, I can stomp twice.", ko: "1초 만에 나는 두 번 쿵쿵 발을 구를 수 있어요.", audio: "audio/u4/s05.mp3", tokens: ["In", "a", "second,", "I", "can", "stomp", "twice."] },
          { id: "s06", speaker: "Bunny", text: "I can jump high.", ko: "나는 높이 뛸 수 있어요.", audio: "audio/u4/s06.mp3", tokens: ["I", "can", "jump", "high."] }
        ]
      },
      {
        no: 4, page: 69, img: "images/u4/p69.jpg", hint: "drink quickly · small glass",
        sentences: [
          { id: "s07", speaker: "Piggy", text: "I can drink quickly.", ko: "나는 빨리 마실 수 있어요.", audio: "audio/u4/s07.mp3", tokens: ["I", "can", "drink", "quickly."] },
          { id: "s08", speaker: "Bunny", text: "That's a small glass!", ko: "그건 작은 잔이야!", audio: "audio/u4/s08.mp3", tokens: ["That's", "a", "small", "glass!"] }
        ]
      },
      {
        no: 5, page: 70, img: "images/u4/p70.jpg", hint: "fart · what a smell",
        sentences: [
          { id: "s09", speaker: "Piggy", text: "In a second, I can fart.", ko: "1초 만에 나는 방귀를 뀔 수 있어요.", audio: "audio/u4/s09.mp3", tokens: ["In", "a", "second,", "I", "can", "fart."] },
          { id: "s10", speaker: "Bunny", text: "Ew, what a smell!", ko: "우웩, 무슨 냄새야!", audio: "audio/u4/s10.mp3", tokens: ["Ew,", "what", "a", "smell!"] }
        ]
      },
      {
        no: 6, page: 71, img: "images/u4/p71.jpg", hint: "run away · I'm sorry",
        sentences: [
          { id: "s11", speaker: "Bunny", text: "I can run away in a blink!", ko: "나는 눈 깜빡할 사이에 도망칠 수 있어!", audio: "audio/u4/s11.mp3", tokens: ["I", "can", "run", "away", "in", "a", "blink!"] },
          { id: "s12", speaker: "Piggy", text: "I'm sorry.", ko: "미안해.", audio: "audio/u4/s12.mp3", tokens: ["I'm", "sorry."] }
        ]
      }
    ],
    worksheet: {
      pdf: "pdf/u4-worksheet.pdf",
      pdfName: "기적의영어리딩-1A-Unit4-워크지.pdf",
      matchOrder: [5, 3, 0, 4, 1, 2],
      bank: ["say", "wink", "smile", "stomp", "jump", "drink", "fart", "run"],
      blanks: [
        { before: "In a second, I can ", after: ", \"Hi!\"", answer: "say", ko: "1초 만에 “안녕!”이라고 말해요" },
        { before: "I can ", after: ".", answer: "wink", ko: "나는 윙크할 수 있어요" },
        { before: "I can ", after: ".", answer: "smile", ko: "나는 웃을 수 있어요" },
        { before: "In a second, I can ", after: " twice.", answer: "stomp", ko: "1초 만에 두 번 발을 구를 수 있어요" },
        { before: "I can ", after: " high.", answer: "jump", ko: "나는 높이 뛸 수 있어요" },
        { before: "I can ", after: " quickly.", answer: "drink", ko: "나는 빨리 마실 수 있어요" },
        { before: "In a second, I can ", after: ".", answer: "fart", ko: "1초 만에 방귀를 뀔 수 있어요" },
        { before: "I can ", after: " away in a blink!", answer: "run", ko: "눈 깜빡할 사이에 도망칠 수 있어요" }
      ],
      traceSentences: [
        "In a second, I can say, \"Hi!\"",
        "I can wink.",
        "In a second, I can stomp twice.",
        "I can jump high.",
        "I can drink quickly.",
        "I'm sorry."
      ],
      own: { line: "In a second, I can ______!", caption: "내가 할 수 있는 멋진 일을 써 넣고 그림으로 그려 보세요!" }
    }
  },
  {
    id: "u5",
    no: 5,
    emoji: "🐞",
    title: "How Many Legs?",
    subtitle: "Unit 5 · How Many Legs?",
    book: "with 파닉스 기적의 영어리딩 1-A",
    cover: "images/u5/cover.jpg",
    video: { id: "LZ31SisdXv4", label: "단어챈트 영상" },
    tracks: [
      { key: "kw", label: "50. 단어", src: "audio/u5/kw.mp3" },
      { key: "chant", label: "51. 단어챈트", src: "audio/u5/chant.mp3" },
      { key: "story", label: "52. 스토리", src: "audio/u5/story.mp3" },
      { key: "focus", label: "53. 집중 듣기", src: "audio/u5/focus.mp3" },
      { key: "line", label: "54. 한 줄씩 따라 읽기", src: "audio/u5/line.mp3" }
    ],
    words: [
      { word: "leg", ko: "다리", card: "images/u5/kw_leg.jpg", pic: "images/u5/pic_leg.jpg", audio: "audio/u5/word_leg.mp3" },
      { word: "four", ko: "4, 넷", card: "images/u5/kw_four.jpg", pic: "images/u5/pic_four.jpg", audio: "audio/u5/word_four.mp3" },
      { word: "fox", ko: "여우", card: "images/u5/kw_fox.jpg", pic: "images/u5/pic_fox.jpg", audio: "audio/u5/word_fox.mp3" },
      { word: "ladybug", ko: "무당벌레", card: "images/u5/kw_ladybug.jpg", pic: "images/u5/pic_ladybug.jpg", audio: "audio/u5/word_ladybug.mp3" },
      { word: "eight", ko: "8, 여덟", card: "images/u5/kw_eight.jpg", pic: "images/u5/pic_eight.jpg", audio: "audio/u5/word_eight.mp3" },
      { word: "snail", ko: "달팽이", card: "images/u5/kw_snail.jpg", pic: "images/u5/pic_snail.jpg", audio: "audio/u5/word_snail.mp3" }
    ],
    scenes: [
      {
        no: 1, page: 82, img: "images/u5/p82.jpg", hint: "two legs · duck",
        sentences: [
          { id: "s01", speaker: "Story", text: "I have two legs.", ko: "나는 다리가 두 개 있어요.", audio: "audio/u5/s01.mp3", tokens: ["I", "have", "two", "legs."] },
          { id: "s02", speaker: "Story", text: "A duck has two legs, too.", ko: "오리도 다리가 두 개 있어요.", audio: "audio/u5/s02.mp3", tokens: ["A", "duck", "has", "two", "legs,", "too."] }
        ]
      },
      {
        no: 2, page: 83, img: "images/u5/p83.jpg", hint: "cat · fox · nice tail",
        sentences: [
          { id: "s03", speaker: "Story", text: "A cat has four legs.", ko: "고양이는 다리가 네 개 있어요.", audio: "audio/u5/s03.mp3", tokens: ["A", "cat", "has", "four", "legs."] },
          { id: "s04", speaker: "Story", text: "A fox has four legs, too.", ko: "여우도 다리가 네 개 있어요.", audio: "audio/u5/s04.mp3", tokens: ["A", "fox", "has", "four", "legs,", "too."] },
          { id: "s05", speaker: "Boy", text: "Oh, it has a nice tail!", ko: "오, 멋진 꼬리가 있네!", audio: "audio/u5/s05.mp3", tokens: ["Oh,", "it", "has", "a", "nice", "tail!"] }
        ]
      },
      {
        no: 3, page: 84, img: "images/u5/p84.jpg", hint: "ladybug · bee",
        sentences: [
          { id: "s06", speaker: "Story", text: "A ladybug has six legs.", ko: "무당벌레는 다리가 여섯 개 있어요.", audio: "audio/u5/s06.mp3", tokens: ["A", "ladybug", "has", "six", "legs."] },
          { id: "s07", speaker: "Story", text: "A bee has six legs, too.", ko: "벌도 다리가 여섯 개 있어요.", audio: "audio/u5/s07.mp3", tokens: ["A", "bee", "has", "six", "legs,", "too."] }
        ]
      },
      {
        no: 4, page: 85, img: "images/u5/p85.jpg", hint: "spider · scorpion",
        sentences: [
          { id: "s08", speaker: "Story", text: "A spider has eight legs.", ko: "거미는 다리가 여덟 개 있어요.", audio: "audio/u5/s08.mp3", tokens: ["A", "spider", "has", "eight", "legs."] },
          { id: "s09", speaker: "Story", text: "A scorpion has eight legs, too.", ko: "전갈도 다리가 여덟 개 있어요.", audio: "audio/u5/s09.mp3", tokens: ["A", "scorpion", "has", "eight", "legs,", "too."] }
        ]
      },
      {
        no: 5, page: 86, img: "images/u5/p86.jpg", hint: "millipede · lots of legs",
        sentences: [
          { id: "s10", speaker: "Story", text: "Look! A millipede has lots of legs!", ko: "봐! 노래기는 다리가 정말 많아!", audio: "audio/u5/s10.mp3", tokens: ["Look!", "A", "millipede", "has", "lots", "of", "legs!"] },
          { id: "s11", speaker: "Story", text: "We can't count them.", ko: "우리는 다 셀 수가 없어요.", audio: "audio/u5/s11.mp3", tokens: ["We", "can't", "count", "them."] }
        ]
      },
      {
        no: 6, page: 87, img: "images/u5/p87.jpg", hint: "snail · no legs",
        sentences: [
          { id: "s12", speaker: "Story", text: "A snail has no legs.", ko: "달팽이는 다리가 없어요.", audio: "audio/u5/s12.mp3", tokens: ["A", "snail", "has", "no", "legs."] },
          { id: "s13", speaker: "Boy", text: "Look! A snail is on my nail.", ko: "봐! 내 손톱 위에 달팽이가 있어.", audio: "audio/u5/s13.mp3", tokens: ["Look!", "A", "snail", "is", "on", "my", "nail."] }
        ]
      }
    ],
    worksheet: {
      pdf: "pdf/u5-worksheet.pdf",
      pdfName: "기적의영어리딩-1A-Unit5-워크지.pdf",
      matchOrder: [3, 5, 1, 0, 4, 2],
      bank: ["two", "four", "six", "eight", "lots of", "count", "no", "tail"],
      blanks: [
        { before: "I have ", after: " legs.", answer: "two", ko: "나는 다리가 두 개 있어요" },
        { before: "A cat has ", after: " legs.", answer: "four", ko: "고양이는 다리가 네 개 있어요" },
        { before: "A ladybug has ", after: " legs.", answer: "six", ko: "무당벌레는 다리가 여섯 개 있어요" },
        { before: "A spider has ", after: " legs.", answer: "eight", ko: "거미는 다리가 여덟 개 있어요" },
        { before: "Look! A millipede has ", after: " legs!", answer: "lots of", ko: "노래기는 다리가 정말 많아요" },
        { before: "We can't ", after: " them.", answer: "count", ko: "우리는 다 셀 수가 없어요" },
        { before: "A snail has ", after: " legs.", answer: "no", ko: "달팽이는 다리가 없어요" },
        { before: "Oh, it has a nice ", after: "!", answer: "tail", ko: "오, 멋진 꼬리가 있네요" }
      ],
      traceSentences: [
        "I have two legs.",
        "A cat has four legs.",
        "A ladybug has six legs.",
        "A spider has eight legs.",
        "A snail has no legs.",
        "Look! A snail is on my nail."
      ],
      own: { line: "A ______ has ______ legs!", caption: "동물 이름과 다리 수를 써 넣고 그림으로 그려 보세요!" }
    }
  }
];

/* 이미지/PDF 캐시 무효화 — 병렬 보정본(v2) 반영 */
(function () {
  var V = "?v=2";
  (window.MR_UNITS || []).forEach(function (u) {
    if (u.cover) u.cover += V;
    (u.words || []).forEach(function (w) { if (w.card) w.card += V; if (w.pic) w.pic += V; });
    (u.scenes || []).forEach(function (s) { if (s.img) s.img += V; });
    if (u.worksheet && u.worksheet.pdf) u.worksheet.pdf += V;
  });
})();
